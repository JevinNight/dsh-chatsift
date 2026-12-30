<h1 align="center">聊摘 ChatSift</h1>

<p align="center"><strong>把微信聊天记录整理成可检索、可追溯的个人信息库。</strong></p>

<p align="center">
  适用于 DeepSeek Harness（DSH），支持微信私聊和群聊。
</p>

<p align="center">
  <a href="https://github.com/JevinNight/dsh-chatsift/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/JevinNight/dsh-chatsift?style=flat-square&amp;label=release"></a>
  <a href="https://github.com/JevinNight/dsh-chatsift/actions/workflows/chatsift.yml?query=branch%3Amain"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/JevinNight/dsh-chatsift/chatsift.yml?branch=main&amp;style=flat-square&amp;label=tests"></a>
  <a href="./package.json"><img alt="Node.js ≥24" src="https://img.shields.io/badge/node-%E2%89%A524-339933?style=flat-square&amp;logo=node.js&amp;logoColor=white"></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-1e293b?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://github.com/JevinNight/dsh-chatsift/releases/latest">下载最新版</a> ·
  <a href="#使用">使用指南</a> ·
  <a href="./功能指南.md">页面与功能详解</a>
</p>

<details>
<summary>查看界面截图：聊天记录 → AI 提取 → 信息库</summary>

以下用虚构的「周末同游」聊天和模拟提取结果，演示如何把 7 条消息整理成 3 项活动。

![按分组和日期查看导入的聊天记录](./assets/market/messages.png)

![设置周末活动专题、提取要求和字段](./assets/market/topic.png)

![在信息库查看活动、发布人和原文来源](./assets/market/library.png)

</details>

## 安装

从 [Releases](https://github.com/JevinNight/dsh-chatsift/releases/latest) 下载 **`dsh-chatsift-版本号.zip`**，解压到固定位置。在 DSH「插件管理」添加解压后的 `dsh-chatsift` 文件夹并启用，按提示重启。请选择带运行依赖的安装包，GitHub 自动生成的 `Source code` 仅含源码。

## 使用

1. **保存聊天**：在微信多选消息，合并转发到「其他应用 → 备忘录」，保留 ZIP 附件。
2. **导入分组**：打开「聊摘 → 聊天记录 → 导入」，拖入 ZIP，选择或新建以群名、好友名命名的分组。后续片段导入同一分组，自动排序去重。可直接预览 PDF、Office 正文或下载附件。
3. **提取专题**：点击「AI 提取」，创建「周末出游」等专题，写下想整理的内容，例如「只保留确定的行程，列出集合时间、地点和要带的东西」。需要整理附件时，勾选「读取文件内容」。
4. **查看信息**：在「信息库」用列表或表格查阅，回看原文和引用的 PDF 页面，收藏、编辑或合并信息。勾选后可导出 Excel、Markdown，或手动同步到 Notion、Obsidian、ima。

聊天记录保存在本机。导入和检索无需模型；启用 AI 提取后，相关内容会发送给所选模型。外链访问和知识库同步需另行确认。三种知识库均可在「信息库 → 同步设置」直接配置，无需额外安装连接器或插件。同步时各平台可分别选择已有文件或新建文件，勾选的多条信息会合并写入同一份文件。默认按专题和日期命名，当天再次同步时追加到当天文件。

[问题反馈](https://github.com/JevinNight/dsh-chatsift/issues) · [开发与发版](https://github.com/JevinNight/dsh-chatsift/blob/main/RELEASING.md) · [MIT 许可证](./LICENSE)
