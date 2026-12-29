/** 首次引导与手动回看复用同一流程；示例只展示文案，不生成演示数据。 */
import { React, h, useRef, useState } from './runtime.mjs';
import { Dialog, icon } from './ui.mjs';

const steps = [
  ['guideSave', 'file'],
  ['guideGroup', 'upload'],
  ['guideTopic', 'ai'],
  ['guideResult', 'library'],
];

export function Guide({ t, request, fail, finish }) {
  const [step, change] = useState(0);
  const [busy, lock] = useState(false);
  const pending = useRef(false);
  const [key, symbol] = steps[step];
  const last = step === steps.length - 1;

  // 即使偏好无法保存也允许继续导入，避免用户被困在引导弹窗。
  async function leave(start = false) {
    if (pending.current) return;
    pending.current = true;
    lock(true);
    try {
      await request({ action: 'dismissGuide' });
    } catch (error) {
      fail(error.message);
    } finally {
      finish(start);
    }
  }

  const footer = h(
    React.Fragment,
    null,
    h(
      'button',
      { className: 'wc-quiet wc-guide-skip', disabled: busy, onClick: () => leave() },
      t(last ? 'guideDone' : 'guideSkip'),
    ),
    step > 0 && h('button', { disabled: busy, onClick: () => change(step - 1) }, t('guideBack')),
    h(
      'button',
      { className: 'wc-primary', disabled: busy, onClick: () => (last ? leave(true) : change(step + 1)) },
      t(last ? 'guideImport' : 'guideNext'),
    ),
  );
  return h(
    Dialog,
    { t, title: t('guide'), symbol: 'guide', locked: busy, onClose: () => leave(), footer },
    h(
      'div',
      { className: 'wc-guide', 'aria-live': 'polite', 'aria-atomic': true },
      h(
        'div',
        { className: 'wc-guide-progress' },
        steps.map(([name], i) => h('span', { key: name, 'data-filled': i <= step })),
        h('small', null, `${step + 1} / ${steps.length}`),
      ),
      h('h3', { className: 'wc-row' }, icon(symbol, 22), t(key)),
      h('p', null, t(key + 'Text')),
      h('p', { className: 'wc-guide-example' }, t(key + 'Example')),
    ),
  );
}
