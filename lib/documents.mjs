/** 预览和 AI 共用本机解析器。每次只处理一个文件，超时或取消即释放工作线程。 */
import { Worker } from 'node:worker_threads';
import { UserError } from './errors.mjs';
import { readable } from './attachments.mjs';
import { imageType } from './archive.mjs';

let active = 0;
// 普通附件永远作为下载流传输。只有匹配文件头的图片和音视频允许在专用元素内显示。
export function playbackType({ bytes, kind }) {
  if (kind === 'image') return imageType(bytes);
  if (kind !== 'media') return;
  if (bytes.toString('ascii', 4, 8) === 'ftyp')
    return bytes.toString('ascii', 8, 11) === 'M4A' ? 'audio/mp4' : 'video/mp4';
  if (bytes.toString('hex', 0, 4) === '1a45dfa3') return 'video/webm';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE') return 'audio/wav';
  if (bytes.toString('ascii', 0, 3) === 'ID3' || (bytes[0] === 255 && (bytes[1] & 224) === 224))
    return 'audio/mpeg';
}

export async function readDocument(library, id, page, signal) {
  if (page !== null && (!Number.isSafeInteger(page) || page < 1)) throw new UserError('请选择有效页码。');
  if (active >= 3) throw new UserError('正在读取多个文件，请稍后重试。');
  active++;
  let worker;
  try {
    const { bytes, kind, name } = await library.files.load(id);
    if (!readable(kind)) throw new UserError('此格式仅支持下载，请使用本机应用打开。');
    signal.throwIfAborted();
    // 只把附件字节交给解析器，不传数据库路径、宿主凭据或聊天上下文。
    worker = new Worker(new URL('./document-worker.mjs', import.meta.url), {
      workerData: { bytes, kind, page },
      env: {},
      execArgv: [],
      resourceLimits: { maxOldGenerationSizeMb: 160 },
    });
    const limit = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
    const result = await new Promise((resolve, reject) => {
      const onAbort = () => reject(new UserError('读取附件超时或已取消，请下载后查看。'));
      limit.addEventListener('abort', onAbort, { once: true });
      worker.once('message', resolve);
      worker.once('error', reject);
      worker.once('exit', () => {
        limit.removeEventListener('abort', onAbort);
        reject(new Error());
      });
    });
    signal.throwIfAborted();
    if (!library.files.available(id)) throw new UserError('原文已删除，无法读取附件。');
    if (result.error) throw new UserError(result.error);
    return { name, kind, ...result };
  } catch (error) {
    if (error instanceof UserError) throw error;
    throw new UserError('未能读取附件，请下载原文件后查看。');
  } finally {
    if (worker) await worker.terminate();
    active--;
  }
}
