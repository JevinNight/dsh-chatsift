/** 按 Office Open XML 的正文节点提取段落和单元格，不加载样式、外部链接或嵌入对象。 */
import { fromBufferPromise } from 'yauzl';
import { SaxesParser } from 'saxes';
import { crc32 } from 'node:zlib';
import { UserError } from './errors.mjs';

// 对内嵌 ZIP 再设独立上限；只解压实际要显示的 XML，不展开图片或外链。
async function entries(data, kind) {
  const match = {
    docx: /^word\/document\.xml$/,
    pptx: /^ppt\/slides\/slide\d+\.xml$/,
    xlsx: /^xl\/(sharedStrings|worksheets\/sheet\d+|workbook)\.xml$/,
  };
  const zip = await fromBufferPromise(data, { strictFileNames: true });
  const files = new Map();
  let size = 0;
  try {
    if (zip.entryCount > 4000) throw new Error();
    for await (const entry of zip.eachEntry()) {
      const name = entry.fileName;
      if (!match[kind].test(name) && !(kind === 'xlsx' && name === 'xl/_rels/workbook.xml.rels')) continue;
      size += entry.uncompressedSize;
      if (size > 16 * 1024 * 1024 || files.size >= 500)
        throw new UserError('文档内容过多，请下载后查看或拆分再提取。');
      if (files.has(name) || entry.isEncrypted()) throw new Error();
      const chunks = [];
      for await (const chunk of await zip.openReadStreamPromise(entry)) chunks.push(chunk);
      const bytes = Buffer.concat(chunks);
      if (crc32(bytes) !== entry.crc32) throw new Error();
      files.set(name, new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    }
  } finally {
    zip.close();
  }
  return files;
}
function parse(xml, { start, end, content }) {
  const parser = new SaxesParser();
  const local = name => name.split(':').at(-1);
  parser.on('doctype', () => {
    throw new Error();
  });
  parser.on('opentag', node => start?.(local(node.name), node.attributes));
  parser.on('closetag', node => end?.(local(node.name)));
  if (content) {
    parser.on('text', content);
    parser.on('cdata', content);
  }
  parser.write(xml).close();
}

// 工作表按清单顺序展示；共享字符串按单元格引用展开，不输出未引用的词库。
function spreadsheet(files, append) {
  const shared = [],
    relations = new Map(),
    sheets = [];
  if (files.has('xl/sharedStrings.xml')) {
    let value = '',
      reading = false;
    parse(files.get('xl/sharedStrings.xml'), {
      start(name) {
        if (name === 't') reading = true;
        if (name === 'si') value = '';
      },
      content(text) {
        if (reading) value += text;
      },
      end(name) {
        if (name === 't') reading = false;
        if (name === 'si') shared.push(value);
      },
    });
  }
  parse(files.get('xl/_rels/workbook.xml.rels'), {
    start(name, a) {
      if (name === 'Relationship' && a.TargetMode !== 'External') relations.set(a.Id, a.Target);
    },
  });
  parse(files.get('xl/workbook.xml'), {
    start(name, a) {
      if (name === 'sheet' && (!a.state || a.state === 'visible')) sheets.push([a.name, relations.get(a['r:id'])]);
    },
  });
  for (const [title, target] of sheets) {
    const xml = files.get(target?.startsWith('/') ? target.slice(1) : 'xl/' + target);
    if (!xml) continue;
    let value = '',
      reading = false,
      type,
      hidden = false,
      heading = true;
    parse(xml, {
      start(name, a) {
        if (name === 'row') hidden = ['1', 'true'].includes(a.hidden);
        if (name === 'c') {
          value = '';
          type = a.t;
        }
        if (name === 't' || name === 'v') reading = true;
      },
      content(text) {
        if (reading) value += text;
      },
      end(name) {
        if (name === 't' || name === 'v') reading = false;
        if (hidden) return;
        if (name === 'c') {
          const cell = type === 's' && /^\d+$/.test(value) ? (shared[Number(value)] ?? '') : value;
          if (heading && cell.trim()) {
            append(`\n【${title}】\n`);
            heading = false;
          }
          if (!heading) append(cell + '\t');
        }
        if (name === 'row') append('\n');
      },
    });
  }
}
export async function officeText(data, kind) {
  const files = await entries(data, kind);
  let result = '';
  function append(text) {
    result += text;
    if (result.length > 2000000) throw new UserError('文档正文过长，请下载后查看。');
  }
  if (kind === 'xlsx') spreadsheet(files, append);
  else
    for (const [name, xml] of [...files].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))) {
      let heading = kind === 'pptx';
      let reading = false;
      parse(xml, {
        start(tag) {
          if (tag === 't') reading = true;
          if (tag === 'tab') append('\t');
        },
        content(text) {
          if (!reading) return;
          // 空白幻灯片没有正文，不能仅凭标题把它判定为提取成功。
          if (heading && text.trim()) {
            append(`\n【幻灯片 ${name.match(/\d+/)[0]}】\n`);
            heading = false;
          }
          append(text);
        },
        end(tag) {
          if (tag === 't') reading = false;
          if (tag === 'p' || tag === 'br') append('\n');
        },
      });
    }
  return result;
}
