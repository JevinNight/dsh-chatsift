/** 原始消息列表和按需加载的本地图片。 */
import { React, h, useEffect, useRef, useState } from './runtime.mjs';
// 聊天页和信息来源复用同一套本地附件预览。
import { Attachment } from './attachment.mjs';
import { highlight } from './ui.mjs';
function Photo({ row, request, t, open }) {
  const ref = useRef(null);
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const large = !open;
  useEffect(() => {
    let observer,
      objectURL,
      disposed = false;
    const load = async () => {
      observer?.disconnect();
      try {
        const blob = await request({ action: 'image', id: row.id });
        if (disposed) return;
        objectURL = URL.createObjectURL(blob);
        setUrl(objectURL);
      } catch {
        if (!disposed) setFailed(true);
      }
    };
    if (large || !window.IntersectionObserver) load();
    else {
      observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) load();
        },
        { rootMargin: '200px' },
      );
      observer.observe(ref.current);
    }
    return () => {
      disposed = true;
      observer?.disconnect();
      if (objectURL) URL.revokeObjectURL(objectURL);
    };
  }, [row.id, large, request]);
  const content = failed
    ? h('small', null, t('imageMissing'))
    : url
      ? h('img', { src: url, alt: row.body, decoding: 'async', onError: () => setFailed(true) })
      : h('small', null, t('imageLoading'));
  return large
    ? h('div', { className: 'wc-picture' }, content)
    : h(
        'button',
        {
          ref,
          className: 'wc-photo',
          disabled: failed,
          onClick: () => open(row),
          'aria-label': t(failed ? 'imageMissing' : 'image'),
        },
        content,
      );
}

function Transcript({ t, items, filter, open, selected, toggleSelection, loading, request }) {
  return items.map((row, index) => {
    const day = row.stamp.slice(0, 10);
    const sender = row.sender || t('legacy');
    return h(
      React.Fragment,
      { key: row.id },
      day !== items[index - 1]?.stamp.slice(0, 10) && h('div', { className: 'wc-day' }, day || t('unknown')),
      h(
        'article',
        { className: 'wc-item' },
        h(
          'label',
          { className: 'wc-message-check' },
          h('input', {
            type: 'checkbox',
            checked: selected.includes(row.id),
            disabled: loading,
            'aria-label': `${t('selectMessage')}: ${sender}, ${row.stamp}`,
            onChange: event => toggleSelection(row.id, event.target.checked),
          }),
        ),
        h(
          'div',
          { className: 'wc-avatar', 'aria-hidden': true },
          sender.match(/[\p{L}\p{N}]/u)?.[0] || Array.from(sender)[0],
        ),
        h(
          'div',
          { className: 'wc-grow' },
          h(
            'div',
            { className: 'wc-meta' },
            h('strong', null, highlight(sender, filter.keyword)),
            !filter.category && h('small', null, row.groupName),
            h('time', null, row.stamp.slice(11)),
          ),
          row.file
            ? h(Attachment, { row, t, request, keyword: filter.keyword })
            : row.picture
              ? h(Photo, { row, open, t, request })
              : h('pre', null, highlight(row.body, filter.keyword)),
        ),
      ),
    );
  });
}

export { Photo, Transcript };
