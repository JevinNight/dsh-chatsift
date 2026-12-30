/** 面板请求分发：限制上传体积、隔离读写权限，并处理二进制响应。 */
import { readArchive, maxArchive } from './archive.mjs';
import { UserError } from './errors.mjs';
import { Extraction } from './extraction.mjs';
// 知识库配置和同步仅对面板开放，不向聊天工具暴露外部写入权限。
import { Knowledge } from './knowledge.mjs';
// 筛选后的信息直接返回 Excel 文件，不经过同步服务。
import { workbook } from './excel.mjs';
import manifest from '../package.json' with { type: 'json' };

// 文件内容只在用户操作面板时按消息编号取回。
import { readDocument, playbackType } from './documents.mjs';
import { apiVersion } from './protocol.mjs';
const headers = { 'Cache-Control': 'no-store' };

// ZIP 使用原始二进制流，不经过 JSON 或路径传递，编辑长文本时允许最多 1 MiB。
async function readBody(request, zip) {
  const limit = zip ? maxArchive : 1024 * 1024;
  let bytes = 0;
  const parts = [];
  if (!request.body) throw new UserError('没有收到文件或请求内容，请重试。');
  for await (const part of request.body) {
    bytes += part.length;
    if (bytes > limit) throw new UserError(zip ? 'ZIP 超过 64 MB，请分批转发。' : '请求内容过长，请缩短后重试。');
    parts.push(part);
  }
  return Buffer.concat(parts);
}

// 注入仓库方便离线验证时使用临时库。卸载后尚未解析完的文件不再入库。
export function createApi(library, getModel, readPage, syncRequest) {
  const extraction = new Extraction(library, getModel, readPage);
  const knowledge = new Knowledge(library.db, syncRequest);
  let closed = false,
    uploading = false;
  function read(input) {
    if (input?.action === 'status')
      return { apiVersion, version: manifest.version, categories: library.categories() };
    if (input?.action === 'query') return library.query(input);
    throw new UserError('此操作已不再支持，请刷新插件页面。');
  }
  async function fetch(request) {
    const type = request.headers.get('content-type')?.split(';')[0].trim();
    const zip = type === 'application/zip';
    let locked = false;
    try {
      if (closed) throw new UserError('插件已关闭，请重新打开。');
      if (zip) {
        const category = Number(new URL(request.url).searchParams.get('category'));
        library.requireCategory(category);
        if (uploading) throw new UserError('正在导入其他文件，请稍后重试。');
        locked = uploading = true;
        const raw = await readBody(request, true);
        const data = await readArchive(raw, request.signal);
        if (closed || request.signal.aborted) throw new UserError('导入已中断，请重新选择文件。');
        const result = library.save(category, raw, data);
        if (result.added && new URL(request.url).searchParams.get('skipAuto') !== '1') {
          try {
            extraction.afterImport(category, result.batch);
          } catch {
            result.warning = '已成功导入，但无法启动自动提取。请在聊天记录中手动提取。';
          }
        }
        return Response.json(result, { headers });
      }
      if (type !== 'application/json') throw new UserError('请选择微信聊天 ZIP 文件。');
      const input = JSON.parse((await readBody(request, false)).toString('utf8'));
      if (closed) throw new UserError('插件已关闭，请重新打开。');
      if (input?.action === 'excel') {
        const { items } = extraction.topics.search(input, true);
        return new Response(workbook(items), {
          headers: {
            ...headers,
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          },
        });
      }
      if (input?.action === 'createCategory') return Response.json(library.create(input.name), { headers });
      if (input?.action === 'renameCategory') return Response.json(library.renameCategory(input), { headers });
      if (input?.action === 'categoryImpact')
        return Response.json(extraction.topics.categoryImpact(input.id), { headers });
      if (input?.action === 'deleteCategory') {
        // 导入解析和提取队列都会跨请求使用分组，任务结束后才允许移除来源。
        if (uploading || extraction.job?.state === 'running')
          throw new UserError('正在导入或提取，请等待任务结束后再删除分组。');
        return Response.json(extraction.topics.deleteCategory(input), { headers });
      }
      // 仅面板在用户确认后提交消息删除；只读工具不经过这些写分支。
      if (input?.action === 'deleteMessage') return Response.json(library.deleteMessage(input.id), { headers });
      if (input?.action === 'deleteMessages') return Response.json(library.deleteMessages(input.ids), { headers });
      if (input?.action === 'filePreview') {
        const doc = await readDocument(
          library,
          input.id,
          input.page ?? 1,
          AbortSignal.any([request.signal, extraction.lifetime.signal]),
        );
        return Response.json(doc, { headers });
      }
      if (input?.action === 'fileDownload' || input?.action === 'fileMedia') {
        const file = await library.files.load(input.id);
        const download = input.action === 'fileDownload';
        const type = download ? 'application/octet-stream' : playbackType(file);
        if (!type) throw new UserError('无法预览这种文件，请下载原件查看。');
        return new Response(file.bytes, {
          headers: {
            ...headers,
            'Content-Type': type,
            'X-Content-Type-Options': 'nosniff',
            'Content-Disposition': download ? 'attachment' : 'inline',
          },
        });
      }
      // 图片仅由已鉴权的面板按消息 ID 读取，不向 Agent 暴露原包或任意文件读取能力。
      if (input?.action === 'image') {
        const { type, bytes } = await library.image(input.id);
        return new Response(bytes, {
          headers: { ...headers, 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' },
        });
      }
      // 首次使用状态只供面板读取和确认，聊天工具不接触用户界面偏好。
      if (input?.action === 'status') {
        const status = read(input);
        return Response.json(
          {
            ...status,
            showGuide: !status.categories.length && library.needsGuide() && !extraction.topics.hasAny(),
          },
          { headers },
        );
      }
      if (input?.action === 'dismissGuide') {
        library.dismissGuide();
        return Response.json({ ok: true }, { headers });
      }
      if (input?.action === 'query') return Response.json(read(input), { headers });
      if (
        [
          'syncConnections',
          'syncVaults',
          'syncImaBases',
          'syncConfigure',
          'syncTest',
          'syncSettings',
          'syncFiles',
          'syncPreview',
          'syncSend',
        ].includes(input?.action)
      ) {
        return Response.json(await knowledge.handle(input, request.signal), { headers });
      }
      return Response.json(await extraction.handle(input ?? {}, request.signal), { headers });
    } catch (error) {
      const message =
        error instanceof UserError ? error.message : '未能读写本地聊天库，请检查磁盘空间和目录权限后重试。';
      return Response.json({ error: message, apiVersion }, { status: 400, headers });
    } finally {
      if (locked) uploading = false;
    }
  }
  return {
    fetch,
    read,
    close() {
      closed = true;
      const release = knowledge.close();
      extraction.close();
      library.close();
      return release;
    },
  };
}
