/** 仅在用户确认后单向同步；所有连接由聊摘配置，宿主只提供面板请求通道。 */
import { createHash, randomUUID } from 'node:crypto';
import { UserError } from './errors.mjs';
// 凭据只在后端解密，两个云端服务各自使用固定接口，本地笔记直接写入所选库。
import { findVaults, noteFiles, obsidianFolder, seal, unseal, writeNote } from './sync-local.mjs';
import { imaBases, imaFiles, imaNoteId, writeIma } from './ima.mjs';
import { notionParent, notionFiles, writeNotion } from './notion.mjs';

const kinds = ['notion', 'obsidian', 'ima'];
const stale = '信息或连接已变化，请重新预览后再同步。';
const uncertain = '没有收到明确的写入回执，请先到目标知识库核对，避免重复创建。';
const digest = text => createHash('sha256').update(text).digest('hex');

// 直连以实际目标去重。旧版按工具名记账，首次配置同一位置时可以沿用已有记录。
function destination(config) {
  return digest(
    JSON.stringify(
      config.direct ? [config.kind, config.vault ?? '', config.target] : [config.name, config.target],
    ),
  );
}

// 面板只能取得可显示字段，不能读回新旧密钥、密文或历史工具配置。
function publicTarget(config) {
  const { kind, target, label, vault, direct, enabled } = config;
  if (!direct) return { kind, target, legacy: true, enabled: false };
  return { kind, target, label, vault, configured: true, enabled };
}

function credentials(db, kind, input, current) {
  if (kind === 'obsidian') return;
  if (!input.key && !input.clientId && current?.direct) return unseal(db, current);
  const field = value => (typeof value === 'string' && /^[!-~]{1,4096}$/.test(value.trim()) ? value.trim() : '');
  const key = field(input.key);
  if (kind === 'notion') {
    if (!key) throw new UserError('请填写 Notion 访问令牌。');
    return { key };
  }
  const clientId = field(input.clientId);
  if (!key || !clientId) throw new UserError('请同时填写 ima 的 Client ID 和 API Key。');
  return { clientId, key };
}

// 验证连接和批量预览共用同一检查，不创建测试文档或上传信息。
async function verify(ctx, config) {
  if (config.kind === 'obsidian') return obsidianFolder(config);
  if (config.kind === 'notion') return notionParent(ctx, config.target);
  const list = await imaBases(ctx);
  const base = list.find(b => b.id === config.target);
  if (!base) throw new UserError('目标不在 ima 可写知识库列表中，请重新配置。');
  return { target: base.id, label: base.name };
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
// 以本地日历日期命名，避免 UTC 跨日。标题是单个文件名，不能变成路径或 Markdown 指令。
function dailyTitle(topic) {
  const now = new Date();
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(n => String(n).padStart(2, '0'))
    .join('-');
  const stem = Array.from(
    topic
      .replace(/[\\/:*?"<>|\[\]#^%`\x00-\x1f]/g, ' ')
      .trim()
      .replace(/^\.+/, ''),
  )
    .slice(0, 48)
    .join('')
    .trim();
  return `${stem || '微信信息'} ${day}`;
}
function normalizeTitle(value, kind) {
  if (typeof value !== 'string') throw new UserError('请填写文件名。');
  const title = (kind === 'obsidian' ? value.trim().replace(/\.md$/i, '') : value).trim().normalize('NFC');
  if (
    !title ||
    title.startsWith('.') ||
    title.endsWith('.') ||
    Buffer.byteLength(title) > 240 ||
    /[\\/:*?"<>|\[\]#^%`\x00-\x1f]/.test(title)
  )
    throw new UserError('请填写有效的文件名，不含路径、特殊字符或过长的文字。');
  return title;
}
function sameTitle(a, b) {
  return a.normalize('NFC').toLowerCase() === b.normalize('NFC').toLowerCase();
}
function fileKey(base, id) {
  return digest(JSON.stringify([base, 'file', id]));
}
function newKey(base, title) {
  return digest(JSON.stringify([base, 'new', title.normalize('NFC').toLowerCase()]));
}

// 目录列表和写入使用同一配置，远端文件只接受从当前父页面或知识库枚举出的 ID。
async function listFiles(ctx, config) {
  if (config.kind === 'obsidian') return noteFiles(config);
  if (config.kind === 'notion') return notionFiles(ctx, config.target);
  return imaFiles(ctx, config.target);
}
function remember(map, entry) {
  if (map.size >= 40) map.delete(map.keys().next().value);
  const token = randomUUID();
  map.set(token, entry);
  return token;
}

export class Knowledge {
  constructor(db, request = globalThis.fetch) {
    this.db = db;
    this.request = request;
    this.catalogs = new Map();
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

  // 保存按目标即时生效，异步验证返回后复核版本，防止旧窗口覆盖新配置。
  settings() {
    const { settings, revision } = this.db.prepare('SELECT * FROM knowledge_settings WHERE id=1').get();
    return { targets: JSON.parse(settings), revision };
  }

  connections() {
    const { targets, revision } = this.settings();
    return { targets: targets.map(publicTarget), revision };
  }

  save(old, kind, config, inherit) {
    if (this.active.size) throw new UserError('正在同步，请待当前平台写入完成后再修改。');
    const prior = old.targets.find(c => c.kind === kind);
    const targets = old.targets.filter(c => c.kind !== kind);
    if (config) targets.push(config);
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const updated = this.db
        .prepare('UPDATE knowledge_settings SET settings=?,revision=revision+1 WHERE id=1 AND revision=?')
        .run(JSON.stringify(targets), old.revision);
      if (!updated.changes) throw new UserError(stale);
      // 旧 Obsidian 记录只有相对目录，不能推断属于哪个库，必须由用户确认。
      if (
        prior &&
        !prior.direct &&
        config &&
        prior.target === config.target &&
        (kind !== 'obsidian' || inherit === true)
      ) {
        this.db
          .prepare(
            'INSERT OR IGNORE INTO knowledge_sync SELECT info,?,digest,confirmed FROM knowledge_sync WHERE destination=?',
          )
          .run(destination(config), destination(prior));
      }
      this.db.exec('COMMIT');
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
    this.catalogs.clear();
    this.plans.clear();
    return this.connections();
  }

  async configure(input, signal) {
    const { kind, action, revision } = input;
    const old = this.settings();
    if (!kinds.includes(kind) || revision !== old.revision) throw new UserError(stale);
    const current = old.targets.find(t => t.kind === kind);
    if (action === 'syncSettings') {
      if (input.remove === true && current) return this.save(old, kind, null);
      if (!current?.direct || typeof input.enabled !== 'boolean') throw new UserError('请先配置同步目标。');
      return this.save(old, kind, { ...current, enabled: input.enabled });
    }
    const auth = credentials(this.db, kind, input, current);
    const ctx = { request: this.request, auth, signal };
    if (action === 'syncImaBases' && kind === 'ima') return { items: await imaBases(ctx) };
    if (action !== 'syncConfigure' && action !== 'syncTest') throw new UserError('请选择有效的配置操作。');
    const location = await verify(ctx, input);
    signal.throwIfAborted();
    if (action === 'syncTest') return { label: location.label };
    const config = { kind, direct: true, enabled: true, ...location };
    if (auth) config.secret = seal(this.db, kind, auth);
    return this.save(old, kind, config, input.inherit);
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

  // 每次打开同步窗口重新列目录。只给面板标题和可选编号，文件身份保留在服务端。
  async files({ name, topic, revision }, signal) {
    const settings = this.settings();
    const config = settings.targets.find(c => c.direct && c.kind === name && c.enabled);
    const row = Number.isSafeInteger(topic) && this.db.prepare('SELECT name FROM topics WHERE id=?').get(topic);
    if (!row || !config || revision !== settings.revision) throw new UserError(stale);
    const ctx = { request: this.request, signal, auth: name === 'obsidian' ? undefined : unseal(this.db, config) };
    const { label } = await verify(ctx, config);
    const files = await listFiles(ctx, config);
    signal.throwIfAborted();
    if (this.settings().revision !== revision) throw new UserError(stale);
    const title = dailyTitle(row.name);
    files.sort((a, b) => b.title.localeCompare(a.title, 'zh-CN', { numeric: true }));
    const matches = files.filter(f => sameTitle(f.title, title));
    const choice = !matches.length
      ? { title }
      : matches.length === 1 && !matches[0].readOnly
        ? { id: matches[0].id }
        : null;
    const catalog = remember(this.catalogs, { name, topic, revision, files, expires: Date.now() + 15 * 60000 });
    return {
      catalog,
      label,
      title,
      choice,
      files: files.map(({ id, title, readOnly }) => ({ id, title, readOnly })),
    };
  }

  // 优先按文件去重。旧记录未包含文件身份，保留标记，并允许用户明确选择重新汇总。
  history(base, file, items) {
    const prior = this.db.prepare(
      'SELECT confirmed FROM knowledge_sync WHERE info=? AND destination=? AND digest=?',
    );
    const key = file.id ? fileKey(base, file.id) : newKey(base, file.title);
    const pendingKey = newKey(base, file.title);
    return items.map(item => {
      const lookup = dest => prior.get(item.id, dest, item.digest);
      const saved = lookup(key) ?? (file.id ? lookup(pendingKey) : null);
      const old = saved ? null : lookup(base);
      return {
        ...item,
        state: saved?.confirmed
          ? 'synced'
          : saved
            ? 'unknown'
            : old?.confirmed
              ? 'legacy'
              : old
                ? 'unknown'
                : 'ready',
      };
    });
  }

  async preview({ topic, ids, source = false, name, revision, catalog, choice }, signal) {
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
    const config = settings.targets.find(c => c.direct && c.kind === name && c.enabled);
    const list = this.catalogs.get(catalog);
    if (
      !config ||
      revision !== settings.revision ||
      !list ||
      list.name !== name ||
      list.topic !== topic ||
      list.revision !== revision ||
      list.expires < Date.now()
    )
      throw new UserError(stale);
    let file;
    if (choice?.id) {
      file = list.files.find(f => f.id === choice.id);
      if (!file || file.readOnly) throw new UserError('请选择可追加的文件。');
      // ima 的目录可能省略媒体类型。仅查询选中的条目，预览时就能提示普通附件不可追加。
      if (name === 'ima' && !file.noteId) {
        const noteId = await imaNoteId({ request: this.request, signal, auth: unseal(this.db, config) }, file);
        signal.throwIfAborted();
        if (this.settings().revision !== revision) throw new UserError(stale);
        file.noteId = noteId;
      }
    } else {
      const title = normalizeTitle(choice?.title, name);
      if (list.files.some(f => sameTitle(f.title, title)))
        throw new UserError('同名文件已存在，请从列表选择追加或更换文件名。');
      file = { title };
    }
    const base = destination(config);
    const entries = this.history(base, file, items);
    const token = remember(this.plans, {
      name,
      topic,
      revision,
      source,
      base,
      file,
      expires: list.expires,
      entries: entries.map(({ id, digest, state }) => ({ id, digest, state })),
    });
    return { token, items: entries, file: { id: file.id, title: file.title } };
  }

  // 批次状态在一个 SQLite 事务中变化，避免一份文档只有部分条目被记为成功。
  record(items, base, file, confirmedId) {
    const pending = file.id ? fileKey(base, file.id) : newKey(base, file.title);
    const key = confirmedId ? fileKey(base, confirmedId) : pending;
    const save = this.db.prepare('INSERT OR REPLACE INTO knowledge_sync VALUES(?,?,?,?)');
    const clear = this.db.prepare(
      'DELETE FROM knowledge_sync WHERE info=? AND destination=? AND digest=? AND confirmed=0',
    );
    this.db.exec('BEGIN IMMEDIATE');
    try {
      for (const item of items) {
        if (confirmedId) clear.run(item.id, newKey(base, file.title), item.digest);
        save.run(item.id, key, item.digest, confirmedId ? 1 : 0);
      }
      this.db.exec('COMMIT');
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  // 一个令牌只提交一个平台的一份文件，不能在提交时更改条目范围、文件路径或正文。
  async send({ token, retry = false, includeLegacy = false, id }, signal) {
    const plan = this.plans.get(token);
    const settings = this.settings();
    if (id !== undefined || !plan || plan.expires < Date.now() || settings.revision !== plan.revision)
      throw new UserError(stale);
    const { name, topic, source, file, base, entries } = plan;
    const config = settings.targets.find(c => c.kind === name && c.direct && c.enabled);
    if (!config || destination(config) !== base) throw new UserError(stale);
    if (this.active.has(base)) throw new UserError('此目标正在同步，请稍后重试。');
    const pending = entries.filter(
      e =>
        e.state === 'ready' ||
        (e.state === 'unknown' && retry === true) ||
        (e.state === 'legacy' && includeLegacy === true),
    );
    if (!pending.length) throw new UserError('没有待写入的信息，请重新预览。');
    const readBatch = () => {
      signal.throwIfAborted();
      if (this.settings().revision !== plan.revision) throw new UserError(stale);
      const rows = this.history(
        base,
        file,
        pending.map(e => this.item(topic, e.id, source)),
      );
      if (rows.some((row, i) => row.digest !== pending[i].digest || row.state !== pending[i].state))
        throw new UserError(stale);
      return rows;
    };
    const rows = readBatch();
    const text = rows.map(row => row.text.trimEnd()).join('\n\n---\n\n') + '\n';
    let submitted = false;
    const beforeCommit = () => {
      readBatch();
      this.record(rows, base, file);
      submitted = true;
    };
    this.active.add(base);
    this.plans.delete(token);
    try {
      const ctx = {
        request: this.request,
        signal,
        auth: name === 'obsidian' ? undefined : unseal(this.db, config),
      };
      // 远端在预览后可能移动、删除、重命名或新建同名条目。不能悄悄改为其他目标。
      if (name !== 'obsidian') {
        const fresh = await listFiles(ctx, config);
        if (
          file.id
            ? !fresh.some(f => f.id === file.id && f.title === file.title && !f.readOnly)
            : fresh.some(f => sameTitle(f.title, file.title))
        )
          throw new UserError('目标文件已变化，请刷新列表并重新选择。');
      }
      let saved;
      if (name === 'obsidian') saved = writeNote(config, file, text, beforeCommit);
      else if (name === 'notion') {
        if (Buffer.byteLength(JSON.stringify(text)) > 490000)
          throw new UserError('本批内容超出 Notion 单次写入限制，请减少选择后追加到同一页面。');
        beforeCommit();
        saved = await writeNotion(ctx, config.target, file, text);
      } else saved = await writeIma(ctx, config.target, file, text, beforeCommit);
      if (!saved || signal.aborted) throw new UserError(uncertain);
      this.record(rows, base, file, saved);
      // 新建后令旧目录和同名的新建预览失效，防止云端目录尚未更新时再次提交旧窗口。
      if (!file.id) {
        for (const [key, list] of this.catalogs) if (list.name === name) this.catalogs.delete(key);
        for (const [key, other] of this.plans)
          if (other.base === base && !other.file.id && sameTitle(other.file.title, file.title))
            this.plans.delete(key);
      }
      return { state: 'sent', count: rows.length };
    } catch (e) {
      if (!submitted)
        return { state: 'unsent', reason: e instanceof UserError ? e.message : '无法连接目标，请刷新后再试。' };
      throw e instanceof UserError ? e : new UserError(uncertain);
    } finally {
      this.active.delete(base);
    }
  }

  async handle(input, signal) {
    const { action } = input;
    if (action === 'syncConnections') return this.connections();
    if (action === 'syncVaults') return { items: findVaults() };
    const active = AbortSignal.any([
      signal,
      this.life.signal,
      AbortSignal.timeout(action === 'syncSend' ? 45000 : 12000),
    ]);
    try {
      if (action === 'syncFiles') return await this.files(input, active);
      if (action === 'syncPreview') return await this.preview(input, active);
      if (action === 'syncSend') return await this.send(input, active);
      return await this.configure(input, active);
    } catch (e) {
      if (e instanceof UserError) throw e;
      throw new UserError(active.aborted ? '连接超时或已取消，请重试。' : '连接失败，请检查网络和本机权限。');
    }
  }

  close() {
    this.life.abort();
    this.catalogs.clear();
    this.plans.clear();
  }
}
