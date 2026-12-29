/** 文件全链路回归：只用虚构附件、临时数据库和离线模型。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { zip } from '../lib/zip.mjs';
import { Library } from '../lib/library.mjs';
import { createApi } from '../lib/api.mjs';

// 真实的两页 PDF，正文只出现在文件内部，用页码与原件字节核对预览和提取。
function pdf(mode) {
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>'];
  for (const line of ['Weekend Guide', 'Sunday 10:30']) {
    const body =
      mode === 'blank'
        ? '10 10 40 40 re f'
        : mode === 'long'
          ? `BT /F1 4 Tf 5 210 Td 5 TL ${`(${'a'.repeat(130)}) Tj T* `.repeat(38)}ET`
          : `BT /F1 22 Tf 20 150 Td (${line}) Tj ET`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 320 220] /Contents ${objects.length + 2} 0 R /Resources << /Font << /F1 7 0 R >> >> >>`,
      `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
    );
  }
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  let result = '%PDF-1.4\n';
  const offsets = [];
  for (const [n, obj] of objects.entries()) {
    offsets.push(result.length);
    result += `${n + 1} 0 obj\n${obj}\nendobj\n`;
  }
  const start = result.length;
  result +=
    `xref\n0 8\n0000000000 65535 f \n` + offsets.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('');
  return Buffer.from(result + `trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
}
function archive(files) {
  const entries = {};
  const messages = Object.entries(files).map(([name, bytes], i) => {
    if (bytes != null) entries['聊天记录内的图片、视频和文件/' + name] = bytes;
    return `小林\n2026年12月1日 16:${10 + i}\n[文件] ${name}`;
  });
  return zip({ '聊天记录.txt': messages.join('\n\n'), ...entries });
}
async function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'chatsift-files-'));
  const path = join(dir, 'db');
  let library = new Library(path),
    api;
  const calls = [];
  const model = {
    name: '本机模拟',
    async *stream(options) {
      const { messages } = JSON.parse(options.messages[0].content[0].text);
      calls.push(messages);
      const records = messages
        .filter(m => m.document)
        .map(m => ({
          publisher: m.id,
          sources: [m.id],
          title: m.document.name,
          summary: '行程',
          values: ['周日'],
          filePages: [2, 999],
        }));
      yield { type: 'text-delta', text: JSON.stringify({ records }) };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
  const connect = () => createApi(library, () => model);
  api = connect();
  t.after(() => {
    api.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const group = library.create('活动群').id;
  const send = input =>
    api.fetch(
      new Request('http://offline/api/dsh-chatsift?category=' + group, {
        method: 'POST',
        headers: { 'Content-Type': Buffer.isBuffer(input) ? 'application/zip' : 'application/json' },
        body: Buffer.isBuffer(input) ? input : JSON.stringify(input),
      }),
    );
  const call = async (action, input = {}) => (await send({ action, ...input })).json();
  const { id: topic } = await call('saveTopic', {
    name: '行程',
    prompt: '整理活动',
    fields: [{ name: '时间', type: 'text' }],
  });
  const scope = { topic, groups: [group] };
  const wait = async () => {
    for (let i = 0; i < 500; i++) {
      const { job } = await call('progress');
      if (job?.state !== 'running') return job;
      await delay(20);
    }
    throw new Error('离线任务超时');
  };
  return {
    get library() {
      return library;
    },
    get api() {
      return api;
    },
    send,
    call,
    calls,
    scope,
    wait,
    async run(documents) {
      const plan = await call('preview', { ...scope, documents });
      const job = await call('start', { ...scope, documents, signature: plan.signature });
      assert.ok(job.id, job.error);
      return wait();
    },
    async reopen() {
      api.close();
      library = new Library(path);
      await library.upgrade();
      api = connect();
    },
  };
}

test('PDF 原件下载、逐页预览、旧消息补提、信息库页码、删除后不可再读', async t => {
  const s = await setup(t);
  const original = pdf();
  const raw = archive({ '周末.pdf': original });
  assert.equal((await (await s.send(raw)).json()).added, 1);
  const [row] = (await s.call('query', { page: 1 })).items;
  const { id } = row;
  assert.equal(row.file.size, original.length);
  assert.throws(() => s.api.read({ action: 'fileDownload', id }));
  const download = await s.send({ action: 'fileDownload', id });
  assert.equal(download.headers.get('Content-Type'), 'application/octet-stream');
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), original);
  const preview = await s.call('filePreview', { id, page: 2 });
  assert.equal(preview.total, 2, preview.error);
  assert.match(preview.text, /Sunday 10:30/);
  assert.match(preview.image, /^iVBOR/);
  assert.ok((await s.call('filePreview', { id, page: 3 })).error);
  assert.equal((await s.run(false)).state, 'complete');
  assert.ok(!s.calls[0][0].document);
  const plan = await s.call('preview', s.scope);
  assert.equal(plan.pending, 0);
  assert.equal(plan.pendingFiles, 1);
  assert.ok((await s.call('start', { ...s.scope, documents: true, signature: plan.signature })).error);
  const job = await s.run(true);
  assert.equal(job.state, 'complete', job.error);
  assert.equal(job.done, 1);
  assert.equal(s.calls[1][0].document.parts[1].page, 2);
  assert.equal((await s.call('preview', { ...s.scope, documents: true })).pending, 0);
  const [info] = (await s.call('information', s.scope)).items;
  assert.equal(info.fileCount, 1);
  assert.deepEqual((await s.call('sources', { info: info.id })).items[0].file.pages, [2]);
  await s.call('deleteMessage', { id });
  await s.reopen();
  assert.equal((await s.send({ action: 'fileDownload', id })).status, 400);
  assert.ok(!(await s.call('sources', { info: info.id })).items[0].file);
  assert.equal((await (await s.send(raw)).json()).added, 0);
});

test('旧库按原 ZIP 补索引，不改消息编号、已完成状态和自动规则，缺附件与重叠导入可区分', async t => {
  const s = await setup(t);
  const raw = archive({ '清单.txt': '带雨伞', '未转发.pdf': null, '素材.bin': Buffer.from([0, 1, 2]) });
  await s.send(raw);
  await s.run(false);
  await s.call('saveAuto', { ...s.scope, revision: 1, images: false, model: '本机模拟' });
  const before = (await s.call('query', { page: 1 })).items;
  // 模拟旧信息库已有来源，但当时无法打开附件。
  s.library.db
    .prepare(
      "INSERT INTO insights(topic,publisher,title,summary,fields,extracted) VALUES(?,1,'旧清单','随身物品','[]',1)",
    )
    .run(s.scope.topic);
  s.library.db.exec('INSERT INTO insight_sources VALUES(1,1)');
  // 模拟 v0.11.0 的表结构，保留原件、去重键和专题进度。
  s.library.db.exec(
    'DROP TRIGGER forget_file_pages; DROP TABLE insight_file_pages; DROP TRIGGER delete_message_file; DROP TABLE files; ALTER TABLE processed DROP COLUMN documents; ALTER TABLE auto_rules DROP COLUMN documents',
  );
  await s.reopen();
  await s.reopen();
  const after = (await s.call('query', { page: 1 })).items;
  assert.deepEqual(after, before);
  assert.equal((await s.call('sources', { info: 1 })).items[0].file.name, '清单.txt');
  assert.equal((await s.call('overview')).topics[0].auto[0].documents, 0);
  const plan = await s.call('preview', { ...s.scope, documents: true });
  assert.equal(plan.documents, 1);
  assert.equal(plan.unavailable, 2);
  assert.equal(plan.pending, 1);
  assert.equal(after[1].file.size, -1);
  assert.equal((await s.send({ action: 'fileDownload', id: after[1].id })).status, 400);
  assert.deepEqual(
    new Uint8Array(await (await s.send({ action: 'fileDownload', id: after[0].id })).arrayBuffer()),
    new Uint8Array([0, 1, 2]),
  );
  assert.equal((await s.call('filePreview', { id: after[2].id })).text, '带雨伞');
  assert.equal((await (await s.send(archive({ '改名.txt': '带雨伞' }))).json()).added, 0);
  assert.equal((await (await s.send(archive({ '清单.txt': '带水杯' }))).json()).added, 1);
  await s.wait();
  assert.ok(!s.calls.at(-1).some(m => m.document));
});

test('Word、Excel、PowerPoint 读取正文，失败文件不阻断同批其他消息', async t => {
  const s = await setup(t);
  const docx = zip({
    'word/document.xml': '<w:document><w:p><w:r><w:t>春游 &amp; 写生</w:t></w:r></w:p></w:document>',
  });
  const pptx = zip({ 'ppt/slides/slide1.xml': '<p:sld><a:p><a:t>山顶日落</a:t></a:p></p:sld>' });
  const xlsx = zip({
    'xl/workbook.xml': '<workbook><sheets><sheet name="行程" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/sharedStrings.xml': '<sst><si><t>集合</t></si><si><t>未引用</t></si></sst>',
    'xl/worksheets/sheet1.xml': '<worksheet><row><c t="s"><v>0</v></c><c><v>10</v></c></row></worksheet>',
  });
  await s.send(archive({ '损坏.pdf': '不可读', '写生.docx': docx, '行程.xlsx': xlsx, '照片.pptx': pptx }));
  assert.match((await s.call('filePreview', { id: 1 })).error, /加密|损坏/);
  assert.equal((await s.call('filePreview', { id: 2 })).text, '春游 & 写生');
  assert.equal((await s.call('filePreview', { id: 3 })).text, '【行程】\n集合\t10');
  assert.match((await s.call('filePreview', { id: 4 })).text, /山顶日落/);
  const job = await s.run(true);
  assert.equal(job.state, 'partial');
  assert.match(job.error, /损坏.pdf/);
  assert.equal(job.done, 3);
  assert.equal(job.found, 3);
  assert.equal((await s.call('preview', { ...s.scope, documents: true })).pending, 1);
});

test('自动提取明确启用才读文件，长文档分段并且只累计一条消息', async t => {
  const s = await setup(t);
  assert.equal(
    (await s.call('saveAuto', { ...s.scope, revision: 1, images: false, documents: true, model: '本机模拟' })).id,
    s.scope.topic,
  );
  await s.send(archive({ '活动.txt': '一'.repeat(9000) + '最后一项' }));
  const job = await s.wait();
  assert.equal(job.state, 'complete', job.error);
  assert.equal(job.done, 1);
  assert.equal(job.total, 1);
  assert.equal(s.calls.length, 2);
  assert.equal(s.calls.at(-1)[0].document.parts[0].text, '最后一项');
  const plan = await s.call('preview', { ...s.scope, documents: true });
  assert.equal(plan.pending, 0);
});

test('跨段同名事项保留两页来源，空白 PDF 可预览，空幻灯片不冒充正文', async t => {
  const s = await setup(t);
  const slides = zip({ 'ppt/slides/slide1.xml': '<p:sld><a:p><a:t> </a:t></a:p></p:sld>' });
  await s.send(archive({ '手册.pdf': pdf('long'), '无文字.pdf': pdf('blank'), '空白.pptx': slides }));
  assert.match((await s.call('filePreview', { id: 2 })).image, /^iVBOR/);
  const job = await s.run(true);
  assert.equal(job.state, 'partial');
  assert.equal(job.done, 1, job.error);
  assert.match(job.error, /扫描件/);
  assert.match(job.error, /没有找到可读取的正文/);
  assert.equal(s.calls.length, 2);
  const infos = await s.call('information', s.scope);
  assert.equal(infos.total, 1);
  const source = (await s.call('sources', { info: infos.items[0].id })).items[0];
  assert.deepEqual(source.file.pages, [1, 2]);
});
