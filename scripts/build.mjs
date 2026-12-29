/** 将前端模块打包为 DSH 单文件入口；检查模式不会覆盖已有文件。 */
import { build } from 'esbuild';
import { readFileSync, writeFileSync, globSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Script } from 'node:vm';
import manifest from '../package.json' with { type: 'json' };

// 让宿主提供 React，避免重复加载框架造成 Hook 上下文不一致。
const bundle = await build({
  entryPoints: ['client/main.mjs'],
  write: false,
  bundle: true,
  format: 'iife',
  globalName: 'panel',
  charset: 'utf8',
  target: 'es2022',
  loader: { '.webp': 'dataurl', '.css': 'text' },
  banner: {
    js: `/* 由 npm run build 生成，请编辑 client/ 下的源码。 */
window.__ModuleLoader__.load({id:${JSON.stringify(manifest.name)}, factory(hostRequire){`,
  },
  footer: { js: 'return panel.default; }});' },
});
const source = bundle.outputFiles[0].text;
new Script(source, { filename: 'client.js' });
if (process.argv.includes('--check')) {
  if (readFileSync('client.js', 'utf8') !== source)
    throw new Error('前端产物与源码不一致，请先运行 npm run build。');
  for (const file of globSync(['index.mjs', 'lib/*.mjs', 'test/*.mjs', 'scripts/*.mjs'])) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  }
  console.log('源码语法和面板构建一致性检查通过。');
} else writeFileSync('client.js', source);
