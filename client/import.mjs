/** 选择微信 ZIP、确认分组并展示将触发的自动提取规则。 */
import { React, h, useRef, useState } from './runtime.mjs';
import { icon, Dialog } from './ui.mjs';
function ImportDialog({ t, categories, topics, onClose, request, created, imported, fail }) {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  // 每次打开都要求明确选择；分组来自本地库，不把发送人当成聊天对象。
  const [category, setCategory] = useState('');
  // 导入前提示该分组关联的专题，允许单次跳过，不改变长期规则。
  const [skipAuto, setSkipAuto] = useState(false);
  const rules = topics.filter(topic => topic.auto.some(r => r.category === Number(category)));
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const choose = files => {
    if (busy) return;
    const item = files?.[0];
    if (!files?.length) {
      fail(t('missing'));
      return;
    }
    if (files.length !== 1 || !/\.zip$/i.test(item.name) || !item.size || item.size > 64 * 1024 * 1024) {
      setFile(null);
      fail(t('invalid'));
      return;
    }
    setFile(item);
  };
  const create = async event => {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    try {
      const saved = await request({ action: 'createCategory', name: name.trim() });
      created(saved);
      setCategory(String(saved.id));
      setName('');
      setCreating(false);
    } catch (error) {
      fail(error.message);
    } finally {
      setBusy(false);
    }
  };
  const submit = async () => {
    if (busy || !file || !category || creating) return;
    setBusy(true);
    try {
      const result = await request({ category, skipAuto }, file);
      imported(result, Number(category));
    } catch (error) {
      fail(error.message);
      setBusy(false);
    }
  };
  return h(
    Dialog,
    {
      t,
      title: t('importTitle'),
      symbol: 'upload',
      onClose,
      locked: busy,
      footer: h(
        React.Fragment,
        null,
        h('button', { onClick: onClose, disabled: busy }, t('cancel')),
        h(
          'button',
          { className: 'wc-primary', onClick: submit, disabled: busy || !file || !category || creating },
          t(busy && !creating ? 'busy' : 'confirm'),
        ),
      ),
    },
    h(
      'div',
      { className: 'wc-fields' },
      h(
        'div',
        { className: 'wc-field' },
        h('input', {
          ref: input,
          hidden: true,
          type: 'file',
          accept: '.zip,application/zip',
          'aria-label': t('zip'),
          onChange: e => {
            if (e.target.files.length) choose(e.target.files);
            e.target.value = '';
          },
        }),
        h(
          'button',
          {
            className: 'wc-drop' + (over ? ' wc-over' : ''),
            disabled: busy,
            onClick: () => input.current.click(),
            onDragOver: e => {
              e.preventDefault();
              setOver(true);
            },
            onDragLeave: () => setOver(false),
            onDrop: e => {
              e.preventDefault();
              e.stopPropagation();
              setOver(false);
              choose(e.dataTransfer.files);
            },
          },
          icon(file ? 'file' : 'upload', 28),
          h('strong', null, file ? file.name : t('drop')),
          h(
            'small',
            null,
            file
              ? file.size < 1048576
                ? `${Math.ceil(file.size / 1024)} KB`
                : `${(file.size / 1048576).toFixed(1)} MB`
              : t('help'),
          ),
          file && h('span', null, t('change')),
        ),
        h('small', null, t('importGuide')),
      ),
      h(
        'div',
        { className: 'wc-field' },
        h(
          'label',
          { htmlFor: 'wc-category' },
          t('category'),
          h('span', { className: 'wc-required', 'aria-hidden': true }, '*'),
        ),
        h(
          'div',
          { className: 'wc-bar' },
          h(
            'select',
            {
              className: 'wc-grow',
              id: 'wc-category',
              required: true,
              value: category,
              disabled: busy || creating,
              onChange: e => setCategory(e.target.value),
            },
            h('option', { value: '', disabled: true }, t('choose')),
            ...categories.map(c => h('option', { key: c.id, value: c.id }, c.name)),
          ),
          h(
            'button',
            { disabled: busy, 'aria-expanded': creating, onClick: () => setCreating(!creating) },
            !creating && icon('plus'),
            t(creating ? 'back' : 'create'),
          ),
        ),
        !creating &&
          rules.length > 0 &&
          h(
            'div',
            { className: 'wc-estimate' },
            h('strong', null, t('auto')),
            rules.map(r =>
              h(
                'small',
                { key: r.id },
                r.name,
                ' · ',
                r.auto[0].model,
                r.auto[0].images ? ' · ' + t('vision') : '',
              ),
            ),
            h(
              'label',
              { className: 'wc-check' },
              h('input', {
                type: 'checkbox',
                checked: skipAuto,
                disabled: busy,
                onChange: e => setSkipAuto(e.target.checked),
              }),
              t('skipAuto'),
            ),
          ),
        creating &&
          h(
            'form',
            { className: 'wc-new', onSubmit: create },
            h('input', {
              autoFocus: true,
              maxLength: 80,
              required: true,
              placeholder: t('name'),
              'aria-label': t('name'),
              value: name,
              disabled: busy,
              onChange: e => setName(e.target.value),
            }),
            h('small', null, t('hint')),
            h(
              'div',
              { className: 'wc-row' },
              h(
                'button',
                { className: 'wc-primary', disabled: busy || !name.trim() },
                t(busy ? 'saving' : 'save'),
              ),
            ),
          ),
      ),
    ),
  );
}

export { ImportDialog };
