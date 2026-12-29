# 聊摘正式发布流程

每个正式版本对应一个 `v主版本.次版本.修订号` 标签、一份独立的中文更新说明和一个 GitHub Release。修复问题递增修订号，新增兼容功能递增次版本，破坏兼容性时单独评估主版本和迁移方案。

## 本地开发与检查

开发需要 Node.js 24 或以上。先运行 `npm ci --ignore-scripts` 安装锁定版本的依赖。面板使用 DSH 自带的 React，不需要独立的前端服务。

| 位置 | 职责 |
| --- | --- |
| `index.mjs`、`cordis.patch.yml` | 宿主注册、只读工具和资源释放 |
| `lib/api.mjs`、`lib/protocol.mjs` | 面板请求与上传、下载、接口版本；写操作不对只读工具开放 |
| `lib/archive.mjs`、`lib/library.mjs` | 校验微信 ZIP、读取附件、本机数据库、旧数据迁移与去重 |
| `lib/attachments.mjs`、`lib/documents.mjs`、`lib/document-worker.mjs`、`lib/office.mjs` | 原包索引和历史补建、隔离解析 PDF 与 Office、按页预览及文件正文提取 |
| `lib/topics.mjs`、`lib/extraction.mjs`、`lib/intelligence.mjs`、`lib/pages.mjs` | 专题、任务、模型和经授权的网页读取 |
| `lib/organize.mjs`、`lib/knowledge.mjs`、`lib/excel.mjs` | 信息整理、手动同步和表格导出 |
| `client/main.mjs`、`client/page.mjs` | 面板注册与页面状态；各业务弹窗、样式、图标和语言文案在 `client/` 下按用途拆分 |
| `test/` | 临时数据库、合成聊天包、模拟模型和知识库连接的回归测试 |

- `npm run build`：从 `client/` 生成 DSH 使用的 `client.js`，请勿直接修改生成文件。变更接口时同步更新 `lib/protocol.mjs` 并重新构建。
- `npm run check`：检查语法及前端源码与产物是否一致。`npm test`：运行离线功能测试。
- `npm run release`：通过检查和测试后，在 `dist/` 生成 `dsh-chatsift-版本号.zip`（完整源码、页面、必要运行依赖和指南）和 `.tgz`（精简运行包）。给朋友发送 ZIP 即可。脚本只在本地打包。

- 修改文档依赖时，同时核对 `package.json` 的 `bundleDependencies` 和 `scripts/release.mjs` 的 ZIP 文件清单。PDFium 需要本地 WASM 和第三方声明，Office 依赖 `yauzl`、`saxes` 和 `xmlchars`。在项目之外解压安装包，运行 `node --test test/documents.test.mjs` 验证解析器和工作线程可离线加载。

## 准备发布 PR

1. 从最新 `main` 新建发布分支。在 Node.js 24 环境运行 `npm ci --ignore-scripts`。使用 `npm version <版本号> --no-git-tag-version` 同步修改 `package.json` 和 `package-lock.json`，此处版本号不带 `v`。
2. 新建 `releases/v<版本号>.md`。按用户视角写清新增、优化、修复及实际验证范围，注明依赖变化、升级方式、备份或迁移要求；附对应版本的安装包名称与 `功能指南.md` 链接。可参考 [v0.9.0](./releases/v0.9.0.md)。此文件会原样显示在 Release 正文。
3. 如变更面板或协议，运行 `npm run build` 并提交产物。执行 `npm run release` 检查和打包，解压 `dist/` 的 ZIP，核对安装与受影响功能。不要提交 `dist/`、用户配置或聊天数据。
4. 提交 PR。确认检查通过、更新说明和版本一致后合并到 `main`。本地打包和合并 PR 均不会触发公开发版。

## 发布已合并的版本

确认工作区干净、待发布提交正确，再在本地执行：

```sh
git switch main
git pull --ff-only origin main
version=$(node -p "require('./package.json').version")
git tag -a "v$version" -m "聊摘 ChatSift v$version"
git push origin "refs/tags/v$version"
```

GitHub Actions 校验标签、版本和更新说明，执行检查、测试、打包与安装包加载验证，再创建公开 Release，附带 ZIP、TGZ 及 `SHA256SUMS.txt`。仅标签发布任务有写权限。

## 验收和异常处理

- 在 [Actions](https://github.com/JevinNight/dsh-chatsift/actions) 确认发布成功，在 [Releases](https://github.com/JevinNight/dsh-chatsift/releases) 核对版本、正文、附件和对应提交。下载三个附件到同一目录后用 `shasum -a 256 -c SHA256SUMS.txt` 校验。
- 临时网络错误先检查是否已存在同名草稿或已发布版本；未创建时可重跑失败任务。不要重复创建、移动已发布标签或静默替换安装包。已发布版本有问题时，发布新的修订版，并在说明中写清影响和恢复方式。
