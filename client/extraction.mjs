/** 专题编辑、提取范围预览、网页授权与自动提取规则。 */
import { React, h, useEffect, useState } from './runtime.mjs';
import { icon, Dialog } from './ui.mjs';
import { Dates, dateError, dateParams } from './filters.mjs';
// 生成建议只填入草稿，用户可以调整名称和类型后再保存。
function TopicEditor({ t, request, fail, onClose, topic, saved }) {
  const [name, setName] = useState(topic?.name || '');
  const [prompt, setPrompt] = useState(topic?.prompt || '');
  const [fields, setFields] = useState(topic?.fields || [{ name: '', type: 'text' }]);
  const [busy, setBusy] = useState('');
  const update = (i, patch) => setFields(fields.map((field, n) => (i === n ? { ...field, ...patch } : field)));
  const submit = async action => {
    if (busy) return;
    setBusy(action);
    try {
      if (action === 'suggest') {
        const data = await request({ action, name, prompt });
        setFields(data.fields);
      } else {
        const result = await request({
          action,
          topic: topic?.id,
          revision: topic?.revision,
          name,
          prompt,
          fields,
        });
        saved(result.id);
      }
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy('');
    }
  };
  const disabled = !!busy || !name.trim() || !prompt.trim();
  return h(
    Dialog,
    {
      t,
      title: t(topic ? 'editTopic' : 'createTopic'),
      symbol: 'library',
      locked: !!busy,
      onClose,
      footer: h(
        React.Fragment,
        null,
        h('button', { onClick: onClose, disabled: !!busy }, t('cancel')),
        h(
          'button',
          {
            className: 'wc-primary',
            disabled: disabled || !fields.length || fields.some(f => !f.name.trim()),
            onClick: () => submit('saveTopic'),
          },
          t(busy === 'saveTopic' ? 'saving' : 'saveTopic'),
        ),
      ),
    },
    h(
      'div',
      { className: 'wc-fields' },
      h(
        'label',
        { className: 'wc-field' },
        t('topicName'),
        h('input', {
          value: name,
          maxLength: 50,
          disabled: !!busy,
          placeholder: t('topicExample'),
          onChange: e => setName(e.target.value),
        }),
      ),
      h(
        'label',
        { className: 'wc-field' },
        t('instructions'),
        h('textarea', {
          value: prompt,
          maxLength: 2000,
          disabled: !!busy,
          placeholder: t('instructionExample'),
          onChange: e => setPrompt(e.target.value),
        }),
      ),
      h(
        'div',
        { className: 'wc-field' },
        h(
          'div',
          { className: 'wc-row wc-between' },
          h('strong', null, t('fields')),
          h(
            'button',
            { className: 'wc-link', disabled, onClick: () => submit('suggest') },
            icon('ai'),
            t(busy === 'suggest' ? 'suggesting' : 'suggest'),
          ),
        ),
        ...fields.map((field, i) =>
          h(
            'div',
            { className: 'wc-bar wc-field-row', key: i },
            h('input', {
              value: field.name,
              maxLength: 30,
              disabled: !!busy,
              placeholder: t('fieldName'),
              'aria-label': `${t('fieldName')} ${i + 1}`,
              onChange: e => update(i, { name: e.target.value }),
            }),
            h(
              'select',
              {
                value: field.type,
                disabled: !!busy,
                'aria-label': `${t('fieldType')} ${i + 1}`,
                onChange: e => update(i, { type: e.target.value }),
              },
              h('option', { value: 'text' }, t('short')),
              h('option', { value: 'long' }, t('long')),
            ),
            h(
              'button',
              {
                className: 'wc-quiet',
                disabled: !!busy,
                'aria-label': `${t('remove')} ${i + 1}`,
                onClick: () => setFields(fields.filter((_, n) => i !== n)),
              },
              icon('close'),
            ),
          ),
        ),
        h(
          'button',
          {
            className: 'wc-add-field',
            disabled: !!busy || fields.length >= 16,
            onClick: () => setFields([...fields, { name: '', type: 'text' }]),
          },
          icon('plus'),
          t('addField'),
        ),
        h('small', null, t('fieldHint')),
        topic && h('small', null, t('reviseHint')),
      ),
    ),
  );
}

// 链接只作为文本展示，不能在预览阶段触发导航、加载网页图标或预取数据。
function WebLinks({ links, selected, toggle, disabled }) {
  return h(
    'div',
    { className: 'wc-web-list' },
    links.map(link => {
      const checked = selected?.includes(link.url);
      return h(
        toggle ? 'label' : 'div',
        { key: link.url },
        toggle &&
          h('input', {
            type: 'checkbox',
            checked,
            disabled: disabled && !checked,
            onChange: () => toggle(link.url),
          }),
        h(
          'span',
          null,
          h('strong', null, new URL(link.url).hostname),
          toggle && h('small', null, [link.stamp, link.label].filter(Boolean).join(' · ')),
          h('small', null, link.url),
        ),
      );
    }),
  );
}

// 范围改变即使旧预览失效，只有当前条件与后台预览一致才允许开始。
function ExtractDialog({
  t,
  count,
  categories,
  topics,
  active,
  filter,
  request,
  fail,
  onClose,
  created,
  started,
}) {
  const [topic, setTopic] = useState(active || topics[0]?.id || '');
  const choices = categories.filter(c => c.count && (!filter.batch || filter.category === c.id));
  // 从信息库发起时没有已选聊天范围，多组时让用户明确勾选；聊天页则继承当前筛选。
  const [groups, setGroups] = useState(() =>
    filter.category ? [filter.category] : filter.chooseGroups && choices.length > 1 ? [] : choices.map(c => c.id),
  );
  const [dates, setDates] = useState({ startDate: filter.startDate, endDate: filter.endDate });
  const [images, setImages] = useState(false);
  // 读取文件与识图授权互相独立，每次打开手动提取均需重新选择。
  const [documents, setDocuments] = useState(false);
  const [redo, setRedo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editor, setEditor] = useState(false);
  const [estimate, setEstimate] = useState(null);
  const [confirmWeb, setConfirmWeb] = useState(false);
  // 识图只改变待处理数量和授权凭据，不改变用户选择网址的范围。
  const range = { topic, groups, ...dateParams(dates), redo, keyword: filter.keyword, batch: filter.batch };
  const scope = { ...range, images, documents };
  const rangeKey = topic && groups.length && !dateError(dates) ? JSON.stringify(range) : '';
  // 新的分组、日期或重提范围需要重新选择文件，切换图片选项不影响文件和外链。
  useEffect(() => setDocuments(false), [rangeKey]);
  const key = rangeKey ? JSON.stringify(scope) : '';
  // 切换识图期间保留外链列表，只有最新预览才能用于计算数量和提交任务。
  const current = rangeKey && estimate?.rangeKey === rangeKey ? estimate : null;
  const preview = current?.key === key ? current : null;
  // 旧范围的可选项只作只读占位，授权、数量和提交仍只认当前范围。
  const refreshing = !!key && !preview;
  const display = refreshing ? estimate : current;
  const links = display?.links ?? [];
  const selected = current?.selected ?? [];
  const approved = (current?.links ?? []).filter(link => selected.includes(link.url));
  // 同一条消息中命中多个网址时，只补提一次。
  const pending =
    preview && !preview.error
      ? preview.pending + (redo ? 0 : new Set(approved.flatMap(link => link.processed)).size)
      : 0;
  const toggle = url =>
    setEstimate({
      ...current,
      selected: selected.includes(url) ? selected.filter(item => item !== url) : [...selected, url],
    });
  const [retry, retryPreview] = useState(0);
  useEffect(() => {
    setEstimate(previous => {
      if (!key || !previous) return null;
      return { ...previous, key: null, selected: previous.rangeKey === rangeKey ? previous.selected : [] };
    });
    if (!key) return;
    let valid = true;
    const timer = setTimeout(
      () =>
        request({ action: 'preview', ...JSON.parse(key) }).then(
          data => {
            if (!valid) return;
            setEstimate(previous => {
              // 候选编号按预览顺序分配，新增或删除消息后可能变化。只按完整网址匹配，绝不复用旧编号。
              const urls = new Set(data.links.map(link => link.url));
              const selected = (previous?.selected ?? []).filter(url => urls.has(url)).slice(0, data.maxSelected);
              return { ...data, key, rangeKey, selected };
            });
          },
          e => {
            if (valid) {
              setEstimate(previous => ({
                ...(previous?.rangeKey === rangeKey ? previous : {}),
                key,
                rangeKey,
                error: true,
              }));
              fail(e.message);
            }
          },
        ),
      160,
    );
    return () => {
      valid = false;
      clearTimeout(timer);
    };
  }, [key, rangeKey, retry]);
  const submit = async () => {
    if (!pending || busy) return;
    if (selected.length && !confirmWeb) {
      setConfirmWeb(true);
      return;
    }
    const approval = selected.length ? { token: preview.token, ids: approved.map(link => link.id) } : undefined;
    setBusy(true);
    try {
      started(await request({ action: 'start', ...scope, signature: preview.signature, approval }));
    } catch (e) {
      setConfirmWeb(false);
      fail(e.message);
      setBusy(false);
      setEstimate(null);
      retryPreview(n => n + 1);
    }
  };
  return h(
    React.Fragment,
    null,
    h(
      Dialog,
      {
        t,
        title: t('extract'),
        symbol: 'ai',
        onClose,
        locked: busy,
        refreshing,
        footer: h(
          React.Fragment,
          null,
          h('button', { onClick: onClose, disabled: busy }, t('cancel')),
          h(
            'button',
            { className: 'wc-primary', disabled: busy || !pending || !preview?.model, onClick: submit },
            t('begin'),
          ),
        ),
      },
      h(
        'div',
        { className: 'wc-fields' },
        h(
          'div',
          { className: 'wc-field' },
          h('strong', null, t('topic')),
          h(
            'div',
            { className: 'wc-bar' },
            h(
              'select',
              {
                'aria-label': t('topic'),
                value: topic,
                disabled: busy,
                onChange: e => setTopic(Number(e.target.value)),
              },
              h('option', { disabled: true, value: '' }, t('chooseTopic')),
              ...topics.map(item => h('option', { key: item.id, value: item.id }, item.name)),
            ),
            h('button', { disabled: busy, onClick: () => setEditor(true) }, icon('plus'), t('createTopic')),
          ),
        ),
        h(
          'div',
          { className: 'wc-field' },
          h(
            'div',
            { className: 'wc-row wc-between' },
            h('strong', null, t('groups')),
            choices.length > 1 && h('small', { className: 'wc-grow' }, count('selected', groups.length)),
            choices.length > 1 &&
              h(
                'button',
                {
                  className: 'wc-link',
                  disabled: busy,
                  onClick: () => setGroups(groups.length === choices.length ? [] : choices.map(c => c.id)),
                },
                t(groups.length === choices.length ? 'deselect' : 'selectAll'),
              ),
          ),
          !choices.length
            ? h('small', null, t('noGroups'))
            : h(
                'div',
                { className: 'wc-groups' },
                ...choices.map(c =>
                  h(
                    'label',
                    { key: c.id },
                    h('input', {
                      type: 'checkbox',
                      checked: groups.includes(c.id),
                      disabled: busy,
                      onChange: e =>
                        setGroups(e.target.checked ? [...groups, c.id] : groups.filter(id => id !== c.id)),
                    }),
                    c.name,
                  ),
                ),
              ),
          filter.batch && h('small', null, t('onlyBatch')),
          filter.keyword && h('small', null, t('onlyKeyword'), filter.keyword),
        ),
        h(
          'div',
          { className: 'wc-field' },
          h('strong', null, t('range')),
          h(Dates, { t, dates, onChange: setDates, disabled: busy }),
          dateError(dates) && h('small', { className: 'wc-invalid' }, t(dateError(dates))),
        ),
        links.length > 0 &&
          h(
            'div',
            { className: 'wc-field', 'aria-busy': !current },
            h(
              'div',
              { className: 'wc-row wc-between' },
              h('strong', null, t('webTitle')),
              h('small', null, count('selected', selected.length)),
            ),
            h('small', null, count('webHint', display.maxSelected)),
            h(WebLinks, { links, selected, toggle, disabled: !current || selected.length >= display.maxSelected }),
            display.truncated && h('small', null, t('webMore')),
          ),
        (display?.pictures > 0 || images) &&
          h(VisionChoice, {
            t,
            images,
            setImages,
            busy: busy || (refreshing && !current),
            pictures: display?.pictures,
          }),
        (display?.documents > 0 || documents) &&
          h(DocumentChoice, {
            t,
            documents,
            setDocuments,
            busy: busy || (refreshing && !current),
            total: display?.documents,
            pending: display?.pendingFiles,
          }),
        display?.unavailable > 0 && h('small', null, count('fileSkipped', display.unavailable)),
        display?.unsupported && h('small', null, t('webUnsupported')),
        h(
          'div',
          { className: 'wc-field' },
          h(
            'label',
            { className: 'wc-check' },
            h('input', {
              type: 'checkbox',
              checked: redo,
              disabled: busy,
              onChange: e => setRedo(e.target.checked),
            }),
            t('redo'),
          ),
          key &&
            (preview?.error
              ? h('button', { onClick: () => retryPreview(n => n + 1) }, t('refresh'))
              : !preview
                ? h('small', { className: 'wc-estimate', role: 'status' }, t('loading'))
                : h(
                    'div',
                    { className: 'wc-estimate' },
                    h('strong', null, count('matches', preview.total), ' · ', count('pending', pending)),
                    h(
                      'small',
                      null,
                      !preview.total
                        ? t('noMatch')
                        : !pending
                          ? t(
                              !documents && preview.pendingFiles
                                ? 'filePending'
                                : links.length
                                  ? 'webRedo'
                                  : 'noPending',
                            )
                          : preview.model
                            ? t('disclosure') + preview.model
                            : t('noModel'),
                    ),
                    !!pending && !!preview.model && h('small', null, t('retryHint')),
                  )),
        ),
      ),
    ),
    confirmWeb &&
      h(
        Dialog,
        {
          t,
          title: t('webAsk'),
          symbol: 'ai',
          locked: busy,
          onClose: () => setConfirmWeb(false),
          footer: h(
            React.Fragment,
            null,
            h('button', { disabled: busy, onClick: () => setConfirmWeb(false) }, t('cancel')),
            h('button', { className: 'wc-primary', disabled: busy, onClick: submit }, t('webAllow')),
          ),
        },
        h(
          'div',
          { className: 'wc-fields' },
          h('p', null, t('webNotice')),
          h(WebLinks, { links: approved }),
          h(
            'div',
            { className: 'wc-field' },
            h('p', null, t('webModel'), preview.model),
            approved.some(link => link.url.startsWith('https://www.bilibili.com/video/')) &&
              h('small', null, t('videoHint')),
          ),
        ),
      ),
    editor &&
      h(TopicEditor, {
        t,
        request,
        fail,
        onClose: () => setEditor(false),
        saved: id => {
          setEditor(false);
          setTopic(id);
          created(id);
        },
      }),
  );
}

// 手动提取与自动规则共用图片授权说明，开关默认值由各自场景决定。
function VisionChoice({ t, images, setImages, busy, pictures }) {
  return h(
    'div',
    { className: 'wc-field' },
    h(
      'label',
      { className: 'wc-check' },
      h('input', {
        type: 'checkbox',
        checked: images,
        disabled: busy,
        onChange: e => setImages(e.target.checked),
      }),
      t('vision'),
      pictures > 0 ? ` (${pictures})` : null,
    ),
    h('small', null, t('visionHint')),
  );
}

// 只在含可读文件的手动范围或配置自动规则时展示，避免在纯文字任务中增加无关选项。
function DocumentChoice({ t, documents, setDocuments, busy, total, pending }) {
  return h(
    'div',
    { className: 'wc-field' },
    h(
      'label',
      { className: 'wc-check' },
      h('input', {
        type: 'checkbox',
        checked: documents,
        disabled: busy,
        onChange: e => setDocuments(e.target.checked),
      }),
      t('fileChoice'),
      total > 0 ? ` (${pending} / ${total})` : null,
    ),
    h('small', null, t(total == null ? 'fileAutoHint' : 'fileHint')),
  );
}

// 规则随专题保存，可选多个分组，关闭时不依赖模型是否可用。
function Automatic({ t, topic, categories, request, fail, onClose, saved }) {
  const [groups, setGroups] = useState(topic.auto.map(r => r.category));
  // 新建规则默认识图，已有规则保留上次明确的选择；关闭所有分组时仍能操作。
  const previous = topic.auto[0];
  const [documents, setDocuments] = useState(!!previous?.documents);
  const [images, setImages] = useState(previous ? !!previous.images : true);
  const [model, setModel] = useState(previous?.model ?? '');
  const [catalog, setCatalog] = useState(null),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let valid = true;
    setCatalog(null);
    request({ action: 'models' }).then(
      data => {
        if (!valid) return;
        setCatalog(data);
        setModel(value => value || data.defaultModel || data.models[0]?.name || '');
      },
      e => {
        if (valid) {
          setCatalog({ models: [] });
          fail(e.message);
        }
      },
    );
    return () => {
      valid = false;
    };
  }, [retry]);
  const available = catalog?.models.some(m => m.name === model);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await request({
        action: 'saveAuto',
        topic: topic.id,
        revision: topic.revision,
        groups,
        images,
        documents,
        model,
      });
      saved();
    } catch (e) {
      fail(e.message);
      setBusy(false);
    }
  };
  return h(
    Dialog,
    {
      t,
      title: t('auto'),
      symbol: 'ai',
      onClose,
      locked: busy,
      refreshing: !catalog,
      footer: h(
        React.Fragment,
        null,
        h('button', { onClick: onClose, disabled: busy }, t('cancel')),
        h(
          'button',
          { className: 'wc-primary', disabled: busy || (!!groups.length && !available), onClick: save },
          t('syncSave'),
        ),
      ),
    },
    h(
      'div',
      { className: 'wc-fields' },
      h(
        'div',
        { className: 'wc-field' },
        h('strong', null, topic.name),
        h('p', null, t('autoHint')),
        h('small', null, t('retryHint')),
        h(
          'label',
          { className: 'wc-field' },
          t('autoModel'),
          h(
            'select',
            {
              value: available ? model : '',
              disabled: busy || !catalog?.models.length,
              onChange: e => setModel(e.target.value),
            },
            !available &&
              h('option', { value: '', disabled: true }, !catalog ? t('loading') : model || t('chooseModel')),
            catalog?.models.map(m => h('option', { value: m.name, key: m.name }, m.label)),
          ),
        ),
        catalog &&
          (!available || catalog.partial) &&
          h(
            'div',
            { className: 'wc-row' },
            h(
              'small',
              { className: 'wc-grow' },
              t(!available ? (model ? 'modelChanged' : 'noModel') : 'modelsPartial'),
            ),
            h(
              'button',
              { className: 'wc-link', disabled: busy, onClick: () => setRetry(n => n + 1) },
              t('refresh'),
            ),
          ),
      ),
      h(
        'div',
        { className: 'wc-field' },
        h(
          'div',
          { className: 'wc-row wc-between' },
          h('strong', null, t('groups')),
          h(
            'button',
            { className: 'wc-link', disabled: busy || !groups.length, onClick: () => setGroups([]) },
            t('autoOff'),
          ),
        ),
        h(
          'div',
          { className: 'wc-groups' },
          categories.map(c =>
            h(
              'label',
              { key: c.id },
              h('input', {
                type: 'checkbox',
                checked: groups.includes(c.id),
                disabled: busy,
                onChange: e => setGroups(e.target.checked ? [...groups, c.id] : groups.filter(id => id !== c.id)),
              }),
              c.name,
            ),
          ),
        ),
        h('small', null, t(categories.length ? 'autoEmpty' : 'noGroups')),
      ),
      h(VisionChoice, { t, images, setImages, busy }),
      h(DocumentChoice, { t, documents, setDocuments, busy }),
    ),
  );
}

export { TopicEditor, ExtractDialog, Automatic };
