/** 信息库人工整理：独立保存展示标题、收藏及标签；保留原始去重键和每次发布的证据。 */
import { UserError } from './errors.mjs';

// 旧库原位增加可选字段，默认行为与原来的纯文本提取一致。
export function upgrade(db) {
  const columns = db
    .prepare('PRAGMA table_info(insights)')
    .all()
    .map(c => c.name);
  for (const [name, type] of Object.entries({
    favorite: 'INTEGER NOT NULL DEFAULT 0',
    tags: `TEXT NOT NULL DEFAULT '[]'`,
    display_title: 'TEXT',
    edited: 'INTEGER',
    revision: 'INTEGER NOT NULL DEFAULT 1',
    merged_into: 'INTEGER REFERENCES insights(id) ON DELETE CASCADE',
  })) {
    if (!columns.includes(name)) db.exec(`ALTER TABLE insights ADD COLUMN ${name} ${type}`);
  }
  if (
    !db
      .prepare('PRAGMA table_info(processed)')
      .all()
      .some(c => c.name === 'vision')
  )
    db.exec('ALTER TABLE processed ADD COLUMN vision INTEGER NOT NULL DEFAULT 0');
  db.exec(`CREATE INDEX IF NOT EXISTS merged_insights ON insights(merged_into);
    CREATE TABLE IF NOT EXISTS ignored_pairs (
      first_id INTEGER NOT NULL REFERENCES insights(id) ON DELETE CASCADE,
      second_id INTEGER NOT NULL REFERENCES insights(id) ON DELETE CASCADE,
      CHECK(first_id < second_id), PRIMARY KEY(first_id, second_id));
    CREATE INDEX IF NOT EXISTS ignored_second ON ignored_pairs(second_id);
    CREATE TABLE IF NOT EXISTS auto_rules (
      topic INTEGER REFERENCES topics(id) ON DELETE CASCADE, category INTEGER REFERENCES categories(id),
      model TEXT NOT NULL, images INTEGER NOT NULL, PRIMARY KEY(topic,category));
    CREATE VIEW IF NOT EXISTS visible_insights AS SELECT id,topic,publisher,COALESCE(display_title,title) AS title,
      summary,fields,extracted,favorite,tags,edited,revision FROM insights WHERE merged_into IS NULL`);
  // 旧版的“处理过文字”不等于读过文件。已保存的自动规则一律保持默认不读文件。
  for (const table of ['processed', 'auto_rules']) {
    if (
      !db
        .prepare(`PRAGMA table_info(${table})`)
        .all()
        .some(c => c.name === 'documents')
    )
      db.exec(`ALTER TABLE ${table} ADD COLUMN documents INTEGER NOT NULL DEFAULT 0`);
  }
  db.exec(`CREATE TABLE IF NOT EXISTS insight_file_pages (
    info INTEGER NOT NULL,message INTEGER NOT NULL,page INTEGER NOT NULL,
    PRIMARY KEY(info,message,page),FOREIGN KEY(info,message) REFERENCES insight_sources(info,message) ON DELETE CASCADE);
    CREATE TRIGGER IF NOT EXISTS forget_file_pages AFTER UPDATE OF deleted ON messages
      WHEN NEW.deleted=1 BEGIN DELETE FROM insight_file_pages WHERE message=NEW.id; END;`);
}

export function unpack(row) {
  return { ...row, favorite: !!row.favorite, tags: JSON.parse(row.tags), fields: JSON.parse(row.fields) };
}

// 更新时拒绝过期表单，避免覆盖另一窗口的修改或新提取的字段。
function current(db, topic, id, revision) {
  if (![topic, id, revision].every(Number.isSafeInteger)) throw new UserError('请选择需要整理的信息。');
  const row = db
    .prepare('SELECT * FROM visible_insights WHERE topic=? AND id=? AND revision=?')
    .get(topic, id, revision);
  if (!row) throw new UserError('这条信息已变化，请刷新后重新打开。');
  return unpack(row);
}

function value(text, max) {
  if (typeof text !== 'string' || text.length > max || text.includes('\0'))
    throw new UserError(`请检查输入内容，单项最多 ${max} 个字符。`);
  return text.trim();
}
function tagsOf(tags) {
  if (!Array.isArray(tags)) throw new UserError('请检查标签格式。');
  const result = [...new Set(tags.map(tag => value(tag, 24).normalize('NFC')).filter(Boolean))];
  if (result.length > 30 || result.some(s => /[,，\r\n]/.test(s)))
    throw new UserError('最多 30 个标签，请用逗号分隔。');
  return JSON.stringify(result);
}

export function editInfo(db, input) {
  const { topic, info, revision, favorite } = input;
  const row = current(db, topic, info, revision);
  if (input.action === 'favorite') {
    if (typeof favorite !== 'boolean') throw new UserError('请选择收藏状态。');
    db.prepare('UPDATE insights SET favorite=?,revision=revision+1 WHERE id=?').run(Number(favorite), info);
  } else {
    const title = value(input.title, 160),
      summary = value(input.summary, 1000),
      tags = tagsOf(input.tags);
    if (!title || !summary || !Array.isArray(input.values) || input.values.length !== row.fields.length)
      throw new UserError('请填写标题、摘要并检查字段。');
    const fields = row.fields.map((f, i) => ({ ...f, value: value(input.values[i] ?? '', 4000) || null }));
    const changed =
      title !== row.title || summary !== row.summary || JSON.stringify(fields) !== JSON.stringify(row.fields);
    db.prepare(
      `UPDATE insights SET display_title=?,summary=?,fields=?,tags=?,edited=?,revision=revision+1 WHERE id=?`,
    ).run(
      changed || row.edited ? title : null,
      summary,
      JSON.stringify(fields),
      tags,
      changed ? Date.now() : row.edited,
      info,
    );
  }
  return current(db, topic, info, revision + 1);
}

// 标题近似度采用相邻双字重叠比例。至少一个候选键相同才比较，避免全库两两比对。
function normalize(text) {
  return (
    text
      ?.normalize('NFKC')
      .toLowerCase()
      .replace(/[\s\p{P}]/gu, '') ?? ''
  );
}
function pairs(text) {
  return new Set(Array.from(text.slice(1), (_, i) => text.slice(i, i + 2)));
}
function score(a, b) {
  const common = [...a.pairs].filter(s => b.pairs.has(s)).length;
  const title = a.title === b.title && a.title ? 1 : (2 * common) / (a.pairs.size + b.pairs.size || 1);
  const fields = [...a.keys].filter(k => b.keys.has(k)).length;
  return title >= 0.75 || fields >= 2 || (fields && title >= 0.4) ? title + Math.min(4, fields) * 0.3 : 0;
}

// 相似仅作为建议，跨分组和不同发布人也可比较，未经确认不会删除或合并。
export function suggestions(db, topic) {
  // 在选取最相似项之前排除已忽略的组合，让同一条信息仍能匹配其他候选。
  const ignored = new Set();
  for (const pair of db
    .prepare(
      `SELECT first_id,second_id FROM ignored_pairs p
    JOIN visible_insights i ON i.id=p.first_id WHERE i.topic=?`,
    )
    .iterate(topic)) {
    ignored.add(`${pair.first_id}:${pair.second_id}`);
  }
  const index = new Map(),
    results = [];
  for (const row of db
    .prepare('SELECT id,title,fields FROM visible_insights WHERE topic=? ORDER BY id DESC')
    .iterate(topic)) {
    const title = normalize(row.title);
    const keys = new Set(
      JSON.parse(row.fields)
        .filter(f => f.value)
        .map(f => `${f.name}:${normalize(f.value)}`),
    );
    const item = { id: row.id, title, keys, pairs: pairs(title) };
    const candidates = new Set();
    for (const key of [
      `t:${title}`,
      ...[...keys].map(k => 'f:' + k),
      ...[...item.pairs].slice(0, 6).map(k => 'p:' + k),
    ]) {
      const bucket = index.get(key) ?? [];
      for (const other of bucket) candidates.add(other);
      bucket.push(item);
      if (bucket.length > 8) bucket.shift();
      index.set(key, bucket);
    }
    let best = 0,
      match;
    for (const other of candidates) {
      // 记录按 id 降序遍历，当前 id 总是较小的一端。
      if (ignored.has(`${item.id}:${other.id}`)) continue;
      const points = score(item, other);
      if (points > best) {
        best = points;
        match = other.id;
      }
    }
    if (best) results.push({ ids: [match, row.id], score: best });
  }
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map(r => r.ids);
}

// 合并、忽略和撤销均核对专题、可见性和版本，避免对过期对比结果操作。
function checkedPair(db, { topic, records }) {
  if (!Array.isArray(records) || records.length !== 2 || records[0]?.id === records[1]?.id)
    throw new UserError('请选择同一专题下的两条不同信息。');
  return records.map(r => current(db, topic, r?.id, r?.revision));
}

// 只记录两个信息 ID 的无序组合，不改写任何一条信息。删除信息时由外键清理。
export function ignorePair(db, input) {
  const ids = checkedPair(db, input)
    .map(row => row.id)
    .sort((a, b) => a - b);
  const sql =
    input.action === 'restorePair'
      ? 'DELETE FROM ignored_pairs WHERE first_id=? AND second_id=?'
      : 'INSERT OR IGNORE INTO ignored_pairs(first_id,second_id) VALUES(?,?)';
  db.prepare(sql).run(...ids);
  return { ok: true };
}

// 主记录保留冲突值，辅记录补空；保留两份来源、网页摘录、原发布人及副本快照供回查。
export function mergeInfo(db, input) {
  const [main, other] = checkedPair(db, input);
  const fields = new Map(main.fields.map(f => [f.name, f]));
  for (const field of other.fields) if (!fields.get(field.name)?.value) fields.set(field.name, field);
  if (fields.size > 32) throw new UserError('两条信息的字段差异过大，请分别保留。');
  const tags = tagsOf([...main.tags, ...other.tags]);
  db.prepare(`INSERT OR IGNORE INTO insight_sources SELECT ?,message FROM insight_sources WHERE info=?`).run(
    main.id,
    other.id,
  );
  db.prepare(
    `INSERT OR IGNORE INTO insight_pages SELECT ?,message,url,excerpt FROM insight_pages WHERE info=?`,
  ).run(main.id, other.id);
  db.prepare(
    'INSERT OR IGNORE INTO insight_file_pages SELECT ?,message,page FROM insight_file_pages WHERE info=?',
  ).run(main.id, other.id);
  db.prepare(`UPDATE insights SET merged_into=? WHERE id=? OR merged_into=?`).run(main.id, other.id, other.id);
  db.prepare(`UPDATE insights SET fields=?,tags=?,favorite=?,edited=?,revision=revision+1 WHERE id=?`).run(
    JSON.stringify([...fields.values()]),
    tags,
    Number(main.favorite || other.favorite),
    Date.now(),
    main.id,
  );
  return { id: main.id };
}
