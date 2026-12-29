/** 专题结果、表格、编辑合并和来源追溯。 */
import { React, h, useEffect, useRef, useState } from './runtime.mjs';
import { icon, Dialog, highlight } from './ui.mjs';
import { allDates, Pagination, Dates, dateError, dateParams } from './filters.mjs';
// 聊天页和信息来源复用同一套本地附件预览。
import { Attachment } from './attachment.mjs';
import { Photo } from './messages.mjs';
// 可拖动表头只负责列宽偏好，不参与勾选、打开详情和导出。
import { ColumnHead, topicWidths } from './columns.mjs';
import { download } from './sync.mjs';
const senderOf = (row, t) => (row.deleted ? t('deleted') : row.sender || t('legacy'));
// 搜索命中未展示的字段时，把命中片段放在首位，避免用户看不出为什么匹配。
function summaryFields(fields, keyword) {
  const compact = fields.filter(f => f.type === 'text' && f.value && f.value.length <= 36);
  const match = keyword && fields.find(f => f.value?.includes(keyword));
  if (!match) return compact.slice(0, 3);
  const index = match.value.indexOf(keyword);
  const from = Math.max(0, index - 10),
    to = index + keyword.length + 16;
  const value = (from ? '…' : '') + match.value.slice(from, to) + (to < match.value.length ? '…' : '');
  return [{ ...match, value }, ...compact.filter(f => f !== match).slice(0, 2)];
}
function Star({ t, info, toggle }) {
  const label = t(info.favorite ? 'unstar' : 'favorite');
  return h(
    'button',
    {
      className: 'wc-star',
      title: label,
      'aria-label': label,
      'aria-pressed': info.favorite,
      onClick: () => toggle(info),
    },
    info.favorite ? '★' : '☆',
  );
}
function Labels({ t, info }) {
  return h(
    'span',
    { className: 'wc-tags' },
    info.tags.map(tag => h('span', { className: 'wc-tag', key: tag }, tag)),
    info.edited && h('span', null, t('edited')),
  );
}

// 只修改提取结果，字段名称和类型沿用提取时的快照，不会影响原文和专题模板。
function InfoEditor({ t, info, available, request, fail, onClose, saved }) {
  const [title, setTitle] = useState(info.title),
    [summary, setSummary] = useState(info.summary);
  const [values, setValues] = useState(info.fields.map(f => f.value ?? ''));
  const [text, setText] = useState(info.tags.join('，')),
    [busy, setBusy] = useState(false);
  const tags = [
    ...new Set(
      text
        .split(/[,，]/)
        .map(s => s.trim())
        .filter(Boolean),
    ),
  ];
  const save = async () => {
    setBusy(true);
    try {
      const row = await request({
        action: 'editInfo',
        info: info.id,
        topic: info.topic,
        revision: info.revision,
        title,
        summary,
        values,
        tags,
      });
      saved({ ...info, ...row });
    } catch (e) {
      fail(e.message);
      setBusy(false);
    }
  };
  return h(
    Dialog,
    {
      t,
      title: t('editInfo'),
      symbol: 'library',
      onClose,
      locked: busy,
      footer: h(
        React.Fragment,
        null,
        h('button', { disabled: busy, onClick: onClose }, t('cancel')),
        h(
          'button',
          { className: 'wc-primary', disabled: busy || !title.trim() || !summary.trim(), onClick: save },
          t('saveInfo'),
        ),
      ),
    },
    h(
      'div',
      { className: 'wc-fields' },
      h(
        'label',
        { className: 'wc-field' },
        t('infoName'),
        h('input', { value: title, maxLength: 160, disabled: busy, onChange: e => setTitle(e.target.value) }),
      ),
      h(
        'div',
        { className: 'wc-field' },
        h(
          'label',
          { className: 'wc-field' },
          t('tags'),
          h('input', {
            value: text,
            disabled: busy,
            placeholder: t('tagHint'),
            onChange: e => setText(e.target.value),
          }),
        ),
        h(
          'div',
          { className: 'wc-row' },
          available
            .filter(tag => !tags.includes(tag))
            .slice(0, 10)
            .map(tag =>
              h(
                'button',
                {
                  key: tag,
                  className: 'wc-link',
                  disabled: busy,
                  onClick: () => setText([...tags, tag].join('，')),
                },
                '+ ',
                tag,
              ),
            ),
        ),
      ),
      h(
        'label',
        { className: 'wc-field' },
        t('summary'),
        h('textarea', {
          value: summary,
          maxLength: 1000,
          disabled: busy,
          onChange: e => setSummary(e.target.value),
        }),
      ),
      info.fields.map((f, i) =>
        h(
          'label',
          { key: f.name, className: 'wc-field' },
          f.name,
          h(f.type === 'long' || values[i].includes('\n') ? 'textarea' : 'input', {
            value: values[i],
            disabled: busy,
            maxLength: 4000,
            onChange: e => setValues(values.map((v, n) => (n === i ? e.target.value : v))),
          }),
        ),
      ),
    ),
  );
}

// 疑似重复可以逐对忽略。手动勾选两条时只提供合并，确认后才改写信息。
function Compare({ t, topic, selection, request, fail, onClose, saved }) {
  const [pairs, setPairs] = useState(selection ? [selection] : null),
    [index, setIndex] = useState(0);
  const [primary, setPrimary] = useState(0),
    [busy, setBusy] = useState(false);
  // 仅保留上一次操作用于撤销。每次决定后重新取候选，补上原先排在 50 对以外的结果。
  const [ignored, setIgnored] = useState(null);
  const move = n => {
    setIndex(n);
    setPrimary(0);
  };
  useEffect(() => {
    if (selection) return;
    let active = true;
    request({ action: 'similar', topic: topic.id }).then(
      ({ pairs, items }) => {
        if (!active) return;
        const byId = new Map(items.map(item => [item.id, item]));
        setPairs(pairs.map(ids => ids.map(id => byId.get(id))));
        setIndex(i => Math.max(0, Math.min(i, pairs.length - 1)));
        setPrimary(0);
        setBusy(false);
      },
      e => {
        if (active) {
          onClose();
          fail(e.message);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [ignored, selection, topic.id]);
  const pair = pairs?.[index];
  const decide = async action => {
    if (busy) return;
    setBusy(true);
    const records =
      action === 'restorePair'
        ? ignored
        : [pair[primary], pair[1 - primary]].map(({ id, revision }) => ({ id, revision }));
    try {
      await request({ action, topic: topic.id, records });
      if (action === 'mergeInfo') saved();
      else setIgnored(action === 'ignorePair' ? records : null);
    } catch (e) {
      setBusy(false);
      fail(e.message);
    }
  };
  return h(
    Dialog,
    {
      t,
      title: t('mergeCheck'),
      symbol: 'library',
      wide: true,
      onClose,
      locked: busy,
      footer: h(
        React.Fragment,
        null,
        ignored &&
          h(
            'button',
            { className: 'wc-link wc-undo', disabled: busy, onClick: () => decide('restorePair') },
            t('undoIgnore'),
          ),
        h('button', { disabled: busy, onClick: onClose }, t(selection ? 'cancel' : 'close')),
        pair &&
          !selection &&
          h(
            'button',
            { disabled: busy, title: t('ignoreHint'), onClick: () => decide('ignorePair') },
            t('ignorePair'),
          ),
        pair &&
          h(
            'button',
            { className: 'wc-primary', disabled: busy, onClick: () => decide('mergeInfo') },
            t('mergeConfirm'),
          ),
      ),
    },
    !pairs
      ? t('loading')
      : !pair
        ? t('noPairs')
        : h(
            'div',
            { className: 'wc-fields' },
            pairs.length > 1 &&
              h(
                'div',
                { className: 'wc-row wc-between' },
                h('button', { disabled: busy || !index, onClick: () => move(index - 1) }, t('previous')),
                `${index + 1} / ${pairs.length}`,
                h(
                  'button',
                  { disabled: busy || index === pairs.length - 1, onClick: () => move(index + 1) },
                  t('next'),
                ),
              ),
            h(
              'div',
              { className: 'wc-compare' },
              pair.map((item, i) =>
                h(
                  'section',
                  { className: 'wc-field' + (primary === i ? ' wc-main' : ''), key: item.id },
                  h(
                    'button',
                    { disabled: busy, 'aria-pressed': primary === i, onClick: () => setPrimary(i) },
                    primary === i && icon('check'),
                    t(primary === i ? 'primary' : 'makePrimary'),
                  ),
                  h('strong', null, item.title),
                  h('small', null, senderOf(item, t), ' · ', item.groupName, ' · ', item.stamp),
                  h(Labels, { t, info: item }),
                  h('p', null, item.summary),
                  item.fields.map(f =>
                    h('p', { key: f.name }, h('small', null, f.name, ' · '), f.value || t('missingValue')),
                  ),
                ),
              ),
            ),
            h(
              'div',
              { className: 'wc-field' },
              !selection && h('small', null, t('ignoreHint')),
              h('small', null, t('mergeRule')),
            ),
          ),
  );
}

// 表格按本页实际字段展开，兼容更换专题模板前的历史数据。
function Grid({ t, topic, items, check, open, toggle }) {
  const fields = [...new Set(items.flatMap(i => i.fields.map(f => f.name)))];
  const widths = topicWidths(topic);
  const grid = useRef(null);
  // 仅在还能看到右侧数据时固定标题。拖宽标题或收窄面板后，仍能横向滚动到最后一列。
  React.useLayoutEffect(() => {
    const panel = grid.current,
      title = panel.querySelector('th');
    const pin = () => panel.toggleAttribute('data-pin', panel.clientWidth - title.offsetWidth >= 160);
    const observer = new ResizeObserver(pin);
    observer.observe(panel);
    observer.observe(title);
    pin();
    return () => observer.disconnect();
  }, []);
  const columns = [
    ['infoName', 338],
    ['author', 148],
    ['groups', 144],
    ['range', 164],
    ...fields.map(name => [`field:${name}`, 188, name]),
    ['tags', 140],
    ['summary', 300],
  ];
  return h(
    'div',
    { className: 'wc-grid', ref: grid },
    h(
      'table',
      null,
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          columns.map(([id, initial, name]) =>
            h(ColumnHead, { key: id, id, initial, name: name ?? t(id), widths, t }),
          ),
        ),
      ),
      h(
        'tbody',
        null,
        items.map(info => {
          const values = new Map(info.fields.map(f => [f.name, f.value]));
          const posts = info.posts.length ? info.posts : [info];
          const cells = [
            [...new Set(posts.map(p => senderOf(p, t)))].join('、'),
            [...new Set(posts.map(p => p.groupName))].join('、'),
            posts.at(-1).stamp,
            ...fields.map(name => values.get(name)),
            info.tags.join('、'),
            info.summary,
          ];
          return h(
            'tr',
            { key: info.id },
            h(
              'td',
              null,
              h(
                'div',
                { className: 'wc-bar' },
                check(info),
                h(Star, { t, info, toggle }),
                h('button', { className: 'wc-link', onClick: () => open(info), title: info.title }, info.title),
              ),
            ),
            cells.map((cell, i) => h('td', { key: i, title: cell || '' }, cell || '—')),
          );
        }),
      ),
    ),
  );
}

function Details({ t, info, onClose, request, remove, fail, sync, toggle, edit, count }) {
  const [photo, setPhoto] = useState(null);
  const posts = info.posts;
  const [context, setContext] = useState(false);
  const [sources, setSources] = useState(null);
  useEffect(() => {
    let valid = true;
    request({ action: 'sources', info: info.id, context }).then(
      ({ items }) => {
        if (valid) setSources(items);
      },
      e => {
        if (valid) {
          onClose();
          fail(e.message);
        }
      },
    );
    return () => {
      valid = false;
    };
  }, [info.id, context]);
  return h(
    Dialog,
    {
      t,
      drawer: true,
      symbol: 'library',
      title: t('infoDetail'),
      onClose,
      footer: h(
        React.Fragment,
        null,
        h('button', { className: 'wc-link wc-danger-link', onClick: remove }, t('deleteInfo')),
        h('button', { onClick: edit }, t('editInfo')),
        h('button', { className: 'wc-primary', onClick: sync }, t('sync')),
        h('button', { onClick: onClose }, t('close')),
      ),
    },
    h(
      'div',
      { className: 'wc-fields' },
      h(
        'div',
        { className: 'wc-field' },
        h(
          'div',
          { className: 'wc-bar' },
          h('h2', { className: 'wc-grow' }, info.title),
          h(Star, { t, info, toggle }),
        ),
        h(Labels, { t, info }),
        h('pre', null, info.summary),
      ),
      h(
        'dl',
        { className: 'wc-facts' },
        ...info.fields.map(f =>
          h(React.Fragment, { key: f.name }, h('dt', null, f.name), h('dd', null, f.value || t('missingValue'))),
        ),
      ),
      posts.length > 0 &&
        h(
          'div',
          { className: 'wc-field' },
          h('strong', null, t('history'), ' · ', count('posts', posts.length)),
          h('small', null, posts[0].stamp, ' — ', posts.at(-1).stamp),
          h(
            'small',
            null,
            count('people', new Set(posts.map(p => p.sender).filter(Boolean)).size),
            ' · ',
            count('groupTotal', new Set(posts.map(p => p.groupName)).size),
          ),
          posts.map(p => h('small', { key: p.id }, p.stamp, ' · ', senderOf(p, t), ' · ', p.groupName)),
        ),
      photo &&
        h(
          Dialog,
          { t, title: t('image'), wide: true, symbol: 'chat', onClose: () => setPhoto(null) },
          h(Photo, { row: photo, t, request }),
        ),
      h(
        'div',
        { className: 'wc-field' },
        h('strong', null, t('author'), ' · ', senderOf(info, t)),
        h('small', null, info.groupName, ' · ', info.stamp || t('unknown')),
        h('small', null, t('extracted'), ' · ', new Date(info.extracted).toLocaleString()),
      ),
      h(
        'div',
        { className: 'wc-field' },
        h(
          'div',
          { className: 'wc-row wc-between' },
          h('strong', null, t('source')),
          h(
            'button',
            { className: 'wc-link', 'aria-pressed': context, onClick: () => setContext(!context) },
            t(context ? 'hideContext' : 'context'),
          ),
        ),
        !sources
          ? t('loading')
          : sources.map(m =>
              h(
                'div',
                { key: m.id, className: 'wc-source' + (m.source ? ' wc-cited' : '') },
                h('small', null, senderOf(m, t), ' · ', m.groupName, ' · ', m.stamp || t('unknown')),
                !m.deleted &&
                  (m.file
                    ? h(Attachment, { row: m, t, request })
                    : m.picture
                      ? h(Photo, { t, row: m, request, open: setPhoto })
                      : h('pre', null, m.body)),
                m.pages?.map(page =>
                  h(
                    'details',
                    { key: page.url },
                    h('summary', null, t('webSource'), ' · ', new URL(page.url).hostname),
                    h('small', null, page.url),
                    h('pre', null, page.excerpt),
                  ),
                ),
              ),
            ),
      ),
    ),
  );
}

// 信息结果和原始聊天各自保留筛选条件，初次打开信息库展示所有日期。
function Information({
  t,
  count,
  topic,
  categories,
  request,
  fail,
  open,
  edit,
  refresh,
  extractNow,
  running,
  scroller,
  sync,
  toggle,
  automatic,
  saved,
}) {
  const [filter, setFilter] = useState({ ...allDates, category: null, keyword: '', limit: 50, page: 1 });
  const [keyword, setKeyword] = useState('');
  const [dates, setDates] = useState(allDates);
  const [result, setResult] = useState(null);
  const [table, setTable] = useState(false),
    [compare, setCompare] = useState(null),
    [exporting, setExporting] = useState(false);
  const lastFilter = useRef(null);
  const check = info =>
    h('input', {
      type: 'checkbox',
      'aria-label': info.title,
      checked: checked.includes(info.id),
      onChange: e => setChecked(e.target.checked ? [...checked, info.id] : checked.filter(id => id !== info.id)),
    });
  // 与 Markdown 一致，Excel 只导出本页明确勾选的条目。
  const excel = async () => {
    if (!checked.length || exporting) return;
    setExporting(true);
    try {
      const blob = await request({
        action: 'excel',
        topic: topic.id,
        ...filter,
        ...dateParams(filter),
        ids: checked,
      });
      const link = document.createElement('a'),
        url = URL.createObjectURL(blob);
      link.href = url;
      link.download = topic.name.replace(/[\\/:*?"<>|]/g, '_') + '-' + checked.length + '.xlsx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) {
      fail(e.message);
    } finally {
      setExporting(false);
    }
  };
  // 只对当前页可见结果操作；翻页和筛选均取消旧选择。
  const [checked, setChecked] = useState([]);
  useEffect(() => {
    let valid = true;
    const changed = lastFilter.current !== filter;
    lastFilter.current = filter;
    if (changed) {
      setChecked([]);
      setResult(null);
    }
    request({ action: 'information', topic: topic.id, ...filter, ...dateParams(filter) }).then(
      data => {
        if (valid) {
          setResult(data);
          setChecked(old => old.filter(id => data.items.some(i => i.id === id)));
          if (changed && scroller.current) scroller.current.scrollTop = 0;
        }
      },
      e => {
        if (valid) fail(e.message);
      },
    );
    return () => {
      valid = false;
    };
  }, [topic.id, filter, refresh]);
  const search = (category, value, range = dates) => {
    if (dateError(range)) return fail(t(dateError(range)));
    setKeyword(value);
    setDates(range);
    setFilter({ ...filter, ...range, category, keyword: value.trim(), page: 1 });
  };
  const clear = () => {
    setDates(allDates);
    setKeyword('');
    setFilter({ ...allDates, category: null, keyword: '', page: 1, limit: filter.limit });
  };
  return h(
    'div',
    { className: 'wc-info' },
    compare &&
      h(Compare, {
        t,
        request,
        topic,
        fail,
        selection: compare.items,
        onClose: () => setCompare(null),
        saved: () => {
          setCompare(null);
          setChecked([]);
          saved();
        },
      }),
    h(
      'div',
      { className: 'wc-filters' },
      h(
        'div',
        { className: 'wc-row wc-between wc-topic-title' },
        h('h2', { className: 'wc-grow' }, topic.name),
        h(
          'button',
          { className: 'wc-link', onClick: automatic },
          t('auto'),
          topic.auto.length ? ` · ${topic.auto.length}` : '',
        ),
        h('button', { className: 'wc-link', disabled: running, onClick: edit }, t('editTopic')),
      ),
      h(
        'form',
        {
          className: 'wc-search',
          onSubmit: e => {
            e.preventDefault();
            search(filter.category, keyword);
          },
        },
        h(
          'select',
          {
            'aria-label': t('groups'),
            value: filter.category || '',
            onChange: e => search(Number(e.target.value) || null, keyword),
          },
          h('option', { value: '' }, t('all')),
          ...categories.map(c => h('option', { key: c.id, value: c.id }, c.name)),
        ),
        h(
          'div',
          { className: 'wc-search-input' },
          h(
            'label',
            null,
            icon('search'),
            h('input', {
              type: 'search',
              value: keyword,
              maxLength: 500,
              placeholder: t('infoSearch'),
              'aria-label': t('infoSearch'),
              onChange: e => {
                setKeyword(e.target.value);
                if (!e.target.value && filter.keyword) search(filter.category, '');
              },
            }),
          ),
          h('button', null, t('search')),
        ),
        h(Dates, {
          t,
          dates,
          onChange: range => {
            setDates(range);
            if (!dateError(range)) search(filter.category, keyword, range);
          },
        }),
      ),
      h(
        'div',
        { className: 'wc-row wc-tools' },
        h(
          'select',
          {
            'aria-label': t('tags'),
            value: filter.tag || '',
            onChange: e => setFilter({ ...filter, tag: e.target.value, page: 1 }),
          },
          h('option', { value: '' }, t('allTags')),
          [...new Set([filter.tag, ...(result?.tags ?? [])].filter(Boolean))].map(tag =>
            h('option', { value: tag, key: tag }, tag),
          ),
        ),
        h(
          'label',
          { className: 'wc-check' },
          h('input', {
            type: 'checkbox',
            checked: !!filter.favorite,
            onChange: e => setFilter({ ...filter, favorite: e.target.checked, page: 1 }),
          }),
          t('onlyStars'),
        ),
        (filter.favorite || filter.tag || filter.category || filter.keyword || filter.startDate) &&
          h('button', { className: 'wc-link', onClick: clear }, t('clear')),
        h('div', { className: 'wc-grow' }),
        topic.count > 1 && h('button', { className: 'wc-link', onClick: () => setCompare({}) }, t('similar')),
        h(
          'div',
          { className: 'wc-toggle' },
          ['list', 'table'].map((key, i) =>
            h('button', { key, 'aria-pressed': table === !!i, onClick: () => setTable(!!i) }, t(key)),
          ),
        ),
      ),
      result?.total > 0 &&
        h(
          'div',
          { className: 'wc-row wc-sync-bar' },
          h(
            'label',
            { className: 'wc-check' },
            h('input', {
              type: 'checkbox',
              checked: checked.length === result.items.length,
              onChange: e => setChecked(e.target.checked ? result.items.map(i => i.id) : []),
            }),
            t('syncPage'),
            checked.length > 0 && ` (${checked.length})`,
          ),
          checked.length === 2 &&
            h(
              'button',
              {
                className: 'wc-link',
                onClick: () => setCompare({ items: result.items.filter(i => checked.includes(i.id)) }),
              },
              t('merge'),
            ),
          h(
            'button',
            {
              className: 'wc-link',
              disabled: !checked.length || exporting,
              onClick: excel,
              title: t('excelPick'),
            },
            t('excel'),
          ),
          h(
            'button',
            {
              className: 'wc-link',
              disabled: !checked.length,
              onClick: () => download(request, fail, topic, checked),
            },
            t('syncLocal'),
          ),
          h('button', { className: 'wc-ai', disabled: !checked.length, onClick: () => sync(checked) }, t('sync')),
        ),
    ),
    !result
      ? h('small', null, t('loading'))
      : !result.total
        ? h(
            'div',
            { className: 'wc-empty' },
            icon('library', 56),
            h('h2', null, t(topic.count ? 'noMatch' : 'noInfo')),
            topic.count
              ? h('button', { className: 'wc-link', onClick: clear }, t('clear'))
              : h('button', { className: 'wc-link', disabled: running, onClick: extractNow }, t('extract')),
          )
        : h(
            React.Fragment,
            null,
            table
              ? h(Grid, {
                  t,
                  topic: topic.id,
                  items: result.items,
                  check,
                  open: info => open(info, result.tags),
                  toggle,
                })
              : result.items.map(info =>
                  h(
                    'div',
                    { className: 'wc-pick', key: info.id },
                    h('label', null, check(info)),
                    h(
                      'button',
                      { className: 'wc-insight', onClick: () => open(info, result.tags) },
                      h('strong', null, highlight(info.title, filter.keyword)),
                      h(Labels, { t, info }),
                      h('span', { className: 'wc-excerpt' }, highlight(info.summary, filter.keyword)),
                      h(
                        'span',
                        { className: 'wc-tags' },
                        ...summaryFields(info.fields, filter.keyword).map(f =>
                          h('span', { key: f.name }, f.name, ' · ', highlight(f.value, filter.keyword)),
                        ),
                      ),
                      h(
                        'small',
                        null,
                        highlight(senderOf(info, t), filter.keyword),
                        ' · ',
                        info.groupName,
                        ' · ',
                        info.stamp || t('unknown'),
                        ' · ',
                        count('sourceCount', info.sources),
                        info.fileCount > 0 && ' · ' + count('fileCount', info.fileCount),
                        info.posts.length ? ' · ' + count('posts', info.posts.length) : '',
                      ),
                    ),
                    h(Star, { t, info, toggle }),
                  ),
                ),
            h(Pagination, {
              t,
              count,
              result,
              limit: filter.limit,
              change: (page, limit = filter.limit) => setFilter({ ...filter, page, limit }),
            }),
          ),
  );
}

export { Information, Details, InfoEditor };
