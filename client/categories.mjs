/** 管理聊天来源。列表保留在底层，取消编辑或删除后回到原来的分组位置。 */
import { React, h, useState } from './runtime.mjs';
// 复用面板原生对话框的键盘关闭、焦点约束和提交锁定行为。
import { Dialog, icon } from './ui.mjs';

export function CategoryManager({ t, count, request, fail, categories, created, changed, onClose }) {
  // 编辑保留打开时的原名，删除使用后台返回的全量影响范围，均不依赖当前聊天筛选。
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [impact, setImpact] = useState(null);
  const [busy, setBusy] = useState(false);

  // 新增和改名共用输入框，重开时清除上次取消的草稿。
  const edit = group => {
    setName(group?.name ?? '');
    setEditing(group ?? {});
  };
  // 校验失败时保留名称供修改；新建后直接更新列表，改名则同步刷新原文来源。
  const save = async event => {
    event.preventDefault();
    if (busy || !name.trim() || name.trim() === editing.name) return;
    setBusy(true);
    try {
      const saved = await request(
        editing.id
          ? { action: 'renameCategory', id: editing.id, previousName: editing.name, name }
          : { action: 'createCategory', name },
      );
      setEditing(null);
      if (editing.id) await changed();
      else created(saved);
    } catch (error) {
      fail(error.message);
    } finally {
      setBusy(false);
    }
  };

  // 首次点击只读取确认信息，用户明确确认后才提交对应的快照。
  const previewRemoval = async id => {
    if (busy) return;
    setBusy(true);
    try {
      setImpact(await request({ action: 'categoryImpact', id }));
    } catch (error) {
      fail(error.message);
    } finally {
      setBusy(false);
    }
  };
  // 确认失败后丢弃旧快照，下次删除须重新核对影响范围。
  const confirmRemoval = async () => {
    if (busy || !impact) return;
    setBusy(true);
    try {
      await request({ action: 'deleteCategory', id: impact.id, signature: impact.signature });
      setImpact(null);
      await changed();
    } catch (error) {
      setImpact(null);
      fail(error.message);
    } finally {
      setBusy(false);
    }
  };

  return h(
    React.Fragment,
    null,
    h(
      Dialog,
      {
        t,
        title: t('manageGroups'),
        symbol: 'groups',
        onClose,
        locked: busy,
        footer: h(
          React.Fragment,
          null,
          h('button', { onClick: onClose, disabled: busy }, t('close')),
          h(
            'button',
            { className: 'wc-primary', onClick: () => edit(), disabled: busy },
            icon('plus'),
            t('create'),
          ),
        ),
      },
      !categories.length && h('p', { className: 'wc-sub' }, t('emptyGroupList')),
      categories.map(group =>
        h(
          'div',
          { key: group.id, className: 'wc-bar wc-category-row' },
          h(
            'div',
            { className: 'wc-grow' },
            h('strong', null, group.name),
            h('small', null, count('records', group.count)),
          ),
          h(
            'button',
            {
              className: 'wc-quiet',
              disabled: busy,
              onClick: () => edit(group),
              'aria-label': `${t('edit')} ${group.name}`,
            },
            t('edit'),
          ),
          h(
            'button',
            {
              className: 'wc-quiet',
              disabled: busy,
              onClick: () => previewRemoval(group.id),
              'aria-label': `${t('remove')} ${group.name}`,
            },
            t('remove'),
          ),
        ),
      ),
    ),
    editing &&
      h(
        Dialog,
        {
          t,
          title: t(editing.id ? 'editGroup' : 'create'),
          symbol: editing.id ? 'edit' : 'plus',
          onClose: () => setEditing(null),
          locked: busy,
          footer: h(
            React.Fragment,
            null,
            h('button', { disabled: busy, onClick: () => setEditing(null) }, t('cancel')),
            h(
              'button',
              {
                form: 'wc-category-editor',
                type: 'submit',
                className: 'wc-primary',
                disabled: busy || !name.trim() || name.trim() === editing.name,
              },
              t(busy ? 'saving' : 'saveGroup'),
            ),
          ),
        },
        h(
          'form',
          { id: 'wc-category-editor', className: 'wc-field', onSubmit: save },
          h('label', { htmlFor: 'wc-category-name' }, t('name')),
          h('input', {
            id: 'wc-category-name',
            autoFocus: true,
            maxLength: 80,
            required: true,
            value: name,
            disabled: busy,
            onChange: event => setName(event.target.value),
          }),
          h('small', null, t('hint')),
        ),
      ),
    impact &&
      h(
        Dialog,
        {
          t,
          title: t('deleteGroup'),
          symbol: 'alert',
          onClose: () => setImpact(null),
          locked: busy,
          footer: h(
            React.Fragment,
            null,
            h('button', { disabled: busy, onClick: () => setImpact(null) }, t('cancel')),
            h(
              'button',
              { className: 'wc-danger', disabled: busy, onClick: confirmRemoval },
              t(busy ? 'removing' : 'confirmRemove'),
            ),
          ),
        },
        h(
          'div',
          { className: 'wc-field' },
          h('strong', null, impact.name),
          h('p', null, count('deleteGroupHint', impact.count)),
          impact.topics.length > 0 && h('p', null, t('affectedTopics'), impact.topics.join('、')),
          h('small', null, t('keepResults')),
        ),
      ),
  );
}
