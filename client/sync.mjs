/** 管理可选的知识库连接，仅在确认预览后提交同步。 */
import { React, h, useEffect, useRef, useState } from './runtime.mjs';
import { icon, Dialog } from './ui.mjs';
import notion from './assets/notion.webp';
import obsidian from './assets/obsidian.webp';
import ima from './assets/ima.webp';
const destinations = {
  notion: ['Notion', 'syncNotion', 'notion-create-pages'],
  obsidian: ['Obsidian', 'syncObsidian', 'write_note'],
  ima: ['ima', 'syncIma', 'upload_file_to_knowledge_base'],
};

// 本地嵌入三款应用的高清图标，未连接知识库时也能离线辨认同步目标。
const destinationLogos = {
  notion,
  obsidian,
  ima,
};

// 图标随名称一起点击；读屏仅朗读旁边的名称，避免重复。
function DestinationLogo({ kind }) {
  return h('img', {
    className: 'wc-destination-logo',
    src: destinationLogos[kind],
    alt: '',
    width: 22,
    height: 22,
    draggable: false,
  });
}

// 配置窗口只读宿主工具清单，勾选和保存均不触发远端写入。
function SyncSettings({ t, request, fail, onClose, saved }) {
  const [config, setConfig] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setBusy(true);
    try {
      const data = await request({ action: 'syncConnections' });
      const targets = Object.keys(destinations).map(
        kind =>
          data.targets.find(target => target.kind === kind) ?? {
            kind,
            enabled: false,
            name: '',
            target: kind === 'obsidian' ? '微信信息库' : '',
          },
      );
      setConfig({ ...data, targets });
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const edit = (kind, patch) =>
    setConfig({
      ...config,
      targets: config.targets.map(item => (item.kind === kind ? { ...item, ...patch } : item)),
    });
  const save = async () => {
    if (busy || !config) return;
    setBusy(true);
    try {
      const targets = config.targets
        .filter(item => item.enabled || (item.name && item.target && !item.draft))
        .map(({ kind, enabled, name, target }) => ({ kind, enabled, name, target }));
      await request({ action: 'syncSettings', targets, revision: config.revision });
      saved();
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  };
  return h(
    Dialog,
    {
      t,
      title: t('syncSettings'),
      symbol: 'library',
      onClose,
      locked: busy,
      footer: h(
        React.Fragment,
        null,
        h('button', { disabled: busy, onClick: onClose }, t('cancel')),
        h('button', { className: 'wc-primary', disabled: busy || !config, onClick: save }, t('syncSave')),
      ),
    },
    h(
      'div',
      { className: 'wc-fields' },
      h(
        'div',
        { className: 'wc-row wc-between' },
        h('span', { className: 'wc-grow' }, t('syncHint')),
        h('button', { className: 'wc-link', disabled: busy, onClick: load }, icon('refresh'), t('refresh')),
      ),
      config
        ? h(
            'div',
            { className: 'wc-destinations' },
            config.targets.map(item => {
              const { kind, name, enabled, target } = item;
              const [label, hint, tool] = destinations[kind];
              const choices = config.items.filter(c => c.kind === kind);
              const available = choices.some(c => c.name === name);
              return h(
                'div',
                { className: 'wc-destination', key: kind },
                h(
                  'div',
                  { className: 'wc-row wc-between' },
                  h(
                    'label',
                    { className: 'wc-check' },
                    h('input', {
                      type: 'checkbox',
                      checked: enabled,
                      disabled: busy || (!enabled && !choices.length),
                      onChange: e =>
                        edit(kind, { enabled: e.target.checked, name: name || choices[0]?.name || '' }),
                    }),
                    h(DestinationLogo, { kind }),
                    h('strong', null, label),
                  ),
                  h('small', null, choices.length ? choices.map(c => c.server).join(' · ') : t('syncMissing')),
                ),
                !choices.length && h('small', null, tool),
                enabled &&
                  h(
                    React.Fragment,
                    null,
                    h(
                      'select',
                      {
                        'aria-label': `${label} ${t('syncConnection')}`,
                        disabled: busy || !choices.length,
                        value: name,
                        onChange: e => edit(kind, { name: e.target.value, draft: true }),
                      },
                      !available && h('option', { value: name, disabled: true }, name || t('syncMissing')),
                      choices.map(c => h('option', { value: c.name, key: c.name }, c.server)),
                    ),
                    h('small', null, t(hint)),
                    h('input', {
                      'aria-label': `${label} ${t('syncLocation')}`,
                      type: 'text',
                      value: target,
                      disabled: busy || !available,
                      placeholder: t(hint),
                      onChange: e => edit(kind, { target: e.target.value, draft: true }),
                    }),
                  ),
              );
            }),
          )
        : h('small', null, t('loading')),
      config?.targets.some(c => !config.items.some(i => i.kind === c.kind)) && h('small', null, t('syncHelp')),
    ),
  );
}

// Markdown 通过本地浏览器下载，不使用 DSH 的远端连接。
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

// 每个目标独立预览、独立记账。用户只为当前勾选的条目和位置确认一次。
function SyncDialog({ t, request, fail, onClose, topic, ids }) {
  const [config, setConfig] = useState(null);
  const [settings, setSettings] = useState(false);
  const [source, setSource] = useState(false);
  const [selected, setSelected] = useState([]);
  const [retry, setRetry] = useState(false);
  const [preview, setPreview] = useState(null);
  const [progress, setProgress] = useState(null);
  const stop = useRef(false);
  const running = progress && !progress.done;
  const load = async () => {
    setPreview(null);
    setConfig(null);
    setSelected([]);
    try {
      const data = await request({ action: 'syncConnections' });
      const targets = data.targets
        .filter(item => item.enabled)
        .map(item => ({ ...item, connection: data.items.find(c => c.name === item.name) }));
      setConfig({ ...data, targets });
      setSelected(targets.filter(c => c.connection).map(c => c.name));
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
    setPreview(null);
    setRetry(false);
    if (!selected.length || !config) return;
    Promise.all(
      selected.map(async name => ({
        name,
        ...(await request({
          action: 'syncPreview',
          name,
          topic: topic.id,
          ids,
          source,
          revision: config.revision,
        })),
      })),
    ).then(
      plans => {
        if (!valid) return;
        // 每个目标都必须基于同一份预览，防止后台重新提取期间产生两个版本。
        if (plans.some(plan => plan.items.some((item, i) => item.digest !== plans[0].items[i].digest))) {
          setSelected([]);
          fail(t('syncChanged'));
          return;
        }
        setPreview(plans);
      },
      e => {
        if (valid) {
          setSelected([]);
          fail(e.message);
        }
      },
    );
    return () => {
      valid = false;
    };
  }, [selected, source, config]);
  const tasks = (preview || []).flatMap(plan =>
    plan.items.map(item => ({ ...item, name: plan.name, token: plan.token })),
  );
  const canSend = item => item.state === 'ready' || (retry && item.state === 'unknown');
  const pending = tasks.filter(canSend);
  const send = async () => {
    if (progress || !pending.length) return;
    stop.current = false;
    const results = {},
      blocked = new Set();
    setProgress({ results, done: false });
    for (const item of pending) {
      if (stop.current) break;
      if (blocked.has(item.name)) continue;
      const key = `${item.name}:${item.id}`;
      try {
        results[key] = await request({ action: 'syncSend', token: item.token, id: item.id, retry });
      } catch (e) {
        // 一个连接异常只暂停该目标，避免影响用户同时选择的其他知识库。
        results[key] = { error: e.message };
        blocked.add(item.name);
      }
      setProgress({ results: { ...results }, done: false });
    }
    setProgress({ results, done: true });
  };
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
            h('button', { className: 'wc-primary', disabled: !pending.length, onClick: send }, t('syncConfirm')),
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
              !config.targets.some(item => item.connection) && h('small', null, t('syncEmpty')),
              config.targets
                .filter(c => !progress || selected.includes(c.name))
                .map(c => {
                  const entries = tasks.filter(i => i.name === c.name);
                  const sent = entries.filter(
                    i => progress?.results[`${i.name}:${i.id}`]?.state === 'sent',
                  ).length;
                  const skipped = entries.filter(
                    i => i.state === 'synced' || progress?.results[`${i.name}:${i.id}`]?.state === 'synced',
                  ).length;
                  const unknown = entries.filter(
                    i => progress?.results[`${i.name}:${i.id}`]?.error || (i.state === 'unknown' && !canSend(i)),
                  ).length;
                  const unsent = entries.length - sent - skipped - unknown;
                  return h(
                    'div',
                    { className: 'wc-destination', key: c.kind },
                    h(
                      'label',
                      { className: 'wc-check' },
                      h('input', {
                        type: 'checkbox',
                        checked: selected.includes(c.name),
                        disabled: !!progress || !c.connection,
                        onChange: e =>
                          setSelected(
                            e.target.checked ? [...selected, c.name] : selected.filter(n => n !== c.name),
                          ),
                      }),
                      h(DestinationLogo, { kind: c.kind }),
                      destinations[c.kind][0],
                    ),
                    h('small', null, c.connection?.server || t('syncMissing'), ' · ', c.target),
                    entries.length > 0 &&
                      h(
                        'small',
                        null,
                        t(progress ? 'syncSent' : 'syncReady'),
                        ' ',
                        progress ? sent : entries.filter(canSend).length,
                        ' · ',
                        t('syncSkipped'),
                        ' ',
                        skipped,
                        unknown > 0 && ` · ${t('syncUnknown')} ${unknown}`,
                        progress?.done && unsent > 0 && ` · ${t('syncUnsent')} ${unsent}`,
                      ),
                    entries.map(i => {
                      const error = progress?.results[`${i.name}:${i.id}`]?.error;
                      return (
                        error &&
                        h('p', { className: 'wc-invalid', role: 'alert', key: i.id }, i.title, ' · ', error)
                      );
                    }),
                  );
                }),
            ),
            !progress &&
              h(
                'div',
                { className: 'wc-field' },
                h(
                  'label',
                  { className: 'wc-check' },
                  h('input', { type: 'checkbox', checked: source, onChange: e => setSource(e.target.checked) }),
                  t('syncSource'),
                ),
                h('small', null, t('syncScope')),
                h('small', null, t('syncVersion')),
                tasks.some(item => item.state === 'unknown') &&
                  h(
                    'label',
                    { className: 'wc-check' },
                    h('input', { type: 'checkbox', checked: retry, onChange: e => setRetry(e.target.checked) }),
                    t('syncRetry'),
                  ),
              ),
            selected.length > 0 &&
              (!preview
                ? t('loading')
                : h(
                    'div',
                    { className: 'wc-field' },
                    h('strong', null, t('syncPreview'), ' · ', topic.name, ' (', ids.length, ')'),
                    !progress && !pending.length && h('small', null, t('syncPending')),
                    h(
                      'div',
                      { className: 'wc-sync-preview' },
                      preview[0].items.map(item =>
                        h(
                          'details',
                          { key: item.id, open: ids.length === 1 },
                          h('summary', null, item.title),
                          h('pre', null, item.text),
                        ),
                      ),
                    ),
                  )),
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
