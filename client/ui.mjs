/** 共用图标、原生对话框与搜索高亮。 */
import { h, useEffect, useRef } from './runtime.mjs';
const icons = {
  groups: 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z M3 10h18',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  document: 'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
  guide: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.2Q12 12.4 12 14M12 17v.2',
  ai: 'M10 3Q10 12 2 13Q10 13 10 22Q10 13 18 13Q10 12 10 3Z M19 2v7M15.5 5.5h7',
  library: 'M3 4h4v16H3zM10 4h3v16h-3zM15 5l4-1 3 15-4 1z',
  chat: 'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z M7 9h10M7 13h6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  check: 'M4 12l5 5L20 6',
  refresh: 'M20 10a8 8 0 1 0 0 5 M20 4v6h-6',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 4v16M4 12h16',
  more: 'M5 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2M19 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
  edit: 'M15 5l4 4M4 20l4-1L21 6l-4-4L4 15zM12 20h9',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
  alert: 'M12 3 2 21h20ZM12 10v4m0 3v.2',
  file: 'M6 2h8l5 5v15H5V2h1M14 2v6h5M9 2v2m0 3v2m0 3v2m0 3v1',
};
function Icon({ name = 'chat', size, owner }) {
  const side = size ?? owner?.size ?? 20;
  return h(
    'svg',
    {
      width: side,
      height: side,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinejoin: 'round',
      strokeLinecap: 'round',
      'aria-hidden': true,
    },
    h('path', { d: icons[name] }),
  );
}
const icon = (name, size = 16) => h(Icon, { name, size });
// 原生对话框负责焦点约束；校验失败时只关闭最上层提示，保留用户已选的文件和分组。
function Dialog({ title, symbol, children, footer, onClose, locked, refreshing, wide, drawer, t }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  // 只记录完整内容的高度。连续切换条件时沿用同一个尺寸，加载占位不能反过来覆盖它。
  const trackHeight = refreshing !== undefined;
  useEffect(() => {
    if (!trackHeight) return;
    const node = ref.current;
    const observer = new ResizeObserver(([entry]) => {
      if (node.getAttribute('aria-busy') !== 'true')
        node.style.setProperty('--wc-ready-height', `${entry.borderBoxSize[0].blockSize}px`);
    });
    observer.observe(node, { box: 'border-box' });
    return () => observer.disconnect();
  }, [trackHeight]);
  const alert = symbol === 'alert';
  return h(
    'dialog',
    {
      ref,
      className: drawer ? 'wc-drawer' : wide ? 'wc-image-dialog' : '',
      role: alert ? 'alertdialog' : 'dialog',
      'aria-label': title,
      'aria-busy': refreshing,
      onDragOver: e => e.preventDefault(),
      onDrop: e => e.preventDefault(),
      // 文件选择器取消也会触发 cancel，只处理当前对话框自身的关闭请求。
      onCancel: event => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (!locked) onClose();
      },
    },
    h(
      'div',
      { className: 'wc-modal-head wc-row wc-between' + (alert ? ' wc-alert' : '') },
      h('h2', { className: 'wc-row' }, icon(symbol, 20), title),
      h(
        'button',
        { className: 'wc-quiet', disabled: locked, 'aria-label': t('close'), onClick: onClose },
        icon('close', 18),
      ),
    ),
    h('div', { className: 'wc-modal-body' }, children),
    h('div', { className: 'wc-modal-foot wc-row' }, footer),
  );
}

// 只高亮原文子串，聊天文本始终按纯文本展示。
function highlight(text, keyword) {
  if (!keyword || !text.includes(keyword)) return text;
  return text
    .split(keyword)
    .flatMap((part, index) => (index ? [h('mark', { key: index }, keyword), part] : [part]));
}
// 列表只在图片接近可视区域时读取本地原件，关闭预览或切换分组时释放对象 URL。

export { Icon, icon, Dialog, highlight };
