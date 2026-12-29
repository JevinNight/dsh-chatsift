/** 信息库表头：列宽按专题和字段标识保存，翻页或切换视图不依赖列的排列顺序。 */
import { h, useRef, useState } from './runtime.mjs';

// 部分宿主禁用本地存储，当前面板内仍可记住调整结果。
const memory = new Map();
export function topicWidths(topic) {
  const key = `dsh-chatsift:columns:v1:${topic}`;
  if (!memory.has(key)) {
    let widths;
    try {
      widths = JSON.parse(localStorage.getItem(key));
    } catch {
      // 空白面板、存储不可用或历史值损坏时采用默认宽度。
    }
    memory.set(key, new Map(Object.entries(widths ?? {}).filter(([, size]) => Number.isFinite(size))));
  }
  const widths = memory.get(key);
  return {
    get: id => widths.get(id),
    save(id, width) {
      if (width == null) widths.delete(id);
      else widths.set(id, width);
      try {
        localStorage.setItem(key, JSON.stringify(Object.fromEntries(widths)));
      } catch {
        // 存储不可用时沿用内存中的列宽。
      }
    },
  };
}

// 拖动只更新当前表头，固定表格布局会同步整列；结束时才写入偏好，避免重绘整页记录。
export function ColumnHead({ id, name, initial, widths, t }) {
  const min = id === 'infoName' ? 170 : 88;
  const max = 1200;
  const clamp = n => Math.round(Math.max(min, Math.min(max, n)));
  const [width, setWidth] = useState(() => clamp(widths.get(id) ?? initial));
  const drag = useRef(null);
  const change = size => {
    const next = clamp(size ?? initial);
    setWidth(next);
    widths.save(id, size == null ? null : next);
  };
  const move = event => clamp(drag.current.start + event.clientX - drag.current.x);
  return h(
    'th',
    { scope: 'col', style: { width } },
    h('span', { className: 'wc-column-name', title: name }, name),
    h('span', {
      className: 'wc-resize',
      role: 'separator',
      tabIndex: 0,
      'aria-label': name,
      'aria-orientation': 'vertical',
      'aria-valuenow': width,
      'aria-valuemin': min,
      'aria-valuemax': max,
      title: t('columnResize'),
      onPointerDown: e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, start: width };
      },
      onPointerMove: e => {
        if (drag.current && e.isPrimary) setWidth(move(e));
      },
      onPointerUp: e => {
        if (!drag.current || !e.isPrimary) return;
        change(move(e));
        drag.current = null;
      },
      onLostPointerCapture: () => {
        if (drag.current) setWidth(drag.current.start);
        drag.current = null;
      },
      onDoubleClick: () => change(null),
      onKeyDown: e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
        e.preventDefault();
        change(e.key === 'Home' ? null : width + (e.key === 'ArrowRight' ? 16 : -16));
      },
    }),
  );
}
