/** Notion 直连只访问官方 API。用户粘贴的页面链接只用于提取 ID，不作为请求地址。 */
import { UserError } from './errors.mjs';

function pageId(value) {
  let text = typeof value === 'string' ? value.trim() : '';
  if (/^https:\/\/(?:[\w-]+\.)*notion\.(?:so|site|com)\//i.test(text)) {
    const slug = text.split(/[?#]/)[0].replace(/\/$/, '').split('/').pop();
    text = slug.match(/(?:^|-)([\da-f]{32}|[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})$/i)?.[1] ?? '';
  }
  const id = text.replaceAll('-', '').toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(id)) throw new UserError('请粘贴 Notion 父页面链接或 32 位页面 ID。');
  return id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

async function notion({ request, auth, signal }, path, method = 'GET', body) {
  const res = await request(`https://api.notion.com/v1/${path}`, {
    method,
    signal,
    redirect: 'error',
    headers: {
      Authorization: `Bearer ${auth.key}`,
      'Notion-Version': '2026-12-01',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new UserError('Notion 令牌无效，请检查令牌或重新创建。');
  if (res.status === 403 || res.status === 404)
    throw new UserError('无法访问 Notion 父页面，请检查链接、工作区和页面读写权限。');
  if (res.status === 429) throw new UserError('Notion 请求过于频繁，请稍后再试。');
  if (!res.ok) throw new UserError('Notion 请求失败，请检查页面类型和访问权限。');
  return res.json();
}

// 仅查询父页面，不用创建测试页来验证权限。
export async function notionParent(ctx, value) {
  const target = pageId(value);
  const page = await notion(ctx, `pages/${target}`);
  if (page?.object !== 'page' || page.id !== target || page.archived || page.is_archived || page.in_trash)
    throw new UserError('Notion 父页面不可用，请选择未删除的普通页面。');
  const title = Object.values(page.properties ?? {}).find(p => p.type === 'title')?.title;
  const label =
    title
      ?.map(part => part.plain_text)
      .join('')
      .trim() || target;
  return { target, label };
}

// 只列配置父页面的直接子页面，不把数据库、链接或任意块当成可写目标。
export async function notionFiles(ctx, parent) {
  const files = new Map(),
    seen = new Set();
  let cursor = '';
  while (seen.size < 100 && !seen.has(cursor)) {
    seen.add(cursor);
    const query = new URLSearchParams({ page_size: '100' });
    if (cursor) query.set('start_cursor', cursor);
    const page = await notion(ctx, `blocks/${pageId(parent)}/children?${query}`);
    if (!Array.isArray(page?.results)) break;
    for (const block of page.results) {
      if (block.type !== 'child_page' || block.archived || block.is_archived || block.in_trash) continue;
      const id = pageId(block.id);
      files.set(id, { id, title: block.child_page?.title || '未命名页面' });
    }
    if (page.has_more === false) return [...files.values()];
    cursor = page.next_cursor;
    if (typeof cursor !== 'string' || !cursor) break;
  }
  throw new UserError('未能完整读取 Notion 子页面，请刷新重试。');
}

// 新建和追加均只发一次合并后的 Markdown；追加固定插入末尾，不回写或替换原文。
export async function writeNotion(ctx, target, file, text) {
  if (file.id) {
    const result = await notion(ctx, `pages/${pageId(file.id)}/markdown`, 'PATCH', {
      type: 'insert_content',
      markdown_version: 'v2',
      insert_content: { content: `\n\n${text}`, position: { type: 'end' } },
    });
    return result?.object === 'page_markdown' && result.id === file.id ? file.id : null;
  }
  const page = await notion(ctx, 'pages', 'POST', {
    parent: { type: 'page_id', page_id: target },
    properties: { title: { title: [{ type: 'text', text: { content: file.title } }] } },
    markdown: text,
    markdown_version: 'v2',
  });
  return page?.object === 'page' &&
    page.parent?.page_id === target &&
    /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(page.id)
    ? page.id
    : null;
}
