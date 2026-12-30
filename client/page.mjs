/** 协调两个页面的筛选、提取进度与弹窗，离开页面后丢弃过期请求。 */
import { React, h, useEffect, useRef, useState } from './runtime.mjs';
import { icon, Dialog } from './ui.mjs';
import { allDates, datePresets, Pagination, Dates, dateError, usePinnedFilters } from './filters.mjs';
import { ImportDialog } from './import.mjs';
// 聊天筛选旁的管理入口，独立于 ZIP 导入流程维护来源分组。
import { CategoryManager } from './categories.mjs';
import { Photo, Transcript } from './messages.mjs';
import { TopicEditor, ExtractDialog, Automatic } from './extraction.mjs';
// 专题的自动提取、编辑和删除均从所属行打开。
import { TopicActions } from './topic-actions.mjs';
import { SyncSettings, SyncDialog } from './sync.mjs';
import { Information, Details, InfoEditor } from './information.mjs';
import styles from './styles.css';
import { Guide } from './guide.mjs';
export function createPage({ subscribe, snapshot, t, count, request }) {
  function Page() {
    React.useSyncExternalStore(subscribe, snapshot, snapshot);
    const [categories, setCategories] = useState(null);
    const presets = datePresets();
    const [filter, setFilter] = useState(() => ({ category: null, keyword: '', limit: 50, ...presets.month }));
    // 用户可能正在编辑其中一个日期，翻页和删除始终沿用上一次有效的查询条件。
    const [dates, setDates] = useState(() => ({ startDate: filter.startDate, endDate: filter.endDate }));
    const [keyword, setKeyword] = useState('');
    const [result, setResult] = useState({ items: [], page: 1, total: 0 });
    const [selectedMessages, setSelectedMessages] = useState([]);
    const selectPageRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [dialog, setDialog] = useState(null);
    const [removing, setRemoving] = useState(false);
    const [notice, setNotice] = useState(null);
    const [error, fail] = useState('');
    const revision = useRef(0);
    const scroller = useRef(null);
    // 全选只覆盖当前页；查询和翻页时清空选择，避免筛选外的记录被误删。
    const selectedOnPage = result.items.filter(item => selectedMessages.includes(item.id)).length;
    const allOnPageSelected = result.items.length > 0 && selectedOnPage === result.items.length;
    useEffect(() => {
      if (selectPageRef.current) selectPageRef.current.indeterminate = selectedOnPage > 0 && !allOnPageSelected;
    }, [selectedOnPage, allOnPageSelected]);
    // 同时切换分组和搜索时只接收最后一次结果；翻页始终使用已经提交的筛选条件。
    async function load(criteria, page = 1, refresh = false, keepPosition = false) {
      const token = ++revision.current;
      let showGuide = false;
      setLoading(true);
      setSelectedMessages([]);
      setFilter(criteria);
      try {
        if (refresh) {
          const status = await request({ action: 'status' });
          if (token !== revision.current) return;
          setCategories(status.categories);
          // 其他窗口也能删除来源。刷新时一并清掉失效的分组和该组的批次筛选。
          if (criteria.category && !status.categories.some(group => group.id === criteria.category)) {
            criteria = { ...criteria, category: null, batch: null };
            setFilter(criteria);
            setNotice(null);
            page = 1;
          }
          overview();
          showGuide = status.showGuide && categories === null;
        }
        const data = await request({
          action: 'query',
          ...criteria,
          page,
          startDate: criteria.startDate || null,
          endDate: criteria.endDate || null,
        });
        if (token !== revision.current) return;
        setResult(data);
        // 首次查询成功才弹出，避免遮挡启动错误或替换已经打开的对话框。
        if (showGuide) setDialog(current => current ?? { guide: true });
        if ((!keepPosition || data.page !== page) && scroller.current) scroller.current.scrollTop = 0;
      } catch (problem) {
        if (token === revision.current) {
          setResult({ items: [], page: 1, total: 0 });
          if (problem.message === t('old')) setCategories(null);
          fail(problem.message);
        }
      } finally {
        if (token === revision.current) setLoading(false);
      }
    }
    useEffect(() => {
      load(filter, 1, true);
      return () => {
        revision.current++;
        overviewToken.current++;
      };
    }, []);
    const close = () => setDialog(null);
    // 新建空分组不打断浏览；改名和删除刷新消息及专题规则，保留日期和已提交的关键词。
    const categoryCreated = saved => setCategories(old => [saved, ...old]);
    const categoryChanged = () => load(filter, result.page, true, true);
    const search = (category, value, range = dates) => {
      if (!!range.startDate !== !!range.endDate) return fail(t('incomplete'));
      if (range.startDate > range.endDate) return fail(t('reversed'));
      setDates(range);
      setKeyword(value);
      setNotice(null);
      load({ category, keyword: value.trim(), limit: filter.limit, ...range });
    };
    // 允许先改任意一端，区间完整且有效时自动筛选；提交时再提示未完成的输入。
    const editDate = range => {
      setDates(range);
      if (!dateError(range)) search(filter.category, keyword, range);
    };
    // 日常浏览保留日期筛选；核对某个 ZIP 时展示该包的全部日期，避免漏掉跨月消息。
    const imported = (info, category) => {
      close();
      setNotice(info);
      setKeyword('');
      if (info.warning) fail(info.warning);
      setDates({ startDate: filter.startDate, endDate: filter.endDate });
      load({ ...filter, category, keyword: '', batch: null }, 1, true);
    };
    const toggleBatch = () => {
      setDates(allDates);
      setKeyword('');
      load({ ...filter, ...allDates, keyword: '', batch: filter.batch ? null : notice.batch });
    };
    const removeSelected = dialog?.removeSelected;
    // 一次提交所选编号；服务端整批校验后软删除，再查询本页补位。
    const confirmRemoveSelected = async () => {
      if (!removeSelected?.length || removing) return;
      setRemoving(true);
      try {
        const updated = await request({ action: 'deleteMessages', ids: removeSelected });
        setCategories(updated.categories);
        close();
        await load(filter, result.page, false, true);
      } catch (problem) {
        close();
        fail(problem.message);
      } finally {
        setRemoving(false);
      }
    };
    const toggleMessage = (id, checked) =>
      setSelectedMessages(current =>
        checked ? (current.includes(id) ? current : [...current, id]) : current.filter(item => item !== id),
      );
    const togglePageSelection = checked => setSelectedMessages(checked ? result.items.map(item => item.id) : []);
    const total = (categories || []).reduce((sum, c) => sum + c.count, 0);
    const filtered = total > 0 && !!(filter.keyword || filter.category || filter.startDate);
    // 两个标签共享任务状态；仅在任务运行时轮询，离开插件后后台仍可保存结果。
    const [inLibrary, setInLibrary] = useState(false);
    const [viewKey, setViewKey] = useState(0);
    const [topics, setTopics] = useState([]);
    const [chosen, choose] = useState(null);
    const [job, setJob] = useState(null);
    const [history, setHistory] = useState(null);
    const [issues, setIssues] = useState(null);
    // 消息与提取结果不是一一对应，分别展示本次任务的进度与已保存数量。
    const taskStats = task =>
      [
        count('savedResults', task.found),
        task.total > task.done && count('outstanding', task.total - task.done),
        task.retries > 0 && count('retried', task.retries),
      ]
        .filter(Boolean)
        .join(' · ');
    const reported = useRef(null);
    // 即使自动任务在首次轮询前结束，也显示失败原因；同一任务只提示一次。
    useEffect(() => {
      if (!job || job.state === 'running' || reported.current === job.id) return;
      reported.current = job.id;
      const errors = [...(job.history || []), job].filter(j => j.error);
      if (errors.length) setIssues(errors);
    }, [job]);
    const [webErrors, setWebErrors] = useState(null);
    // 即使专题没有命中，也能核查网站实际返回了什么，打开时才读取临时摘录。
    const [webPages, setWebPages] = useState(null);
    const showPages = async () => {
      try {
        setWebPages((await request({ action: 'jobPages', job: job.id })).pages);
      } catch (e) {
        fail(e.message);
      }
    };
    const [confirm, setConfirm] = useState(null);
    const active = topics.find(item => item.id === chosen) || topics[0];
    usePinnedFilters(scroller, inLibrary, `${active?.id}-${viewKey}`);
    const running = job?.state === 'running';
    const overviewToken = useRef(0);
    const overview = async () => {
      const token = ++overviewToken.current;
      try {
        const data = await request({ action: 'overview' });
        if (token !== overviewToken.current) return;
        setTopics(data.topics);
        setJob(data.job);
      } catch (e) {
        if (token === overviewToken.current) fail(e.message);
      }
    };
    useEffect(() => {
      if (!running) return;
      let valid = true,
        timer;
      const poll = async () => {
        try {
          const data = await request({ action: 'progress' });
          if (!valid) return;
          setJob(data.job);
          if (data.job?.state !== 'running') {
            if (data.job?.state === 'complete' && data.job.web?.failures.length)
              setWebErrors(data.job.web.failures);
            overview();
            return;
          }
          timer = setTimeout(poll, 1000);
        } catch (e) {
          if (valid) {
            fail(e.message);
            setJob(null);
          }
        }
      };
      timer = setTimeout(poll, 450);
      return () => {
        valid = false;
        clearTimeout(timer);
      };
    }, [running, job?.id]);
    const showTab = (library, topic) => {
      // 查看刚完成的结果时清除旧的搜索条件，避免把新增信息挡在筛选范围外。
      if (topic) {
        choose(topic);
        setViewKey(n => n + 1);
      }
      setInLibrary(library);
      if (scroller.current) scroller.current.scrollTop = 0;
      if (library) overview();
    };
    const jobAction = async action => {
      try {
        setJob((await request({ action, job: job.id })).job);
      } catch (e) {
        fail(e.message);
      }
    };
    const confirmDelete = async () => {
      if (removing) return;
      setRemoving(true);
      try {
        await request({
          action: confirm.info ? 'deleteInfo' : 'deleteTopic',
          topic: confirm.topic.id,
          info: confirm.info?.id,
        });
        if (!confirm.info && job?.topic === confirm.topic.id) await jobAction('dismiss');
        setConfirm(null);
        close();
        overview();
      } catch (e) {
        fail(e.message);
      } finally {
        setRemoving(false);
      }
    };
    const addTopic = () => setDialog({ editor: true });
    const startExtraction = () => {
      if (!inLibrary && dateError(dates)) return fail(t(dateError(dates)));
      setDialog({ extract: true });
    };
    const options = { t, request, fail, onClose: close };
    const saved = () => {
      close();
      overview();
    };
    const toggle = async info => {
      try {
        const row = await request({
          action: 'favorite',
          topic: info.topic,
          info: info.id,
          revision: info.revision,
          favorite: !info.favorite,
        });
        setDialog(d => (d?.info?.id === info.id ? { ...d, info: { ...d.info, ...row } } : d));
        overview();
      } catch (e) {
        fail(e.message);
        overview();
      }
    };
    const libraryView = !active
      ? h(
          'div',
          { className: 'wc-empty' },
          icon('library', 60),
          h('h2', null, t('emptyTopics')),
          h('small', null, t('topicsHint')),
          h('button', { className: 'wc-primary', onClick: addTopic }, icon('plus'), t('createTopic')),
        )
      : h(
          'div',
          { className: 'wc-library' },
          // 专题栏独占一行时由外层限定吸顶范围，避免遮挡下方信息。
          h(
            'div',
            { className: 'wc-topic-rail' },
            h(
              'aside',
              { className: 'wc-topics' },
              h('h2', null, t('topics')),
              h(
                'div',
                { className: 'wc-topic-list' },
                ...topics.map(topic =>
                  h(
                    'div',
                    { className: 'wc-topic-row', key: topic.id },
                    h(
                      'button',
                      {
                        className: 'wc-topic-select',
                        title: topic.name,
                        'aria-pressed': topic.id === active.id,
                        onClick: () => choose(topic.id),
                      },
                      h('span', null, topic.name),
                      h('small', null, topic.count),
                    ),
                    h(TopicActions, {
                      t,
                      topic,
                      running: running && job.topic === topic.id,
                      automatic: item => setDialog({ automatic: item }),
                      edit: item => setDialog({ editor: true, topic: item }),
                      remove: item => setConfirm({ topic: item }),
                    }),
                  ),
                ),
              ),
              h('button', { className: 'wc-add-topic', onClick: addTopic }, icon('plus'), t('addTopic')),
            ),
          ),
          h(Information, {
            key: `${active.id}-${viewKey}`,
            t,
            count,
            request,
            fail,
            scroller,
            categories: categories || [],
            topic: active,
            refresh: topics,
            sync: ids => setDialog({ sync: ids, topic: active }),
            running,
            toggle,
            saved,
            open: (info, tags) => setDialog({ info, tags }),
            extractNow: startExtraction,
          }),
        );
    return h(
      'section',
      { className: 'wc-root', ref: scroller, 'aria-label': t('title') },
      h('style', null, styles),
      h(
        'div',
        { className: 'wc-wrap' },
        h(
          'div',
          { className: 'wc-top' },
          h(
            'header',
            { className: 'wc-heading' },
            h(
              'div',
              { className: 'wc-row' },
              h('h1', null, t('title')),
              categories && !inLibrary && h('small', null, count('records', total)),
            ),
            h(
              'div',
              { className: 'wc-row' },
              h(
                'button',
                {
                  className: 'wc-quiet',
                  title: t('guide'),
                  'aria-label': t('guide'),
                  disabled: !categories || loading,
                  onClick: () => setDialog({ guide: true }),
                },
                icon('guide', 18),
              ),
              h(
                'button',
                {
                  className: 'wc-quiet',
                  'aria-label': t('refresh'),
                  title: t('refresh'),
                  disabled: loading,
                  onClick: () => load(filter, result.page, true),
                },
                icon('refresh', 18),
              ),
              inLibrary && h('button', { onClick: () => setDialog({ syncSettings: true }) }, t('syncSettings')),
              h(
                'button',
                {
                  className: inLibrary ? 'wc-primary' : 'wc-ai',
                  disabled: !categories || loading || running || !total,
                  onClick: startExtraction,
                },
                icon('ai'),
                t('extract'),
              ),
              !inLibrary &&
                h(
                  'button',
                  {
                    className: 'wc-primary',
                    disabled: !categories || loading,
                    onClick: () => setDialog({ import: true }),
                  },
                  icon('upload'),
                  t('add'),
                ),
            ),
          ),
          h(
            'div',
            { className: 'wc-tabs', role: 'tablist' },
            ...['chats', 'library'].map((name, index) =>
              h(
                'button',
                {
                  key: name,
                  role: 'tab',
                  'aria-selected': inLibrary === !!index,
                  onClick: () => showTab(!!index),
                },
                icon(index ? 'library' : 'chat'),
                t(name),
              ),
            ),
          ),
        ),
        job &&
          h(
            'div',
            { className: 'wc-notice wc-row', role: 'status' },
            h(
              'span',
              { className: 'wc-grow' },
              job.auto ? t('auto') + ' · ' : '',
              job.retrying ? count('retrying', job.retrying) : t(job.state),
              ' · ',
              job.name,
              `  ${job.done} / ${job.total} · `,
              running ? count('found', job.found) : taskStats(job),
              job.files?.total > 0 &&
                h('small', null, ' · ', count('fileRead', `${job.files.read} / ${job.files.total}`)),
              job.web?.available > 0 &&
                h(
                  'small',
                  { className: 'wc-web-status' },
                  job.web.total ? count('webRead', `${job.web.read} / ${job.web.total}`) : t('webSkipped'),
                  job.state === 'complete' && !job.found && job.web.read > 0 && ' · ' + t('webNone'),
                ),
            ),
            job.history?.length > 0 &&
              h(
                'button',
                { className: 'wc-link', onClick: () => setHistory(job.history) },
                t('queue'),
                ` (${job.history.length})`,
              ),
            job.web?.failures.length > 0 &&
              h(
                'button',
                { className: 'wc-link', onClick: () => setWebErrors(job.web.failures) },
                count('webFailed', job.web.failures.length),
                ' · ',
                t('webDetails'),
              ),
            !running &&
              job.web?.read > 0 &&
              h('button', { className: 'wc-link', onClick: showPages }, t('webPreview')),
            running
              ? h(
                  'button',
                  { className: 'wc-link', onClick: () => jobAction('stop') },
                  t(job.auto || job.queued ? 'stopQueue' : 'stop'),
                )
              : h(
                  React.Fragment,
                  null,
                  job.found > 0 &&
                    h(
                      'button',
                      {
                        className: 'wc-link',
                        onClick: () => {
                          showTab(true, job.topic);
                          jobAction('dismiss');
                        },
                      },
                      t('view'),
                    ),
                  h(
                    'button',
                    { className: 'wc-quiet', 'aria-label': t('close'), onClick: () => jobAction('dismiss') },
                    icon('close'),
                  ),
                ),
            running && h('progress', { max: job.total, value: job.done }),
          ),
        inLibrary
          ? libraryView
          : h(
              React.Fragment,
              null,
              h(
                'div',
                { className: 'wc-filters' },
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
                    'div',
                    { className: 'wc-bar wc-category-filter' },
                    h(
                      'select',
                      {
                        'aria-label': t('all'),
                        value: filter.category || '',
                        disabled: !categories,
                        onChange: e => search(Number(e.target.value) || null, keyword),
                      },
                      h('option', { value: '' }, t('all')),
                      ...(categories || []).map(c =>
                        h('option', { key: c.id, value: c.id }, `${c.name} (${c.count})`),
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        disabled: !categories || loading,
                        onClick: () => setDialog({ categories: true }),
                      },
                      t('manageGroups'),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'wc-search-input' },
                    h(
                      'label',
                      null,
                      icon('search', 17),
                      h('input', {
                        type: 'search',
                        maxLength: 500,
                        value: keyword,
                        'aria-label': t('placeholder'),
                        placeholder: t('placeholder'),
                        onChange: e => {
                          setKeyword(e.target.value);
                          if (!e.target.value && filter.keyword) search(filter.category, '');
                        },
                      }),
                    ),
                    h('button', { disabled: !categories }, t('search')),
                  ),
                  h(Dates, { t, dates, onChange: editDate, disabled: !categories }),
                ),
              ),
              notice &&
                h(
                  'div',
                  { className: 'wc-notice wc-row', role: 'status' },
                  icon('check', 18),
                  h(
                    'span',
                    { className: 'wc-grow' },
                    notice.duplicate ? t('duplicate') : count('added', notice.added),
                    notice.skipped ? ' · ' + count('skipped', notice.skipped) : '',
                  ),
                  h(
                    'button',
                    { className: 'wc-link', onClick: toggleBatch },
                    t(filter.batch ? 'showAll' : 'thisBatch'),
                  ),
                ),
              result.items.length > 0 &&
                h(
                  'div',
                  { className: 'wc-message-bulk-bar' },
                  h(
                    'label',
                    { className: 'wc-check' },
                    h('input', {
                      ref: selectPageRef,
                      type: 'checkbox',
                      checked: allOnPageSelected,
                      disabled: loading,
                      onChange: event => togglePageSelection(event.target.checked),
                    }),
                    t('selectPage'),
                  ),
                  h('small', { className: 'wc-sub' }, count('selectedMessages', selectedMessages.length)),
                  h(
                    'button',
                    {
                      className: 'wc-danger',
                      disabled: loading || removing || selectedMessages.length === 0,
                      onClick: () => setDialog({ removeSelected: [...selectedMessages] }),
                    },
                    icon('trash'),
                    t('remove'),
                  ),
                ),
              h(Transcript, {
                t,
                request,
                items: result.items,
                filter,
                selected: selectedMessages,
                toggleSelection: toggleMessage,
                loading,
                open: item => setDialog({ photo: item }),
              }),
              !result.items.length
                ? loading
                  ? h('div', { className: 'wc-center', role: 'status' }, t('loading'))
                  : h(
                      'div',
                      { className: 'wc-empty' },
                      icon('chat', 60),
                      h('h2', null, t(filtered ? 'noMatch' : 'empty')),
                      filtered
                        ? h(
                            'button',
                            { className: 'wc-link', onClick: () => search(null, '', allDates) },
                            t('clear'),
                          )
                        : h('small', null, t('emptyHint')),
                    )
                : h(Pagination, {
                    t,
                    count,
                    result,
                    limit: filter.limit,
                    loading,
                    change: (page, limit = filter.limit) => load({ ...filter, limit }, page),
                  }),
            ),
      ),
      dialog?.categories &&
        categories &&
        h(CategoryManager, { ...options, count, categories, created: categoryCreated, changed: categoryChanged }),
      dialog?.editor &&
        h(TopicEditor, {
          ...options,
          topic: dialog.topic,
          saved: id => {
            close();
            // 仅新建后跳转；从其他专题的菜单编辑时保留正在浏览的信息和筛选。
            if (!dialog.topic) choose(id);
            overview();
          },
        }),
      dialog?.extract &&
        h(ExtractDialog, {
          ...options,
          count,
          topics,
          active: active?.id,
          categories,
          filter: inLibrary ? { ...presets.month, category: null, keyword: '', chooseGroups: true } : filter,
          created: id => {
            choose(id);
            overview();
          },
          started: task => {
            close();
            setJob(task);
          },
        }),
      dialog?.syncSettings && h(SyncSettings, { ...options, saved: close }),
      dialog?.sync && h(SyncDialog, { ...options, topic: dialog.topic, ids: dialog.sync }),
      history &&
        h(
          Dialog,
          { t, title: t('queue'), symbol: 'ai', onClose: () => setHistory(null) },
          history.map((j, i) =>
            h('p', { key: i }, j.name, ' · ', t(j.state), ' · ', taskStats(j), j.error && ' · ' + j.error),
          ),
        ),
      dialog?.automatic &&
        h(Automatic, { ...options, topic: dialog.automatic, categories: categories || [], saved }),
      dialog?.info &&
        h(Details, {
          ...options,
          info: dialog.info,
          toggle,
          count,
          edit: () => setDialog({ ...dialog, editing: true }),
          sync: () => setDialog({ sync: [dialog.info.id], topic: active }),
          remove: () => setConfirm({ topic: active, info: dialog.info }),
        }),
      dialog?.editing &&
        h(InfoEditor, {
          ...options,
          info: dialog.info,
          available: dialog.tags,
          onClose: () => setDialog({ ...dialog, editing: false }),
          saved: info => {
            setDialog({ ...dialog, info, editing: false });
            overview();
          },
        }),
      confirm &&
        h(
          Dialog,
          {
            t,
            title: t(confirm.info ? 'deleteInfo' : 'deleteTopic'),
            symbol: 'alert',
            locked: removing,
            onClose: () => setConfirm(null),
            footer: h(
              React.Fragment,
              null,
              h('button', { disabled: removing, onClick: () => setConfirm(null) }, t('cancel')),
              h(
                'button',
                { className: 'wc-danger', disabled: removing, onClick: confirmDelete },
                t(removing ? 'removing' : 'confirmRemove'),
              ),
            ),
          },
          h('strong', null, confirm.info?.title || confirm.topic.name),
          h('p', null, t(confirm.info ? 'deleteInfoHint' : 'deleteTopicHint')),
        ),
      dialog?.guide &&
        h(Guide, {
          t,
          request,
          fail,
          finish: start => {
            if (start) showTab(false);
            setDialog(start ? { import: true } : null);
          },
        }),
      dialog?.import &&
        h(ImportDialog, {
          t,
          categories,
          topics,
          request,
          onClose: close,
          fail,
          imported,
          created: categoryCreated,
        }),
      dialog?.photo &&
        h(
          Dialog,
          {
            t,
            wide: true,
            title: t('image'),
            symbol: 'chat',
            onClose: close,
            footer: h('button', { className: 'wc-primary', onClick: close }, t('close')),
          },
          h(Photo, { row: dialog.photo, t, request }),
        ),
      removeSelected &&
        h(
          Dialog,
          {
            t,
            title: count('removeSelectedTitle', removeSelected.length),
            symbol: 'alert',
            onClose: close,
            locked: removing,
            footer: h(
              React.Fragment,
              null,
              h('button', { onClick: close, disabled: removing }, t('cancel')),
              h(
                'button',
                { className: 'wc-danger', onClick: confirmRemoveSelected, disabled: removing },
                t(removing ? 'removing' : 'confirmRemove'),
              ),
            ),
          },
          h('p', null, t('removeSelectedHint')),
          h('p', { className: 'wc-sub' }, count('selectedMessages', removeSelected.length)),
        ),
      webPages &&
        h(
          Dialog,
          {
            t,
            title: t('webPreview'),
            symbol: 'file',
            onClose: () => setWebPages(null),
            footer: h('button', { onClick: () => setWebPages(null) }, t('close')),
          },
          h(
            'div',
            { className: 'wc-fields' },
            !webPages.length
              ? t('webEmpty')
              : webPages.map(page =>
                  h(
                    'div',
                    { className: 'wc-field', key: page.url },
                    h('strong', null, new URL(page.url).hostname),
                    h('small', null, page.url),
                    h('pre', null, page.text),
                  ),
                ),
          ),
        ),
      webErrors &&
        h(
          Dialog,
          {
            t,
            title: count('webFailed', webErrors.length),
            symbol: 'alert',
            onClose: () => setWebErrors(null),
            footer: h('button', { className: 'wc-primary', onClick: () => setWebErrors(null) }, t('ok')),
          },
          h(
            'div',
            { className: 'wc-field' },
            webErrors.map(({ host, reason }, i) => h('p', { key: i }, h('strong', null, host), ' · ', reason)),
            h('small', null, t('webRetry')),
          ),
        ),
      issues &&
        h(
          Dialog,
          {
            t,
            title: t('taskIssue'),
            symbol: 'alert',
            onClose: () => setIssues(null),
            footer: h('button', { className: 'wc-primary', onClick: () => setIssues(null) }, t('ok')),
          },
          issues.map((task, index) =>
            h(
              'div',
              { key: index, className: 'wc-field' },
              h('strong', null, task.name, ' · ', t(task.state)),
              h('p', null, taskStats(task)),
              h('p', null, task.error),
              task.total > task.done &&
                h(
                  'small',
                  null,
                  t(task.redo ? 'resumeRedo' : 'resumeTask'),
                  (task.hasLinks || !!task.web?.total) && t('resumeLinks'),
                ),
              task.found > 0 &&
                h(
                  'button',
                  {
                    className: 'wc-link',
                    onClick: () => {
                      setIssues(null);
                      showTab(true, task.topic);
                    },
                  },
                  t('view'),
                ),
            ),
          ),
        ),
      error &&
        h(
          Dialog,
          {
            t,
            title: t('error'),
            symbol: 'alert',
            onClose: () => fail(''),
            footer: h('button', { className: 'wc-primary', onClick: () => fail('') }, t('ok')),
          },
          h('p', null, error),
        ),
    );
  }
  return Page;
}
