/** 本地聊天库：分组是用户指定的来源，发送人只表示一条消息的作者。 */
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
// 旧版本的原包仍保存在库里，可从中补建附件索引。
import { readArchive, decodeImage } from './archive.mjs';
// 文件索引独立于图片，沿用同一条消息的删除和可见性边界。
import { Attachments } from './attachments.mjs';
import { UserError } from './errors.mjs';

function validId(id) {
  return Number.isSafeInteger(id) && id > 0;
}

// 导入、独立新增和改名使用相同的名称规则，避免看起来相同的名称占用两个分组。
function categoryName(name) {
  if (typeof name !== 'string' || !name.trim()) throw new UserError('请输入分组名称。');
  name = name.trim().normalize('NFC');
  if (name.length > 80 || /[\u0000-\u001f]/.test(name))
    throw new UserError('分组名称请使用一行文字，最多 80 个字符。');
  return name;
}

// 校验日历日期本身，避免 2 月 30 日等输入被自动换算成下个月。
function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

// 聊天列表、提取范围与信息库统一按消息发送日过滤，包含最后一天的所有消息。
export function dateFilter(column, startDate, endDate, params) {
  if (startDate == null && endDate == null) return '1';
  if (!validDate(startDate) || !validDate(endDate)) throw new UserError('请选择有效的开始日期和结束日期。');
  if (startDate > endDate) throw new UserError('开始日期不能晚于结束日期。');
  params.push(startDate, `${endDate} 23:59:59`);
  return `${column}>=? AND ${column}<=?`;
}

// 同一分钟里的多个转发包可能先后颠倒。利用共同消息连接各段的先后关系，
// 例如先导入 B、C 再导入 A、B，仍按 A、B、C 排列。无共同线索时保留稳定顺序。
function minuteOrder(rows) {
  const edges = new Map(),
    incoming = new Map();
  let prev;
  for (const row of rows) {
    if (!edges.has(row.id)) {
      edges.set(row.id, new Set());
      incoming.set(row.id, 0);
    }
    if (prev?.batch === row.batch && !edges.get(prev.id).has(row.id)) {
      edges.get(prev.id).add(row.id);
      incoming.set(row.id, incoming.get(row.id) + 1);
    }
    prev = row;
  }
  const ready = [...incoming.keys()].filter(id => !incoming.get(id)).reverse();
  const order = [];
  while (ready.length) {
    const id = ready.pop();
    order.push(id);
    for (const next of edges.get(id)) {
      incoming.set(next, incoming.get(next) - 1);
      if (!incoming.get(next)) ready.push(next);
    }
  }
  // 微信不提供秒数；顺序冲突时按首次出现的顺序兜底，绝不丢掉构成环的记录。
  return order.length === incoming.size ? order : [...incoming.keys()];
}

export class Library {
  constructor(path) {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    this.db = new DatabaseSync(path);
    chmodSync(path, 0o600);
    this.db.exec(`
      PRAGMA journal_mode=WAL;
      PRAGMA foreign_keys=ON;
      PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS dismissed_guides (name TEXT PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS imports (
        id INTEGER PRIMARY KEY, category INTEGER NOT NULL REFERENCES categories(id),
        digest TEXT NOT NULL, imported_at INTEGER NOT NULL, original BLOB NOT NULL, UNIQUE(category, digest)
      );
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY, category INTEGER NOT NULL REFERENCES categories(id),
        batch INTEGER REFERENCES imports(id), seq INTEGER, sender TEXT, stamp TEXT NOT NULL,
        body TEXT NOT NULL, media TEXT, overlap INTEGER DEFAULT 0, fragment INTEGER UNIQUE
      );
      CREATE INDEX IF NOT EXISTS by_category ON messages(category,stamp DESC,id DESC);
      CREATE INDEX IF NOT EXISTS by_stamp ON messages(stamp DESC,id DESC);
      CREATE INDEX IF NOT EXISTS by_batch ON messages(batch);
    `);
    // 旧版全表唯一约束不能直接移除。原位保留所有编号，让历史来源继续引用删除时的名称。
    const legacyCategories = () =>
      !this.db
        .prepare('PRAGMA table_info(categories)')
        .all()
        .some(c => c.name === 'deleted');
    const categoryIndex =
      'CREATE UNIQUE INDEX IF NOT EXISTS active_category_name ON categories(name) WHERE deleted=0';
    if (legacyCategories()) {
      this.db.exec('PRAGMA foreign_keys=OFF');
      try {
        this.write(() => {
          // 等待写锁期间另一窗口可能已完成升级，不能将其已删除的分组恢复为可用。
          if (!legacyCategories()) return;
          this.db.exec(`
            CREATE TABLE categories_new (
              id INTEGER PRIMARY KEY, name TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0
            );
            INSERT INTO categories_new(id,name) SELECT id,name FROM categories;
            DROP TABLE categories;
            ALTER TABLE categories_new RENAME TO categories;
          `);
          this.db.exec(categoryIndex);
          if (this.db.prepare('PRAGMA foreign_key_check').get())
            throw new UserError('分组关联数据不完整，已取消升级。');
        });
      } finally {
        this.db.exec('PRAGMA foreign_keys=ON');
      }
    } else this.db.exec(categoryIndex);
    // 旧行只建立合并关系，原始消息和 ZIP 均不删除。新批次通过关联表复用已有消息。
    const columns = this.db.prepare('PRAGMA table_info(messages)').all();
    this.write(() => {
      if (!columns.some(c => c.name === 'match_key'))
        this.db.exec(`
        ALTER TABLE messages ADD COLUMN match_key TEXT;
        ALTER TABLE messages ADD COLUMN merged_into INTEGER REFERENCES messages(id);
        ALTER TABLE messages ADD COLUMN position INTEGER NOT NULL DEFAULT 0;`);
      if (!columns.some(c => c.name === 'deleted'))
        this.db.exec(`
        ALTER TABLE messages ADD COLUMN deleted INTEGER NOT NULL DEFAULT 0;`);
      this.db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS by_identity ON messages(category,match_key);
        CREATE INDEX IF NOT EXISTS timeline ON messages(stamp DESC,category DESC,position DESC,id DESC);
        CREATE INDEX IF NOT EXISTS group_timeline ON messages(category,stamp DESC,position DESC,id DESC);
        CREATE TABLE IF NOT EXISTS batch_items (
          batch INTEGER NOT NULL REFERENCES imports(id), seq INTEGER NOT NULL,
          message INTEGER NOT NULL REFERENCES messages(id), PRIMARY KEY(batch,seq)
        );
        CREATE INDEX IF NOT EXISTS item_sources ON batch_items(message,batch);
        CREATE TABLE IF NOT EXISTS images (
          message INTEGER PRIMARY KEY REFERENCES messages(id), offset INTEGER NOT NULL, length INTEGER NOT NULL,
          size INTEGER NOT NULL, method INTEGER NOT NULL, digest TEXT NOT NULL
        );`);
    });
    this.files = new Attachments(this);
    // 只迁入旧库中真正有内容的分组。片段不补造发送人和时间，原表保留供回退。
    const cols = this.db.prepare('PRAGMA table_info(fragments)').all();
    if (cols.length)
      this.write(() => {
        const stamp = cols.some(c => c.name === 'message_date') ? "COALESCE(f.message_date,'')" : "''";
        // 仅未迁入的旧片段需要按原名建组，避免重启后重新建出改名或删除前的分组。
        this.db.exec(`INSERT OR IGNORE INTO categories(name) SELECT DISTINCT group_name FROM fragments f
          WHERE NOT EXISTS(SELECT 1 FROM messages WHERE fragment=f.id);
        INSERT INTO messages(category,body,stamp,fragment)
          SELECT c.id,f.body,${stamp},f.id FROM fragments f JOIN categories c ON c.name=f.group_name AND c.deleted=0
          WHERE NOT EXISTS(SELECT 1 FROM messages WHERE fragment=f.id) ORDER BY f.id`);
      });
  }

  // 逐包升级 0.4.0。每批在独立事务中提交，中途退出下次只补尚未完成的批次。
  async upgrade() {
    const pending = this.db
      .prepare(
        `SELECT id,category FROM imports i
      WHERE NOT EXISTS(SELECT 1 FROM batch_items WHERE batch=i.id) ORDER BY id`,
      )
      .all();
    for (const { id, category } of pending) {
      const messages = this.db
        .prepare(
          `SELECT id,seq,sender,stamp,body AS content,media FROM messages
        WHERE batch=? ORDER BY seq`,
        )
        .all(id);
      if (messages.some(m => m.media || /^\[(图片|文件|视频|语音)\]/.test(m.content))) {
        try {
          const { original } = this.db.prepare('SELECT original FROM imports WHERE id=?').get(id);
          const archive = await readArchive(Buffer.from(original));
          for (const row of messages) {
            const source = archive.messages[row.seq - 1];
            if (source?.content === row.content) row.asset = source.asset;
          }
        } catch (error) {
          // 单个损坏的旧包不应阻止打开整个聊天库，仍保留文字。
          if (!(error instanceof UserError)) throw error;
        }
      }
      this.write(() => this.merge(category, id, messages));
    }
    await this.files.upgrade();
  }

  write(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  // 引导偏好随本机库持久化，不依赖 WebView 缓存。
  needsGuide() {
    return !this.db.prepare("SELECT 1 FROM dismissed_guides WHERE name='welcome'").get();
  }

  // 跳过、关闭和完成都算看过；多窗口同时关闭时只记录一次。
  dismissGuide() {
    this.db.exec("INSERT OR IGNORE INTO dismissed_guides(name) VALUES ('welcome')");
  }

  categories() {
    return this.db
      .prepare(
        `SELECT c.id,c.name,COUNT(m.id) AS count FROM categories c
      LEFT JOIN messages m ON m.category=c.id AND m.merged_into IS NULL AND m.deleted=0
      WHERE c.deleted=0 GROUP BY c.id ORDER BY c.id DESC`,
      )
      .all();
  }

  create(name) {
    name = categoryName(name);
    const result = this.db.prepare('INSERT OR IGNORE INTO categories(name) VALUES (?)').run(name);
    if (!result.changes) throw new UserError('已有同名分组，请直接在下拉框中选择。');
    return { id: result.lastInsertRowid, name, count: 0 };
  }

  requireCategory(id) {
    const row = validId(id) && this.db.prepare('SELECT name FROM categories WHERE id=? AND deleted=0').get(id);
    if (!row) {
      throw new UserError('请先选择分组，或点击「新增分组」创建一个。');
    }
    return row;
  }

  // 只改名称，不重建分组；导入去重、原文引用和自动提取规则继续使用同一编号。
  renameCategory({ id, name, previousName }) {
    name = categoryName(name);
    return this.write(() => {
      if (this.requireCategory(id).name !== previousName) throw new UserError('分组已变化，请刷新后再编辑。');
      if (!this.db.prepare('UPDATE OR IGNORE categories SET name=? WHERE id=?').run(name, id).changes)
        throw new UserError('已有同名分组，请换一个名称。');
      return { id, name };
    });
  }

  // 由分组删除事务统一调用。覆盖所有日期及旧版合并副本，附件与引用由消息删除触发器清理。
  removeCategory(id) {
    this.db.prepare('DELETE FROM images WHERE message IN (SELECT id FROM messages WHERE category=?)').run(id);
    this.db
      .prepare("UPDATE messages SET deleted=1,sender=NULL,body='',media=NULL WHERE category=? AND deleted=0")
      .run(id);
    this.db.prepare('UPDATE categories SET deleted=1 WHERE id=?').run(id);
  }

  // 完整校验后再进入事务；原件和全部消息同进同退。不同分组可独立导入同一份原件。
  save(category, raw, { digest, messages, attachments }) {
    return this.write(() => {
      this.requireCategory(category);
      const old = this.db.prepare('SELECT id FROM imports WHERE category=? AND digest=?').get(category, digest);
      if (old) return { batch: old.id, duplicate: true, added: 0 };
      const batch = this.db
        .prepare('INSERT INTO imports(category,digest,imported_at,original) VALUES(?,?,?,?)')
        .run(category, digest, Date.now(), raw).lastInsertRowid;
      const added = this.merge(category, batch, messages);
      return { batch, added, attachments, skipped: messages.length - added };
    });
  }

  // 微信没有消息 ID。同一包里连续发送的相同消息按出现次数区分，跨包按相同序次合并。
  merge(category, batch, messages) {
    // 已删除的消息仍参与匹配和排序，后续重叠转发不会把它重新加回列表。
    const lookup = this.db.prepare('SELECT id FROM messages WHERE category=? AND match_key=?');
    const insert = this.db.prepare(`INSERT INTO messages(category,batch,seq,sender,stamp,body,media,match_key)
      VALUES(?,?,?,?,?,?,?,?)`);
    const reuse = this.db.prepare('UPDATE messages SET match_key=?,merged_into=? WHERE id=?');
    const link = this.db.prepare('INSERT INTO batch_items(batch,seq,message) VALUES(?,?,?)');
    const picture = this.db.prepare(
      'INSERT INTO images(message,offset,length,size,method,digest) VALUES(?,?,?,?,?,?)',
    );
    const occurrences = new Map(),
      minutes = new Set();
    let added = 0;
    messages.forEach(({ id, seq, sender, stamp, content, media, asset }, index) => {
      const number = seq ?? index + 1;
      // 附件以内容识别，防止同名不同图被合并，或同图换名后重复出现。
      const value = asset ? [content.split(']')[0], asset.digest] : content;
      const hash = createHash('sha256')
        .update(JSON.stringify([stamp, sender, value]))
        .digest('hex');
      const occurrence = (occurrences.get(hash) || 0) + 1;
      occurrences.set(hash, occurrence);
      const key = `${hash}:${occurrence}`;
      const existing = lookup.get(category, key)?.id;
      if (id) reuse.run(existing ? null : key, existing ?? null, id);
      const message =
        existing ??
        id ??
        insert.run(category, batch, number, sender, stamp, content, media ?? null, key).lastInsertRowid;
      if (!existing) {
        added++;
        this.files.index(message, content, asset);
        if (asset && content.startsWith('[图片]')) {
          picture.run(message, asset.offset, asset.length, asset.size, asset.method, asset.digest);
        }
      }
      link.run(batch, number, message);
      minutes.add(stamp);
    });
    const related = this.db.prepare(`SELECT m.id,l.batch FROM messages m JOIN batch_items l ON l.message=m.id
      WHERE m.category=? AND m.stamp=? ORDER BY l.batch,l.seq`);
    const rank = this.db.prepare('UPDATE messages SET position=? WHERE id=? AND position<>?');
    for (const stamp of minutes) {
      const rows = related.all(category, stamp);
      if (rows.length > 1) minuteOrder(rows).forEach((id, i) => rank.run(i, id, i));
    }
    return added;
  }

  // 图片请求仅接收消息 ID，压缩包、偏移量和长度均由本地索引决定。
  async image(id) {
    const row =
      validId(id) &&
      this.db
        .prepare(
          `SELECT substr(i.original,p.offset+1,p.length) AS data,p.method,p.size,p.digest
      FROM images p JOIN messages m ON m.id=p.message JOIN imports i ON i.id=m.batch
      WHERE p.message=? AND m.deleted=0 AND m.merged_into IS NULL`,
        )
        .get(id);
    if (!row) throw new UserError('这张图片已删除或未随聊天记录导入，请在微信中查看原图。');
    return decodeImage(row);
  }

  // 清除主消息及旧版合并副本的内容。保留批次、片段关联和排序位置，避免迁移重建或翻页漏项。
  deleteMessage(id) {
    if (!validId(id)) throw new UserError('请选择要删除的消息。');
    return this.deleteMessages([id]);
  }

  // 全部编号先在同一事务中核验，避免批量请求只删除其中一部分。
  deleteMessages(ids) {
    if (
      !Array.isArray(ids) ||
      ids.length < 1 ||
      ids.length > 100 ||
      ids.some(id => !validId(id)) ||
      new Set(ids).size !== ids.length
    ) {
      throw new UserError('请选择 1 到 100 条不同的有效聊天记录。');
    }
    return this.write(() => {
      const find = this.db.prepare('SELECT category FROM messages WHERE id=? AND merged_into IS NULL AND deleted=0');
      const update = this.db.prepare(
        `UPDATE messages SET deleted=1, sender=NULL, body='', media=NULL
        WHERE category=? AND (id=? OR merged_into=?)`,
      );
      const removeImage = this.db.prepare('DELETE FROM images WHERE message=?');
      for (const id of ids) {
        if (!find.get(id)) throw new UserError('所选聊天记录中有已删除或不存在的记录，请刷新列表后重试。');
      }
      for (const id of ids) {
        const { category } = find.get(id);
        update.run(category, id, id);
        removeImage.run(id);
      }
      return { categories: this.categories() };
    });
  }

  // 面板使用页码；只读工具继续使用消息游标，两者共用筛选条件与稳定排序。
  query({ category, group, keyword = '', startDate, endDate, page, before = null, limit = 50, batch } = {}) {
    if (typeof keyword !== 'string' || keyword.length > 500) throw new UserError('搜索内容最多 500 个字符。');
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new UserError('每次可查看 1 到 100 条记录。');
    if (page != null && (!validId(page) || before != null)) throw new UserError('页码无效，请重新选择。');
    const conditions = ['m.merged_into IS NULL', 'm.deleted=0'],
      params = [];
    conditions.push(dateFilter('m.stamp', startDate, endDate, params));
    if (category != null) {
      this.requireCategory(category);
      conditions.push('m.category=?');
      params.push(category);
    }
    if (group) {
      if (typeof group !== 'string') throw new UserError('请使用分组名称查询。');
      conditions.push('c.name=?');
      params.push(group);
    }
    // 查看某次导入时按该批次的序号返回，即使消息首次出现在另一批。
    let sourceJoin = '';
    if (batch != null) {
      if (!validId(batch)) throw new UserError('请选择有效的导入记录。');
      sourceJoin = 'JOIN batch_items source ON source.message=m.id AND source.batch=?';
      params.unshift(batch);
    }
    if (keyword.trim()) {
      conditions.push('(instr(m.body,?)>0 OR instr(m.sender,?)>0)');
      params.push(keyword.trim(), keyword.trim());
    }
    if (before != null) {
      if (!validId(before)) throw new UserError('请重新搜索后再加载更多记录。');
      conditions.push(
        '(m.stamp,m.category,m.position,m.id)<(SELECT stamp,category,position,id FROM messages WHERE id=?)',
      );
      params.push(before);
    }
    const source = `FROM messages m JOIN categories c ON c.id=m.category ${sourceJoin} WHERE ${conditions.join(' AND ')}`;
    const select = `SELECT m.id,m.sender,m.stamp,m.body,m.media,${sourceJoin ? 'source.batch,source.seq' : 'm.batch,m.seq'},EXISTS(SELECT 1 FROM images p WHERE p.message=m.id) AS picture,m.fragment,c.name AS groupName
      ${source} ORDER BY m.stamp DESC,m.category DESC,m.position DESC,m.id DESC`;
    if (page != null) {
      const { total } = this.db.prepare(`SELECT COUNT(*) AS total ${source}`).get(...params);
      // 末页最后一条被删除后，直接返回新的最后一页。
      const current = Math.min(page, Math.max(1, Math.ceil(total / limit)));
      const items = this.db.prepare(`${select} LIMIT ? OFFSET ?`).all(...params, limit, (current - 1) * limit);
      return { items: items.map(row => this.files.describe(row)), page: current, total };
    }
    const rows = this.db.prepare(`${select} LIMIT ?`).all(...params, limit + 1);
    const items = rows.slice(0, limit);
    return { items, next: rows.length > limit ? items.at(-1).id : null };
  }

  close() {
    this.db.close();
  }
}
