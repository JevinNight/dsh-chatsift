/** 聊天列表和信息详情共用附件卡片。展开时才请求正文或静态预览页。 */
import { h, useEffect, useState, React } from './runtime.mjs';
import { Dialog, highlight, icon } from './ui.mjs';

function labelSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

// 文件名只用于保存对话框，去掉路径、控制字符与双向文字覆盖符。
function safeName(name) {
  return (
    name
      .split(/[\\/]/)
      .at(-1)
      .replace(/[\x00-\x1f:*?"<>|\u202a-\u202e\u2066-\u2069]/g, '_')
      .replace(/^\.+/, '') || 'attachment'
  );
}

function Preview({ t, row, request, start, close, download }) {
  const [page, setPage] = useState(start),
    [zoom, setZoom] = useState(100);
  const [result, setResult] = useState(null);
  // PDF 返回的是图片数据，翻页要等图片也完成布局再释放上页高度。
  const [loadedImage, setLoadedImage] = useState(null);
  const file = row.file;
  useEffect(() => {
    let active = true,
      url;
    const media = ['image', 'media'].includes(file.kind);
    request({ action: media ? 'fileMedia' : 'filePreview', id: row.id, page }).then(
      data => {
        if (!active) return;
        if (media) {
          url = URL.createObjectURL(data);
          setResult({ page, url, type: data.type.split('/')[0] });
        } else setResult({ ...data, page });
      },
      error => {
        if (active) setResult({ page, error: error.message });
      },
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [page, row.id, file.kind, request]);
  const data = result?.page === page ? result : null;
  const total = result?.total ?? 1;
  const error = () => setResult({ page, error: t('fileNoPreview') });
  const footer = h(
    React.Fragment,
    null,
    total > 1 &&
      h(
        'div',
        { className: 'wc-row wc-file-nav' },
        h('button', { disabled: page <= 1, onClick: () => setPage(n => n - 1), 'aria-label': t('prevFile') }, '‹'),
        h('span', { 'aria-live': 'polite' }, page + ' / ' + total),
        h(
          'button',
          { disabled: page >= total, onClick: () => setPage(n => n + 1), 'aria-label': t('nextFile') },
          '›',
        ),
      ),
    file.kind === 'pdf' &&
      h(
        'div',
        { className: 'wc-row wc-file-nav' },
        h(
          'button',
          { disabled: zoom <= 50, onClick: () => setZoom(n => n - 25), 'aria-label': t('zoomOut') },
          '−',
        ),
        h('button', { className: 'wc-link', onClick: () => setZoom(100), title: t('zoomReset') }, zoom + '%'),
        h(
          'button',
          { disabled: zoom >= 250, onClick: () => setZoom(n => n + 25), 'aria-label': t('zoomIn') },
          '+',
        ),
      ),
    download,
  );
  return h(
    Dialog,
    {
      t,
      title: file.name,
      symbol: 'document',
      onClose: close,
      wide: true,
      footer,
      refreshing: !data || (!!data.image && loadedImage !== data),
    },
    !data
      ? h('p', { role: 'status' }, t('loading'))
      : data.error
        ? h('p', { role: 'alert' }, data.error)
        : h(
            'div',
            { className: 'wc-file-view', key: page },
            data.image
              ? h('img', {
                  alt: t('pdfPage').replace('{n}', page),
                  style: { width: zoom + '%' },
                  src: 'data:image/png;base64,' + data.image,
                  onLoad: () => setLoadedImage(data),
                  onError: error,
                })
              : data.url
                ? h(data.type === 'image' ? 'img' : data.type, {
                    src: data.url,
                    alt: file.name,
                    controls: true,
                    onError: error,
                  })
                : h('pre', null, data.text),
            data.image &&
              data.text &&
              h('details', null, h('summary', null, t('pageText')), h('pre', null, data.text)),
          ),
  );
}

export function Attachment({ row, request, t, keyword }) {
  const { file } = row;
  const [page, open] = useState(null),
    [busy, setBusy] = useState(false),
    [error, fail] = useState('');
  const missing = file.size < 0,
    preview = !missing && file.kind !== 'other';
  const save = async () => {
    setBusy(true);
    try {
      const blob = await request({ action: 'fileDownload', id: row.id });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = safeName(file.name);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  };
  const download = h(
    'button',
    { className: 'wc-link', disabled: busy, onClick: save },
    icon('download'),
    t(busy ? 'loading' : 'fileDownload'),
  );
  const first = file.pages?.[0] ?? 1;
  const badge = file.name.match(/\.([a-z0-9]{2,5})$/i)?.[1].toUpperCase();
  const title = h(
    React.Fragment,
    null,
    h('span', { className: 'wc-file-type', 'data-kind': file.kind }, badge || icon('document', 22)),
    h(
      'span',
      { className: 'wc-file-name' },
      h('strong', null, highlight(file.name, keyword)),
      h(
        'small',
        null,
        missing ? t('fileMissing') : labelSize(file.size) + (!preview ? ' · ' + t('fileNoPreview') : ''),
      ),
    ),
  );
  return h(
    React.Fragment,
    null,
    h(
      'div',
      { className: 'wc-file-card' },
      preview
        ? h('button', { className: 'wc-file-main', onClick: () => open(first) }, title)
        : h('div', { className: 'wc-file-main' }, title),
      preview && h('button', { className: 'wc-link', onClick: () => open(first) }, t('filePreview')),
      !missing && download,
    ),
    file.pages?.length > 0 &&
      h(
        'div',
        { className: 'wc-file-pages' },
        t('citedPages'),
        file.pages.map(n =>
          h('button', { key: n, className: 'wc-link', onClick: () => open(n) }, t('pdfPage').replace('{n}', n)),
        ),
      ),
    page !== null && h(Preview, { t, row, request, start: page, close: () => open(null), download }),
    error && h(Dialog, { t, title: t('fileDownload'), symbol: 'alert', onClose: () => fail('') }, error),
  );
}
