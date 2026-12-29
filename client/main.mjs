/** 宿主入口只负责语言服务、侧栏与主页面注册。 */
import { dictionary } from './locale.mjs';
import { Icon } from './ui.mjs';
import { createRequest } from './request.mjs';
import { createPage } from './page.mjs';
export default {
  inject: ['slots', 'locale'],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register('chatSift', { zh: dictionary(0), en: dictionary(1) }));
    const t = ctx.locale.bind('chatSift');
    const subscribe = listener => ctx.locale.subscribe(listener);
    const snapshot = () => ctx.locale.getSnapshot();
    const count = (key, n) => t(key).replace('{n}', n);

    const Page = createPage({ subscribe, snapshot, t, count, request: createRequest(t) });
    ctx.slots.inject('sidebar.panellist', () =>
      ctx.slots.register(
        { name: 'sidebar.panellist', id: 'dsh-chatsift', label: () => t('title'), order: 70 },
        Icon,
      ),
    );
    ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'dsh-chatsift' }, Page));
  },
};
