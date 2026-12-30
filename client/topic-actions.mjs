/** 专题行的独立操作入口，打开菜单和执行操作都不改变信息库当前选中的专题。 */
import { React, h, useRef, useState } from './runtime.mjs';
import { icon } from './ui.mjs';

export function TopicActions({ t, topic, running, automatic, edit, remove }) {
  const trigger = useRef(null);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);
  const label = `${t('topicActions')} · ${topic.name}`;
  // 以保存的分组规则判断是否开启，和当前是否恰好有任务运行无关。
  const groups = topic.auto.length;

  React.useLayoutEffect(() => {
    if (!open) return;
    const panel = menu.current;
    const button = trigger.current;
    // 原生浮层不受专题列表滚动区域裁切，靠近视口底部时向上展开。
    panel.showPopover?.();
    const { left, top, bottom } = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = panel;
    const y = bottom + height + 12 > window.innerHeight ? top - height - 4 : bottom + 4;
    // 菜单贴近触发按钮左侧，屏幕边缘处再限位，避免超出可视区域。
    panel.style.left = `${Math.max(8, Math.min(left - 4, window.innerWidth - width - 8))}px`;
    panel.style.top = `${Math.max(8, Math.min(y, window.innerHeight - height - 8))}px`;
    panel.querySelector('button').focus({ preventScroll: true });

    // 滚动列表或切到其他控件时收起，防止悬浮菜单指向另一行。
    const dismiss = event => {
      if (!panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
    };
    const resize = () => setOpen(false);
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss, true);
    document.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss, true);
      document.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  // 先把焦点还给原行，编辑或确认弹窗关闭后能回到同一个操作入口。
  const finish = action => {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
    action?.(topic);
  };
  const navigate = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      return finish();
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...menu.current.querySelectorAll('button:enabled')];
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const index = (items.indexOf(document.activeElement) + step + items.length) % items.length;
    const next = event.key === 'Home' ? items[0] : event.key === 'End' ? items.at(-1) : items[index];
    next.focus();
  };
  const item = (action, symbol, text, disabled, extra) =>
    h(
      'button',
      { role: 'menuitem', tabIndex: -1, disabled, onClick: () => finish(action) },
      icon(symbol),
      text,
      extra,
    );

  return h(
    React.Fragment,
    null,
    h(
      'button',
      {
        ref: trigger,
        className: 'wc-topic-more',
        'aria-label': label,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        title: label,
        onClick: () => setOpen(!open),
      },
      icon('more', 18),
    ),
    open &&
      h(
        'div',
        {
          ref: menu,
          className: 'wc-topic-menu',
          popover: 'manual',
          role: 'menu',
          'aria-label': label,
          onKeyDown: navigate,
        },
        item(
          automatic,
          'ai',
          t('auto'),
          false,
          h('small', {
            className: 'wc-auto-state',
            'data-enabled': !!groups,
            'aria-label': t(groups ? 'autoEnabled' : 'autoDisabled'),
          }),
        ),
        item(edit, 'edit', t('edit'), running),
        item(remove, 'trash', t('remove'), running),
      ),
  );
}
