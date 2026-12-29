/** 管理手动及导入后自动提取的生命周期。前端只轮询快照，切换页面不会打断已确认的任务。 */
import { randomUUID } from 'node:crypto';
import { Topics, description } from './topics.mjs';
import { extract, requireModel, suggest } from './intelligence.mjs';
import { UserError } from './errors.mjs';
// 将模型格式异常与服务故障分开，避免网络或额度异常时重复调用。
import { OutputError } from './extraction-results.mjs';
// 文件正文只在本次明确选中或已授权自动规则时解析。
import { readDocument } from './documents.mjs';
// 只有用户在预览后单次批准的地址，才交给受限的网页读取器。
import { maxSelected, readPage } from './pages.mjs';

// 限制长任务的额外模型用量，超过上限后仍检查后续正常批次。
const maxRetries = 12;

// 模型每次只看同组的连续消息，保留边界前后最多三条同日上下文，避免把问答拆散。
function* chunks(rows, redo, pictures) {
  const pending = row => redo || !row.done;
  for (let i = 0; i < rows.length; ) {
    if (!pending(rows[i])) {
      i++;
      continue;
    }
    const first = i;
    let count = 0,
      size = 0,
      lastTarget = first;
    const day = rows[first].stamp.slice(0, 10);
    while (
      i < rows.length &&
      rows[i].category === rows[first].category &&
      rows[i].stamp.slice(0, 10) === day &&
      i - first < 24 &&
      size + rows[i].size <= 12000
    ) {
      // 文件可单独跨多个模型批次，不让损坏的附件阻断同日的其他消息。
      if (i !== first && (rows[first].readFile || rows[i].readFile)) break;
      // 补录的消息可能零散分布在旧记录之间。超过三条连续旧消息就另起一批。
      // 每次最多发送三张目标图片，附近的上下文只传文字。
      if (pending(rows[i]) && pictures.has(rows[i].id) && ++count > 3) break;
      if (pending(rows[i])) lastTarget = i;
      else if (i - lastTarget > 3) break;
      size += rows[i++].size;
    }
    if (first === i) throw new UserError('范围中有单条消息超过 12000 字，请缩小范围，避开这条消息。');
    while (i > lastTarget + 1) size -= rows[--i].size;
    let left = first,
      right = i;
    const nearby = (a, b) =>
      a && a.category === b.category && a.stamp.slice(0, 10) === b.stamp.slice(0, 10) && size + a.size <= 14000;
    while (first - left < 3 && nearby(rows[left - 1], rows[first])) size += rows[--left].size;
    while (right - i < 3 && nearby(rows[right], rows[i - 1])) size += rows[right++].size;
    yield {
      ids: rows.slice(left, right).map(r => r.id),
      targets: rows
        .slice(first, i)
        .filter(pending)
        .map(r => r.id),
    };
  }
}

// 按段装入模型，长页面分段仍保留原始 PDF 页码，不把截断的文档标记为已完成。
function fileBatches({ kind, name, parts }) {
  const batches = [];
  let group = [],
    length = 0;
  for (const { text, page } of parts) {
    for (let start = 0; start < text.length; start += 9000) {
      const value = text.slice(start, start + 9000);
      if (length + value.length > 9000) {
        batches.push({ kind, name, parts: group });
        group = [];
        length = 0;
      }
      group.push({ page, text: value });
      length += value.length;
    }
  }
  if (group.length) batches.push({ kind, name, parts: group });
  return batches;
}

// 一个文件可能分多次送给模型。同名事项沿用首段内容，后续段仅补空字段并汇总证据。
function collectFileRecord(previous, record) {
  if (!previous) return record;
  return {
    ...previous,
    fields: previous.fields.map((field, i) => (field.value == null ? record.fields[i] : field)),
    sources: [...new Set([...previous.sources, ...record.sources])],
    filePages: [...previous.filePages, ...record.filePages],
  };
}

export class Extraction {
  constructor(library, getModel, reader = readPage) {
    this.topics = new Topics(library);
    this.getModel = getModel;
    this.reader = reader;
    this.previews = new Map();
    this.excerpts = [];
    this.lifetime = new AbortController();
    this.job = null;
    this.queue = [];
  }

  model() {
    try {
      return this.getModel?.() ?? null;
    } catch {
      return null;
    }
  }

  // 手动任务使用默认模型；自动任务只接受已登记的模型，失效时禁止悄悄回退。
  async catalog() {
    if (this.getModel?.catalog) {
      try {
        return await this.getModel.catalog();
      } catch {
        throw new UserError('暂时无法读取 DSH 模型列表，请检查模型配置后重试。');
      }
    }
    const model = this.model();
    return { items: new Map(model ? [[model.name, model]] : []), partial: false };
  }

  async selected(name) {
    const { items } = await this.catalog();
    const model = items.get(name);
    if (!model) throw new UserError('自动提取的模型已不可用，请在专题中重新选择模型并保存。');
    return model;
  }

  // 一次性凭据绑定预览范围和候选链接。只认候选编号，不接受面板或模型提供的新地址。
  approve(approval, preview, links) {
    const selected = new Map();
    if (approval == null) return selected;
    const token = this.previews.get(approval.token);
    const ids = approval.ids;
    if (
      !token ||
      token.signature !== preview.signature ||
      token.expires < Date.now() ||
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > maxSelected ||
      new Set(ids).size !== ids.length ||
      ids.some(id => !Number.isSafeInteger(id) || links[id - 1]?.id !== id)
    ) {
      throw new UserError('外链选择已失效，请重新勾选并确认本次访问。');
    }
    this.previews.delete(approval.token);
    for (const id of ids) {
      const { url, messages } = links[id - 1];
      for (const message of messages) {
        if (!selected.has(message)) selected.set(message, []);
        selected.get(message).push(url);
      }
    }
    return selected;
  }

  // 这些接口只由面板调用；不向聊天工具开放写入或模型调用能力。
  async handle(input, signal) {
    const { topics, job } = this;
    const running = job?.state === 'running';
    switch (input.action) {
      case 'overview':
        return { topics: topics.list(), job, model: this.model()?.name ?? null };
      case 'suggest':
        return {
          fields: await suggest(this.model(), description(input), AbortSignal.any([signal, this.lifetime.signal])),
        };
      case 'similar':
      case 'ignorePair':
      case 'restorePair':
      case 'favorite':
      case 'editInfo':
      case 'mergeInfo':
        return topics.organize(input);
      case 'models': {
        const { items, partial } = await this.catalog();
        return {
          models: [...items.values()].map(m => ({ name: m.name, label: m.label ?? m.name })),
          partial,
          defaultModel: this.model()?.name ?? null,
        };
      }
      case 'saveAuto': {
        const active = input.groups?.length ? await this.selected(input.model) : null;
        this.lifetime.signal.throwIfAborted();
        signal.throwIfAborted();
        const result = topics.saveAuto(input, active?.name);
        // 更改授权后，旧规则下的排队任务和同专题自动任务立即停止。
        this.queue = this.queue.filter(r => r.topic !== input.topic);
        if (this.job?.state === 'running' && this.job.auto && this.job.topic === input.topic)
          this.controller.abort();
        return result;
      }
      case 'saveTopic':
      case 'deleteTopic':
        if (running && input.topic === job.topic)
          throw new UserError('该专题正在提取，请停止或等待完成后再修改。');
        return input.action === 'saveTopic' ? topics.save(input) : topics.deleteTopic(input.topic);
      case 'deleteInfo':
        return topics.deleteInfo(input.topic, input.info);
      case 'information':
        return topics.search(input);
      case 'sources':
        return { items: topics.sources(input.info, input.context === true) };
      case 'preview': {
        const { preview } = topics.plan(input, this.model()?.name ?? null);
        if (preview.links.length) {
          if (this.previews.size >= 32) this.previews.delete(this.previews.keys().next().value);
          preview.token = randomUUID();
          this.previews.set(preview.token, { signature: preview.signature, expires: Date.now() + 600000 });
        }
        return preview;
      }
      case 'start': {
        if (running) throw new UserError('已有提取任务正在运行，请等待完成。');
        const model = requireModel(this.model());
        const { preview, rule, rows, links } = topics.plan(input, model.name);
        if (input.signature !== preview.signature)
          throw new UserError('专题、模型或消息已变化，请重新核对提取范围。');
        const selected = this.approve(input.approval, preview, links);
        // 仅调整本次任务的目标集，不抹掉历史进度；链接所在消息即使已处理也可单独补提。
        for (const row of rows) {
          if (!input.redo && row.done && selected.has(row.id)) {
            row.done = null;
            preview.pending++;
          }
        }
        if (!preview.pending) throw new UserError('当前范围没有待提取的消息。');
        return this.launch(model, rule, rows, preview, input, selected);
      }
      case 'progress':
        return { job };
      case 'jobPages':
        // 零结果也允许核对实际读到的文字。仅限当前任务，原文被删除后不再展示。
        if (!job || job.id !== input.job) throw new UserError('本次提取已关闭，请查看信息库中保存的来源。');
        return { pages: this.excerpts.filter(page => topics.available(page.message)) };
      case 'stop':
        if (running && job.id === input.job) {
          this.queue.length = 0;
          this.controller.abort();
        }
        return { job };
      case 'dismiss':
        if (!running && job?.id === input.job) {
          this.job = null;
          this.excerpts = [];
        }
        return { job: this.job };
      default:
        throw new UserError('此操作已不再支持，请刷新插件页面。');
    }
  }

  // 导入已经落库。后续失败只影响提取，绝不引导用户重复导入。
  afterImport(category, batch) {
    const rules = this.topics.db
      .prepare(`SELECT r.*,t.name,t.revision FROM auto_rules r JOIN topics t ON t.id=r.topic WHERE category=?`)
      .all(category);
    for (const rule of rules) this.queue.push({ ...rule, batch });
    if (rules.length && this.job?.state === 'running') this.job.queued = this.queue.length;
    if (rules.length && this.job?.state !== 'running') this.next([]);
    return rules.length;
  }

  // 多个专题按顺序运行。真正开始前复核规则和模型，排队期间改过授权就跳过。
  next(history) {
    while (this.queue.length && !this.lifetime.signal.aborted) {
      const input = this.queue.shift();
      try {
        if (this.topics.get(input.topic).revision !== input.revision)
          throw new UserError('专题设置已变化，请在聊天记录中手动提取本批消息。');
        const scope = {
          topic: input.topic,
          batch: input.batch,
          groups: [input.category],
          images: !!input.images,
          documents: !!input.documents,
        };
        const { rule, rows, preview } = this.topics.plan(scope, input.model, true);
        if (preview.pending) return this.launch(null, rule, rows, preview, scope, new Map(), history);
      } catch (e) {
        this.job = {
          id: randomUUID(),
          topic: input.topic,
          name: input.name,
          state: 'failed',
          auto: true,
          done: 0,
          total: 0,
          found: 0,
          error: e instanceof UserError ? e.message : '无法自动提取，请在聊天记录中手动提取。',
          history: [...history],
        };
        history.push(this.summary());
      }
    }
  }

  summary() {
    const { topic, name, state, total, done, found, retries, error, redo, web } = this.job;
    return { topic, name, state, total, done, found, retries, error, redo, hasLinks: !!web?.total };
  }

  launch(model, rule, rows, preview, input, selected, history) {
    const task = {
      id: randomUUID(),
      topic: rule.id,
      name: rule.name,
      state: 'running',
      total: preview.pending,
      retries: 0,
      retrying: 0,
      redo: !!input.redo,
      done: 0,
      found: 0,
      auto: !!history,
      history: history ?? [],
      files: { total: rows.filter(r => r.readFile).length, read: 0 },
      web: { available: preview.links.length, total: input.approval?.ids.length ?? 0, read: 0, failures: [] },
    };
    this.job = task;
    this.excerpts = [];
    this.controller = new AbortController();
    const pictures = new Set(
      input.images ? rows.filter(r => r.picture && (input.redo || !r.done)).map(r => r.id) : [],
    );
    this.run(task, model, rule, rows, input.redo, selected, this.controller.signal, pictures, preview.model);
    return { ...task };
  }

  // 一批最多再请求一次原范围、两次半批。已保存的结果与消息完成标记分开计算。
  async runBatch(
    { job, model, rule, signal, found },
    { ids, targets, images, pages, document, fileRecords, defer = false },
  ) {
    const pictures = new Set(images.map(image => image.id));
    const pending = new Set(targets);
    const reasons = new Map();
    const required = new Map();
    // 同一批的重试不能覆盖已经落库的标题、内容和来源，键与数据库唯一约束一致。
    const written = new Set();
    const saved = new Map();
    const evidence = new Map();
    const attempt = async (targetIds, retry) => {
      signal.throwIfAborted();
      if (retry && job.retries >= maxRetries) return;
      const active = new Set(targetIds);
      // 重试只携带异常目标、明确引用过的证据及相邻原文，不扩大首次授权范围。
      const needed = new Set(targetIds.flatMap(id => evidence.get(id) ?? []));
      const scope = retry
        ? ids.filter((id, i) => needed.has(id) || ids.slice(Math.max(0, i - 3), i + 4).some(n => active.has(n)))
        : ids;
      const messages = this.topics.messages(scope).map(m => ({
        ...m,
        context: !active.has(m.id),
        pages: pages.get(m.id),
        document: active.has(m.id) ? document : undefined,
      }));
      job.retrying = retry ? active.size : 0;
      if (retry) job.retries++;
      let result;
      try {
        result = await extract(
          model,
          rule,
          messages,
          signal,
          images.filter(image => active.has(image.id)),
          retry,
        );
      } catch (error) {
        if (!(error instanceof OutputError)) throw error;
        for (const id of active) reasons.set(id, error.message);
        return;
      } finally {
        job.retrying = 0;
      }
      signal.throwIfAborted();
      const { records, rejected } = result;
      const failed = new Map();
      for (const { sources, reason } of rejected) {
        for (const id of sources ?? active) {
          if (!active.has(id)) continue;
          reasons.set(id, reason);
          failed.set(id, (failed.get(id) ?? 0) + Number(!!sources));
          if (sources) evidence.set(id, [...(evidence.get(id) ?? []), ...sources]);
        }
      }
      // 同一原文可能同时产出好坏两项。只重放旧结果或返回空数组，不能算作补齐了缺失事项。
      const fresh = [];
      for (const record of records) {
        const key = JSON.stringify([record.publisher, record.title]);
        if (!written.has(key)) {
          if (document) fileRecords.set(key, collectFileRecord(fileRecords.get(key), record));
          fresh.push(document ? fileRecords.get(key) : record);
          written.add(key);
        }
        for (const id of record.sources) {
          if (!active.has(id)) continue;
          if (!saved.has(id)) saved.set(id, new Set());
          saved.get(id).add(key);
        }
      }
      const completed = [];
      for (const id of active) {
        const count = saved.get(id)?.size ?? 0;
        if (failed.has(id)) {
          // 越界来源无法判断属于哪条消息，只要求重新检查范围，不强求每条都有命中。
          const missing = failed.get(id);
          if (missing) required.set(id, Math.max(required.get(id) ?? 0, count + missing));
        } else if (count >= (required.get(id) ?? 0)) {
          completed.push(id);
        } else {
          reasons.set(id, reasons.get(id) + '重试后仍有事项未补全。');
        }
      }
      // 事务内再次核对原文，未通过的目标不写 processed，即使已有部分信息入库。
      for (const info of this.topics.commit(
        rule.id,
        scope,
        defer ? [] : completed,
        fresh,
        pictures,
        new Set(document ? completed : []),
      ))
        found.add(info);
      for (const id of completed) pending.delete(id);
      if (!defer) job.done += completed.length;
      job.found = found.size;
    };
    await attempt(targets, false);
    if (pending.size) await attempt([...pending], true);
    if (pending.size > 1 && job.retries + 2 <= maxRetries) {
      const rest = [...pending],
        half = Math.ceil(rest.length / 2);
      await attempt(rest.slice(0, half), true);
      await attempt(rest.slice(half), true);
    }
    return [...pending].map(id => reasons.get(id));
  }

  async run(job, model, rule, rows, redo, selected, signal, pictures, modelName) {
    const found = new Set();
    const issues = new Set();
    // 缓存仅在本次任务内有效，重复转发不重复联网，失败也不自动重试。
    const cache = new Map();
    try {
      // 先登记运行状态再等待模型目录，防止连续导入时并发启动或错过停止操作。
      if (job.auto) model = await this.selected(modelName);
      signal.throwIfAborted();
      let saveImages;
      if (pictures.size) {
        try {
          saveImages = await model.vision?.(AbortSignal.any([signal, AbortSignal.timeout(15000)]));
        } catch {
          throw new UserError('无法确认模型的看图能力，请检查 DSH 所选模型后重试。');
        }
        if (!saveImages)
          throw new UserError('当前模型或 DSH 不支持图片输入。请切换到支持图片的模型，或取消勾选图片识别。');
      }
      const documents = new Set(rows.filter(r => r.readFile).map(r => r.id));
      for (const { ids, targets } of chunks(rows, redo, pictures)) {
        signal.throwIfAborted();
        const pages = new Map();
        const attached = new Set();
        for (const id of targets) {
          for (const url of selected.get(id) ?? []) {
            if (attached.has(url)) continue;
            if (!cache.has(url)) {
              this.topics.messages([id]);
              try {
                const text = await this.reader(url, signal);
                signal.throwIfAborted();
                cache.set(url, text);
                this.excerpts.push({ message: id, url, text });
                job.web.read++;
              } catch (error) {
                signal.throwIfAborted();
                cache.set(url, null);
                job.web.failures.push({
                  host: new URL(url).hostname,
                  reason: error instanceof UserError ? error.message : '网页读取失败',
                });
              }
            }
            if (cache.get(url)) {
              if (!pages.has(id)) pages.set(id, []);
              pages.get(id).push({ url, text: cache.get(url) });
              attached.add(url);
            }
          }
        }
        const photoIds = targets.filter(id => pictures.has(id));
        let images = [];
        if (photoIds.length) {
          try {
            const files = await Promise.all(
              photoIds.map(async id => {
                const { type, bytes } = await this.topics.library.image(id);
                return { data: bytes, mediaType: type };
              }),
            );
            signal.throwIfAborted();
            this.topics.messages(ids);
            const refs = await saveImages(files);
            if (refs.length !== files.length || !refs.every(Boolean)) throw new Error();
            images = photoIds.map((id, i) => ({ id, attachment: refs[i] }));
          } catch (e) {
            throw e instanceof UserError
              ? e
              : new UserError('图片无法作为 DSH 附件读取，本批未处理。请检查原图后重试。');
          }
        }
        let segments = [undefined];
        if (documents.has(targets[0])) {
          try {
            const doc = await readDocument(this.topics.library, targets[0], null, signal);
            segments = fileBatches(doc);
            job.files.read++;
          } catch (error) {
            signal.throwIfAborted();
            const name = this.topics.library.files.lookup.get(targets[0])?.name;
            if (issues.size < 5)
              issues.add(
                `${name?.slice(0, 80) ?? '附件'}：${error instanceof UserError ? error.message : '读取失败。'}`,
              );
            continue;
          }
        }
        // 所有分段都通过后才写入完成标记，失败可补提，已保存的有效结果仍可用。
        const fileRecords = new Map();
        for (const [n, document] of segments.entries()) {
          const failures = await this.runBatch(
            { job, model, rule, signal, found },
            { ids, targets, images, pages, document, fileRecords, defer: n < segments.length - 1 },
          );
          for (const reason of failures) issues.add(reason);
          if (failures.length) break;
        }
      }
      signal.throwIfAborted();
      job.state = 'complete';
    } catch (error) {
      if (signal.aborted) job.state = 'stopped';
      else issues.add(error instanceof UserError ? error.message : '未能保存本批信息，请检查本机存储空间后重试。');
    } finally {
      if (issues.size && job.state !== 'stopped') {
        job.state = job.done || job.found ? 'partial' : 'failed';
        job.error = [...issues].join('');
      }
      if (this.queue.length) this.next([...job.history, this.summary()]);
    }
  }

  close() {
    this.queue.length = 0;
    this.lifetime.abort();
    this.controller?.abort();
  }
}
