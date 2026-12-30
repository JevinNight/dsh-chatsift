/** DSH 导入接口和本地库联调：使用合成微信文本和独立临时目录。 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
// 用宿主适配层核对按服务商选择模型及失效保护。
import { hostModel } from '../lib/intelligence.mjs';
import { createApi } from '../lib/api.mjs';
import { Library } from '../lib/library.mjs';

// 合成 ZIP：含空段的多行正文，以及同一人同分钟两次「好的」；part 是后两条的交叠转发。
const sample = Buffer.from(
  'UEsDBBQAAAgIAGaInF24q1w8UAAAAIIAAAAQAAAA6IGK5aSp6K6w5b2VLnR4dHu6of/ZtHYuIwMjs6c7txgaPZvTYWT2bPpSBUMLKwMDrid7FzxdupeL68X+Gc/mdD7Z0fBiYQ8X18sZ+5/N6EPVZA7SZADWBNTxfFYLscoAUEsBAhQDFAAACAgAZoicXbirXDxQAAAAggAAABAAAAAAAAAAAAAAAIABAAAAAOiBiuWkqeiusOW9lS50eHRQSwUGAAAAAAEAAQA+AAAAfgAAAAAA',
  'base64',
);
const part = Buffer.from(
  'UEsDBBQAAAgIAGaInF25YQQ1LgAAAE0AAAAQAAAA6IGK5aSp6K6w5b2VLnR4dHs5Y/+zGX1cRgZGZk93bjE0ejanw8j82fSlCgYWVgYGXE+X7n0+q4WL6yVRygBQSwECFAMUAAAICABmiJxduWEENS4AAABNAAAAEAAAAAAAAAAAAAAAgAEAAAAA6IGK5aSp6K6w5b2VLnR4dFBLBQYAAAAAAQABAD4AAABcAAAAAAA=',
  'base64',
);

function setup(t, model, reader) {
  const dir = mkdtempSync(join(tmpdir(), 'wc-test-'));
  const path = join(dir, 'messages.sqlite');
  const lib = new Library(path);
  const api = createApi(lib, typeof model === 'function' ? model : () => model, reader);
  t.after(() => {
    api.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const post = (data, category) => {
    const zip = Buffer.isBuffer(data);
    return api.fetch(
      new Request(`http://offline/api/dsh-chatsift?category=${category ?? ''}`, {
        method: 'POST',
        headers: { 'Content-Type': zip ? 'application/zip' : 'application/json' },
        body: zip ? data : JSON.stringify(data),
      }),
    );
  };
  const call = async (...args) => (await post(...args)).json();
  return { api, lib, post, call, path };
}

test('必须选择有效分组，禁止工具写入；坏包与事务失败均不留下原件或半批记录', async t => {
  const { lib, api, call } = setup(t);
  assert.throws(() => api.read({ action: 'createCategory', name: '阿明' }));
  assert.match((await call(sample)).error, /选择分组/);
  assert.match((await call(sample, 42)).error, /选择分组/);
  const { id } = await call({ action: 'createCategory', name: ' 阿明 ' });
  assert.match((await call({ action: 'createCategory', name: '阿明' })).error, /同名/);
  assert.match((await call(sample.subarray(0, 75), id)).error, /ZIP/);
  lib.db.exec(
    "CREATE TRIGGER fail BEFORE INSERT ON messages WHEN NEW.seq=2 BEGIN SELECT RAISE(ABORT, 'fail'); END",
  );
  assert.match((await call(sample, id)).error, /本地聊天库/);
  assert.equal(lib.db.prepare('SELECT COUNT(*) AS n FROM imports').get().n, 0);
  assert.equal(lib.query().items.length, 0);
});

test('管理分组校验重名和过期编辑，删除核对全量消息并隔离同名重建的分组', async t => {
  const { api, lib, call, post } = setup(t);
  const { id } = await call({ action: 'createCategory', name: '家人' });
  const other = lib.create('邻里').id;
  await call(sample, id);
  await call(sample, other);
  const rename = { action: 'renameCategory', id, previousName: '家人', name: ' 家庭群 ' };
  const preview = { action: 'categoryImpact', id };
  const remove = { action: 'deleteCategory', id };
  for (const input of [rename, preview, remove]) assert.throws(() => api.read(input));
  for (const name of [' ', '邻里', '跨\n行', '长'.repeat(81)]) assert.ok((await call({ ...rename, name })).error);
  assert.deepEqual(await call(rename), { id, name: '家庭群' });
  assert.match((await call(rename)).error, /已变化/);
  assert.equal(lib.query({ group: '家庭群' }).items.length, 3);
  assert.equal((await call(sample, id)).duplicate, true);

  const stale = await call(preview);
  await call(pictureZip, id);
  assert.match((await call({ ...remove, signature: stale.signature })).error, /重新确认/);
  const impact = await call(preview);
  assert.equal(impact.count, 4);
  const picture = lib.query({ category: id }).items.find(m => m.picture);
  assert.ok((await post({ action: 'image', id: picture.id })).ok);
  assert.ok((await call(remove)).error);
  assert.ok((await call({ ...remove, signature: impact.signature })).removed);
  assert.equal((await post({ action: 'image', id: picture.id })).status, 400);
  assert.deepEqual(
    lib.categories().map(c => c.id),
    [other],
  );
  assert.equal(lib.query().items.length, 3);
  assert.ok((await call(sample, id)).error);
  const again = lib.create('家庭群').id;
  assert.notEqual(again, id);
  assert.equal((await call(sample, again)).added, 3);
});

test('升级旧版唯一名称约束后保留来源编号，重启不会从旧片段复建已改名或删除的分组', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'wc-old-groups-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'messages.sqlite');
  const old = new DatabaseSync(path);
  old.exec(`CREATE TABLE categories(id INTEGER PRIMARY KEY,name TEXT NOT NULL UNIQUE);
    INSERT INTO categories VALUES(7,'旧名');
    CREATE TABLE fragments(id INTEGER PRIMARY KEY,group_name TEXT,body TEXT);
    INSERT INTO fragments VALUES(1,'旧名','旧片段');
    CREATE TABLE imports(id INTEGER PRIMARY KEY,category INTEGER NOT NULL REFERENCES categories(id),
      digest TEXT NOT NULL,imported_at INTEGER NOT NULL,original BLOB NOT NULL,UNIQUE(category,digest));
    INSERT INTO imports VALUES(1,7,'旧包',0,X'00')`);
  old.close();
  let lib = new Library(path);
  lib.renameCategory({ id: 7, previousName: '旧名', name: '新名' });
  lib.close();
  lib = new Library(path);
  const api = createApi(lib);
  const call = async action =>
    (
      await api.fetch(
        new Request('http://offline', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action),
        }),
      )
    ).json();
  try {
    assert.deepEqual(
      lib.categories().map(c => [c.id, c.name, c.count]),
      [[7, '新名', 1]],
    );
    assert.equal(lib.db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
    assert.deepEqual(lib.db.prepare('PRAGMA foreign_key_check').all(), []);
    const { signature } = await call({ action: 'categoryImpact', id: 7 });
    assert.ok((await call({ action: 'deleteCategory', id: 7, signature })).removed);
  } finally {
    await api.close();
  }
  lib = new Library(path);
  try {
    assert.deepEqual(lib.categories(), []);
    assert.equal(lib.create('新名').count, 0);
    assert.equal(lib.query().items.length, 0);
  } finally {
    lib.close();
  }
});

test('按分组去重，保留同分钟同文和多行消息，支持分页、检索与重新打开，拒绝原包下载', async t => {
  const { lib, call, post, path } = setup(t);
  const a = lib.create('林然').id,
    b = lib.create('邻里').id;
  const first = await call(sample, a);
  assert.equal(first.added, 3);
  assert.equal((await call(sample, a)).added, 0);
  assert.equal((await call(sample, b)).added, 3);
  const repeated = await call(part, a);
  assert.equal(repeated.skipped, 2);
  assert.equal(repeated.added, 0);
  assert.deepEqual(
    lib.query({ category: a, batch: repeated.batch }).items.map(m => [m.batch, m.seq]),
    [
      [repeated.batch, 2],
      [repeated.batch, 1],
    ],
  );
  assert.equal(lib.query({ category: b, keyword: '阿明' }).items.length, 2);
  assert.equal(lib.query({ group: '邻里', keyword: '还有' }).items[0].body, '你好\n\n还有一行');
  const page = lib.query({ batch: first.batch, limit: 1 });
  const next = lib.query({ batch: first.batch, before: page.next });
  assert.deepEqual(
    [...page.items, ...next.items].map(m => m.seq),
    [3, 2, 1],
  );
  const file = await post({ action: 'original', batch: first.batch });
  assert.equal(file.status, 400);
  assert.match((await file.json()).error, /不再支持/);
  const check = new Library(path);
  try {
    assert.deepEqual(
      check.categories().map(c => c.count),
      [3, 3],
    );
  } finally {
    check.close();
  }
});

test('仅面板能删除单条消息，保留同文的另一次发言、其他分组和分页位置，重叠导入不复活', async t => {
  const { lib, api, call, path } = setup(t);
  const a = lib.create('林然').id,
    b = lib.create('邻里').id;
  const first = await call(sample, a);
  await call(sample, b);
  const { next } = lib.query({ category: a, limit: 1 });
  const remove = { action: 'deleteMessage', id: next };
  assert.throws(() => api.read(remove));
  assert.match((await call({ ...remove, id: String(next) })).error, /请选择/);
  assert.deepEqual(
    (await call(remove)).categories.map(c => c.count),
    [3, 2],
  );
  assert.match((await call(remove)).error, /已删除/);
  assert.deepEqual(
    lib.query({ category: a, before: next }).items.map(m => m.seq),
    [2, 1],
  );
  assert.equal(api.read({ action: 'query', group: '林然', keyword: '好的' }).items.length, 1);
  assert.equal(lib.query({ category: b, keyword: '好的' }).items.length, 2);
  const overlap = await call(part, a);
  assert.equal(overlap.added, 0);
  assert.equal((await call(sample, a)).duplicate, true);
  const reopened = new Library(path);
  try {
    await reopened.upgrade();
    assert.deepEqual(
      reopened.query({ batch: first.batch }).items.map(m => m.seq),
      [2, 1],
    );
    assert.deepEqual(
      reopened.query({ batch: overlap.batch }).items.map(m => m.seq),
      [1],
    );
  } finally {
    reopened.close();
  }
});

test('批量删除仅处理选中的聊天记录，并在任一编号失效时整体拒绝', async t => {
  const { lib, api, call } = setup(t);
  const firstCategory = lib.create('林然').id;
  const secondCategory = lib.create('邻里').id;
  await call(sample, firstCategory);
  await call(sample, secondCategory);
  const firstItems = lib.query({ category: firstCategory }).items;
  const secondItems = lib.query({ category: secondCategory }).items;
  const ids = [firstItems[0].id, firstItems[2].id, secondItems[1].id];
  const remove = { action: 'deleteMessages', ids };

  assert.throws(() => api.read(remove));
  assert.match((await call({ ...remove, ids: ids.map(String) })).error, /请选择/);
  const result = await call(remove);
  assert.equal(result.categories.find(category => category.id === firstCategory).count, 1);
  assert.equal(result.categories.find(category => category.id === secondCategory).count, 2);
  assert.deepEqual(
    lib.query({ category: firstCategory }).items.map(item => item.id),
    [firstItems[1].id],
  );
  assert.deepEqual(
    lib.query({ category: secondCategory }).items.map(item => item.id),
    [secondItems[0].id, secondItems[2].id],
  );

  const stale = await call({ action: 'deleteMessages', ids: [firstItems[1].id, ids[0]] });
  assert.match(stale.error, /已删除或不存在/);
  assert.deepEqual(
    lib.query({ category: firstCategory }).items.map(item => item.id),
    [firstItems[1].id],
  );
});

test('旧版无日期片段仍可检索，重复打开不重复迁移、保留原表', t => {
  const { path } = setup(t);
  const old = new DatabaseSync(path);
  old.exec(
    "CREATE TABLE fragments(id INTEGER PRIMARY KEY,group_name TEXT,body TEXT); INSERT INTO fragments VALUES(1,'读书会','旧记录')",
  );
  old.close();
  for (let i = 0; i < 2; i++) {
    const lib = new Library(path);
    try {
      const { items } = lib.query({ group: '读书会' });
      assert.equal(items.length, 1);
      assert.equal(items[0].sender, null);
      assert.equal(items[0].stamp, '');
      assert.equal(lib.db.prepare('SELECT body FROM fragments').get().body, items[0].body);
      if (i === 1) lib.deleteMessage(items[0].id);
    } finally {
      lib.close();
    }
  }
  const reopened = new Library(path);
  try {
    assert.equal(reopened.query({ group: '读书会' }).items.length, 0);
  } finally {
    reopened.close();
  }
});

// 一张合成的 1×1 PNG，用于验证压缩条目的定位、解码及旧记录升级。
const pictureZip = Buffer.from(
  'UEsDBBQAAAgIAMdGnV2MfwawNQAAADAAAAAQAAAA6IGK5aSp6K6w5b2VLnR4dAEwAM//5bCP5paHCjIwMjblubQxMuaciDI25pelIDE4OjAwClvlm77niYddIOe6oi5wbmcKUEsDBBQAAAgIAMdGnV1RD9oCQAAAAEUAAAAyAAAA6IGK5aSp6K6w5b2V5YaF55qE5Zu+54mH44CB6KeG6aKR5ZKM5paH5Lu2L+e6oi5wbmfrDPBz5+WS4mJgYOD19HAJAtKMIMzBBCQnlAffA1I8ni6OIRVzkn+cP8DAwMzIyHDy36T3QHEGT1c/l3VOCU0AUEsBAhQDFAAACAgAx0adXYx/BrA1AAAAMAAAABAAAAAAAAAAAAAAAIABAAAAAOiBiuWkqeiusOW9lS50eHRQSwECFAMUAAAICADHRp1dUQ/aAkAAAABFAAAAMgAAAAAAAAAAAAAAgAFjAAAA6IGK5aSp6K6w5b2V5YaF55qE5Zu+54mH44CB6KeG6aKR5ZKM5paH5Lu2L+e6oi5wbmdQSwUGAAAAAAIAAgCeAAAA8wAAAAAA',
  'base64',
);

test('旧库自动补建图片索引和去重关系，保留原始行和 ZIP，工具不能读取附件', async t => {
  const { lib, api, post } = setup(t);
  const group = lib.create('家人').id;
  for (const digest of ['旧包一', '旧包二']) {
    const batch = lib.db
      .prepare('INSERT INTO imports(category,digest,imported_at,original) VALUES(?,?,0,?)')
      .run(group, digest, pictureZip).lastInsertRowid;
    lib.db
      .prepare('INSERT INTO messages(category,batch,seq,sender,stamp,body,media) VALUES(?,?,1,?,?,?,?)')
      .run(group, batch, '小文', '2026-12-26 18:00', '[图片] 红.png', '红.png');
  }
  await lib.upgrade();
  await lib.upgrade();
  const { items } = lib.query();
  assert.equal(items.length, 1);
  assert.equal(lib.db.prepare('SELECT COUNT(*) AS n FROM messages').get().n, 2);
  assert.equal(items[0].picture, 1);
  const args = { action: 'image', id: items[0].id };
  assert.throws(() => api.read(args));
  const image = await post(args);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.equal(Buffer.from(await image.arrayBuffer()).readUInt32BE(16), 1);
  assert.equal((await post({ ...args, id: 999 })).status, 400);
  assert.deepEqual(
    Buffer.from(lib.db.prepare('SELECT original FROM imports WHERE id=2').get().original),
    pictureZip,
  );
  // 两个旧包指向同一张图片，删除后两个批次均不可再访问该图。
  assert.ok((await post({ action: 'deleteMessage', id: args.id })).ok);
  await lib.upgrade();
  assert.equal((await post(args)).status, 400);
  assert.equal(lib.query({ batch: 1 }).items.length, 0);
  assert.equal(lib.query({ batch: 2 }).items.length, 0);
  assert.equal(lib.categories()[0].count, 0);
  assert.equal(lib.db.prepare("SELECT COUNT(*) AS n FROM messages WHERE body<>''").get().n, 0);
});

test('不同分组交替补录，按消息时间和同分钟的交叠顺序合并，分页不漏消息', t => {
  const { lib } = setup(t);
  const a = lib.create('家人').id,
    b = lib.create('朋友').id;
  const add = (category, digest, list) =>
    lib.save(category, sample, {
      digest,
      messages: list.map(([stamp, content]) => ({ sender: '阿明', stamp: `2026-12-26 ${stamp}`, content })),
    });
  const tail = [
    ['12:01', 'B'],
    ['12:01', 'C'],
    ['12:20', 'D'],
  ];
  add(a, '末段', tail);
  add(b, '末段', tail);
  const head = add(a, '开头', [
    ['11:20', '早'],
    ['12:01', 'A'],
    ['12:01', 'B'],
  ]);
  assert.equal(head.added, 2);
  assert.equal(head.skipped, 1);
  assert.deepEqual(
    lib.query({ category: a }).items.map(m => m.body),
    ['D', 'C', 'B', 'A', '早'],
  );
  assert.deepEqual(
    lib.query({ category: b }).items.map(m => m.body),
    ['D', 'C', 'B'],
  );
  const all = lib.query().items.map(m => m.id);
  const ids = [];
  let before = null;
  do {
    const page = lib.query({ before, limit: 2 });
    ids.push(...page.items.map(m => m.id));
    before = page.next;
  } while (before);
  assert.deepEqual(ids, all);
  assert.equal(new Set(ids).size, 8);
});

test('按消息日期包含首尾两天，闰月和跨年区间可叠加分组、关键词和批次', async t => {
  const { lib, call } = setup(t);
  const a = lib.create('家人').id,
    b = lib.create('朋友').id;
  const messages = [
    '2023-12-31 23:59',
    '2024-01-01 00:00',
    '2024-02-01 00:00',
    '2024-02-29 23:59',
    '2024-03-01 00:00',
  ].map((stamp, i) => ({ stamp, sender: '小周', content: `照片${i}` }));
  const { batch } = lib.save(a, sample, { digest: '多月', messages });
  lib.save(b, sample, { digest: '多月', messages });
  const query = { action: 'query', startDate: '2024-02-01', endDate: '2024-02-29', page: 1 };
  assert.equal((await call(query)).total, 4);
  assert.deepEqual(
    (await call({ ...query, category: a })).items.map(m => m.seq),
    [4, 3],
  );
  assert.equal((await call({ ...query, batch, keyword: '照片3' })).total, 1);
  assert.equal((await call({ ...query, startDate: '2024-02-29', batch })).total, 1);
  assert.equal((await call({ ...query, startDate: '2023-12-31', endDate: '2024-01-01', batch })).total, 2);
  for (const invalid of [{ startDate: null }, { endDate: '2024-02-30' }, { startDate: '2024-03-01' }]) {
    assert.match((await call({ ...query, ...invalid })).error, /日期/);
  }
});

test('面板分页默认 50 条，同分钟不重不漏，删除末页最后一条后回到上一页', async t => {
  const { lib, call } = setup(t);
  const category = lib.create('朋友').id;
  const messages = Array.from({ length: 101 }, (_, n) => ({
    sender: '小周',
    stamp: '2026-12-15 12:00',
    content: `记录${n}`,
  }));
  lib.save(category, sample, { digest: '同一分钟', messages });
  const read = (page, limit) => call({ action: 'query', category, page, limit });
  const first = await read(1),
    second = await read(2),
    last = await read(3);
  assert.deepEqual([first.items.length, second.items.length, last.items.length], [50, 50, 1]);
  assert.deepEqual(
    [...first.items, ...second.items, ...last.items].map(m => m.seq),
    messages.map((_, i) => 101 - i),
  );
  assert.equal((await read(2, 20)).items[0].seq, 81);
  assert.equal((await read(1, 100)).items.length, 100);
  assert.match((await read(0)).error, /页码/);
  await call({ action: 'deleteMessage', id: last.items[0].id });
  const back = await read(3);
  assert.deepEqual([back.total, back.page, back.items.length], [100, 2, 50]);
});

// 模拟附件服务与模型，只观察模型实际收到的数据，绝不使用真实连接。
async function autoSetup(t) {
  const requests = [],
    visits = [];
  const model = {
    name: '模拟视觉',
    async *stream({ messages }) {
      requests.push(messages[0].content);
      yield { type: 'text-delta', text: '{"records":[]}' };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
  const { call, lib } = setup(t, model, url => visits.push(url));
  const group = lib.create('朋友').id;
  const create = async name =>
    (await call({ action: 'saveTopic', name, prompt: '提取', fields: [{ name: '书名', type: 'text' }] })).id;
  const topic = await create('读书清单');
  const finish = async () => {
    for (let i = 0; i < 100; i++) {
      const { job } = await call({ action: 'progress' });
      if (job?.state !== 'running') return job;
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.fail('自动任务超时');
  };
  const bind = (id, groups = [group], revision = 1) =>
    call({ action: 'saveAuto', topic: id, groups, revision, images: false, model: model.name });
  return { group, lib, topic, call, model, requests, visits, create, bind, finish };
}

test('默认不自动提取，多专题按授权分组串行处理新增；重叠消息、其他分组和模型变更不发送', async t => {
  const { group, lib, topic, call, model, requests, visits, create, bind, finish } = await autoSetup(t);
  await call(part, group);
  assert.equal(await finish(), null);
  const second = await create('生活');
  await bind(topic);
  await bind(second);
  await call(sample, lib.create('家人').id);
  assert.equal(requests.length, 0);
  assert.equal((await call(sample, group)).added, 1);
  const job = await finish();
  assert.equal(job.history.length, 1);
  assert.equal(job.state, 'complete');
  assert.deepEqual(
    requests.map(c => JSON.parse(c[0].text).messages.map(m => m.body)),
    [['你好\n\n还有一行'], ['你好\n\n还有一行']],
  );
  assert.equal((await call(sample, group)).added, 0);
  assert.equal(requests.length, 2);
  await bind(second, [], 2);
  model.name = '另一模型';
  assert.equal((await call(pictureZip, group)).added, 1);
  assert.match((await finish()).error, /模型已不可用/);
  assert.equal(requests.length, 2);
  assert.deepEqual(visits, []);
});

test('图片单独授权：先处理文字再补图，能力不可用时不发附件、不标记完成', async t => {
  const { group, topic, call, model, requests, finish } = await autoSetup(t);
  await call(pictureZip, group);
  const scope = { topic, groups: [group] };
  const run = async images => {
    const input = { ...scope, images };
    const { signature, pictures, pending } = await call({ action: 'preview', ...input });
    assert.equal(pictures, 1);
    assert.equal(pending, 1);
    await call({ action: 'start', ...input, signature });
    return finish();
  };
  assert.equal((await run(false)).state, 'complete');
  assert.equal(requests[0].length, 1);
  assert.match((await run(true)).error, /不支持图片/);
  assert.equal(requests.length, 1);
  const saved = [];
  model.vision = async () => async images => {
    saved.push(...images);
    return [{ id: '离线图片' }];
  };
  assert.equal((await run(true)).state, 'complete');
  assert.equal(saved.length, 1);
  assert.equal(saved[0].mediaType, 'image/png');
  assert.equal(saved[0].data.readUInt32BE(16), 1);
  assert.deepEqual(requests[1].at(-1), { type: 'image', attachment: { id: '离线图片' } });
  assert.equal((await call({ action: 'preview', ...scope, images: true })).pending, 0);
});

test('自动提取遇到模型截断，复用同一份图片附件，完成后正常推进队列', async t => {
  const { group, topic, call, model, finish, create, bind } = await autoSetup(t);
  let uploads = 0;
  const requests = [];
  model.vision = async () => async () => [{ id: ++uploads }];
  model.stream = async function* ({ messages }) {
    requests.push(messages[0].content);
    yield { type: 'text-delta', text: '{"records":[]}' };
    yield { type: 'finish', reason: { kind: requests.length === 1 ? 'max-tokens' : 'stop' } };
  };
  await call({ action: 'saveAuto', topic, groups: [group], revision: 1, images: true, model: model.name });
  await bind(await create('生活'));
  await call(pictureZip, group);
  const job = await finish();
  assert.equal(job.state, 'complete');
  assert.equal(job.history[0].retries, 1);
  assert.equal(uploads, 1);
  assert.deepEqual(
    requests.map(c => c.find(part => part.type === 'image')?.attachment.id),
    [1, 1, undefined],
  );
});

test('自动模型按服务商和模型 ID 保存，同名模型不串用，移除后不回落到默认模型', async t => {
  const calls = [];
  let configured = true;
  const llm = {
    listProviders: () => [{ id: '甲' }, { id: '乙' }, { id: '未连接' }],
    async listModels(provider) {
      if (provider === '未连接') throw new Error('服务商内部信息');
      if (provider === '乙' && !configured) return [];
      return [{ provider, id: 'shared', name: '同名模型', privateKey: '仅限服务端' }];
    },
    async *stream({ provider, model }) {
      calls.push([provider, model]);
      yield { type: 'text-delta', text: '{"records":[]}' };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };
  const services = { llm, agentDefaultModel: { currentSelection: () => ({ provider: '甲', model: 'shared' }) } };
  const { call, lib, api } = setup(t, hostModel({ get: name => services[name] }));
  const catalog = await call({ action: 'models' });
  assert.equal(catalog.partial, true);
  assert.deepEqual(
    catalog.models.map(m => m.name),
    ['甲 / shared', '乙 / shared'],
  );
  assert.doesNotMatch(JSON.stringify(catalog), /内部信息|仅限服务端/);
  assert.throws(() => api.read({ action: 'models' }));
  const group = lib.create('旅行搭子').id;
  const { id: topic } = await call({
    action: 'saveTopic',
    name: '旅行攻略',
    prompt: '提取',
    fields: [{ name: '名称', type: 'text' }],
  });
  const config = { action: 'saveAuto', topic, groups: [group], revision: 1, images: false, model: '乙 / shared' };
  assert.match((await call({ ...config, model: '未知' })).error, /不可用/);
  assert.equal((await call(config)).id, topic);
  assert.equal((await call({ action: 'overview' })).topics[0].auto[0].model, config.model);
  const complete = async () => {
    for (let i = 0; i < 30; i++) {
      const { job } = await call({ action: 'progress' });
      if (job.state !== 'running') return job;
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.fail('任务未结束');
  };
  await call(part, group);
  assert.equal((await complete()).state, 'complete');
  assert.deepEqual(calls, [['乙', 'shared']]);
  configured = false;
  await call(sample, group);
  assert.match((await complete()).error, /不可用/);
  assert.equal(calls.length, 1);
  assert.equal((await call({ ...config, revision: 2, groups: [] })).id, topic);
});

test('首次引导仅限面板确认，关闭后重开数据库仍不弹出', async t => {
  const { api, call, path } = setup(t);
  assert.equal((await call({ action: 'status' })).showGuide, true);
  assert.equal(api.read({ action: 'status' }).showGuide, undefined);
  assert.throws(() => api.read({ action: 'dismissGuide' }));
  assert.equal((await call({ action: 'status' })).showGuide, true);
  for (let i = 0; i < 2; i++) assert.equal((await call({ action: 'dismissGuide' })).ok, true);
  const reopened = new Library(path);
  try {
    assert.equal(reopened.needsGuide(), false);
  } finally {
    reopened.close();
  }
});

test('已有分组或仅建过专题的旧用户升级后不弹引导', async t => {
  const { call } = setup(t);
  const topic = await call({
    action: 'saveTopic',
    name: '餐厅推荐',
    prompt: '整理朋友推荐的餐厅',
    fields: [{ name: '店名', type: 'text' }],
  });
  assert.ok(topic.id);
  assert.equal((await call({ action: 'status' })).showGuide, false);
  const other = setup(t);
  await other.call({ action: 'createCategory', name: '读书会' });
  assert.equal((await other.call({ action: 'status' })).showGuide, false);
});
