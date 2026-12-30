/** 信息库：主题规则、原文关系和已处理标记与聊天记录共用本机 SQLite。 */
import { createHash } from 'node:crypto';
// 只对有原件且支持提取正文的附件统计待处理量。
import { readable } from './attachments.mjs';
import { dateFilter } from './library.mjs';
import { validateFields } from './intelligence.mjs';
import { UserError } from './errors.mjs';
// 从本次匹配的原文中列出可选链接，不触发访问。
import { discover, maxSelected } from './pages.mjs';
// 收藏、人工修改、来源归并及旧库迁移。
import { upgrade, unpack, editInfo, mergeInfo, ignorePair, suggestions } from './organize.mjs';

function id(value) {
  if (!Number.isSafeInteger(value) || value < 1) throw new UserError('请选择有效的记录。');
  return value;
}

export function description({ name, prompt }) {
  if (typeof name !== 'string' || !name.trim() || name.length > 50 || /[\u0000-\u001f]/.test(name))
    throw new UserError('请输入专题名称，最多 50 个字。');
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 2000)
    throw new UserError('请描述要提取的信息，最多 2000 个字。');
  return { name: name.trim().normalize('NFC'), prompt: prompt.trim() };
}

export class Topics {
  constructor(library) {
    this.library = library;
    this.db = library.db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, prompt TEXT NOT NULL,
        fields TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1
      );
      CREATE TABLE IF NOT EXISTS processed (
        topic INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
        message INTEGER NOT NULL REFERENCES messages(id), PRIMARY KEY(topic,message)
      );
      CREATE TABLE IF NOT EXISTS insights (
        id INTEGER PRIMARY KEY AUTOINCREMENT, topic INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
        publisher INTEGER NOT NULL REFERENCES messages(id), title TEXT NOT NULL, summary TEXT NOT NULL,
        fields TEXT NOT NULL, extracted INTEGER NOT NULL, UNIQUE(topic,publisher,title)
      );
      CREATE TABLE IF NOT EXISTS insight_sources (
        info INTEGER NOT NULL REFERENCES insights(id) ON DELETE CASCADE,
        message INTEGER NOT NULL REFERENCES messages(id), PRIMARY KEY(info,message)
      );
      CREATE INDEX IF NOT EXISTS insight_refs ON insight_sources(message);
      CREATE TABLE IF NOT EXISTS insight_pages (
        info INTEGER NOT NULL, message INTEGER NOT NULL, url TEXT NOT NULL, excerpt TEXT NOT NULL,
        PRIMARY KEY(info,message,url),
        FOREIGN KEY(info,message) REFERENCES insight_sources(info,message) ON DELETE CASCADE
      );
      CREATE TRIGGER IF NOT EXISTS clear_message_pages AFTER UPDATE OF deleted ON messages
        WHEN NEW.deleted=1 BEGIN DELETE FROM insight_pages WHERE message=NEW.id; END;
    `);
    library.write(() => upgrade(this.db));
  }

  // 升级后判断是否有使用记录，无需为首次引导统计每个专题的结果数。
  hasAny() {
    return !!this.db.prepare('SELECT 1 FROM topics LIMIT 1').get();
  }

  list() {
    const rules = this.db.prepare('SELECT category,model,images,documents FROM auto_rules WHERE topic=?');
    return this.db
      .prepare(
        `SELECT t.*, COUNT(i.id) AS count FROM topics t LEFT JOIN visible_insights i ON i.topic=t.id
      GROUP BY t.id ORDER BY t.id DESC`,
      )
      .all()
      .map(t => ({ ...t, fields: JSON.parse(t.fields), auto: rules.all(t.id) }));
  }

  get(topic) {
    const row = this.db.prepare('SELECT * FROM topics WHERE id=?').get(id(topic));
    if (!row) throw new UserError('没有找到这个专题，请刷新列表。');
    return { ...row, fields: JSON.parse(row.fields) };
  }

  save(input) {
    const { name, prompt } = description(input);
    const fields = JSON.stringify(validateFields(input.fields));
    return this.library.write(() => {
      const old = input.topic == null ? null : this.get(input.topic);
      const other = this.db.prepare('SELECT id FROM topics WHERE name=?').get(name);
      if (other && other.id !== old?.id) throw new UserError('已有同名专题，请换一个名称。');
      if (!old)
        return {
          id: this.db.prepare('INSERT INTO topics(name,prompt,fields) VALUES(?,?,?)').run(name, prompt, fields)
            .lastInsertRowid,
        };
      if (input.revision !== old.revision) throw new UserError('专题已被修改，请重新打开后再保存。');
      // 已有信息保留当时的字段快照，改规则后允许重新分析旧消息。
      if (old.prompt !== prompt || JSON.stringify(old.fields) !== fields)
        this.db.prepare('DELETE FROM processed WHERE topic=?').run(old.id);
      this.db
        .prepare('UPDATE topics SET name=?,prompt=?,fields=?,revision=revision+1 WHERE id=?')
        .run(name, prompt, fields, old.id);
      return { id: old.id };
    });
  }

  // 将自动处理权限绑定到用户看到的模型和分组，空分组列表始终允许关闭。
  saveAuto({ topic, revision, groups, images, documents = false, model }, active) {
    return this.library.write(() => {
      const rule = this.get(topic);
      if (rule.revision !== revision) throw new UserError('专题设置已变化，请刷新后重新配置。');
      if (!Array.isArray(groups) || typeof images !== 'boolean' || typeof documents !== 'boolean')
        throw new UserError('请重新选择自动提取的分组。');
      if (groups.length && (!active || model !== active))
        throw new UserError('所选模型不可用，请重新选择自动提取的模型。');
      this.db.prepare('DELETE FROM auto_rules WHERE topic=?').run(topic);
      const insert = this.db.prepare(
        'INSERT INTO auto_rules(topic,category,model,images,documents) VALUES(?,?,?,?,?)',
      );
      for (const category of new Set(groups)) {
        this.library.requireCategory(category);
        insert.run(topic, category, active, Number(images), Number(documents));
      }
      this.db.prepare('UPDATE topics SET revision=revision+1 WHERE id=?').run(topic);
      return { id: topic };
    });
  }

  // 删除覆盖全部日期。记录最新消息编号和规则版本，防止确认期间新增的记录或规则被一并删除。
  categoryImpact(category) {
    const { name } = this.library.requireCategory(category);
    const { count, latest } = this.db
      .prepare(
        'SELECT COUNT(*) AS count,MAX(id) AS latest FROM messages WHERE category=? AND deleted=0 AND merged_into IS NULL',
      )
      .get(category);
    const rules = this.db
      .prepare(
        `SELECT t.id,t.name,t.revision FROM auto_rules r JOIN topics t ON t.id=r.topic
        WHERE r.category=? ORDER BY t.id`,
      )
      .all(category);
    const signature = createHash('sha256')
      .update(JSON.stringify([category, name, count, latest, rules]))
      .digest('hex');
    return { id: category, name, count, topics: rules.map(r => r.name), signature };
  }

  // 仅解除当前来源。专题版本同步递增，防止其他窗口用旧表单覆盖剩余规则。
  deleteCategory({ id, signature }) {
    return this.library.write(() => {
      if (this.categoryImpact(id).signature !== signature)
        throw new UserError('分组、聊天记录或自动提取设置已变化，请重新确认删除。');
      this.db
        .prepare(
          'UPDATE topics SET revision=revision+1 WHERE id IN (SELECT topic FROM auto_rules WHERE category=?)',
        )
        .run(id);
      this.db.prepare('DELETE FROM auto_rules WHERE category=?').run(id);
      this.library.removeCategory(id);
      return { removed: true };
    });
  }

  // 专题与单条信息使用独立删除入口，防止记录编号缺失时误删整个专题。
  deleteTopic(topic) {
    if (!this.db.prepare('DELETE FROM topics WHERE id=?').run(id(topic)).changes)
      throw new UserError('专题已删除，请刷新列表。');
    return { removed: true };
  }

  deleteInfo(topic, info) {
    const result = this.db
      .prepare('DELETE FROM insights WHERE topic=? AND id=? AND merged_into IS NULL')
      .run(id(topic), id(info));
    if (!result.changes) throw new UserError('信息已删除，请刷新列表。');
    return { removed: true };
  }

  // 仅在确认时重新核对原文编号，避免预览后导入、删除或规则变化扩大实际发送范围。
  plan(
    { topic, groups, startDate, endDate, redo = false, batch, keyword = '', images = false, documents = false },
    model,
    imported = false,
  ) {
    const rule = this.get(topic);
    if (!Array.isArray(groups) || !groups.length) throw new UserError('请至少选择一个来源分组。');
    if (
      typeof keyword !== 'string' ||
      keyword.length > 500 ||
      typeof redo !== 'boolean' ||
      typeof images !== 'boolean' ||
      typeof documents !== 'boolean'
    )
      throw new UserError('请重新选择提取范围。');
    const params = [topic, JSON.stringify(groups.map(id))];
    const where = [
      'm.deleted=0',
      'm.merged_into IS NULL',
      'm.category IN (SELECT value FROM json_each(?))',
      dateFilter('m.stamp', startDate, endDate, params),
    ];
    if (batch != null) {
      where.push(
        imported ? 'm.batch=?' : 'EXISTS (SELECT 1 FROM batch_items b WHERE b.message=m.id AND b.batch=?)',
      );
      params.push(id(batch));
    }
    if (keyword.trim()) {
      where.push('(instr(m.sender,?)>0 OR instr(m.body,?)>0)');
      params.push(keyword.trim(), keyword.trim());
    }
    const rows = this.db
      .prepare(
        `SELECT m.id,m.category,m.stamp,length(m.body) AS size,p.message AS done,p.vision,p.documents,pic.size AS picture,f.kind AS fileKind,f.size AS fileSize,
      CASE WHEN instr(lower(m.body),'http') THEN m.body ELSE '' END AS linkText
      FROM messages m LEFT JOIN processed p ON p.message=m.id AND p.topic=? LEFT JOIN images pic ON pic.message=m.id LEFT JOIN files f ON f.message=m.id WHERE ${where.join(' AND ')}
      ORDER BY m.category,m.stamp,m.position,m.id`,
      )
      .all(...params);
    const pictures = rows.filter(r => r.picture);
    if (images)
      for (const row of pictures) {
        if (!row.vision) row.done = null;
      }
    const files = rows.filter(row => row.fileKind);
    const candidates = files.filter(row => row.fileSize >= 0 && readable(row.fileKind));
    if (documents)
      for (const row of candidates) {
        if (!row.documents) row.done = null;
        row.readFile = redo || !row.done;
      }
    const pending = rows.filter(r => redo || !r.done).length;
    const { links, truncated, unsupported } = discover(rows);
    const signature = createHash('sha256')
      .update(JSON.stringify([rule.id, rule.revision, model, redo, images, documents, rows, links]))
      .digest('hex');
    return {
      rule,
      rows,
      links,
      preview: {
        total: rows.length,
        pending,
        pictures: pictures.length,
        documents: candidates.length,
        unavailable: files.length - candidates.length,
        pendingFiles: candidates.filter(r => redo || !r.documents).length,
        signature,
        model,
        truncated,
        unsupported,
        maxSelected,
        links: links.map(({ messages, ...entry }) => entry),
      },
    };
  }

  // 读取临时网页摘录时复核其分享消息是否仍可见。
  available(message) {
    return !!this.db
      .prepare('SELECT 1 FROM messages WHERE id=? AND deleted=0 AND merged_into IS NULL')
      .get(message);
  }

  // 读出已选原文，模型运行期间被删除的消息不可再发给模型或写入结果。
  messages(ids) {
    const rows = this.db
      .prepare(
        `SELECT m.id,m.sender,m.stamp,m.body FROM json_each(?) j JOIN messages m ON m.id=j.value
      WHERE m.deleted=0 AND m.merged_into IS NULL ORDER BY j.key`,
      )
      .all(JSON.stringify(ids));
    if (rows.length !== ids.length) throw new UserError('提取范围内的消息已发生变化，请重新选择后继续。');
    return rows;
  }

  // 一批内的所有结果、来源和处理标记一起提交；模型返回空数组也表示本批已判断完毕。
  commit(topic, ids, targets, records, pictures = new Set(), documents = new Set()) {
    return this.library.write(() => {
      this.messages(ids);
      const upsert = this.db
        .prepare(`INSERT INTO insights(topic,publisher,title,summary,fields,extracted) VALUES(?,?,?,?,?,?)
        ON CONFLICT(topic,publisher,title) DO UPDATE SET summary=excluded.summary,fields=excluded.fields,extracted=excluded.extracted,
          revision=revision+1 WHERE insights.edited IS NULL AND insights.merged_into IS NULL RETURNING id`);
      const protectedRow = this.db.prepare(
        'SELECT COALESCE(merged_into,id) AS id FROM insights WHERE topic=? AND publisher=? AND title=?',
      );
      const clear = this.db.prepare('DELETE FROM insight_sources WHERE info=?');
      const link = this.db.prepare('INSERT INTO insight_sources(info,message) VALUES(?,?)');
      const page = this.db.prepare('INSERT INTO insight_pages(info,message,url,excerpt) VALUES(?,?,?,?)');
      const cite = this.db.prepare('INSERT OR IGNORE INTO insight_file_pages(info,message,page) VALUES(?,?,?)');
      const result = [];
      for (const record of records) {
        const written = upsert.get(
          topic,
          record.publisher,
          record.title,
          record.summary,
          JSON.stringify(record.fields),
          Date.now(),
        );
        if (!written) {
          result.push(protectedRow.get(topic, record.publisher, record.title).id);
          continue;
        }
        const { id } = written;
        clear.run(id);
        for (const message of record.sources) link.run(id, message);
        // 仅记录关联原文当次随附的网页摘录，不能让模型自行生成或篡改网址。
        for (const { message, url, text } of record.pages) page.run(id, message, url, text);
        for (const ref of record.filePages ?? []) cite.run(id, ref.message, ref.page);
        result.push(id);
      }
      const mark = this.db.prepare(`INSERT INTO processed(topic,message,vision,documents) VALUES(?,?,?,?)
        ON CONFLICT(topic,message) DO UPDATE SET vision=max(vision,excluded.vision),documents=max(documents,excluded.documents)`);
      for (const message of targets)
        mark.run(topic, message, Number(pictures.has(message)), Number(documents.has(message)));
      return result;
    });
  }

  // 从发布消息联查分组、发布时间和发帖人；联系人等提取字段只用于展示与搜索。
  search(
    { topic, category, keyword = '', startDate, endDate, page = 1, limit = 50, favorite = false, tag = '', ids },
    exporting = false,
  ) {
    if (typeof keyword !== 'string' || keyword.length > 500) throw new UserError('搜索内容最多 500 个字符。');
    if (![20, 50, 100].includes(limit)) throw new UserError('请选择每页条数。');
    const params = [id(topic)];
    const where = ['i.topic=?'];
    // 合并后的日期和分组必须由同一次发布命中，避免混用不同来源的时间与分组。
    const date = dateFilter('b.stamp', startDate, endDate, params);
    if (category != null || date !== '1') {
      where.push(`EXISTS (SELECT 1 FROM insights a JOIN messages b ON a.publisher=b.id
        WHERE (a.id=i.id OR a.merged_into=i.id) AND ${date}${category != null ? ' AND b.category=?' : ''})`);
      if (category != null) params.push(id(category));
    }
    if (typeof tag !== 'string' || tag.length > 24 || typeof favorite !== 'boolean')
      throw new UserError('请重新选择筛选条件。');
    if (favorite) where.push('i.favorite=1');
    if (tag) {
      where.push('EXISTS (SELECT 1 FROM json_each(i.tags) WHERE value=?)');
      params.push(tag);
    }
    if (exporting && !ids?.length) throw new UserError('请先勾选要导出的信息。');
    if (ids != null) {
      if (!Array.isArray(ids) || !ids.length || ids.length > 100) throw new UserError('请选择 1 至 100 条信息。');
      where.push('i.id IN (SELECT value FROM json_each(?))');
      params.push(JSON.stringify(ids.map(id)));
    }
    if (keyword.trim()) {
      where.push(`(instr(i.title,?) OR instr(i.summary,?) OR EXISTS (SELECT 1 FROM insights a JOIN messages b ON a.publisher=b.id
        WHERE (a.id=i.id OR a.merged_into=i.id) AND instr(b.sender,?)) OR EXISTS (SELECT 1 FROM json_each(i.tags) WHERE instr(value,?)) OR EXISTS
        (SELECT 1 FROM json_each(i.fields) f WHERE instr(json_extract(f.value,'$.value'),?)))`);
      params.push(...Array(5).fill(keyword.trim()));
    }
    const from = `FROM visible_insights i JOIN messages m ON m.id=i.publisher JOIN categories c ON c.id=m.category WHERE ${where.join(' AND ')}`;
    const { total } = this.db.prepare(`SELECT COUNT(*) AS total ${from}`).get(...params);
    if (exporting) {
      if (ids && total !== new Set(ids).size) throw new UserError('部分选中信息已经变化，请刷新后重新选择。');
      const size = this.db
        .prepare(`SELECT sum(length(i.fields)+length(i.summary)+length(i.tags)) AS size ${from}`)
        .get(...params).size;
      if (size > 8000000) throw new UserError('要导出的文字较多，请缩小日期范围后分批导出。');
      page = 1;
      limit = 100;
    }
    const current = Math.min(id(page), Math.max(1, Math.ceil(total / limit)));
    const items = this.db
      .prepare(
        `SELECT i.*,m.sender,m.stamp,m.deleted,c.name AS groupName,
      (SELECT COUNT(*) FROM insight_sources s WHERE s.info=i.id) AS sources,
      (SELECT COUNT(*) FROM insight_sources s JOIN files f ON f.message=s.message WHERE s.info=i.id AND f.size>=0) AS fileCount,
      (SELECT COUNT(*) FROM insights a WHERE a.merged_into=i.id) AS merged ${from}
      ORDER BY m.stamp DESC,m.position DESC,i.id DESC LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, (current - 1) * limit);
    const tags = this.db
      .prepare(
        'SELECT DISTINCT j.value FROM visible_insights i,json_each(i.tags) j WHERE i.topic=? ORDER BY j.value',
      )
      .all(topic)
      .map(r => r.value);
    // 主项负责展示，发布记录负责回答谁在何时、何处转发过。
    const publications = this.db.prepare(`SELECT DISTINCT m.id,m.sender,m.deleted,m.stamp,c.name AS groupName
      FROM insights a JOIN messages m ON m.id=a.publisher JOIN categories c ON c.id=m.category
      WHERE a.id=? OR a.merged_into=? ORDER BY m.stamp,m.id`);
    return {
      total,
      page: current,
      items: items.map(row => ({ ...unpack(row), posts: row.merged ? publications.all(row.id, row.id) : [] })),
      tags,
    };
  }

  organize(input) {
    if (input.action === 'similar') {
      const topic = id(input.topic);
      const pairs = suggestions(this.db, topic);
      const ids = [...new Set(pairs.flat())];
      return { pairs, items: ids.length ? this.search({ topic, ids, limit: 100 }).items : [] };
    }
    return this.library.write(() => {
      if (input.action === 'ignorePair' || input.action === 'restorePair') return ignorePair(this.db, input);
      if (input.action === 'mergeInfo') return mergeInfo(this.db, input);
      return editInfo(this.db, input);
    });
  }

  // 仅展开同组前后各两条消息，按时间线组合重叠窗口。已删除原文只保留占位。
  sources(info, context) {
    const source = this.db
      .prepare(
        `SELECT m.id,m.category,m.stamp,m.position,m.sender,m.body,m.deleted,
      EXISTS(SELECT 1 FROM images WHERE message=m.id) AS picture,(SELECT name FROM categories WHERE id=m.category) AS groupName FROM messages m
      JOIN insight_sources s ON s.message=m.id WHERE s.info=? ORDER BY m.stamp,m.position,m.id`,
      )
      .all(id(info));
    if (!source.length) throw new UserError('未找到关联信息，请刷新列表。');
    const rows = new Map();
    if (context) {
      for (const [op, dir] of [
        ['<', 'DESC'],
        ['>', 'ASC'],
      ]) {
        const query = this.db
          .prepare(`SELECT id,stamp,position,sender,body,(SELECT name FROM categories WHERE id=messages.category) AS groupName FROM messages WHERE category=? AND deleted=0 AND merged_into IS NULL
          AND (stamp,position,id) ${op} (?,?,?) ORDER BY stamp ${dir},position ${dir},id ${dir} LIMIT 2`);
        for (const m of source) {
          for (const row of query.all(m.category, m.stamp, m.position, m.id)) rows.set(row.id, row);
        }
      }
    }
    const pages = this.db.prepare('SELECT url,excerpt FROM insight_pages WHERE info=? AND message=?');
    for (const m of source) rows.set(m.id, { ...m, source: true, pages: m.deleted ? [] : pages.all(info, m.id) });
    const references = this.db.prepare(
      'SELECT page FROM insight_file_pages WHERE info=? AND message=? ORDER BY page',
    );
    for (const row of rows.values()) {
      this.library.files.describe(row);
      if (row.file && row.source) row.file.pages = references.all(info, row.id).map(p => p.page);
    }
    return [...rows.values()].sort(
      (a, b) => a.stamp.localeCompare(b.stamp) || a.position - b.position || a.id - b.id,
    );
  }
}
