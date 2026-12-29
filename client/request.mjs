/** 面板统一使用宿主同源连接，区分 JSON 与文件响应。 */
import { apiVersion } from '../lib/protocol.mjs';
export function createRequest(t) {
  // 文件通过宿主同源路由提交，分组使用整数 ID。禁止把传输层错误或堆栈原样显示。
  async function request(data, file) {
    let response, value;
    try {
      const url =
        '/api/dsh-chatsift' +
        (file ? `?category=${Number(data.category)}${data.skipAuto ? '&skipAuto=1' : ''}` : '');
      response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': file ? 'application/zip' : 'application/json' },
        body: file || JSON.stringify(data),
        signal: AbortSignal.timeout(
          data.action === 'suggest'
            ? 130000
            : data.action === 'syncSend'
              ? 55000
              : file || ['fileDownload', 'filePreview', 'fileMedia', 'excel'].includes(data.action)
                ? 90000
                : 15000,
        ),
      });
      if (
        data.action === 'excel' &&
        response.ok &&
        response.headers.get('content-type')?.includes('spreadsheetml.sheet')
      )
        return await response.blob();
      if (data.action === 'image' && response.ok && response.headers.get('content-type')?.startsWith('image/'))
        return await response.blob();
      if (response.ok && ['fileDownload', 'fileMedia'].includes(data.action)) {
        const type = response.headers.get('content-type') ?? '';
        if (
          data.action === 'fileDownload'
            ? type === 'application/octet-stream'
            : /^(image|video|audio)\//.test(type)
        )
          return await response.blob();
      }
      value = await response.json();
    } catch {
      throw new Error(t('connection'));
    }
    if (data.action === 'status' && value?.apiVersion !== apiVersion) throw new Error(t('old'));
    if (!response.ok || ['image', 'excel', 'fileDownload', 'fileMedia'].includes(data.action))
      throw new Error((value?.apiVersion === apiVersion && value.error) || t('connection'));
    return value;
  }
  return request;
}
