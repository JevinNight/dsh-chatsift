/** 三种直连目标共用设置入口，配置表单独立挂载，取消时不保留输入的密钥。 */
import { React, h, useEffect, useState } from './runtime.mjs';
import { Dialog, icon } from './ui.mjs';
import notion from './assets/notion.webp';
import obsidian from './assets/obsidian.webp';
import ima from './assets/ima.webp';

export const destinations = { notion: 'Notion', obsidian: 'Obsidian', ima: 'ima' };
const logos = { notion, obsidian, ima };
export function DestinationLogo({ kind }) {
  return h('img', {
    className: 'wc-destination-logo',
    src: logos[kind],
    alt: '',
    width: 22,
    height: 22,
    draggable: false,
  });
}

// 步骤与对应输入放在一起，凭据入口只打开服务商自己的页面。
function step(number, title, hint, ...children) {
  return h(
    'section',
    { className: 'wc-setup-step' },
    h('span', { 'aria-hidden': true }, number),
    h('div', { className: 'wc-field' }, h('strong', null, title), h('small', null, hint), ...children),
  );
}
function portal(href, label) {
  return h('a', { href, target: '_blank', rel: 'noopener noreferrer', className: 'wc-portal' }, label, ' ↗');
}

function ConnectionDialog({ t, request, onClose, item, revision, save }) {
  const { kind, configured, legacy } = item;
  const [form, setForm] = useState({
    target: item.target ?? (kind === 'obsidian' ? '微信信息库' : ''),
    vault: item.vault ?? '',
    key: '',
    clientId: '',
    inherit: false,
  });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [checked, setChecked] = useState('');
  const [bases, setBases] = useState(null);
  const [vaults, setVaults] = useState([]);
  const [manual, setManual] = useState(false);
  const [removing, setRemoving] = useState(false);
  const edit = patch => {
    setError('');
    setChecked('');
    // 更换凭据或库后重新读取可写目标、重新确认旧库身份。
    if (kind === 'ima' && ('key' in patch || 'clientId' in patch)) {
      setBases(null);
      patch.target = '';
    }
    if ('vault' in patch || 'target' in patch) patch.inherit = false;
    setForm(prev => ({ ...prev, ...patch }));
  };
  const run = async action => {
    if (busy) return;
    setBusy(action);
    setError('');
    setChecked('');
    try {
      if (action === 'syncSettings') return save(await request({ action, kind, revision, remove: true }));
      const data = await request({ action, kind, revision, ...form });
      if (action === 'syncImaBases') {
        setBases(data.items);
        // 旧 ID 只在新账号的可写列表也包含它时才恢复显示，否则必须重新选库。
        const previous = form.target || item.target;
        edit({ target: data.items.some(b => b.id === previous) ? previous : '' });
        if (!data.items.length) setError(t('syncImaEmpty'));
      } else if (action === 'syncTest') setChecked(data.label);
      else save(data);
    } catch (e) {
      setError(e.message);
      if (action === 'syncImaBases') setBases(null);
    } finally {
      setBusy('');
    }
  };
  // 自动发现的唯一库可预填，多个库不替用户做选择。手动路径始终可用。
  useEffect(() => {
    if (kind !== 'obsidian') return;
    let valid = true;
    setBusy('syncVaults');
    request({ action: 'syncVaults' })
      .then(
        ({ items }) => {
          if (!valid) return;
          setVaults(items);
          setManual(!items.length || (!!item.vault && !items.includes(item.vault)));
          if (!item.vault && items.length === 1) edit({ vault: items[0] });
        },
        () => {
          if (valid) setManual(true);
        },
      )
      .finally(() => {
        if (valid) setBusy('');
      });
    return () => {
      valid = false;
    };
  }, []);
  const field = (name, label, placeholder, secret = false) =>
    h(
      'label',
      { className: 'wc-setup-input' },
      label,
      h('input', {
        type: secret ? 'password' : 'text',
        autoComplete: secret ? 'new-password' : 'off',
        spellCheck: false,
        placeholder: secret && configured ? t('syncKeep') : placeholder,
        disabled: !!busy,
        value: form[name],
        onChange: e => edit({ [name]: e.target.value }),
      }),
    );
  const ready =
    !!form.target.trim() &&
    (kind === 'obsidian'
      ? !!form.vault.trim()
      : kind === 'notion'
        ? configured || !!form.key.trim()
        : bases?.some(b => b.id === form.target) || (configured && !bases && !form.key && !form.clientId));
  const actions = h(
    React.Fragment,
    null,
    (configured || legacy) &&
      h(
        'button',
        { className: 'wc-danger-link wc-link', disabled: !!busy, onClick: () => setRemoving(true) },
        t('syncDisconnect'),
      ),
    h('button', { disabled: !!busy, onClick: onClose }, t('cancel')),
    h(
      'button',
      { disabled: !!busy || !ready, onClick: () => run('syncTest') },
      busy === 'syncTest' ? t('loading') : t('syncTest'),
    ),
    h(
      'button',
      { className: 'wc-primary', disabled: !!busy || !ready, onClick: () => run('syncConfigure') },
      busy === 'syncConfigure' ? t('loading') : t('syncSave'),
    ),
  );
  return h(
    Dialog,
    {
      t,
      title: `${destinations[kind]} · ${t('syncConfigure')}`,
      symbol: 'library',
      onClose,
      locked: !!busy,
      refreshing: !!busy,
      footer: removing
        ? h(
            React.Fragment,
            null,
            h('button', { disabled: !!busy, onClick: () => setRemoving(false) }, t('cancel')),
            h('button', { disabled: !!busy, onClick: () => run('syncSettings') }, t('syncDisconnect')),
          )
        : actions,
    },
    removing
      ? h('p', null, t('syncDisconnectHint'))
      : h(
          'div',
          { className: 'wc-fields' },
          kind === 'notion' &&
            h(
              React.Fragment,
              null,
              step(
                1,
                t('syncTokenTitle'),
                t('syncTokenStep'),
                portal('https://www.notion.so/developers/tokens', t('syncTokenPortal')),
                field('key', t('syncToken'), 'ntn_…', true),
              ),
              step(
                2,
                t('syncParentTitle'),
                t('syncParentStep'),
                field('target', t('syncNotion'), 'https://www.notion.so/…'),
              ),
            ),
          kind === 'obsidian' &&
            h(
              React.Fragment,
              null,
              step(
                1,
                t('syncVaultTitle'),
                t('syncVaultStep'),
                vaults.length > 0 &&
                  h(
                    'select',
                    {
                      'aria-label': t('syncVaultTitle'),
                      value: manual ? 'manual' : form.vault,
                      disabled: !!busy,
                      onChange: e => {
                        const value = e.target.value;
                        setManual(value === 'manual');
                        edit({ vault: value === 'manual' ? '' : value });
                      },
                    },
                    h('option', { value: '', disabled: true }, t('syncVaultTitle')),
                    vaults.map(path => h('option', { key: path, value: path }, path)),
                    h('option', { value: 'manual' }, t('syncManualPath')),
                  ),
                manual && field('vault', t('syncManualPath'), t('syncAbsolute')),
              ),
              step(
                2,
                t('syncFolderTitle'),
                t('syncFolderStep'),
                field('target', t('syncFolder'), '微信信息库/活动'),
                legacy &&
                  item.target === form.target &&
                  h(
                    'label',
                    { className: 'wc-check' },
                    h('input', {
                      type: 'checkbox',
                      disabled: !!busy,
                      checked: form.inherit,
                      onChange: e => edit({ inherit: e.target.checked }),
                    }),
                    t('syncInherit'),
                  ),
              ),
            ),
          kind === 'ima' &&
            h(
              React.Fragment,
              null,
              step(
                1,
                t('syncImaTitle'),
                t('syncImaStep'),
                portal('https://ima.qq.com/agent-interface', t('syncImaPortal')),
                field('clientId', 'Client ID', 'Client ID', true),
                field('key', 'API Key', 'API Key', true),
              ),
              step(
                2,
                t('syncImaSelect'),
                t('syncImaAddable'),
                h(
                  'button',
                  {
                    disabled:
                      !!busy ||
                      !((form.key.trim() && form.clientId.trim()) || (configured && !form.key && !form.clientId)),
                    onClick: () => run('syncImaBases'),
                  },
                  icon('refresh'),
                  busy === 'syncImaBases' ? t('loading') : t('syncImaLoad'),
                ),
                bases?.length > 0
                  ? h(
                      'select',
                      {
                        'aria-label': t('syncImaSelect'),
                        value: form.target,
                        disabled: !!busy,
                        onChange: e => edit({ target: e.target.value }),
                      },
                      h('option', { value: '', disabled: true }, t('syncImaSelect')),
                      bases.map(b => h('option', { key: b.id, value: b.id }, b.name)),
                    )
                  : configured && !form.key && !form.clientId && h('strong', null, item.label),
              ),
            ),
          h('small', null, t(kind === 'obsidian' ? 'syncLocalHint' : 'syncPrivate')),
          checked &&
            h(
              'p',
              { className: 'wc-checked', role: 'status' },
              icon('check'),
              t(kind === 'notion' ? 'syncReadable' : 'syncChecked'),
              ' · ',
              checked,
            ),
        ),
    error && h('p', { className: 'wc-invalid', role: 'alert' }, error),
  );
}

// 每个目标单独保存，开关只影响同步时的默认选择。返回预览前刷新已失效的计划。
export function SyncSettings({ t, request, fail, onClose, saved }) {
  const [config, setConfig] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    let valid = true;
    request({ action: 'syncConnections' }).then(
      data => {
        if (valid) setConfig(data);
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
  }, []);
  const save = data => {
    setConfig(data);
    setChanged(true);
    setEditing(null);
  };
  const toggle = async (kind, enabled) => {
    setBusy(true);
    try {
      save(await request({ action: 'syncSettings', kind, enabled, revision: config.revision }));
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  };
  const close = changed ? saved : onClose;
  return h(
    React.Fragment,
    null,
    h(
      Dialog,
      {
        t,
        title: t('syncSettings'),
        symbol: 'library',
        onClose: close,
        locked: busy,
        footer: h('button', { className: 'wc-primary', disabled: busy, onClick: close }, t('syncFinish')),
      },
      h(
        'div',
        { className: 'wc-destinations' },
        h('small', null, t('syncHint')),
        config
          ? Object.entries(destinations).map(([kind, label]) => {
              const item = config.targets.find(c => c.kind === kind) ?? { kind };
              const status = item.legacy
                ? 'syncMigrate'
                : !item.configured
                  ? 'syncUnconfigured'
                  : item.enabled
                    ? 'syncEnabled'
                    : 'syncDisabled';
              return h(
                'section',
                { className: 'wc-destination wc-connection', key: kind },
                h(
                  'div',
                  { className: 'wc-row wc-between' },
                  h(
                    'div',
                    { className: 'wc-row' },
                    h(DestinationLogo, { kind }),
                    h('strong', null, label),
                    h('small', { className: item.enabled ? 'wc-enabled' : '' }, t(status)),
                  ),
                  h(
                    'button',
                    {
                      'aria-label': `${label} · ${t('syncConfigure')}`,
                      disabled: busy,
                      onClick: () => setEditing(item),
                    },
                    t('syncConfigure'),
                  ),
                ),
                item.configured
                  ? h(
                      'div',
                      { className: 'wc-row wc-between' },
                      h('small', { className: 'wc-grow' }, item.label),
                      h(
                        'label',
                        { className: 'wc-check' },
                        h('input', {
                          type: 'checkbox',
                          'aria-label': `${label} ${t('syncEnable')}`,
                          disabled: busy,
                          checked: item.enabled,
                          onChange: e => toggle(kind, e.target.checked),
                        }),
                        t('syncEnable'),
                      ),
                    )
                  : h(
                      'small',
                      null,
                      t(
                        item.legacy
                          ? 'syncMigrateHint'
                          : { notion: 'syncNotionBrief', obsidian: 'syncObsidianBrief', ima: 'syncImaBrief' }[
                              kind
                            ],
                      ),
                    ),
              );
            })
          : t('loading'),
      ),
    ),
    editing &&
      h(ConnectionDialog, {
        t,
        request,
        item: editing,
        revision: config.revision,
        onClose: () => setEditing(null),
        save,
      }),
  );
}
