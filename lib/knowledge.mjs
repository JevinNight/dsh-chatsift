/** 信息库只做用户确认的单向发布。通过 DSH 工具运行时复用连接和权限，不读取账号配置。 */
import { createHash, randomUUID } from 'node:crypto';
import { UserError } from './errors.mjs';

// 仅适配已知写入协议，避免把同名搜索、通用文件操作或新参数误认为知识库同步。
const protocols = {
  'notion-create-pages': { kind: 'notion', keys: ['parent', 'pages'] },
  write_note: { kind: 'obsidian', keys: ['path', 'content', 'mode'] },
  upload_file_to_knowledge_base: { kind: 'ima', keys: ['file_name', 'knowledge_base_id', 'content_base64'] },
};
const stale = '信息或连接已变化，请重新预览后再同步。';
const uncertain = '没有收到明确的写入回执，请先到目标知识库核对，避免重复创建。';
const digest = text => createHash('sha256').update(text).digest('hex');

// 只枚举当前面板可调用的工具，不强制加载 Agent 专属工具，不越过 DSH 的执行策略。
function connections(tools) {
  let entries;
  try {
    entries = tools?.getAll?.() ?? [];
  } catch {
    return [];
  }
  if (typeof tools?.execute !== 'function') return [];
  const found = [];
  for (const tool of entries) {
    const match = /^mcp__([\w-]+?)__(notion-create-pages|write_note|upload_file_to_knowledge_base)$/.exec(
      tool.name,
    );
    if (!match) continue;
    const [, server, raw] = match;
    const { kind, keys } = protocols[raw];
    const schema = tool.parameters;
    if (
      !keys.every(k => Object.hasOwn(schema?.properties ?? {}, k)) ||
      !Array.isArray(schema.required ?? []) ||
      (schema.required ?? []).some(k => !keys.includes(k))
    )
      continue;
    const props = schema.properties;
    if (keys.some(k => props[k]?.type && props[k].type !== ({ pages: 'array', parent: 'object' }[k] ?? 'string')))
      continue;
    if (kind === 'obsidian' && props.mode?.enum && !props.mode.enum.includes('append')) continue;
    if (kind === 'obsidian' && !/obsidian|mcpvault/i.test(server + ' ' + tool.description)) continue;
    if (kind === 'ima' && !/ima/i.test(server + ' ' + tool.description)) continue;
    found.push({ name: tool.name, server, kind, tool });
  }
  return found;
}

// 目标只接受父页面、库内相对目录或知识库编号。绝不从消息内容推断写入位置。
function location(kind, raw) {
  if (typeof raw !== 'string' || raw.length > 1000) throw new UserError('请填写有效的同步位置。');
  let value = raw.trim();
  if (kind === 'notion') {
    if (/^https:\/\/(?:[\w-]+\.)*notion\.(?:so|site|com)\//i.test(value)) {
      const slug = value.split(/[?#]/)[0].replace(/\/$/, '').split('/').pop();
      value = slug.match(/(?:^|-)([\da-f]{32}|[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})$/i)?.[1] ?? '';
    }
    const id = value.replaceAll('-', '').toLowerCase();
    if (!/^[a-f0-9]{32}$/.test(id)) throw new UserError('请粘贴 Notion 父页面链接或 32 位页面 ID。');
    return id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  }
  if (kind === 'ima') {
    if (!/^[a-zA-Z0-9_=-]{1,160}$/.test(value))
      throw new UserError('请填写 ima 知识库 ID，不要填写名称或分享链接。');
    return value;
  }
  if (
    value.length > 160 ||
    value
      .split('/')
      .some(p => !p || p.startsWith('.') || p.endsWith('.') || p.trim() !== p || /[\\:*?"<>|\x00-\x1f]/.test(p))
  ) {
    throw new UserError('请输入 Obsidian 库内的相对目录，例如「微信信息库/美食地图」。');
  }
  return value;
}

// 将外部内容作为普通文本输出，避免 Markdown 内嵌图片、HTML 或双链被目标应用意外执行。
function literal(text) {
  return String(text)
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\\`*_\[\]<>|~]/g, '\\$&');
}
function document(row, source) {
  const lines = [`# ${literal(row.title)}`, `专题：${literal(row.topicName)}`, literal(row.summary)];
  for (const field of JSON.parse(row.fields)) {
    if (field.value) lines.push(`**${literal(field.name)}**：${literal(field.value)}`);
  }
  if (source)
    lines.push(
      `来源：${[row.groupName, row.deleted ? '原文已删除' : row.sender, row.stamp].filter(Boolean).map(literal).join(' · ')}`,
    );
  return lines.join('\n\n') + '\n';
}
function filename(title) {
  const stem = Array.from(
    title
      .replace(/[\\/:*?"<>|\[\]#^%\x00-\x1f]/g, ' ')
      .trim()
      .replace(/^\.+/, ''),
  )
    .slice(0, 42)
    .join('');
  return `${stem || '微信信息'}-${randomUUID().slice(0, 12)}.md`;
}
function payload(kind, target, item) {
  if (kind === 'notion')
    return {
      parent: { page_id: target },
      pages: [{ properties: { title: item.title }, content: item.text.slice(item.text.indexOf('\n') + 2) }],
    };
  if (kind === 'ima')
    return {
      file_name: item.file,
      knowledge_base_id: target,
      content_base64: Buffer.from(item.text).toString('base64'),
    };
  return { path: `${target}/${item.file}`, content: item.text, mode: 'append' };
}

// 成功必须有目标服务的正向回执；工具调用完成不等于已保存，未知结果禁止静默重试。
function acknowledged(result, kind, args) {
  if (!result || result.isError || result.value?.isError) return false;
  const blocks = result.value?.content ?? result.content ?? [];
  const objects = [result.value?.structuredContent];
  for (const block of blocks) {
    if (block.type !== 'text') continue;
    if (
      kind === 'obsidian' &&
      block.text.startsWith('Successfully wrote note: ') &&
      block.text.includes(args.path)
    )
      return true;
    try {
      objects.push(JSON.parse(block.text));
    } catch {
      /* 普通说明文字不能作为结构化写入凭据。 */
    }
  }
  return objects.some(data => {
    if (!data || data.error || data.success === false) return false;
    if (kind === 'ima') return !!data.media_id && data.knowledge_base_id === args.knowledge_base_id;
    if (kind === 'obsidian') return data.success === true && data.path === args.path;
    const page = (data.pages ?? data.results ?? data)[0] ?? data;
    return /^[0-9a-f-]{32,36}$/i.test(page?.id ?? '') || /^https:\/\/(?:www\.)?notion\.so\//.test(page?.url ?? '');
  });
}

export class Knowledge {
  constructor(db, tools) {
    this.db = db;
    this.tools = tools;
    this.plans = new Map();
    this.active = new Set();
    this.life = new AbortController();
    // 仅保留内容摘要和目标指纹。意外中断留下待核对标记，不自动补发。
    db.exec(`CREATE TABLE IF NOT EXISTS knowledge_sync (
      info INTEGER NOT NULL REFERENCES insights(id) ON DELETE CASCADE,
      destination TEXT NOT NULL, digest TEXT NOT NULL, confirmed INTEGER NOT NULL,
      PRIMARY KEY(info, destination, digest));
      CREATE TABLE IF NOT EXISTS knowledge_settings (
        id INTEGER PRIMARY KEY CHECK(id=1), settings TEXT NOT NULL, revision INTEGER NOT NULL
      );
      INSERT OR IGNORE INTO knowledge_settings VALUES(1,'[]',0)`);
  }

  // 配置只记录三个目标的开关、连接名称和位置；离线时保留原配置，恢复后由用户手动同步。
  settings() {
    const { settings, revision } = this.db.prepare('SELECT * FROM knowledge_settings WHERE id=1').get();
    return { targets: JSON.parse(settings), revision };
  }

  save({ targets, revision }) {
    const old = this.settings();
    if (revision !== old.revision) throw new UserError('同步设置已更新，请重新打开后修改。');
    if (
      !Array.isArray(targets) ||
      targets.length > 3 ||
      new Set(targets.map(t => t?.kind)).size !== targets.length
    )
      throw new UserError('请为每个知识库选择一个连接。');
    const available = connections(this.tools);
    const settings = targets.map(t => {
      if (!t || !['notion', 'obsidian', 'ima'].includes(t.kind) || typeof t.enabled !== 'boolean')
        throw new UserError('请检查知识库选项。');
      const { kind, name, enabled } = t;
      const same = old.targets.find(o => o.kind === kind && o.name === name && o.target === t.target);
      if (!available.some(c => c.kind === kind && c.name === name) && !(same && (!enabled || same.enabled)))
        throw new UserError('连接不可用，请在 DSH 中启用对应的写入工具后刷新。');
      return { kind, name, enabled, target: location(kind, t.target) };
    });
    this.db
      .prepare('UPDATE knowledge_settings SET settings=?,revision=revision+1 WHERE id=1')
      .run(JSON.stringify(settings));
    this.plans.clear();
    return this.settings();
  }

  // 从持久化结果重建文档，面板无法夹带任意文本、原文或其他专题的编号。
  item(topic, id, source) {
    const row = this.db
      .prepare(
        `SELECT i.title,i.summary,i.fields,t.name AS topicName,m.sender,m.deleted,m.stamp,c.name AS groupName
      FROM visible_insights i JOIN topics t ON t.id=i.topic JOIN messages m ON m.id=i.publisher JOIN categories c ON c.id=m.category
      WHERE i.topic=? AND i.id=?`,
      )
      .get(topic, id);
    if (!row) throw new UserError(stale);
    const text = document(row, source);
    return { id, title: row.title, text, digest: digest(text) };
  }

  preview({ topic, ids, source = false, name, revision }) {
    if (
      !Number.isSafeInteger(topic) ||
      typeof source !== 'boolean' ||
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 100 ||
      !ids.every(Number.isSafeInteger) ||
      new Set(ids).size !== ids.length
    )
      throw new UserError('请在当前专题选择 1 至 100 条信息。');
    const items = ids.map(id => this.item(topic, id, source));
    if (name === 'markdown') return { items };
    const settings = this.settings();
    const configured = settings.targets.find(t => t.name === name && t.enabled);
    if (!configured || revision !== settings.revision)
      throw new UserError('同步目标未启用或设置已更改，请重新选择。');
    const connection = connections(this.tools).find(c => c.name === name);
    if (!connection) throw new UserError('未找到可写入的连接，请检查 DSH 的 MCP 连接并刷新。');
    const path = location(connection.kind, configured.target);
    const destination = digest(JSON.stringify([name, path]));
    const history = this.db.prepare(
      'SELECT confirmed FROM knowledge_sync WHERE info=? AND destination=? AND digest=?',
    );
    const pending = new Map();
    for (const item of items) {
      const prior = history.get(item.id, destination, item.digest);
      item.state = prior?.confirmed ? 'synced' : prior ? 'unknown' : 'ready';
      if (connection.kind !== 'notion') item.file = filename(item.title);
      if (!prior?.confirmed) pending.set(item.id, { digest: item.digest, file: item.file, state: item.state });
    }
    const token = randomUUID();
    if (this.plans.size >= 20) this.plans.delete(this.plans.keys().next().value);
    this.plans.set(token, {
      topic,
      source,
      revision,
      connection,
      path,
      destination,
      pending,
      expires: Date.now() + 15 * 60000,
    });
    return { items, token, target: path };
  }

  // 一次只处理一个已预览的条目。提交前复核工具实例和内容，阻止旧弹窗重放及并发重复写入。
  async send({ token, id, retry }, signal) {
    const plan = this.plans.get(token);
    const expected = plan?.pending.get(id);
    if (!expected || plan.expires < Date.now() || this.settings().revision !== plan.revision)
      throw new UserError('预览已失效，请重新选择并预览。');
    const { topic, source, connection, path, destination } = plan;
    const { kind, name, tool } = connection;
    const item = this.item(topic, id, source);
    if (item.digest !== expected.digest || !connections(this.tools).some(c => c.name === name && c.tool === tool))
      throw new UserError(stale);
    const key = `${id}:${destination}`;
    if (this.active.has(key)) throw new UserError('该信息正在同步，请稍后再试。');
    const previous = this.db
      .prepare('SELECT confirmed FROM knowledge_sync WHERE info=? AND destination=? AND digest=?')
      .get(id, destination, item.digest);
    if (previous?.confirmed) return { state: 'synced' };
    if (previous && (expected.state !== 'unknown' || retry !== true)) throw new UserError(uncertain);
    const args = payload(kind, path, { ...item, file: expected.file });
    const active = AbortSignal.any([signal, this.life.signal, AbortSignal.timeout(45000)]);
    active.throwIfAborted();
    this.db.prepare('INSERT OR IGNORE INTO knowledge_sync VALUES(?,?,?,0)').run(id, destination, item.digest);
    plan.pending.delete(id);
    this.active.add(key);
    try {
      const batch = await this.tools.execute({
        signal: active,
        calls: [{ type: 'tool-call', id: randomUUID(), name, arguments: JSON.stringify(args) }],
      });
      const result = batch?.results?.[0]?.result;
      if (active.aborted || !acknowledged(result, kind, args)) {
        if (result?.isError)
          throw new UserError('DSH 或知识库未确认写入，请检查连接、写入权限和目标位置，再核对目标库。');
        throw new UserError(uncertain);
      }
      this.db
        .prepare('UPDATE knowledge_sync SET confirmed=1 WHERE info=? AND destination=? AND digest=?')
        .run(id, destination, item.digest);
      return { state: 'sent' };
    } catch (error) {
      throw error instanceof UserError ? error : new UserError(uncertain);
    } finally {
      this.active.delete(key);
    }
  }

  handle(input, signal) {
    if (input.action === 'syncConnections')
      return {
        ...this.settings(),
        items: connections(this.tools).map(({ name, server, kind }) => ({ name, server, kind })),
      };
    if (input.action === 'syncSettings') return this.save(input);
    if (input.action === 'syncPreview') return this.preview(input);
    if (input.action === 'syncSend') return this.send(input, signal);
    throw new UserError('请重新打开同步窗口。');
  }

  close() {
    this.life.abort();
    this.plans.clear();
  }
}
