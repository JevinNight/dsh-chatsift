/** 附件只索引原 ZIP 中的片段。查询列表不解压，下载与阅读时再次确认消息仍然可见。 */
import { attachmentName, decodeAttachment, readArchive } from './archive.mjs';
import { UserError } from './errors.mjs';

const formats = new Map([
  ['pdf', 'pdf'],
  ['docx', 'docx'],
  ['xlsx', 'xlsx'],
  ['pptx', 'pptx'],
  ...['txt', 'csv', 'tsv', 'md', 'json', 'log'].map(ext => [ext, 'text']),
  ...['jpeg', 'jpg', 'png', 'gif', 'webp'].map(ext => [ext, 'image']),
  ...['mp3', 'wav', 'm4a', 'mp4', 'webm', 'mov'].map(ext => [ext, 'media']),
]);

export function fileKind(name) {
  return formats.get(name.split('.').pop().toLowerCase()) ?? 'other';
}
export function readable(kind) {
  return ['pdf', 'docx', 'xlsx', 'pptx', 'text'].includes(kind);
}

export class Attachments {
  constructor(library) {
    this.library = library;
    this.db = library.db;
    this.db.exec(`CREATE TABLE IF NOT EXISTS files (
      message INTEGER PRIMARY KEY REFERENCES messages(id),name TEXT NOT NULL,kind TEXT NOT NULL,
      offset INTEGER NOT NULL,length INTEGER NOT NULL,size INTEGER NOT NULL,method INTEGER NOT NULL,digest TEXT NOT NULL);
      CREATE TRIGGER IF NOT EXISTS delete_message_file AFTER UPDATE OF deleted ON messages
        WHEN NEW.deleted=1 BEGIN DELETE FROM files WHERE message=NEW.id; END;`);
    this.insert = this.db.prepare(
      `INSERT OR IGNORE INTO files(message,name,kind,offset,length,size,method,digest) VALUES(?,?,?,?,?,?,?,?)`,
    );
    this.lookup = this.db.prepare('SELECT name,kind,size FROM files WHERE message=?');
  }
  // 旧包中的缺失附件也保留占位，避免每次启动都重新解压同一份 ZIP。
  index(message, content, asset) {
    const name = attachmentName(content);
    if (!name) return;
    this.insert.run(
      message,
      name,
      fileKind(name),
      asset?.offset ?? 0,
      asset?.length ?? 0,
      asset?.size ?? -1,
      asset?.method ?? 0,
      asset?.digest ?? '',
    );
  }
  async upgrade() {
    const pending = this.db
      .prepare(
        `SELECT m.id,m.batch,m.seq,m.body FROM messages m
      WHERE m.batch IS NOT NULL AND m.deleted=0 AND m.merged_into IS NULL AND
      (m.body LIKE '[文件]%' OR m.body LIKE '[视频]%' OR m.body LIKE '[语音]%')
      AND NOT EXISTS(SELECT 1 FROM files f WHERE f.message=m.id) ORDER BY m.batch`,
      )
      .all();
    // 一个原包只解析一次，保留消息、来源、去重键和提取结果的既有编号。
    for (const [batch, rows] of Map.groupBy(pending, r => r.batch)) {
      let messages = [];
      try {
        const { original } = this.db.prepare('SELECT original FROM imports WHERE id=?').get(batch);
        messages = (await readArchive(Buffer.from(original))).messages;
      } catch (error) {
        if (!(error instanceof UserError)) throw error;
      }
      this.library.write(() => {
        for (const row of rows) {
          const source = messages[row.seq - 1];
          if (this.available(row.id))
            this.index(row.id, row.body, source?.content === row.body ? source.asset : null);
        }
      });
    }
  }
  available(id) {
    return this.db.prepare('SELECT 1 FROM messages WHERE id=? AND deleted=0 AND merged_into IS NULL').get(id);
  }
  describe(row) {
    if (!row.deleted && attachmentName(row.body)) row.file = this.lookup.get(row.id);
    return row;
  }
  async load(id) {
    const data =
      Number.isSafeInteger(id) &&
      this.db
        .prepare(
          `SELECT f.name,f.kind,f.method,f.size,f.digest,
      substr(i.original,f.offset+1,f.length) AS data FROM files f JOIN messages m ON m.id=f.message
      JOIN imports i ON i.id=m.batch WHERE f.message=? AND m.deleted=0 AND m.merged_into IS NULL AND f.size>=0`,
        )
        .get(id);
    if (!data) throw new UserError('附件未随原包导入或原文已删除，无法读取。');
    const bytes = await decodeAttachment(data);
    if (!this.available(id)) throw new UserError('原文已删除，无法读取附件。');
    return { name: data.name, kind: data.kind, bytes };
  }
}
