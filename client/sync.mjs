/** 管理可选的知识库连接，仅在确认预览后提交同步。 */
import { React, h, useEffect, useRef, useState } from './runtime.mjs';
import { Dialog, icon } from './ui.mjs';
// 目标名称、品牌图标与独立配置弹窗由设置模块统一提供。
import { SyncSettings, destinations, DestinationLogo } from './sync-settings.mjs';

// Markdown 直接通过本地浏览器下载。
async function download(request, fail, topic, ids) {
  try {
    const { items } = await request({ action: 'syncPreview', topic: topic.id, ids, name: 'markdown' });
    const url = URL.createObjectURL(
      new Blob([items.map(i => i.text).join('\n---\n\n')], { type: 'text/markdown;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `${topic.name.replace(/[\\/:*?"<>|]/g, '_')}-${items.length}.md`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch (e) {
    fail(e.message);
  }
}

// 各平台独立选文件；同名条目附带编号，普通上传文件在 ima 中只作提示。
function FilePicker({ t, target, change, refresh }) {
  const { kind, list, choice, loading, error } = target;
  const label = destinations[kind];
  const value = choice?.id ? `file:${choice.id}` : choice ? 'new' : '';
  const titles = new Set(),
    duplicates = new Set();
  for (const { title } of list?.files ?? []) {
    if (titles.has(title)) duplicates.add(title);
    titles.add(title);
  }
  return h(
    React.Fragment,
    null,
    h(
      'div',
      { className: 'wc-row' },
      h(
        'select',
        {
          className: 'wc-grow',
          'aria-label': `${label} ${t('syncFile')}`,
          disabled: !list || loading,
          value,
          onChange: e =>
            change(e.target.value === 'new' ? { title: list.title } : { id: e.target.value.slice(5) }),
        },
        !choice && h('option', { value: '', disabled: true }, t(loading ? 'loading' : 'syncPickFile')),
        h('option', { value: 'new' }, t('syncNewFile')),
        list?.files.map(file =>
          h(
            'option',
            { key: file.id, value: `file:${file.id}`, disabled: file.readOnly },
            `${kind === 'obsidian' ? file.id : file.title}${duplicates.has(file.title) ? ` · ${file.id}` : ''}${file.readOnly ? ` · ${t('syncReadOnly')}` : ''}`,
          ),
        ),
      ),
      h(
        'button',
        {
          className: 'wc-quiet',
          disabled: loading,
          title: t('refresh'),
          'aria-label': `${label} ${t('refresh')}`,
          onClick: refresh,
        },
        icon('refresh'),
      ),
    ),
    value === 'new' &&
      h(
        'div',
        { className: 'wc-row' },
        h('input', {
          className: 'wc-grow',
          disabled: loading,
          'aria-label': `${label} ${t('syncFilename')}`,
          placeholder: t('syncFilename'),
          value: choice.title,
          onChange: e => change({ title: e.target.value }),
        }),
        kind === 'obsidian' && !/\.md$/i.test(choice.title.trim()) && h('small', null, '.md'),
      ),
    error && h('small', { className: 'wc-invalid', role: 'alert' }, error),
    list && !choice && h('small', { className: 'wc-invalid' }, t('syncAmbiguous')),
    list &&
      choice &&
      h(
        'small',
        null,
        t(
          kind === 'ima'
            ? choice.id
              ? 'syncImaAppend'
              : 'syncImaCreate'
            : choice.id
              ? 'syncAppend'
              : 'syncCreate',
        ),
      ),
  );
}

// 打开窗口或刷新时读取目录。编辑文件名仅重算本地预览，不重复请求第三方服务。
function SyncDialog({ t, request, fail, onClose, topic, ids }) {
  const [config, setConfig] = useState(null);
  const [settings, setSettings] = useState(false);
  // 来源开关也属于这次预览的表单版本。即使快速切回原值，仍须等最新计划返回。
  const source = config?.source ?? false;
  const setSource = value => setConfig(old => ({ ...old, source: value }));
  const [retry, setRetry] = useState(false);
  const [includeLegacy, setIncludeLegacy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [progress, setProgress] = useState(null);
  const stop = useRef(false);
  const running = progress && !progress.done;
  const update = (kind, patch, revision) => {
    setConfig(old =>
      !old || old.revision !== revision
        ? old
        : { ...old, targets: old.targets.map(c => (c.kind === kind ? { ...c, ...patch } : c)) },
    );
  };
  const refresh = async (kind, revision) => {
    // 目录刷新时保留已选文件和输入行，加载完成前禁止编辑或据此生成计划。
    update(kind, { loading: true, error: '' }, revision);
    try {
      const list = await request({ action: 'syncFiles', topic: topic.id, name: kind, revision });
      update(kind, { list, choice: list.choice, loading: false }, revision);
    } catch (e) {
      update(kind, { loading: false, list: null, choice: null, error: e.message }, revision);
    }
  };
  const load = async () => {
    setConfig(null);
    setPreview(null);
    setIncludeLegacy(false);
    try {
      const { targets, revision } = await request({ action: 'syncConnections' });
      const enabled = targets
        .filter(c => c.enabled && c.configured)
        .map(c => ({ ...c, selected: true, loading: true }));
      setConfig({ revision, targets: enabled, source });
      for (const c of enabled) refresh(c.kind, revision);
    } catch (e) {
      onClose();
      fail(e.message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    let valid = true;
    setRetry(false);
    setIncludeLegacy(false);
    if (!config) return;
    const selected = config.targets.filter(c => c.selected);
    if (!selected.length || config.targets.some(c => c.loading)) return;
    // 为输入留出短暂间隔，失效响应不得覆盖后来的文件选择。
    const timer = setTimeout(async () => {
      const plans = await Promise.all(
        selected.map(async ({ kind, list, choice, error }) => {
          if (!list || !choice) return { kind, error };
          try {
            const data = await request({
              action: 'syncPreview',
              topic: topic.id,
              ids,
              source: config.source,
              name: kind,
              revision: config.revision,
              catalog: list.catalog,
              choice,
            });
            return { kind, ...data };
          } catch (e) {
            return { kind, error: e.message };
          }
        }),
      );
      if (!valid) return;
      const available = plans.filter(p => p.token);
      const items = available[0]?.items;
      if (
        available.some(
          p => p.items.length !== items.length || p.items.some((item, i) => item.digest !== items[i].digest),
        )
      ) {
        setPreview({ config, plans: [] });
        fail(t('syncChanged'));
        return;
      }
      setPreview({ config, plans, items });
    }, 160);
    return () => {
      valid = false;
      clearTimeout(timer);
    };
  }, [config]);

  // 预览必须与当前表单完全一致，避免改名、切换勾选后沿用上一批令牌。
  const current = preview?.config === config ? preview : null;
  const plans = current?.plans ?? [];
  // 保留原预览和展开位置，选择全部取消或新计划失败时立即退出加载态。
  const refreshing = !config || (!current && config.targets.some(c => c.selected));
  const display = refreshing ? preview : current;
  const visiblePlans = display?.plans ?? [];
  const canSend = i =>
    i.state === 'ready' || (i.state === 'unknown' && retry) || (i.state === 'legacy' && includeLegacy);
  const pending = plans.filter(p => p.items?.some(canSend));
  const incomplete = config?.targets.some(c => c.selected && !plans.find(p => p.kind === c.kind)?.token);
  const send = async () => {
    if (progress || !pending.length || incomplete) return;
    stop.current = false;
    const results = {};
    setProgress({ results, done: false });
    for (const plan of pending) {
      if (stop.current) break;
      try {
        results[plan.kind] = await request({ action: 'syncSend', token: plan.token, retry, includeLegacy });
      } catch (e) {
        results[plan.kind] = { state: 'unknown', reason: e.message };
      }
      setProgress({ results: { ...results }, done: false });
    }
    setProgress({ results, done: true });
  };
  const targetCard = c => {
    const plan = c.selected && visiblePlans.find(p => p.kind === c.kind);
    const items = plan?.items ?? [];
    const count = items.filter(canSend).length;
    const skipped = items.filter(i => i.state === 'synced' || (i.state === 'legacy' && !includeLegacy)).length;
    const result = progress?.results[c.kind];
    const sent = result?.state === 'sent' ? result.count : 0;
    const unknown =
      items.filter(i => i.state === 'unknown' && (!retry || (progress?.done && !sent))).length +
      (result?.state === 'unknown' ? items.filter(i => canSend(i) && i.state !== 'unknown').length : 0);
    const unsent = items.length - sent - skipped - unknown;
    const edit = patch => update(c.kind, patch, config.revision);
    return h(
      'div',
      { className: 'wc-destination', key: c.kind },
      h(
        'label',
        { className: 'wc-check' },
        h('input', {
          type: 'checkbox',
          checked: c.selected,
          disabled: !!progress,
          onChange: e => edit({ selected: e.target.checked }),
        }),
        h(DestinationLogo, { kind: c.kind }),
        destinations[c.kind],
      ),
      h('small', null, c.list?.label || c.label, c.kind === 'ima' && ` / ${t('syncImaRoot')}`),
      c.selected &&
        !progress &&
        h(FilePicker, {
          t,
          target: c,
          change: choice => edit({ choice }),
          refresh: () => refresh(c.kind, config.revision),
        }),
      progress && plan?.file && h('strong', null, plan.file.title, c.kind === 'obsidian' ? '.md' : ''),
      ((!refreshing && plan?.error && !c.error) || (progress && c.error) || result?.reason) &&
        h('small', { className: 'wc-invalid', role: 'alert' }, result?.reason || plan?.error || c.error),
      items.length > 0 &&
        h(
          'small',
          { 'aria-busy': refreshing },
          t(progress ? 'syncSent' : 'syncReady'),
          ' ',
          progress ? sent : count,
          ' · ',
          t('syncSkipped'),
          ' ',
          skipped,
          unknown > 0 && ` · ${t('syncUnknown')} ${unknown}`,
          progress?.done && unsent > 0 && ` · ${t('syncUnsent')} ${unsent}`,
        ),
    );
  };
  const toggle = (key, value, set, disabled = false) =>
    h(
      'label',
      { className: 'wc-check' },
      h('input', { type: 'checkbox', checked: value, disabled, onChange: e => set(e.target.checked) }),
      t(key),
    );
  return h(
    React.Fragment,
    null,
    h(
      Dialog,
      {
        t,
        title: t(progress?.done ? 'syncDone' : 'sync'),
        symbol: 'library',
        onClose,
        locked: running,
        refreshing,
        footer: h(
          React.Fragment,
          null,
          running
            ? h(
                'button',
                {
                  onClick: () => {
                    stop.current = true;
                    setProgress({ ...progress, stopping: true });
                  },
                  disabled: progress.stopping,
                },
                t(progress.stopping ? 'syncStopping' : 'syncStop'),
              )
            : h('button', { onClick: onClose }, t(progress ? 'close' : 'cancel')),
          !progress &&
            h(
              'button',
              { className: 'wc-primary', disabled: !pending.length || incomplete, onClick: send },
              t('syncConfirm'),
            ),
        ),
      },
      !config
        ? t('loading')
        : h(
            'div',
            { className: 'wc-fields' },
            h(
              'div',
              { className: 'wc-field' },
              h(
                'div',
                { className: 'wc-row wc-between' },
                h('strong', null, t('syncChoose')),
                !progress &&
                  h('button', { className: 'wc-link', onClick: () => setSettings(true) }, t('syncSettings')),
              ),
              !config.targets.length
                ? h('small', null, t('syncEmpty'))
                : !progress && h('small', null, t('syncBatchHint')),
              config.targets.filter(c => !progress || c.selected).map(targetCard),
              !progress && current && incomplete && h('small', { className: 'wc-invalid' }, t('syncIncomplete')),
            ),
            !progress &&
              h(
                'div',
                { className: 'wc-field' },
                toggle('syncSource', source, setSource),
                h('small', null, t('syncScope')),
                h('small', null, t('syncVersion')),
                visiblePlans.some(p => p.items?.some(i => i.state === 'legacy')) &&
                  toggle('syncLegacy', includeLegacy, setIncludeLegacy, refreshing),
                visiblePlans.some(p => p.items?.some(i => i.state === 'unknown')) &&
                  toggle('syncRetry', retry, setRetry, refreshing),
              ),
            display?.items &&
              h(
                'div',
                { className: 'wc-field', 'aria-busy': refreshing },
                h(
                  'strong',
                  null,
                  t('syncPreview'),
                  ' · ',
                  refreshing ? t('loading') : `${topic.name} (${ids.length})`,
                ),
                !progress && !pending.length && !incomplete && h('small', null, t('syncPending')),
                h(
                  'div',
                  { className: 'wc-sync-preview', inert: refreshing ? '' : undefined },
                  display.items.map((item, i) => {
                    const to = visiblePlans
                      .filter(p => p.items && canSend(p.items[i]))
                      .map(p => destinations[p.kind]);
                    return h(
                      'details',
                      { key: item.id, open: ids.length === 1 },
                      h(
                        'summary',
                        null,
                        item.title,
                        !progress && h('small', null, ' · ', to.join(' / ') || t('syncSkipped')),
                      ),
                      h('pre', null, item.text),
                    );
                  }),
                ),
              ),
            running &&
              h(
                'div',
                { role: 'status' },
                t('syncBusy'),
                ' ',
                Object.keys(progress.results).length,
                ' / ',
                pending.length,
              ),
          ),
    ),
    settings &&
      h(SyncSettings, {
        t,
        request,
        fail,
        onClose: () => setSettings(false),
        saved: () => {
          setSettings(false);
          load();
        },
      }),
  );
}

export { SyncSettings, SyncDialog, download };
