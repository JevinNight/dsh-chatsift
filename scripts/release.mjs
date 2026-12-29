/** 本地交付：生成可直接选目录安装的源码 ZIP 和独立的 npm 运行包，不发布到任何仓库。 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, globSync, lstatSync } from 'node:fs';
import { sep } from 'node:path';
import manifest from '../package.json' with { type: 'json' };
import { zip } from '../lib/zip.mjs';

// 从当前 npm 进程复用 CLI 路径，兼容带空格的目录和 Windows。
const npm = (...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], { stdio: 'inherit' });
npm('run', 'check');
npm('test');

// 只带 ZIP 与文档解析所需的运行文件和许可，不分发本机编译器、缓存或用户资料。
const runtime = [
  // PDFium 使用本地 WASM，不下载远端脚本，也不需要系统安装 PDF 工具。
  ...['package.json', 'LICENSE.md', 'THIRD_PARTY_NOTICES.md', 'dist/index.esm.js', 'dist/pdfium.wasm'].map(
    name => 'node_modules/@hyzyla/pdfium/' + name,
  ),
  'node_modules/saxes/package.json',
  'node_modules/saxes/saxes.js',
  'node_modules/saxes/README.md',
  ...globSync([
    'node_modules/xmlchars/**/*.js',
    'node_modules/xmlchars/package.json',
    'node_modules/xmlchars/LICENSE',
  ]),
  'node_modules/yauzl/index.js',
  'node_modules/yauzl/crc32.js',
  'node_modules/yauzl/fd-slicer.js',
  'node_modules/yauzl/package.json',
  'node_modules/yauzl/LICENSE',
  'node_modules/pend/index.js',
  'node_modules/pend/package.json',
  'node_modules/pend/LICENSE',
];
const source = [
  '.gitignore',
  '.prettierrc.json',
  'package.json',
  'package-lock.json',
  'client/styles.css',
  ...globSync([...manifest.files, 'client/*.mjs', 'client/assets/*.webp', 'scripts/*.mjs', 'test/*.test.mjs']),
];
const parts = {};
for (const file of [...source, ...runtime].sort()) {
  if (!lstatSync(file).isFile()) throw new Error(`交付文件必须是普通文件：${file}`);
  parts[`${manifest.name}/${file.split(sep).join('/')}`] = readFileSync(file);
}
mkdirSync('dist', { recursive: true });
const output = `dist/${manifest.name}-${manifest.version}.zip`;
writeFileSync(output, zip(parts));
console.log(`完整源码与功能指南：${output}`);
npm('pack', '--ignore-scripts', '--pack-destination', 'dist', '--silent');
