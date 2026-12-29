/** 本地生成单表 XLSX。只导出用户看到的信息字段，聊天原文、图片和网页正文不入表。 */
// 与本地交付包共用小型 ZIP 写入器。
import { zip } from './zip.mjs';
import { UserError } from './errors.mjs';

const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const relationships = entries =>
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${entries
    .map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${rel}/${type}" Target="${target}"/>`)
    .join('')}</Relationships>`;
const styles = `<styleSheet xmlns="${main}"><fonts count="2"><font><sz val="11"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF176855"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="2"><xf xfId="0" fontId="0" fillId="0" borderId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf xfId="0" fontId="1" fillId="2" borderId="0" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

function column(n) {
  return (n > 26 ? column(Math.floor((n - 1) / 26)) : '') + String.fromCharCode(65 + ((n - 1) % 26));
}
// 所有用户或模型提供的值都作为纯文本，保留前导零，防止公式或超链接被执行。
function cell(value) {
  const text = String(value ?? '')
    .toWellFormed()
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, '')
    .replace(/_x[0-9a-f]{4}_/gi, s => '_x005F_' + s.slice(1));
  if (text.length > 32767) throw new UserError('有一条信息的来源超过 Excel 单元格长度，请减少选中范围。');
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function workbook(items) {
  if (!items.length) throw new UserError('当前筛选范围没有可导出的信息。');
  const fields = [...new Set(items.flatMap(i => i.fields.map(f => f.name)))];
  const labels = [
    '标题',
    '摘要',
    '收藏',
    '标签',
    '发布人',
    '来源分组',
    '首次发布',
    '最近发布',
    '发布次数',
    '引用原文数',
    ...fields,
  ];
  if (labels.length > 256 || labels.length * items.length > 400000)
    throw new UserError('导出的字段或记录过多，请按日期分批导出。');
  const widths = [34, 54, 9, 22, 20, 24, 22, 22, 12, 14];
  const cols = labels
    .map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${widths[i] ?? 26}" customWidth="1"/>`)
    .join('');
  const row = (values, r) =>
    `<row r="${r}">${values.map((v, i) => `<c r="${column(i + 1)}${r}" t="inlineStr" s="${r === 1 ? 1 : 0}"><is><t xml:space="preserve">${cell(v)}</t></is></c>`).join('')}</row>`;
  const rows = items.map((item, i) => {
    const posts = item.posts.length ? item.posts : [item],
      values = new Map(item.fields.map(f => [f.name, f.value]));
    const names = posts.map(p => (p.deleted ? '原文已删除' : p.sender || '未知'));
    return row(
      [
        item.title,
        item.summary,
        item.favorite ? '是' : '否',
        item.tags.join('，'),
        names.join('\n'),
        posts.map(p => p.groupName).join('\n'),
        posts[0].stamp,
        posts.at(-1).stamp,
        posts.length,
        item.sources,
        ...fields.map(f => values.get(f)),
      ],
      i + 2,
    );
  });
  return zip({
    '[Content_Types].xml': `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/></Types>`,
    '_rels/.rels': relationships([['officeDocument', 'xl/workbook.xml']]),
    'xl/workbook.xml': `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="信息库" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': relationships([
      ['worksheet', 'worksheets/sheet1.xml'],
      ['styles', 'styles.xml'],
    ]),
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${row(labels, 1)}${rows.join('')}</sheetData><autoFilter ref="A1:${column(labels.length)}${items.length + 1}"/></worksheet>`,
  });
}
