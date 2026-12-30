/** ima 直连：把可追加的原生笔记关联到知识库，不覆盖普通上传文件。 */
import { UserError } from './errors.mjs';

// 固定官方地址，禁止重定向。外部错误可能包含凭据，面板只展示对应的操作提示。
async function wiki({ request, auth, signal }, action, payload, service = 'wiki') {
  const res = await request(`https://ima.qq.com/openapi/${service}/v1/${action}`, {
    method: 'POST',
    redirect: 'error',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'ima-openapi-clientid': auth.clientId,
      'ima-openapi-apikey': auth.key,
    },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => null);
  const code = json?.code ?? json?.retcode;
  if (res.status === 401 || code === 200002)
    throw new UserError('ima 授权失败，请重新填写同一账号的 Client ID 和 API Key。');
  if (res.status === 403 || code === 220030) throw new UserError('当前账号没有此库的添加权限，请重新选库。');
  if (code === 220004) throw new UserError('ima 知识库已失效，请重新加载并选择知识库。');
  if (res.status === 429) throw new UserError('ima 请求过于频繁，请稍后重试。');
  if (!res.ok || code !== 0) throw new UserError('ima 请求失败，请检查连接和账号权限。');
  return json.data;
}

// 只列允许添加的库，游标不接受前端输入。截断或循环的列表不用于判断目标已失效。
export async function imaBases(ctx) {
  const seen = new Set(),
    bases = new Map();
  let cursor = '';
  while (seen.size < 50 && !seen.has(cursor)) {
    seen.add(cursor);
    const data = await wiki(ctx, 'get_addable_knowledge_base_list', { cursor, limit: 20 });
    if (!Array.isArray(data?.addable_knowledge_base_list)) break;
    for (const item of data.addable_knowledge_base_list) {
      if (
        typeof item?.id !== 'string' ||
        !/^[\w=-]{1,160}$/.test(item.id) ||
        typeof item.name !== 'string' ||
        !item.name.trim()
      )
        throw new UserError('ima 知识库信息不完整，请重新加载。');
      bases.set(item.id, item.name.trim());
    }
    if (data.is_end === true) {
      const names = new Set(),
        duplicates = new Set();
      for (const name of bases.values()) {
        if (names.has(name)) duplicates.add(name);
        names.add(name);
      }
      return [...bases].map(([id, name]) => ({ id, name: duplicates.has(name) ? `${name} · ${id}` : name }));
    }
    cursor = data.next_cursor;
    if (typeof cursor !== 'string' || !cursor || cursor.length > 4096) break;
  }
  throw new UserError('未能读取完整的 ima 知识库列表，请重新加载。');
}

// 知识库根目录不等于个人笔记列表。只交给面板库内标题和媒体编号，不返回文件链接和正文。
export async function imaFiles(ctx, target) {
  const files = new Map(),
    seen = new Set();
  let cursor = '';
  while (seen.size < 100 && !seen.has(cursor)) {
    seen.add(cursor);
    const data = await wiki(ctx, 'get_knowledge_list', { knowledge_base_id: target, cursor, limit: 50 });
    if (!Array.isArray(data?.knowledge_list)) break;
    for (const row of data.knowledge_list) {
      const { media_id: id, media_type: type, title } = row;
      if (
        typeof id !== 'string' ||
        !id ||
        typeof title !== 'string' ||
        Number(type) === 99 ||
        id.startsWith('folder_') ||
        (row.parent_folder_id && row.parent_folder_id !== target)
      )
        continue;
      // 用户也可以用 .md 结尾命名原生笔记。缺少类型时由预览查询媒体详情，不按后缀猜测。
      files.set(id, {
        id,
        title,
        readOnly: type != null && Number(type) !== 11,
      });
    }
    if (data.is_end === true) return [...files.values()];
    cursor = data.next_cursor;
    if (typeof cursor !== 'string' || !cursor) break;
  }
  throw new UserError('未能完整读取 ima 库内文件，请刷新重试。');
}

// 笔记与知识库媒体使用不同编号；仅在确认属于当前库、并取得真实笔记编号后追加。
export async function imaNoteId(ctx, file) {
  const media = await wiki(ctx, 'get_media_info', { media_id: file.id });
  const noteId = media?.notebook_ext_info?.notebook_id;
  if (typeof noteId !== 'string' || !noteId || Number(media.media_type) !== 11)
    throw new UserError('此条目不是可追加的 ima 笔记，请选择本人笔记或新建。');
  return noteId;
}

export async function writeIma(ctx, target, file, text, beforeCommit) {
  if (file.id) {
    const noteId = await imaNoteId(ctx, file);
    if (noteId !== file.noteId) throw new UserError('关联笔记已变化，请刷新并重新选择。');
    beforeCommit();
    const result = await wiki(
      ctx,
      'append_doc',
      { note_id: noteId, content_format: 1, content: `\n\n${text}` },
      'note',
    );
    return result?.note_id === noteId ? file.id : null;
  }
  // 创建个人笔记后再关联到所选库。任一步结果不明确都保留待核对状态，禁止自动重建。
  beforeCommit();
  const note = await wiki(ctx, 'import_doc', { content_format: 1, content: `# ${file.title}\n\n${text}` }, 'note');
  if (typeof note?.note_id !== 'string' || !note.note_id) return null;
  try {
    const added = await wiki(ctx, 'add_knowledge', {
      knowledge_base_id: target,
      media_type: 11,
      title: file.title,
      note_info: { content_id: note.note_id },
    });
    if (typeof added?.media_id === 'string' && added.media_id) return added.media_id;
  } catch {
    /* 新笔记已存在，失败后不能重试创建。 */
  }
  throw new UserError('ima 个人笔记已创建，但未确认加入知识库。请先到「我的笔记」核对并手动添加到目标库。');
}
