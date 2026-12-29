/** 独立解析单份文档。PDF 只输出静态页面，Office 只读取正文 XML，不运行脚本、宏或外部引用。 */
import { parentPort, workerData } from 'node:worker_threads';
import { crc32, deflateSync } from 'node:zlib';
import { officeText } from './office.mjs';
import { UserError } from './errors.mjs';
const { kind, page } = workerData;
const data = Buffer.from(workerData.bytes);
const textLimit = 120000;

// 将 PDFium 的 RGBA 像素转换为静态 PNG，避免依赖宿主 WebView 的 PDF 阅读器。
function png({ width, height, data }) {
  function chunk(type, bytes) {
    const block = Buffer.alloc(bytes.length + 12);
    block.writeUInt32BE(bytes.length);
    block.write(type, 4);
    block.set(bytes, 8);
    block.writeUInt32BE(crc32(block.subarray(4, -4)), block.length - 4);
    return block;
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header.set([8, 6], 8);
  const stride = width * 4;
  const pixels = Buffer.alloc((stride + 1) * height);
  for (let i = 0; i < height; i++) pixels.set(data.subarray(i * stride, (i + 1) * stride), 1 + i * (stride + 1));
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ]).toString('base64');
}

async function pdf() {
  // 仅 PDF 任务加载随安装包分发的 WASM，多页文档逐页释放内存。
  const { PDFiumLibrary } = await import('@hyzyla/pdfium');
  const engine = await PDFiumLibrary.init();
  const doc = await engine.loadDocument(data);
  try {
    const total = doc.getPageCount();
    if (!total || page > total) throw new UserError('PDF 中没有这一页，请重新打开文件。');
    if (page) {
      const sheet = doc.getPage(page - 1);
      const { originalWidth: w, originalHeight: h } = sheet.getOriginalSize();
      if (!(w > 0 && h > 0 && Number.isFinite(w + h)) || Math.max(w / h, h / w) > 100) throw new Error();
      const bitmap = await sheet.render({
        scale: Math.min(1500 / w, 2000 / h),
        colorSpace: 'RGBA',
        render: 'bitmap',
      });
      return { total, image: png(bitmap), text: sheet.getText().trim().slice(0, 30000) };
    }
    if (total > 100) throw new UserError('PDF 超过 100 页，请拆分后再提取。');
    const parts = [];
    let length = 0;
    for (let n = 1; n <= total; n++) {
      const sheet = doc.getPage(n - 1);
      const text = sheet.getText().replaceAll('\0', '').trim();
      sheet.close();
      length += text.length;
      if (length > textLimit) throw new UserError('文件正文超过 12 万字，请拆分后再提取。');
      if (text) parts.push({ page: n, text });
    }
    if (!parts.length) throw new UserError('PDF 没有可提取的文字，可能是扫描件。可以预览或下载原件。');
    return { total, parts };
  } finally {
    doc.destroy();
    engine.destroy();
  }
}

// 中文文本兼容 UTF-8、带 BOM 的 UTF-16 和 GB18030；二进制文件不冒充正文。
function plain() {
  if (data.length > 4 * 1024 * 1024) throw new UserError('文本文件超过 4 MB，请下载后查看。');
  const enc = { fffe: 'utf-16le', feff: 'utf-16be' }[data.toString('hex', 0, 2)] ?? 'utf-8';
  let text;
  try {
    text = new TextDecoder(enc, { fatal: true }).decode(data);
  } catch {
    text = new TextDecoder('gb18030', { fatal: true }).decode(data);
  }
  if (text.includes('\0')) throw new Error();
  return text;
}
async function read() {
  if (kind === 'pdf') return pdf();
  const text = (kind === 'text' ? plain() : await officeText(data, kind)).trim();
  if (!text) throw new UserError('没有找到可读取的正文，请下载原文件查看。');
  if (!page) {
    if (text.length > textLimit) throw new UserError('文件正文超过 12 万字，请拆分后再提取。');
    return { parts: [{ text }] };
  }
  const total = Math.ceil(text.length / 6000);
  if (page > total) throw new UserError('页码超出范围。');
  return { total, text: text.slice((page - 1) * 6000, page * 6000) };
}
try {
  parentPort.postMessage(await read());
} catch (error) {
  parentPort.postMessage({
    error:
      error instanceof UserError ? error.message : '无法解析文件，可能已加密、损坏或格式不符。请下载原件查看。',
  });
}
