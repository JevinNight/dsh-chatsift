/** 共享日期范围、筛选栏吸顶和分页行为。 */
import { React, h } from './runtime.mjs';
const allDates = { startDate: '', endDate: '' };
// 按本机自然日计算快捷区间，跨月、跨年时由日历自动进位，避免 UTC 时差。
function datePresets() {
  const now = new Date();
  const year = now.getFullYear(),
    month = now.getMonth(),
    day = now.getDate();
  const pad = n => String(n).padStart(2, '0');
  const dateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const today = dateKey(now);
  // 周日的 getDay() 为 0，向前回退六天才是本周一。
  const monday = day - ((now.getDay() + 6) % 7);
  return {
    today: { startDate: today, endDate: today },
    week: {
      startDate: dateKey(new Date(year, month, monday)),
      endDate: dateKey(new Date(year, month, monday + 6)),
    },
    month: { startDate: dateKey(new Date(year, month, 1)), endDate: dateKey(new Date(year, month + 1, 0)) },
    allDates,
  };
}
// 保留首尾页和当前页周边的入口，记录再多也不会为每一页创建按钮。
function Pagination({ t, count, result, limit, change, loading }) {
  const { page, total } = result;
  const pages = Math.ceil(total / limit);
  const numbers = [];
  let previous = 0;
  for (const n of new Set([1, page - 1, page, page + 1, pages])) {
    if (n < 1 || n > pages) continue;
    if (n > previous + 1) {
      numbers.push(h('span', { key: `gap-${n}`, className: 'wc-gap' }, '…'));
    }
    previous = n;
    numbers.push(
      h(
        'button',
        {
          key: n,
          className: 'wc-number',
          disabled: loading,
          'aria-current': n === page ? 'page' : undefined,
          onClick: () => change(n),
        },
        n,
      ),
    );
  }
  return h(
    'nav',
    { className: 'wc-nav', 'aria-label': t('pagination') },
    h(
      'div',
      { className: 'wc-row' },
      h('small', null, count('matches', total)),
      h(
        'select',
        {
          'aria-label': t('pageSize'),
          value: limit,
          disabled: loading,
          onChange: e => change(1, Number(e.target.value)),
        },
        ...[20, 50, 100].map(n => h('option', { key: n, value: n }, count('perPage', n))),
      ),
    ),
    h(
      'div',
      { className: 'wc-bar' },
      h('button', { disabled: loading || page <= 1, onClick: () => change(page - 1) }, t('previous')),
      ...numbers,
      h('span', { className: 'wc-pages' }, `${page} / ${pages}`),
      h('button', { disabled: loading || page >= pages, onClick: () => change(page + 1) }, t('next')),
    ),
  );
}
// 三处日期筛选共用相同的自然周、自然月规则和快捷操作。
function Dates({ t, dates, onChange, disabled }) {
  return h(
    'div',
    { className: 'wc-range' },
    h(
      'div',
      { className: 'wc-dates' },
      ...['startDate', 'endDate'].map(key =>
        h(
          React.Fragment,
          { key },
          key === 'endDate' && h('span', null, t('to')),
          h('input', {
            type: 'date',
            'aria-label': t(key),
            value: dates[key],
            disabled,
            onChange: e => onChange({ ...dates, [key]: e.target.value }),
          }),
        ),
      ),
    ),
    h(
      'div',
      { className: 'wc-actions' },
      ...Object.entries(datePresets()).map(([name, range]) =>
        h(
          'button',
          {
            key: name,
            type: 'button',
            className: 'wc-link',
            disabled,
            'aria-pressed': dates.startDate === range.startDate && dates.endDate === range.endDate,
            onClick: () => onChange(datePresets()[name]),
          },
          t(name),
        ),
      ),
    ),
  );
}
const dateError = range =>
  !!range.startDate !== !!range.endDate ? 'incomplete' : range.startDate > range.endDate ? 'reversed' : '';
const dateParams = range => ({ startDate: range.startDate || null, endDate: range.endDate || null });

// 页面顶部受宿主标题栏、系统字体和窄屏换行影响，不使用固定像素偏移。
function usePinnedFilters(scroller, inLibrary, topic) {
  React.useLayoutEffect(() => {
    const root = scroller.current,
      head = root.querySelector('.wc-top'),
      filters = root.querySelector('.wc-filters');
    const measure = () => {
      const offset = head.offsetHeight,
        height = filters?.offsetHeight ?? 0;
      const compact = root.clientHeight - offset - height < 190;
      filters?.classList.toggle('wc-flow', compact);
      root.style.setProperty('--wc-head', `${offset}px`);
      root.style.setProperty('--wc-filter-height', `${compact ? 0 : height}px`);
    };
    const observer = new ResizeObserver(measure);
    for (const node of [root, head, filters]) if (node) observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, [inLibrary, topic]);
}

export { allDates, datePresets, Pagination, Dates, dateError, dateParams, usePinnedFilters };
