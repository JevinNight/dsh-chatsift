/** 只处理用户选择的微信 ZIP。校验包内文件，不把压缩包里的路径写入磁盘。 */
import { createHash } from 'node:crypto';
import { crc32, inflateRaw } from 'node:zlib';
import { promisify } from 'node:util';
// 流式逐项读取，以便在解压附件前检查数量、体积和文件类型。
import { fromBufferPromise } from 'yauzl';
import { UserError } from './errors.mjs';

export const maxArchive = 64 * 1024 * 1024;
const mediaFolder = '聊天记录内的图片、视频和文件/';
const invalid = '无法读取这个 ZIP。请确认文件已下载完整，并选择微信合并转发生成的原始压缩包。';
const inflate = promisify(inflateRaw);

// 只返回可在图片标签内直接解码的位图，不能把附件名或扩展名当成 MIME 类型。
export function imageType(bytes) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (/^GIF8[79]a$/.test(bytes.toString('latin1', 0, 6))) return 'image/gif';
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
}

// 预览只读取入库时已校验过的那段压缩数据。不解压整个文件夹，也不需要另存一份图片。
export async function decodeAttachment({ data, method, size, digest }) {
  try {
    if (size < 0 || size > maxArchive || ![0, 8].includes(method)) throw new Error();
    const bytes = method === 8 ? await inflate(data, { maxOutputLength: Math.max(1, size) }) : Buffer.from(data);
    if (bytes.length !== size || createHash('sha256').update(bytes).digest('hex') !== digest) throw new Error();
    return bytes;
  } catch {
    throw new UserError('附件不完整或已损坏，请从微信重新转发原文件。');
  }
}

export async function decodeImage(row) {
  const bytes = await decodeAttachment(row);
  const type = imageType(bytes);
  if (!type) throw new UserError('图片格式不支持或文件不完整，请在微信中查看原图。');
  return { type, bytes };
}

// 只关联微信标准目录下的单个附件，不把用户消息中的路径当作本地路径。
export function attachmentName(content) {
  return content.match(/^\[(?:文件|视频|语音)\][ \t]*([^\n]+)$/)?.[1]?.trim();
}

// 只有空行后同时出现昵称和时间才分段，正文中的换行和普通空行原样保留。
function parseMessages(text, files) {
  const body = text.replace(/\r\n?/g, '\n').replace(/^\n+|\n+$/g, '');
  const headers = [
    ...body.matchAll(/(?:^|\n[ \t]*\n)([^\n]+)\n(\d{4})年(\d{1,2})月(\d{1,2})日 (\d{1,2}):(\d{2})\n/g),
  ];
  if (!headers.length || headers[0].index !== 0)
    throw new UserError('未识别到聊天内容。请确认「聊天记录.txt」包含发送人、日期时间和正文。');
  if (headers.length > 20000) throw new UserError('单次最多导入 2 万条消息，请分批转发。');
  return headers.map((header, index) => {
    const [full, sender, year, month, day, hour, minute] = header;
    const pad = n => n.padStart(2, '0');
    const stamp = `${year}-${pad(month)}-${pad(day)} ${pad(hour)}:${minute}`;
    // 只借 UTC 校验日期是否合法；显示和搜索保持微信原始分钟，绝不换算时区。
    const time = new Date(stamp.replace(' ', 'T') + ':00Z');
    const content = body.slice(header.index + full.length, headers[index + 1]?.index);
    if (
      !sender.trim() ||
      !content.trim() ||
      !Number.isFinite(+time) ||
      time.toISOString().slice(0, 16).replace('T', ' ') !== stamp
    ) {
      throw new UserError(`第 ${index + 1} 条消息的发送人、时间或内容不完整，未导入。请核对原包。`);
    }
    const media = attachmentName(content) || content.match(/^\[图片\][ \t]*([^\n]+)$/)?.[1]?.trim();
    const asset = media && files.get(mediaFolder + media);
    return { sender, stamp, content, media: asset ? media : null, asset };
  });
}

export async function readArchive(raw, signal) {
  if (!raw.length || raw.length > maxArchive) throw new UserError('请选择非空、大小不超过 64 MB 的 ZIP 文件。');
  const files = new Map();
  let size = 0,
    text,
    zip;
  try {
    zip = await fromBufferPromise(raw, { strictFileNames: true });
    if (zip.entryCount > 1000) throw new UserError('压缩包内文件过多，请分批转发。');
    for await (const entry of zip.eachEntry()) {
      signal?.throwIfAborted();
      const name = entry.fileName;
      if (name.endsWith('/')) continue;
      if (entry.isEncrypted()) throw new UserError('暂不支持加密压缩包，请选择微信原始 ZIP。');
      if (files.has(name) || name.includes('\0')) throw new UserError('压缩包内存在重名或异常文件，请重新转发。');
      if (name !== '聊天记录.txt' && !name.startsWith(mediaFolder)) {
        throw new UserError(
          '这个 ZIP 不是可识别的微信聊天记录。请直接选择微信转发的原包，包内应有「聊天记录.txt」。',
        );
      }
      size += entry.uncompressedSize;
      if (size > maxArchive || (name === '聊天记录.txt' && entry.uncompressedSize > 4 * 1024 * 1024)) {
        throw new UserError('解压后总大小超过 64 MB 或聊天文本超过 4 MB，请分批转发。');
      }
      const hash = createHash('sha256');
      const chunks = [];
      let crc = 0;
      for await (const chunk of await zip.openReadStreamPromise(entry)) {
        signal?.throwIfAborted();
        crc = crc32(chunk, crc);
        hash.update(chunk);
        if (name === '聊天记录.txt') chunks.push(chunk);
      }
      if (crc !== entry.crc32) throw new UserError(invalid);
      if (name === '聊天记录.txt') text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
      const { fileDataStart } = await zip.readLocalFileHeaderPromise(entry, { minimal: true });
      files.set(name, {
        digest: hash.digest('hex'),
        offset: fileDataStart,
        length: entry.compressedSize,
        size: entry.uncompressedSize,
        method: entry.compressionMethod,
      });
    }
  } catch (error) {
    if (error instanceof UserError) throw error;
    throw new UserError(invalid);
  } finally {
    zip?.close();
  }
  if (!text) throw new UserError('压缩包内缺少有效的「聊天记录.txt」，请使用微信合并转发生成的 ZIP。');
  // 忽略外部文件名、ZIP 时间及条目顺序，保留原包内每条同文消息。
  const fingerprints = [...files]
    .map(([name, file]) => [name, file.digest])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const digest = createHash('sha256').update(JSON.stringify(fingerprints)).digest('hex');
  return { digest, messages: parseMessages(text, files), attachments: files.size - 1 };
}
