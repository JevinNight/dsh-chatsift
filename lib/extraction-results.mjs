/** 只校验模型给出的结构和证据范围。拒绝原因只含固定文案，避免把原文或模型回复带入错误提示。 */
import { UserError } from './errors.mjs';

// 只有模型输出问题可以重试；连接、授权和存储错误交还任务层处理。
export class OutputError extends UserError {}

function text(value, max, label) {
  if (typeof value !== 'string' || !value.trim()) throw new OutputError(`模型未提供有效的${label}。`);
  if (value.length > max) throw new OutputError(`模型返回的${label}超过 ${max} 字。`);
  if (value.includes('\0')) throw new OutputError(`模型返回的${label}含有无效字符。`);
  return value.trim();
}

// 只转换能明确表达为文字的值。对象、嵌套列表和超出安全精度的整数不能直接转成文本。
function scalar(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value))) return String(value);
  throw new OutputError('模型返回的字段值格式不支持，请在提取要求中指定使用简单文本。');
}

function fieldValue(value) {
  if (value == null) return null;
  const result = Array.isArray(value)
    ? value
        .filter(v => v != null)
        .map(scalar)
        .filter(Boolean)
        .join('、')
    : scalar(value);
  return result ? text(result, 4000, '字段值') : null;
}

function messageId(value) {
  const id = typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : value;
  return Number.isSafeInteger(id) ? id : null;
}

// 名称映射仅在每个字段均精确对应时使用，禁止根据对象的属性顺序推测列的位置。
function readFields(values, fields) {
  if (values && typeof values === 'object' && !Array.isArray(values)) {
    if (Object.keys(values).length !== fields.length || !fields.every(f => Object.hasOwn(values, f.name)))
      throw new OutputError('模型返回的字段名称与专题设置不一致。');
    values = fields.map(f => values[f.name]);
  }
  if (!Array.isArray(values) || values.length !== fields.length)
    throw new OutputError(`模型没有按专题要求返回 ${fields.length} 个字段。`);
  return fields.map(({ name, type }, i) => ({ name, type, value: fieldValue(values[i]) }));
}

// 同一条原文可能对应多个事项。已通过的事项立即可保存，但只要有一个失败，该原文仍需重试。
export function validateResults(data, messages, fields) {
  if (!Array.isArray(data?.records)) throw new OutputError('模型返回的格式不正确，缺少提取结果列表。');
  if (data.records.length > 100) throw new OutputError('模型一次返回超过 100 条信息，请缩小提取范围。');
  const allowed = new Map(messages.map(m => [m.id, m]));
  const records = [],
    rejected = [];
  for (const item of data.records) {
    const publisher = messageId(item?.publisher);
    const sources = Array.isArray(item?.sources) ? [...new Set(item.sources.map(messageId))] : [];
    if (
      !sources.includes(publisher) ||
      sources.some(id => !allowed.has(id)) ||
      !sources.some(id => !allowed.get(id).context)
    ) {
      // 来源越界或仅引用上下文时无法定位目标，保守地保留当前批次的待处理状态。
      rejected.push({ reason: '模型给出的发布人或原文编号无法在本次提取范围内核对。' });
      continue;
    }
    try {
      records.push({
        publisher,
        sources,
        // 只采纳本批实际交给模型的页码；只有一页时可从输入直接定位。
        filePages: sources.flatMap(message => {
          const file = allowed.get(message).document;
          if (file?.kind !== 'pdf') return [];
          const pages = [...new Set(file.parts.map(p => p.page))];
          return pages
            .filter(page => pages.length === 1 || (Array.isArray(item.filePages) && item.filePages.includes(page)))
            .map(page => ({ message, page }));
        }),
        pages: sources.flatMap(message => (allowed.get(message).pages ?? []).map(page => ({ message, ...page }))),
        title: text(item.title, 160, '标题'),
        summary: text(item.summary, 1000, '摘要'),
        fields: readFields(item.values, fields),
      });
    } catch (error) {
      if (!(error instanceof OutputError)) throw error;
      rejected.push({ sources, reason: error.message });
    }
  }
  return { records, rejected };
}
