/* 由 npm run build 生成，请编辑 client/ 下的源码。 */
window.__ModuleLoader__.load({id:"dsh-chatsift", factory(hostRequire){
var panel = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // client/main.mjs
  var main_exports = {};
  __export(main_exports, {
    default: () => main_default
  });

  // client/locale.mjs
  var copy = {
    fileMissing: ["原包未包含此附件或原件已损坏", "Missing or damaged attachment"],
    fileDownload: ["下载", "Download"],
    filePreview: ["预览", "Preview"],
    fileNoPreview: ["请下载后查看", "Download to open"],
    prevFile: ["上一页", "Previous page"],
    nextFile: ["下一页", "Next page"],
    zoomIn: ["放大", "Zoom in"],
    zoomOut: ["缩小", "Zoom out"],
    zoomReset: ["恢复原始大小", "Reset zoom"],
    pageText: ["查看本页文字", "View page text"],
    pdfPage: ["第 {n} 页", "Page {n}"],
    citedPages: ["引用页码", "Cited pages"],
    fileCount: ["{n} 个文件", "{n} files"],
    fileRead: ["已读取文件 {n}", "Files read: {n}"],
    fileChoice: ["读取文件内容", "Read file contents"],
    fileHint: [
      "待处理 / 可读文件。勾选后，PDF、Word、Excel、PPT 和文本文件的正文会发给模型，长文档可能分多次处理。",
      "Pending / readable. If enabled, document text is sent to the model, in batches for longer files."
    ],
    fileAutoHint: [
      "将所选分组新导入的可读文件正文发给此模型，长文档可能增加用量。",
      "Send readable text from new documents in selected groups to this model. Long files may increase usage."
    ],
    fileSkipped: [
      "有 {n} 个附件缺失或不支持正文提取，仅处理聊天文字。",
      "{n} attachments missing or unsupported. Only message text is processed."
    ],
    filePending: [
      "聊天文字已处理，可勾选「读取文件内容」补提附件。",
      "Message text processed. Enable file reading to include documents."
    ],
    guide: ["使用引导", "Getting started"],
    guideSkip: ["跳过", "Skip"],
    guideBack: ["上一步", "Back"],
    guideNext: ["下一步", "Next"],
    guideImport: ["开始导入", "Import ZIP"],
    guideDone: ["完成", "Done"],
    guideSave: ["先把微信消息保存为 ZIP", "Save messages as a ZIP"],
    guideSaveText: [
      "在微信里多选一段群聊或私聊消息，点「合并转发」，在「其他应用」里选择「备忘录」。",
      "Select messages in a group or private chat. Forward them as a bundle and choose Notes under Other Apps."
    ],
    guideSaveExample: [
      "把备忘录里的 ZIP 附件存到电脑，保留原包，无需解压。",
      "Save the ZIP attachment from Notes to your computer. Keep it zipped."
    ],
    guideGroup: ["导入时，标记聊天来源", "Group messages by source"],
    guideGroupText: [
      "在「聊天记录」点「导入」，拖入 ZIP。首次导入请新增分组，用群名或好友名命名。",
      "Open Chats → Import and drop in your ZIP. Create a group named after the chat or contact."
    ],
    guideGroupExample: [
      "同一个聊天的不同片段选同一分组，聊摘会自动排序、去重。",
      "Use the same group for other parts of the same chat. ChatSift sorts and deduplicates messages."
    ],
    guideTopic: ["用专题告诉 AI 要找什么", "Define what to extract"],
    guideTopicText: [
      "在「信息库」点「新建专题」，描述想找的信息，再手动添加字段或让 AI 生成。",
      "Create a topic in the library. Describe what to look for, then add fields yourself or let AI suggest them."
    ],
    guideTopicExample: [
      "朋友说「周六九点在公园东门集合，记得带水」。建个「周末出游」专题，就能把时间、地点和要带的东西整理出来。",
      "“Meet at the east gate of the park at 9 on Saturday. Bring water.” A Weekend Plans topic can capture the time, meeting point and what to bring."
    ],
    guideResult: ["提取信息，回看原文", "Extract and check the source"],
    guideResultText: [
      "在「聊天记录」选好分组和日期，点「AI 提取」。确认专题和模型后开始，选中的内容会发给该模型。",
      "Filter chats by group and date and choose AI extraction. Confirm your topic and model. The selected content goes to that model."
    ],
    guideResultExample: [
      "在「信息库」点开结果，核对发布人和原文。可以收藏、导出，或手动同步到知识库。",
      "Open a result in the library to check the poster and original messages. Save favorites, export or sync manually."
    ],
    favorite: ["收藏", "Favorite"],
    unstar: ["取消收藏", "Unfavorite"],
    onlyStars: ["只看收藏", "Favorites"],
    allTags: ["全部标签", "All tags"],
    editInfo: ["编辑信息", "Edit entry"],
    infoName: ["标题", "Title"],
    summary: ["摘要", "Summary"],
    tags: ["标签", "Tags"],
    tagHint: ["用逗号分隔，最多 30 个", "Separate up to 30 tags with commas"],
    edited: ["已编辑", "Edited"],
    saveInfo: ["保存修改", "Save changes"],
    list: ["列表", "List"],
    table: ["表格", "Table"],
    excel: ["导出 Excel", "Export Excel"],
    excelPick: ["导出选中信息", "Export selected entries"],
    similar: ["疑似重复", "Possible duplicates"],
    ignorePair: ["忽略此对", "Ignore pair"],
    ignoreHint: ["忽略后仍保留两条信息，不再推荐这一对。", "Keep both entries and stop suggesting this pair."],
    undoIgnore: ["撤销上次忽略", "Undo last ignore"],
    columnResize: [
      "调整列宽：拖动或按左右方向键，双击恢复默认宽度",
      "Drag or use arrow keys to resize. Double-click to reset."
    ],
    noPairs: [
      "当前专题没有发现疑似重复信息。也可以勾选两条信息手动合并。",
      "No suggestions. Select any two entries to merge manually."
    ],
    merge: ["合并", "Merge"],
    mergeCheck: ["对比合并", "Compare entries"],
    mergeConfirm: ["确认合并", "Confirm merge"],
    primary: ["主信息", "Primary"],
    makePrimary: ["设为主信息", "Use as primary"],
    mergeRule: [
      "合并时保留主信息的标题、摘要和已有字段，用另一条补全空缺。标签、收藏和原文一并保留。合并后无法拆分。",
      "Keep the primary title, summary and filled fields. Combine tags, favorites and sources. This cannot be undone."
    ],
    posts: ["发布 {n} 次", "{n} posts"],
    people: ["{n} 位发布人", "{n} senders"],
    groupTotal: ["{n} 个分组", "{n} groups"],
    history: ["发布记录", "Post history"],
    skipAuto: ["本次只导入，不提取", "Skip extraction this time"],
    auto: ["自动提取", "Auto extract"],
    autoHint: [
      "导入后，只将所选分组的新增消息发送给以下模型。不会访问外链或同步到知识库。",
      "Only new messages imported into selected groups go to this model. No web access or sync."
    ],
    autoOff: ["全部关闭", "Turn off all"],
    autoEmpty: ["不选分组即为关闭。", "Leave empty to disable."],
    autoModel: ["提取模型", "Extraction model"],
    chooseModel: ["请选择模型", "Choose a model"],
    modelChanged: ["已保存的模型不可用，请重新选择。", "The saved model is unavailable. Choose another."],
    modelsPartial: ["部分模型列表未能加载，请刷新重试。", "Some models could not be listed. Refresh to retry."],
    importGuide: [
      "微信多选消息 → 合并转发 → 其他应用 → 备忘录。将备忘录中的 ZIP 保存到本机，再点击上方选择或拖到这里。",
      "In WeChat, select messages → Forward as one → Other apps → Notes. Save the ZIP from Notes, then select or drop it here."
    ],
    vision: ["识别图片内容", "Read images"],
    visionHint: [
      "图片将保存为 DSH 附件并发送给模型，请使用支持图片输入的模型。",
      "Images are saved as DSH attachments and sent to the model. Requires image input support."
    ],
    queue: ["其他提取任务", "Other tasks"],
    stopQueue: ["停止全部", "Stop all"],
    sync: ["同步", "Sync"],
    syncSettings: ["同步设置", "Sync settings"],
    syncSave: ["保存并启用", "Save and enable"],
    syncFinish: ["完成", "Done"],
    syncHint: [
      "分别配置要使用的目标。启用后，仍需手动确认才会写入。",
      "Configure each destination separately. Writes require your confirmation."
    ],
    syncConfigure: ["配置", "Configure"],
    syncTest: ["测试连接", "Test connection"],
    syncChecked: ["已验证目标", "Destination verified"],
    syncReadable: ["父页面可读取，尚未测试写入", "Parent page readable. Writing not tested"],
    syncEnable: ["启用", "Enable"],
    syncEnabled: ["已启用", "Enabled"],
    syncDisabled: ["已停用", "Off"],
    syncUnconfigured: ["未配置", "Not configured"],
    syncMigrate: ["待重新配置", "Setup required"],
    syncMigrateHint: [
      "请在聊摘配置直连。选择原目标可沿用同步记录。",
      "Set up a direct connection. Select the previous destination to reuse sync history."
    ],
    syncDisconnect: ["移除配置", "Remove"],
    syncDisconnectHint: [
      "移除此目标和已保存的凭据？同步记录及已写入的内容会保留。",
      "Remove the destination and saved credentials? Sync history and published content will remain."
    ],
    syncKeep: ["已保存，留空沿用", "Saved. Leave blank to reuse"],
    syncPrivate: [
      "凭据在本机加密保存。测试和保存只读取目标信息，不创建文档。",
      "Credentials are encrypted locally. Testing and saving only read destination details."
    ],
    syncNotionBrief: [
      "用访问令牌连接，选择或新建子页面汇总信息。",
      "Connect with a token and choose or create a subpage for each batch."
    ],
    syncTokenTitle: ["获取访问令牌", "Get an access token"],
    syncTokenStep: [
      "打开令牌管理页，选择工作区，点击 New token，勾选 Notion API，创建并复制令牌。",
      "Select a workspace, choose New token, enable Notion API and copy the token."
    ],
    syncTokenPortal: ["打开 Notion 令牌管理", "Open Notion tokens"],
    syncToken: ["访问令牌", "Access token"],
    syncParentTitle: ["指定父页面", "Choose a parent page"],
    syncParentStep: [
      "在 Notion 打开可编辑的普通页面，点击「分享 → 复制链接」。使用内部集成时，请授予读取、插入和更新内容权限，并在页面中添加该连接。",
      "Copy the link of an editable page via Share. If using an internal integration, enable read, insert and update permissions, then connect it to this page."
    ],
    syncNotion: ["父页面链接或页面 ID", "Page link or ID"],
    syncObsidianBrief: [
      "选择本机笔记库，直接保存 Markdown 文件。",
      "Save Markdown files directly to a local vault."
    ],
    syncVaultTitle: ["选择本机笔记库", "Choose a local vault"],
    syncVaultStep: [
      "先用 Obsidian 打开一次笔记库。未列出时，填写包含 .obsidian 文件夹的库根目录。",
      "Open your vault once in Obsidian. If missing, enter the root containing .obsidian."
    ],
    syncAbsolute: ["笔记库完整路径", "Absolute vault path"],
    syncManualPath: ["手动填写路径", "Enter path manually"],
    syncFolderTitle: ["设置保存目录", "Choose a destination folder"],
    syncFolderStep: [
      "填写库内目录，多级目录用 / 分隔。首次同步时会自动创建缺少的目录。",
      "Separate subfolders with /. Missing folders are created on the first sync."
    ],
    syncFolder: ["库内目录", "Vault folder"],
    syncInherit: ["这是原笔记库，沿用此目录的同步记录", "Same vault: reuse previous sync history for this folder"],
    syncLocalHint: [
      "测试只检查目录和权限，不写入文件。同步时可新建笔记或在已有笔记末尾追加。",
      "Testing only checks folder access. Sync creates a note or appends to an existing one."
    ],
    syncImaBrief: [
      "用 Client ID 和 API Key 连接，按名称选择知识库。",
      "Connect with Client ID and API Key, then select a base by name."
    ],
    syncImaTitle: ["获取 ima 接口凭据", "Get ima credentials"],
    syncImaStep: [
      "登录 ima，在开放接口页面获取同一账号的两项凭据。更换账号时需同时填写。",
      "Sign in to ima and copy both values from the same account. Replace both to switch accounts."
    ],
    syncImaPortal: ["打开 ima 开放接口", "Open ima API access"],
    syncImaLoad: ["加载可写知识库", "Load writable bases"],
    syncImaSelect: ["选择 ima 知识库", "Select an ima knowledge base"],
    syncImaRoot: ["知识库根目录", "Knowledge base root"],
    syncImaAddable: [
      "按名称选择可写库。新笔记会加入库的根目录，追加需选择本人的 ima 笔记。",
      "Select a writable base. New notes go to its root. Only your own ima notes support appending."
    ],
    syncImaEmpty: ["没有可添加内容的知识库，请检查账号权限。", "No writable bases. Check account permissions."],
    syncFile: ["目标文件", "Destination file"],
    syncPickFile: ["请选择文件", "Choose a file"],
    syncNewFile: ["＋ 新建文件", "+ New file"],
    syncReadOnly: ["不可追加", "Read only"],
    syncFilename: ["新文件名", "New file name"],
    syncAmbiguous: [
      "当天文件有重名或不可追加，请手动选择或新建其他文件。",
      "The daily file is ambiguous or read only. Choose a file or create another one."
    ],
    syncImaAppend: [
      "追加到本人笔记末尾，普通上传文件不支持追加。",
      "Append to your own ima note. Uploaded files are read only."
    ],
    syncImaCreate: [
      "将在「我的笔记」新建一份笔记，并添加到所选知识库。",
      "Create one note in My Notes and add it to this base."
    ],
    syncAppend: ["追加到文件末尾，保留已有内容。", "Append to the end without replacing existing content."],
    syncCreate: ["确认同步时新建一份文件。", "Create one file on confirmation."],
    syncBatchHint: [
      "每个平台合并写入一份文件。默认按专题和当天日期命名，已有当天文件时自动选中。",
      "One file per platform. The default is today’s file for this topic, created if missing."
    ],
    syncLegacy: [
      "将旧版已同步的条目也汇总到所选文件",
      "Include entries synced by older versions in the selected files"
    ],
    syncIncomplete: [
      "请检查所选平台的文件，或取消勾选暂不同步的平台。",
      "Check each selected file or deselect the platforms to skip."
    ],
    syncChoose: ["本次同步到", "Sync this time to"],
    syncEmpty: [
      "暂未启用可用的知识库，请先配置同步目标。",
      "No writable destinations enabled. Configure sync first."
    ],
    syncSource: ["附带发布人、分组和发布时间", "Include sender, group and posting time"],
    syncScope: [
      "仅发送预览中的整理结果，不附带聊天原文、图片和网页摘录。",
      "Send only the previewed results. No chat transcripts, photos or web excerpts."
    ],
    syncVersion: [
      "同一文件内已同步的相同内容会跳过，修改后的内容会追加。",
      "In each file, unchanged entries are skipped and edits are appended."
    ],
    syncChanged: ["信息已更新，请重新选择同步目标。", "Entries changed. Please reselect destinations."],
    syncConfirm: ["确认同步", "Confirm sync"],
    syncBusy: ["同步中", "Syncing"],
    syncReady: ["待同步", "Ready"],
    syncSent: ["已同步", "Synced"],
    syncSkipped: ["已跳过", "Skipped"],
    syncUnsent: ["未发送", "Not sent"],
    syncUnknown: ["待核对", "Check destination"],
    syncRetry: ["已核对目标库，允许重试未确认的条目", "I checked the destinations. Retry unconfirmed entries."],
    syncPage: ["全选", "Select page"],
    syncPreview: ["内容预览", "Preview"],
    syncLocal: ["导出 Markdown", "Export Markdown"],
    syncDone: ["同步结果", "Sync results"],
    syncPending: ["已全部同步或没有待写入的条目。", "Already synced or nothing to write."],
    syncStop: ["完成当前平台后停止", "Stop after current platform"],
    syncStopping: ["正在停止…", "Stopping…"],
    chats: ["聊天记录", "Chats"],
    library: ["信息库", "Library"],
    topics: ["信息专题", "Topics"],
    topic: ["专题", "Topic"],
    addTopic: ["新增专题", "New topic"],
    topicActions: ["专题操作", "Topic actions"],
    autoEnabled: ["已开启", "On"],
    autoDisabled: ["已关闭", "Off"],
    edit: ["编辑", "Edit"],
    createTopic: ["新建专题", "New topic"],
    editTopic: ["编辑专题", "Edit topic"],
    saveTopic: ["保存专题", "Save topic"],
    deleteTopic: ["删除专题", "Delete topic"],
    deleteInfo: ["删除信息", "Delete information"],
    infoDetail: ["信息详情", "Details"],
    deleteTopicHint: [
      "将一并删除该专题下的所有信息，聊天原文不受影响。此操作无法撤销。",
      "All entries in this topic will be deleted. Chats are unaffected. This cannot be undone."
    ],
    deleteInfoHint: ["仅删除这条提取结果，保留聊天原文。", "Delete this result only. Keep the source messages."],
    topicName: ["专题名称", "Topic name"],
    topicExample: ["例如：周末出游、餐厅推荐、读书清单", "e.g. Weekend plans, restaurants, reading list"],
    instructions: ["提取要求", "Instructions"],
    instructionExample: [
      "例如：只整理已经确定的周末出游安排，记下集合时间、地点和要带的东西，跳过还在讨论的提议。",
      "For example: List confirmed weekend plans with the meeting time, place and what to bring. Skip tentative suggestions."
    ],
    fields: ["提取字段", "Fields"],
    fieldName: ["字段名称", "Field name"],
    fieldType: ["字段类型", "Field type"],
    short: ["文本", "Text"],
    long: ["长文本", "Long text"],
    suggest: ["AI 生成字段", "Suggest fields"],
    suggesting: ["生成中…", "Generating…"],
    addField: ["添加字段", "Add field"],
    fieldHint: ["发布人、分组、时间与原文会自动关联。", "Sender, group, time and sources are linked automatically."],
    reviseHint: [
      "修改要求或字段后，原有结果保留，历史消息可重新提取。",
      "Changing rules keeps saved results and resets processing status."
    ],
    extract: ["AI 提取", "AI extract"],
    begin: ["开始提取", "Start"],
    stop: ["停止", "Stop"],
    view: ["查看结果", "View results"],
    chooseTopic: ["请选择专题", "Select topic"],
    groups: ["来源分组", "Source groups"],
    selected: ["已选 {n} 个", "{n} selected"],
    selectAll: ["全选", "Select all"],
    deselect: ["取消全选", "Clear selection"],
    noGroups: ["请先在聊天记录中导入 ZIP。", "Import a chat ZIP first."],
    range: ["消息日期", "Message dates"],
    onlyBatch: ["仅限本次导入的记录", "Current import only"],
    onlyKeyword: ["仅匹配关键词：", "Keyword: "],
    redo: ["重新提取全部匹配消息", "Reprocess all matches"],
    pending: ["待处理 {n} 条", "{n} pending"],
    noPending: ["已全部处理，可更换范围或选择重新提取。", "Already processed. Change the range or reprocess."],
    webTitle: ["补充网页内容", "Include web text"],
    webHint: ["按需勾选，确认前不会访问。每次最多 {n} 个。", "No visits until approval. Select up to {n}."],
    webRedo: [
      "聊天文字已处理。勾选链接即可补提取对应消息。",
      "Text already processed. Select links to reprocess their messages."
    ],
    webMore: [
      "仅列出前 40 个链接，可缩小日期范围查看其他链接。",
      "First 40 links shown. Narrow the date range to see others."
    ],
    webUnsupported: [
      "已跳过不支持的地址，仅可选择公开的 HTTPS 网页。",
      "Unsupported links skipped. Only public HTTPS pages are eligible."
    ],
    webAsk: ["允许本次访问外链？", "Allow these links once?"],
    webAllow: ["仅本次允许并提取", "Allow once and extract"],
    webNotice: [
      "将从本机访问以下地址，网站会收到请求和网址中的参数。不会使用登录账号或自动跳转。",
      "These sites will receive a request from this device with the listed URL parameters. No sign-in or redirects."
    ],
    webModel: ["网页文字将随聊天内容发送给模型：", "Web text and chat will be sent to: "],
    videoHint: [
      "B 站视频仅读取公开标题和简介，不分析音视频或字幕。",
      "Bilibili: public title and description only. No audio, video or subtitles."
    ],
    webSource: ["提取时附带的网页摘录", "Web excerpt supplied during extraction"],
    webPreview: ["查看网页摘录", "View web excerpts"],
    webEmpty: ["对应的聊天原文已删除。", "The source messages have been deleted."],
    webRead: ["已读取网页 {n}", "Web pages read: {n}"],
    webSkipped: ["未访问外链", "No links visited"],
    webNone: ["未找到符合专题要求的明确内容。", "No clear matches for this topic."],
    webFailed: ["{n} 个网页未能读取", "{n} pages unavailable"],
    webDetails: ["查看原因", "View reasons"],
    webRetry: [
      "已跳过这些网页，聊天文字仍可提取。重新打开「AI 提取」勾选链接即可重试。",
      "These pages were skipped. Chat text is still processed. Select links again to retry."
    ],
    disclosure: [
      "选中范围内的消息文字和相邻上下文将发送给 DSH 默认模型：",
      "Selected message text and surrounding context will be sent to the DSH default model: "
    ],
    noModel: ["请在 DSH 设置中选择默认模型后重试。", "Select a default model in DSH settings first."],
    retryHint: [
      "回复格式异常时会自动重试，每批最多额外调用 3 次，单个任务最多 12 次，可能增加模型用量。",
      "Invalid responses may trigger up to 3 extra calls per batch and 12 per task, increasing model usage."
    ],
    running: ["提取中", "Extracting"],
    retrying: ["正在重试 {n} 条消息", "Retrying {n} messages"],
    retried: ["已自动重试 {n} 次", "Automatic retries: {n}"],
    partial: ["部分完成", "Partially complete"],
    taskIssue: ["提取未全部完成", "Extraction incomplete"],
    savedResults: ["已保存 {n} 条信息", "{n} results saved"],
    outstanding: ["本次还有 {n} 条消息未完成", "{n} messages unfinished in this task"],
    resumeTask: [
      "在「AI 提取」中选择原专题和范围，即可继续处理剩余消息。",
      "Select the same topic and scope in AI extract to continue."
    ],
    resumeRedo: [
      "本次是重新提取，旧进度已保留。重试时请再次勾选「重新提取全部匹配消息」。",
      "Earlier progress is retained. Select Reprocess all matches again to retry."
    ],
    resumeLinks: ["如需网页内容，请重新勾选并批准链接。", "Select and approve links again to include web text."],
    complete: ["提取完成", "Complete"],
    stopped: ["已停止", "Stopped"],
    failed: ["提取中断", "Interrupted"],
    found: ["整理出 {n} 条信息", "{n} results"],
    emptyTopics: ["创建第一个信息专题", "Create your first topic"],
    topicsHint: [
      "想记住朋友推荐的餐厅、好书或电影？建一个专题，再选聊天记录，让 AI 帮你整理。",
      "Want to keep track of restaurants, books or films friends recommend? Create a topic and choose the chats to search."
    ],
    noInfo: ["这个专题还没有信息", "No entries yet"],
    infoSearch: ["搜索标题、字段或发布人", "Search titles, fields or senders"],
    source: ["原始聊天记录", "Source messages"],
    context: ["查看原文上下文", "Show context"],
    hideContext: ["收起上下文", "Hide context"],
    author: ["发布人", "Posted by"],
    missingValue: ["未提及", "Not specified"],
    deleted: ["原文已删除", "Source deleted"],
    extracted: ["提取时间", "Extracted"],
    sourceCount: ["{n} 条原文", "{n} sources"],
    title: ["聊摘", "ChatSift"],
    add: ["导入", "Import"],
    importTitle: ["导入聊天记录", "Import chat history"],
    confirm: ["确认导入", "Import ZIP"],
    busy: ["正在导入…", "Importing…"],
    cancel: ["取消", "Cancel"],
    close: ["关闭", "Close"],
    all: ["全部分组", "All groups"],
    category: ["分组", "Group"],
    choose: ["请选择分组", "Select a group"],
    create: ["新增分组", "New group"],
    manageGroups: ["管理分组", "Manage groups"],
    emptyGroupList: ["还没有分组。可以先建好分组，再导入聊天记录。", "Create a group before importing your chats."],
    editGroup: ["编辑分组", "Edit group"],
    saveGroup: ["保存", "Save"],
    deleteGroup: ["删除分组？", "Delete group?"],
    deleteGroupHint: [
      "将删除此分组及全部日期的 {n} 条本地聊天记录，无法撤销。",
      "This will delete the group and all {n} local messages across all dates. This cannot be undone."
    ],
    affectedTopics: ["以下专题将不再从此分组自动提取：", "Auto extraction from this group will stop for: "],
    keepResults: [
      "微信原记录和已提取的信息会保留，关联原文将显示为已删除。",
      "WeChat history and extracted entries will remain. Linked messages will be marked as deleted."
    ],
    name: ["分组名称", "Group name"],
    hint: ["建议用群名或好友名命名，方便日后查找。", "Use a group or contact name to make it easy to find."],
    save: ["保存并选中", "Save and select"],
    saving: ["保存中…", "Saving…"],
    back: ["收起", "Back"],
    zip: ["聊天记录 ZIP", "Chat ZIP"],
    drop: ["点击选择文件，或将 ZIP 拖到这里", "Choose a file or drop a ZIP here"],
    help: ["微信合并转发生成的原始 ZIP，最大 64 MB", "Original ZIP shared from WeChat, up to 64 MB"],
    change: ["更换文件", "Change file"],
    missing: [
      "没有收到 ZIP 文件。请先把备忘录里的附件存到桌面，再选择或拖入文件。",
      "Save the ZIP from Notes to Finder, then choose or drop it here."
    ],
    invalid: ["请选择一个非空的 ZIP 文件，大小不超过 64 MB。", "Choose one non-empty ZIP file up to 64 MB."],
    error: ["未能完成操作", "Could not complete action"],
    ok: ["知道了", "OK"],
    old: [
      "请用 ⌘Q 完全退出 DSH 并重新打开，以加载新版聊摘插件。",
      "Quit DSH with ⌘Q and reopen it to load the new plugin."
    ],
    connection: [
      "未能连接插件后台，请刷新重试。如果刚升级过插件，请完全退出并重开 DSH。",
      "Refresh and try again. After updating, quit DSH and reopen it."
    ],
    empty: ["还没有聊天记录", "No chat history yet"],
    emptyHint: [
      "导入微信合并转发的 ZIP，按群聊或好友分组查看。",
      "Import a WeChat ZIP and organize chats by group or contact."
    ],
    noMatch: ["没有找到匹配的记录", "No matches"],
    clear: ["清除筛选", "Clear filters"],
    refresh: ["刷新", "Refresh"],
    placeholder: ["搜索发送人或聊天内容", "Search senders or messages"],
    search: ["搜索", "Search"],
    loading: ["加载中…", "Loading…"],
    startDate: ["开始日期", "Start date"],
    endDate: ["结束日期", "End date"],
    to: ["至", "to"],
    today: ["今日", "Today"],
    week: ["本周", "This week"],
    month: ["本月", "This month"],
    allDates: ["全部日期", "All dates"],
    incomplete: ["请选齐开始日期和结束日期，或选择「全部日期」。", "Choose both dates or select All dates."],
    reversed: ["开始日期不能晚于结束日期，请调整日期区间。", "The start date cannot be after the end date."],
    pagination: ["分页", "Pagination"],
    pageSize: ["每页条数", "Page size"],
    perPage: ["{n} 条/页", "{n} per page"],
    previous: ["上一页", "Previous"],
    next: ["下一页", "Next"],
    matches: ["共 {n} 条", "{n} results"],
    legacy: ["旧版片段", "Legacy fragment"],
    unknown: ["日期未知", "Unknown date"],
    remove: ["删除", "Delete"],
    selectMessage: ["选择聊天记录", "Select chat message"],
    selectPage: ["全选", "Select all"],
    selectedMessages: ["已选 {n} 条", "{n} selected"],
    removeSelectedTitle: ["删除选中的 {n} 条聊天记录？", "Delete {n} selected messages?"],
    removeSelectedHint: [
      "仅删除本机当前分组中的选中记录，无法恢复。微信原记录和已提取的信息仍会保留。",
      "This permanently removes the selected messages from this local group. WeChat history and extracted results are retained."
    ],
    confirmRemove: ["确认删除", "Confirm deletion"],
    removing: ["正在删除…", "Deleting…"],
    image: ["查看大图", "View image"],
    imageLoading: ["正在加载图片…", "Loading image…"],
    imageMissing: ["图片无法预览，请在微信中查看原图。", "Preview unavailable. View the original in WeChat."],
    duplicate: ["该分组中已导入过此文件，未重复添加。", "This file is already in this group. Nothing added."],
    added: ["已导入 {n} 条记录", "Imported {n} records"],
    skipped: ["跳过 {n} 条重复记录", "Skipped {n} duplicates"],
    thisBatch: ["查看本次记录", "View this import"],
    showAll: ["查看整个分组", "Show entire group"],
    records: ["{n} 条记录", "{n} records"]
  };
  var dictionary = (column) => Object.fromEntries(Object.entries(copy).map(([key, pair]) => [key, pair[column]]));

  // client/runtime.mjs
  var React = hostRequire("react");
  var { createElement: h, useEffect, useRef, useState } = React;

  // client/ui.mjs
  var icons = {
    groups: "M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z M3 10h18",
    download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    document: "M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6",
    guide: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.2Q12 12.4 12 14M12 17v.2",
    ai: "M10 3Q10 12 2 13Q10 13 10 22Q10 13 18 13Q10 12 10 3Z M19 2v7M15.5 5.5h7",
    library: "M3 4h4v16H3zM10 4h3v16h-3zM15 5l4-1 3 15-4 1z",
    chat: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2Z M7 9h10M7 13h6",
    search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5",
    check: "M4 12l5 5L20 6",
    refresh: "M20 10a8 8 0 1 0 0 5 M20 4v6h-6",
    close: "M6 6l12 12M18 6 6 18",
    plus: "M12 4v16M4 12h16",
    more: "M5 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2M19 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2",
    edit: "M15 5l4 4M4 20l4-1L21 6l-4-4L4 15zM12 20h9",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
    upload: "M12 15V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5",
    alert: "M12 3 2 21h20ZM12 10v4m0 3v.2",
    file: "M6 2h8l5 5v15H5V2h1M14 2v6h5M9 2v2m0 3v2m0 3v2m0 3v1"
  };
  function Icon({ name = "chat", size, owner }) {
    const side = size ?? owner?.size ?? 20;
    return h(
      "svg",
      {
        width: side,
        height: side,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinejoin: "round",
        strokeLinecap: "round",
        "aria-hidden": true
      },
      h("path", { d: icons[name] })
    );
  }
  var icon = (name, size = 16) => h(Icon, { name, size });
  function Dialog({ title, symbol, children, footer, onClose, locked, refreshing, wide, drawer, t }) {
    const ref = useRef(null);
    useEffect(() => {
      const node = ref.current;
      node.showModal();
      return () => node.close();
    }, []);
    const trackHeight = refreshing !== void 0;
    useEffect(() => {
      if (!trackHeight) return;
      const node = ref.current;
      const observer = new ResizeObserver(([entry]) => {
        if (node.getAttribute("aria-busy") !== "true")
          node.style.setProperty("--wc-ready-height", `${entry.borderBoxSize[0].blockSize}px`);
      });
      observer.observe(node, { box: "border-box" });
      return () => observer.disconnect();
    }, [trackHeight]);
    const alert = symbol === "alert";
    return h(
      "dialog",
      {
        ref,
        className: drawer ? "wc-drawer" : wide ? "wc-image-dialog" : "",
        role: alert ? "alertdialog" : "dialog",
        "aria-label": title,
        "aria-busy": refreshing,
        onDragOver: (e) => e.preventDefault(),
        onDrop: (e) => e.preventDefault(),
        // 文件选择器取消也会触发 cancel，只处理当前对话框自身的关闭请求。
        onCancel: (event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          if (!locked) onClose();
        }
      },
      h(
        "div",
        { className: "wc-modal-head wc-row wc-between" + (alert ? " wc-alert" : "") },
        h("h2", { className: "wc-row" }, icon(symbol, 20), title),
        h(
          "button",
          { className: "wc-quiet", disabled: locked, "aria-label": t("close"), onClick: onClose },
          icon("close", 18)
        )
      ),
      h("div", { className: "wc-modal-body" }, children),
      h("div", { className: "wc-modal-foot wc-row" }, footer)
    );
  }
  function highlight(text, keyword) {
    if (!keyword || !text.includes(keyword)) return text;
    return text.split(keyword).flatMap((part, index) => index ? [h("mark", { key: index }, keyword), part] : [part]);
  }

  // lib/protocol.mjs
  var apiVersion = 22;

  // client/request.mjs
  function createRequest(t) {
    async function request(data, file) {
      let response, value;
      try {
        const url = "/api/dsh-chatsift" + (file ? `?category=${Number(data.category)}${data.skipAuto ? "&skipAuto=1" : ""}` : "");
        response = await fetch(url, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": file ? "application/zip" : "application/json" },
          body: file || JSON.stringify(data),
          signal: AbortSignal.timeout(
            data.action === "suggest" ? 13e4 : data.action === "syncSend" ? 55e3 : file || ["fileDownload", "filePreview", "fileMedia", "excel"].includes(data.action) ? 9e4 : 15e3
          )
        });
        if (data.action === "excel" && response.ok && response.headers.get("content-type")?.includes("spreadsheetml.sheet"))
          return await response.blob();
        if (data.action === "image" && response.ok && response.headers.get("content-type")?.startsWith("image/"))
          return await response.blob();
        if (response.ok && ["fileDownload", "fileMedia"].includes(data.action)) {
          const type = response.headers.get("content-type") ?? "";
          if (data.action === "fileDownload" ? type === "application/octet-stream" : /^(image|video|audio)\//.test(type))
            return await response.blob();
        }
        value = await response.json();
      } catch {
        throw new Error(t("connection"));
      }
      if (data.action === "status" && value?.apiVersion !== apiVersion) throw new Error(t("old"));
      if (!response.ok || ["image", "excel", "fileDownload", "fileMedia"].includes(data.action))
        throw new Error(value?.apiVersion === apiVersion && value.error || t("connection"));
      return value;
    }
    return request;
  }

  // client/filters.mjs
  var allDates = { startDate: "", endDate: "" };
  function datePresets() {
    const now = /* @__PURE__ */ new Date();
    const year = now.getFullYear(), month = now.getMonth(), day = now.getDate();
    const pad = (n) => String(n).padStart(2, "0");
    const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const today = dateKey(now);
    const monday = day - (now.getDay() + 6) % 7;
    return {
      today: { startDate: today, endDate: today },
      week: {
        startDate: dateKey(new Date(year, month, monday)),
        endDate: dateKey(new Date(year, month, monday + 6))
      },
      month: { startDate: dateKey(new Date(year, month, 1)), endDate: dateKey(new Date(year, month + 1, 0)) },
      allDates
    };
  }
  function Pagination({ t, count, result, limit, change, loading }) {
    const { page, total } = result;
    const pages = Math.ceil(total / limit);
    const numbers = [];
    let previous = 0;
    for (const n of /* @__PURE__ */ new Set([1, page - 1, page, page + 1, pages])) {
      if (n < 1 || n > pages) continue;
      if (n > previous + 1) {
        numbers.push(h("span", { key: `gap-${n}`, className: "wc-gap" }, "…"));
      }
      previous = n;
      numbers.push(
        h(
          "button",
          {
            key: n,
            className: "wc-number",
            disabled: loading,
            "aria-current": n === page ? "page" : void 0,
            onClick: () => change(n)
          },
          n
        )
      );
    }
    return h(
      "nav",
      { className: "wc-nav", "aria-label": t("pagination") },
      h(
        "div",
        { className: "wc-row" },
        h("small", null, count("matches", total)),
        h(
          "select",
          {
            "aria-label": t("pageSize"),
            value: limit,
            disabled: loading,
            onChange: (e) => change(1, Number(e.target.value))
          },
          ...[20, 50, 100].map((n) => h("option", { key: n, value: n }, count("perPage", n)))
        )
      ),
      h(
        "div",
        { className: "wc-bar" },
        h("button", { disabled: loading || page <= 1, onClick: () => change(page - 1) }, t("previous")),
        ...numbers,
        h("button", { disabled: loading || page >= pages, onClick: () => change(page + 1) }, t("next"))
      )
    );
  }
  function Dates({ t, dates, onChange, disabled }) {
    return h(
      "div",
      { className: "wc-range" },
      h(
        "div",
        { className: "wc-dates" },
        ...["startDate", "endDate"].map(
          (key) => h(
            React.Fragment,
            { key },
            key === "endDate" && h("span", null, t("to")),
            h("input", {
              type: "date",
              "aria-label": t(key),
              value: dates[key],
              disabled,
              onChange: (e) => onChange({ ...dates, [key]: e.target.value })
            })
          )
        )
      ),
      h(
        "div",
        { className: "wc-actions" },
        ...Object.entries(datePresets()).map(
          ([name, range]) => h(
            "button",
            {
              key: name,
              type: "button",
              className: "wc-link",
              disabled,
              "aria-pressed": dates.startDate === range.startDate && dates.endDate === range.endDate,
              onClick: () => onChange(datePresets()[name])
            },
            t(name)
          )
        )
      )
    );
  }
  var dateError = (range) => !!range.startDate !== !!range.endDate ? "incomplete" : range.startDate > range.endDate ? "reversed" : "";
  var dateParams = (range) => ({ startDate: range.startDate || null, endDate: range.endDate || null });
  function usePinnedFilters(scroller, inLibrary, topic) {
    React.useLayoutEffect(() => {
      const root = scroller.current, head = root.querySelector(".wc-top"), filters = root.querySelector(".wc-filters");
      const measure = () => {
        const offset = head.offsetHeight, height = filters?.offsetHeight ?? 0;
        const compact = root.clientHeight - offset - height < 190;
        filters?.classList.toggle("wc-flow", compact);
        root.style.setProperty("--wc-head", `${offset}px`);
        root.style.setProperty("--wc-filter-height", `${compact ? 0 : height}px`);
      };
      const observer = new ResizeObserver(measure);
      for (const node of [root, head, filters]) if (node) observer.observe(node);
      measure();
      return () => observer.disconnect();
    }, [inLibrary, topic]);
  }

  // client/import.mjs
  function ImportDialog({ t, categories, topics, onClose, request, created, imported, fail }) {
    const input = useRef(null);
    const [file, setFile] = useState(null);
    const [category, setCategory] = useState("");
    const [skipAuto, setSkipAuto] = useState(false);
    const rules = topics.filter((topic) => topic.auto.some((r) => r.category === Number(category)));
    const [creating, setCreating] = useState(false);
    const [name, setName] = useState("");
    const [busy, setBusy] = useState(false);
    const [over, setOver] = useState(false);
    const choose = (files) => {
      if (busy) return;
      const item = files?.[0];
      if (!files?.length) {
        fail(t("missing"));
        return;
      }
      if (files.length !== 1 || !/\.zip$/i.test(item.name) || !item.size || item.size > 64 * 1024 * 1024) {
        setFile(null);
        fail(t("invalid"));
        return;
      }
      setFile(item);
    };
    const create = async (event) => {
      event.preventDefault();
      if (busy || !name.trim()) return;
      setBusy(true);
      try {
        const saved = await request({ action: "createCategory", name: name.trim() });
        created(saved);
        setCategory(String(saved.id));
        setName("");
        setCreating(false);
      } catch (error) {
        fail(error.message);
      } finally {
        setBusy(false);
      }
    };
    const submit = async () => {
      if (busy || !file || !category || creating) return;
      setBusy(true);
      try {
        const result = await request({ category, skipAuto }, file);
        imported(result, Number(category));
      } catch (error) {
        fail(error.message);
        setBusy(false);
      }
    };
    return h(
      Dialog,
      {
        t,
        title: t("importTitle"),
        symbol: "upload",
        onClose,
        locked: busy,
        footer: h(
          React.Fragment,
          null,
          h("button", { onClick: onClose, disabled: busy }, t("cancel")),
          h(
            "button",
            { className: "wc-primary", onClick: submit, disabled: busy || !file || !category || creating },
            t(busy && !creating ? "busy" : "confirm")
          )
        )
      },
      h(
        "div",
        { className: "wc-fields" },
        h(
          "div",
          { className: "wc-field" },
          h("input", {
            ref: input,
            hidden: true,
            type: "file",
            accept: ".zip,application/zip",
            "aria-label": t("zip"),
            onChange: (e) => {
              if (e.target.files.length) choose(e.target.files);
              e.target.value = "";
            }
          }),
          h(
            "button",
            {
              className: "wc-drop" + (over ? " wc-over" : ""),
              disabled: busy,
              onClick: () => input.current.click(),
              onDragOver: (e) => {
                e.preventDefault();
                setOver(true);
              },
              onDragLeave: () => setOver(false),
              onDrop: (e) => {
                e.preventDefault();
                e.stopPropagation();
                setOver(false);
                choose(e.dataTransfer.files);
              }
            },
            icon(file ? "file" : "upload", 28),
            h("strong", null, file ? file.name : t("drop")),
            h(
              "small",
              null,
              file ? file.size < 1048576 ? `${Math.ceil(file.size / 1024)} KB` : `${(file.size / 1048576).toFixed(1)} MB` : t("help")
            ),
            file && h("span", null, t("change"))
          ),
          h("small", null, t("importGuide"))
        ),
        h(
          "div",
          { className: "wc-field" },
          h(
            "label",
            { htmlFor: "wc-category" },
            t("category"),
            h("span", { className: "wc-required", "aria-hidden": true }, "*")
          ),
          h(
            "div",
            { className: "wc-bar" },
            h(
              "select",
              {
                className: "wc-grow",
                id: "wc-category",
                required: true,
                value: category,
                disabled: busy || creating,
                onChange: (e) => setCategory(e.target.value)
              },
              h("option", { value: "", disabled: true }, t("choose")),
              ...categories.map((c) => h("option", { key: c.id, value: c.id }, c.name))
            ),
            h(
              "button",
              { disabled: busy, "aria-expanded": creating, onClick: () => setCreating(!creating) },
              !creating && icon("plus"),
              t(creating ? "back" : "create")
            )
          ),
          !creating && rules.length > 0 && h(
            "div",
            { className: "wc-estimate" },
            h("strong", null, t("auto")),
            rules.map(
              (r) => h(
                "small",
                { key: r.id },
                r.name,
                " · ",
                r.auto[0].model,
                r.auto[0].images ? " · " + t("vision") : ""
              )
            ),
            h(
              "label",
              { className: "wc-check" },
              h("input", {
                type: "checkbox",
                checked: skipAuto,
                disabled: busy,
                onChange: (e) => setSkipAuto(e.target.checked)
              }),
              t("skipAuto")
            )
          ),
          creating && h(
            "form",
            { className: "wc-new", onSubmit: create },
            h("input", {
              autoFocus: true,
              maxLength: 80,
              required: true,
              placeholder: t("name"),
              "aria-label": t("name"),
              value: name,
              disabled: busy,
              onChange: (e) => setName(e.target.value)
            }),
            h("small", null, t("hint")),
            h(
              "div",
              { className: "wc-row" },
              h(
                "button",
                { className: "wc-primary", disabled: busy || !name.trim() },
                t(busy ? "saving" : "save")
              )
            )
          )
        )
      )
    );
  }

  // client/categories.mjs
  function CategoryManager({ t, count, request, fail, categories, created, changed, onClose }) {
    const [editing, setEditing] = useState(null);
    const [name, setName] = useState("");
    const [impact, setImpact] = useState(null);
    const [busy, setBusy] = useState(false);
    const edit = (group) => {
      setName(group?.name ?? "");
      setEditing(group ?? {});
    };
    const save = async (event) => {
      event.preventDefault();
      if (busy || !name.trim() || name.trim() === editing.name) return;
      setBusy(true);
      try {
        const saved = await request(
          editing.id ? { action: "renameCategory", id: editing.id, previousName: editing.name, name } : { action: "createCategory", name }
        );
        setEditing(null);
        if (editing.id) await changed();
        else created(saved);
      } catch (error) {
        fail(error.message);
      } finally {
        setBusy(false);
      }
    };
    const previewRemoval = async (id) => {
      if (busy) return;
      setBusy(true);
      try {
        setImpact(await request({ action: "categoryImpact", id }));
      } catch (error) {
        fail(error.message);
      } finally {
        setBusy(false);
      }
    };
    const confirmRemoval = async () => {
      if (busy || !impact) return;
      setBusy(true);
      try {
        await request({ action: "deleteCategory", id: impact.id, signature: impact.signature });
        setImpact(null);
        await changed();
      } catch (error) {
        setImpact(null);
        fail(error.message);
      } finally {
        setBusy(false);
      }
    };
    return h(
      React.Fragment,
      null,
      h(
        Dialog,
        {
          t,
          title: t("manageGroups"),
          symbol: "groups",
          onClose,
          locked: busy,
          footer: h(
            React.Fragment,
            null,
            h("button", { onClick: onClose, disabled: busy }, t("close")),
            h(
              "button",
              { className: "wc-primary", onClick: () => edit(), disabled: busy },
              icon("plus"),
              t("create")
            )
          )
        },
        !categories.length && h("p", { className: "wc-sub" }, t("emptyGroupList")),
        categories.map(
          (group) => h(
            "div",
            { key: group.id, className: "wc-bar wc-category-row" },
            h(
              "div",
              { className: "wc-grow" },
              h("strong", null, group.name),
              h("small", null, count("records", group.count))
            ),
            h(
              "button",
              {
                className: "wc-quiet",
                disabled: busy,
                onClick: () => edit(group),
                "aria-label": `${t("edit")} ${group.name}`
              },
              t("edit")
            ),
            h(
              "button",
              {
                className: "wc-quiet",
                disabled: busy,
                onClick: () => previewRemoval(group.id),
                "aria-label": `${t("remove")} ${group.name}`
              },
              t("remove")
            )
          )
        )
      ),
      editing && h(
        Dialog,
        {
          t,
          title: t(editing.id ? "editGroup" : "create"),
          symbol: editing.id ? "edit" : "plus",
          onClose: () => setEditing(null),
          locked: busy,
          footer: h(
            React.Fragment,
            null,
            h("button", { disabled: busy, onClick: () => setEditing(null) }, t("cancel")),
            h(
              "button",
              {
                form: "wc-category-editor",
                type: "submit",
                className: "wc-primary",
                disabled: busy || !name.trim() || name.trim() === editing.name
              },
              t(busy ? "saving" : "saveGroup")
            )
          )
        },
        h(
          "form",
          { id: "wc-category-editor", className: "wc-field", onSubmit: save },
          h("label", { htmlFor: "wc-category-name" }, t("name")),
          h("input", {
            id: "wc-category-name",
            autoFocus: true,
            maxLength: 80,
            required: true,
            value: name,
            disabled: busy,
            onChange: (event) => setName(event.target.value)
          }),
          h("small", null, t("hint"))
        )
      ),
      impact && h(
        Dialog,
        {
          t,
          title: t("deleteGroup"),
          symbol: "alert",
          onClose: () => setImpact(null),
          locked: busy,
          footer: h(
            React.Fragment,
            null,
            h("button", { disabled: busy, onClick: () => setImpact(null) }, t("cancel")),
            h(
              "button",
              { className: "wc-danger", disabled: busy, onClick: confirmRemoval },
              t(busy ? "removing" : "confirmRemove")
            )
          )
        },
        h(
          "div",
          { className: "wc-field" },
          h("strong", null, impact.name),
          h("p", null, count("deleteGroupHint", impact.count)),
          impact.topics.length > 0 && h("p", null, t("affectedTopics"), impact.topics.join("、")),
          h("small", null, t("keepResults"))
        )
      )
    );
  }

  // client/attachment.mjs
  function labelSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  }
  function safeName(name) {
    return name.split(/[\\/]/).at(-1).replace(/[\x00-\x1f:*?"<>|\u202a-\u202e\u2066-\u2069]/g, "_").replace(/^\.+/, "") || "attachment";
  }
  function Preview({ t, row, request, start, close, download: download2 }) {
    const [page, setPage] = useState(start), [zoom, setZoom] = useState(100);
    const [result, setResult] = useState(null);
    const [loadedImage, setLoadedImage] = useState(null);
    const file = row.file;
    useEffect(() => {
      let active = true, url;
      const media = ["image", "media"].includes(file.kind);
      request({ action: media ? "fileMedia" : "filePreview", id: row.id, page }).then(
        (data2) => {
          if (!active) return;
          if (media) {
            url = URL.createObjectURL(data2);
            setResult({ page, url, type: data2.type.split("/")[0] });
          } else setResult({ ...data2, page });
        },
        (error2) => {
          if (active) setResult({ page, error: error2.message });
        }
      );
      return () => {
        active = false;
        if (url) URL.revokeObjectURL(url);
      };
    }, [page, row.id, file.kind, request]);
    const data = result?.page === page ? result : null;
    const total = result?.total ?? 1;
    const error = () => setResult({ page, error: t("fileNoPreview") });
    const footer = h(
      React.Fragment,
      null,
      total > 1 && h(
        "div",
        { className: "wc-row wc-file-nav" },
        h("button", { disabled: page <= 1, onClick: () => setPage((n) => n - 1), "aria-label": t("prevFile") }, "‹"),
        h("span", { "aria-live": "polite" }, page + " / " + total),
        h(
          "button",
          { disabled: page >= total, onClick: () => setPage((n) => n + 1), "aria-label": t("nextFile") },
          "›"
        )
      ),
      file.kind === "pdf" && h(
        "div",
        { className: "wc-row wc-file-nav" },
        h(
          "button",
          { disabled: zoom <= 50, onClick: () => setZoom((n) => n - 25), "aria-label": t("zoomOut") },
          "−"
        ),
        h("button", { className: "wc-link", onClick: () => setZoom(100), title: t("zoomReset") }, zoom + "%"),
        h(
          "button",
          { disabled: zoom >= 250, onClick: () => setZoom((n) => n + 25), "aria-label": t("zoomIn") },
          "+"
        )
      ),
      download2
    );
    return h(
      Dialog,
      {
        t,
        title: file.name,
        symbol: "document",
        onClose: close,
        wide: true,
        footer,
        refreshing: !data || !!data.image && loadedImage !== data
      },
      !data ? h("p", { role: "status" }, t("loading")) : data.error ? h("p", { role: "alert" }, data.error) : h(
        "div",
        { className: "wc-file-view", key: page },
        data.image ? h("img", {
          alt: t("pdfPage").replace("{n}", page),
          style: { width: zoom + "%" },
          src: "data:image/png;base64," + data.image,
          onLoad: () => setLoadedImage(data),
          onError: error
        }) : data.url ? h(data.type === "image" ? "img" : data.type, {
          src: data.url,
          alt: file.name,
          controls: true,
          onError: error
        }) : h("pre", null, data.text),
        data.image && data.text && h("details", null, h("summary", null, t("pageText")), h("pre", null, data.text))
      )
    );
  }
  function Attachment({ row, request, t, keyword }) {
    const { file } = row;
    const [page, open] = useState(null), [busy, setBusy] = useState(false), [error, fail] = useState("");
    const missing = file.size < 0, preview = !missing && file.kind !== "other";
    const save = async () => {
      setBusy(true);
      try {
        const blob = await request({ action: "fileDownload", id: row.id });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = safeName(file.name);
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 3e4);
      } catch (e) {
        fail(e.message);
      } finally {
        setBusy(false);
      }
    };
    const download2 = h(
      "button",
      { className: "wc-link", disabled: busy, onClick: save },
      icon("download"),
      t(busy ? "loading" : "fileDownload")
    );
    const first = file.pages?.[0] ?? 1;
    const badge = file.name.match(/\.([a-z0-9]{2,5})$/i)?.[1].toUpperCase();
    const title = h(
      React.Fragment,
      null,
      h("span", { className: "wc-file-type", "data-kind": file.kind }, badge || icon("document", 22)),
      h(
        "span",
        { className: "wc-file-name" },
        h("strong", null, highlight(file.name, keyword)),
        h(
          "small",
          null,
          missing ? t("fileMissing") : labelSize(file.size) + (!preview ? " · " + t("fileNoPreview") : "")
        )
      )
    );
    return h(
      React.Fragment,
      null,
      h(
        "div",
        { className: "wc-file-card" },
        preview ? h("button", { className: "wc-file-main", onClick: () => open(first) }, title) : h("div", { className: "wc-file-main" }, title),
        preview && h("button", { className: "wc-link", onClick: () => open(first) }, t("filePreview")),
        !missing && download2
      ),
      file.pages?.length > 0 && h(
        "div",
        { className: "wc-file-pages" },
        t("citedPages"),
        file.pages.map(
          (n) => h("button", { key: n, className: "wc-link", onClick: () => open(n) }, t("pdfPage").replace("{n}", n))
        )
      ),
      page !== null && h(Preview, { t, row, request, start: page, close: () => open(null), download: download2 }),
      error && h(Dialog, { t, title: t("fileDownload"), symbol: "alert", onClose: () => fail("") }, error)
    );
  }

  // client/messages.mjs
  function Photo({ row, request, t, open }) {
    const ref = useRef(null);
    const [url, setUrl] = useState(null);
    const [failed, setFailed] = useState(false);
    const large = !open;
    useEffect(() => {
      let observer, objectURL, disposed = false;
      const load = async () => {
        observer?.disconnect();
        try {
          const blob = await request({ action: "image", id: row.id });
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
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) load();
          },
          { rootMargin: "200px" }
        );
        observer.observe(ref.current);
      }
      return () => {
        disposed = true;
        observer?.disconnect();
        if (objectURL) URL.revokeObjectURL(objectURL);
      };
    }, [row.id, large, request]);
    const content = failed ? h("small", null, t("imageMissing")) : url ? h("img", { src: url, alt: row.body, decoding: "async", onError: () => setFailed(true) }) : h("small", null, t("imageLoading"));
    return large ? h("div", { className: "wc-picture" }, content) : h(
      "button",
      {
        ref,
        className: "wc-photo",
        disabled: failed,
        onClick: () => open(row),
        "aria-label": t(failed ? "imageMissing" : "image")
      },
      content
    );
  }
  function Transcript({ t, items, filter, open, selected, toggleSelection, loading, request }) {
    return items.map((row, index) => {
      const day = row.stamp.slice(0, 10);
      const sender = row.sender || t("legacy");
      return h(
        React.Fragment,
        { key: row.id },
        day !== items[index - 1]?.stamp.slice(0, 10) && h("div", { className: "wc-day" }, day || t("unknown")),
        h(
          "article",
          { className: "wc-item" },
          h(
            "label",
            { className: "wc-message-check" },
            h("input", {
              type: "checkbox",
              checked: selected.includes(row.id),
              disabled: loading,
              "aria-label": `${t("selectMessage")}: ${sender}, ${row.stamp}`,
              onChange: (event) => toggleSelection(row.id, event.target.checked)
            })
          ),
          h(
            "div",
            { className: "wc-avatar", "aria-hidden": true },
            sender.match(/[\p{L}\p{N}]/u)?.[0] || Array.from(sender)[0]
          ),
          h(
            "div",
            { className: "wc-grow" },
            h(
              "div",
              { className: "wc-meta" },
              h("strong", null, highlight(sender, filter.keyword)),
              !filter.category && h("small", null, row.groupName),
              h("time", null, row.stamp.slice(11))
            ),
            row.file ? h(Attachment, { row, t, request, keyword: filter.keyword }) : row.picture ? h(Photo, { row, open, t, request }) : h("pre", null, highlight(row.body, filter.keyword))
          )
        )
      );
    });
  }

  // client/extraction.mjs
  function TopicEditor({ t, request, fail, onClose, topic, saved }) {
    const [name, setName] = useState(topic?.name || "");
    const [prompt, setPrompt] = useState(topic?.prompt || "");
    const [fields, setFields] = useState(topic?.fields || [{ name: "", type: "text" }]);
    const [busy, setBusy] = useState("");
    const update = (i, patch) => setFields(fields.map((field, n) => i === n ? { ...field, ...patch } : field));
    const submit = async (action) => {
      if (busy) return;
      setBusy(action);
      try {
        if (action === "suggest") {
          const data = await request({ action, name, prompt });
          setFields(data.fields);
        } else {
          const result = await request({
            action,
            topic: topic?.id,
            revision: topic?.revision,
            name,
            prompt,
            fields
          });
          saved(result.id);
        }
      } catch (e) {
        fail(e.message);
      } finally {
        setBusy("");
      }
    };
    const disabled = !!busy || !name.trim() || !prompt.trim();
    return h(
      Dialog,
      {
        t,
        title: t(topic ? "editTopic" : "createTopic"),
        symbol: "library",
        locked: !!busy,
        onClose,
        footer: h(
          React.Fragment,
          null,
          h("button", { onClick: onClose, disabled: !!busy }, t("cancel")),
          h(
            "button",
            {
              className: "wc-primary",
              disabled: disabled || !fields.length || fields.some((f) => !f.name.trim()),
              onClick: () => submit("saveTopic")
            },
            t(busy === "saveTopic" ? "saving" : "saveTopic")
          )
        )
      },
      h(
        "div",
        { className: "wc-fields" },
        h(
          "label",
          { className: "wc-field" },
          t("topicName"),
          h("input", {
            value: name,
            maxLength: 50,
            disabled: !!busy,
            placeholder: t("topicExample"),
            onChange: (e) => setName(e.target.value)
          })
        ),
        h(
          "label",
          { className: "wc-field" },
          t("instructions"),
          h("textarea", {
            value: prompt,
            maxLength: 2e3,
            disabled: !!busy,
            placeholder: t("instructionExample"),
            onChange: (e) => setPrompt(e.target.value)
          })
        ),
        h(
          "div",
          { className: "wc-field" },
          h(
            "div",
            { className: "wc-row wc-between" },
            h("strong", null, t("fields")),
            h(
              "button",
              { className: "wc-link", disabled, onClick: () => submit("suggest") },
              icon("ai"),
              t(busy === "suggest" ? "suggesting" : "suggest")
            )
          ),
          ...fields.map(
            (field, i) => h(
              "div",
              { className: "wc-bar wc-field-row", key: i },
              h("input", {
                value: field.name,
                maxLength: 30,
                disabled: !!busy,
                placeholder: t("fieldName"),
                "aria-label": `${t("fieldName")} ${i + 1}`,
                onChange: (e) => update(i, { name: e.target.value })
              }),
              h(
                "select",
                {
                  value: field.type,
                  disabled: !!busy,
                  "aria-label": `${t("fieldType")} ${i + 1}`,
                  onChange: (e) => update(i, { type: e.target.value })
                },
                h("option", { value: "text" }, t("short")),
                h("option", { value: "long" }, t("long"))
              ),
              h(
                "button",
                {
                  className: "wc-quiet",
                  disabled: !!busy,
                  "aria-label": `${t("remove")} ${i + 1}`,
                  onClick: () => setFields(fields.filter((_, n) => i !== n))
                },
                icon("close")
              )
            )
          ),
          h(
            "button",
            {
              className: "wc-add-field",
              disabled: !!busy || fields.length >= 16,
              onClick: () => setFields([...fields, { name: "", type: "text" }])
            },
            icon("plus"),
            t("addField")
          ),
          h("small", null, t("fieldHint")),
          topic && h("small", null, t("reviseHint"))
        )
      )
    );
  }
  function WebLinks({ links, selected, toggle, disabled }) {
    return h(
      "div",
      { className: "wc-web-list" },
      links.map((link) => {
        const checked = selected?.includes(link.url);
        return h(
          toggle ? "label" : "div",
          { key: link.url },
          toggle && h("input", {
            type: "checkbox",
            checked,
            disabled: disabled && !checked,
            onChange: () => toggle(link.url)
          }),
          h(
            "span",
            null,
            h("strong", null, new URL(link.url).hostname),
            toggle && h("small", null, [link.stamp, link.label].filter(Boolean).join(" · ")),
            h("small", null, link.url)
          )
        );
      })
    );
  }
  function ExtractDialog({
    t,
    count,
    categories,
    topics,
    active,
    filter,
    request,
    fail,
    onClose,
    created,
    started
  }) {
    const [topic, setTopic] = useState(active || topics[0]?.id || "");
    const choices = categories.filter((c) => c.count && (!filter.batch || filter.category === c.id));
    const [groups, setGroups] = useState(
      () => filter.category ? [filter.category] : filter.chooseGroups && choices.length > 1 ? [] : choices.map((c) => c.id)
    );
    const [dates, setDates] = useState({ startDate: filter.startDate, endDate: filter.endDate });
    const [images, setImages] = useState(false);
    const [documents, setDocuments] = useState(false);
    const [redo, setRedo] = useState(false);
    const [busy, setBusy] = useState(false);
    const [editor, setEditor] = useState(false);
    const [estimate, setEstimate] = useState(null);
    const [confirmWeb, setConfirmWeb] = useState(false);
    const range = { topic, groups, ...dateParams(dates), redo, keyword: filter.keyword, batch: filter.batch };
    const scope = { ...range, images, documents };
    const rangeKey = topic && groups.length && !dateError(dates) ? JSON.stringify(range) : "";
    useEffect(() => setDocuments(false), [rangeKey]);
    const key = rangeKey ? JSON.stringify(scope) : "";
    const current = rangeKey && estimate?.rangeKey === rangeKey ? estimate : null;
    const preview = current?.key === key ? current : null;
    const refreshing = !!key && !preview;
    const display = refreshing ? estimate : current;
    const links = display?.links ?? [];
    const selected = current?.selected ?? [];
    const approved = (current?.links ?? []).filter((link) => selected.includes(link.url));
    const pending = preview && !preview.error ? preview.pending + (redo ? 0 : new Set(approved.flatMap((link) => link.processed)).size) : 0;
    const toggle = (url) => setEstimate({
      ...current,
      selected: selected.includes(url) ? selected.filter((item) => item !== url) : [...selected, url]
    });
    const [retry, retryPreview] = useState(0);
    useEffect(() => {
      setEstimate((previous) => {
        if (!key || !previous) return null;
        return { ...previous, key: null, selected: previous.rangeKey === rangeKey ? previous.selected : [] };
      });
      if (!key) return;
      let valid = true;
      const timer = setTimeout(
        () => request({ action: "preview", ...JSON.parse(key) }).then(
          (data) => {
            if (!valid) return;
            setEstimate((previous) => {
              const urls = new Set(data.links.map((link) => link.url));
              const selected2 = (previous?.selected ?? []).filter((url) => urls.has(url)).slice(0, data.maxSelected);
              return { ...data, key, rangeKey, selected: selected2 };
            });
          },
          (e) => {
            if (valid) {
              setEstimate((previous) => ({
                ...previous?.rangeKey === rangeKey ? previous : {},
                key,
                rangeKey,
                error: true
              }));
              fail(e.message);
            }
          }
        ),
        160
      );
      return () => {
        valid = false;
        clearTimeout(timer);
      };
    }, [key, rangeKey, retry]);
    const submit = async () => {
      if (!pending || busy) return;
      if (selected.length && !confirmWeb) {
        setConfirmWeb(true);
        return;
      }
      const approval = selected.length ? { token: preview.token, ids: approved.map((link) => link.id) } : void 0;
      setBusy(true);
      try {
        started(await request({ action: "start", ...scope, signature: preview.signature, approval }));
      } catch (e) {
        setConfirmWeb(false);
        fail(e.message);
        setBusy(false);
        setEstimate(null);
        retryPreview((n) => n + 1);
      }
    };
    return h(
      React.Fragment,
      null,
      h(
        Dialog,
        {
          t,
          title: t("extract"),
          symbol: "ai",
          onClose,
          locked: busy,
          refreshing,
          footer: h(
            React.Fragment,
            null,
            h("button", { onClick: onClose, disabled: busy }, t("cancel")),
            h(
              "button",
              { className: "wc-primary", disabled: busy || !pending || !preview?.model, onClick: submit },
              t("begin")
            )
          )
        },
        h(
          "div",
          { className: "wc-fields" },
          h(
            "div",
            { className: "wc-field" },
            h("strong", null, t("topic")),
            h(
              "div",
              { className: "wc-bar" },
              h(
                "select",
                {
                  "aria-label": t("topic"),
                  value: topic,
                  disabled: busy,
                  onChange: (e) => setTopic(Number(e.target.value))
                },
                h("option", { disabled: true, value: "" }, t("chooseTopic")),
                ...topics.map((item) => h("option", { key: item.id, value: item.id }, item.name))
              ),
              h("button", { disabled: busy, onClick: () => setEditor(true) }, icon("plus"), t("createTopic"))
            )
          ),
          h(
            "div",
            { className: "wc-field" },
            h(
              "div",
              { className: "wc-row wc-between" },
              h("strong", null, t("groups")),
              choices.length > 1 && h("small", { className: "wc-grow" }, count("selected", groups.length)),
              choices.length > 1 && h(
                "button",
                {
                  className: "wc-link",
                  disabled: busy,
                  onClick: () => setGroups(groups.length === choices.length ? [] : choices.map((c) => c.id))
                },
                t(groups.length === choices.length ? "deselect" : "selectAll")
              )
            ),
            !choices.length ? h("small", null, t("noGroups")) : h(
              "div",
              { className: "wc-groups" },
              ...choices.map(
                (c) => h(
                  "label",
                  { key: c.id },
                  h("input", {
                    type: "checkbox",
                    checked: groups.includes(c.id),
                    disabled: busy,
                    onChange: (e) => setGroups(e.target.checked ? [...groups, c.id] : groups.filter((id) => id !== c.id))
                  }),
                  c.name
                )
              )
            ),
            filter.batch && h("small", null, t("onlyBatch")),
            filter.keyword && h("small", null, t("onlyKeyword"), filter.keyword)
          ),
          h(
            "div",
            { className: "wc-field" },
            h("strong", null, t("range")),
            h(Dates, { t, dates, onChange: setDates, disabled: busy }),
            dateError(dates) && h("small", { className: "wc-invalid" }, t(dateError(dates)))
          ),
          links.length > 0 && h(
            "div",
            { className: "wc-field", "aria-busy": !current },
            h(
              "div",
              { className: "wc-row wc-between" },
              h("strong", null, t("webTitle")),
              h("small", null, count("selected", selected.length))
            ),
            h("small", null, count("webHint", display.maxSelected)),
            h(WebLinks, { links, selected, toggle, disabled: !current || selected.length >= display.maxSelected }),
            display.truncated && h("small", null, t("webMore"))
          ),
          (display?.pictures > 0 || images) && h(VisionChoice, {
            t,
            images,
            setImages,
            busy: busy || refreshing && !current,
            pictures: display?.pictures
          }),
          (display?.documents > 0 || documents) && h(DocumentChoice, {
            t,
            documents,
            setDocuments,
            busy: busy || refreshing && !current,
            total: display?.documents,
            pending: display?.pendingFiles
          }),
          display?.unavailable > 0 && h("small", null, count("fileSkipped", display.unavailable)),
          display?.unsupported && h("small", null, t("webUnsupported")),
          h(
            "div",
            { className: "wc-field" },
            h(
              "label",
              { className: "wc-check" },
              h("input", {
                type: "checkbox",
                checked: redo,
                disabled: busy,
                onChange: (e) => setRedo(e.target.checked)
              }),
              t("redo")
            ),
            key && (preview?.error ? h("button", { onClick: () => retryPreview((n) => n + 1) }, t("refresh")) : !preview ? h("small", { className: "wc-estimate", role: "status" }, t("loading")) : h(
              "div",
              { className: "wc-estimate" },
              h("strong", null, count("matches", preview.total), " · ", count("pending", pending)),
              h(
                "small",
                null,
                !preview.total ? t("noMatch") : !pending ? t(
                  !documents && preview.pendingFiles ? "filePending" : links.length ? "webRedo" : "noPending"
                ) : preview.model ? t("disclosure") + preview.model : t("noModel")
              ),
              !!pending && !!preview.model && h("small", null, t("retryHint"))
            ))
          )
        )
      ),
      confirmWeb && h(
        Dialog,
        {
          t,
          title: t("webAsk"),
          symbol: "ai",
          locked: busy,
          onClose: () => setConfirmWeb(false),
          footer: h(
            React.Fragment,
            null,
            h("button", { disabled: busy, onClick: () => setConfirmWeb(false) }, t("cancel")),
            h("button", { className: "wc-primary", disabled: busy, onClick: submit }, t("webAllow"))
          )
        },
        h(
          "div",
          { className: "wc-fields" },
          h("p", null, t("webNotice")),
          h(WebLinks, { links: approved }),
          h(
            "div",
            { className: "wc-field" },
            h("p", null, t("webModel"), preview.model),
            approved.some((link) => link.url.startsWith("https://www.bilibili.com/video/")) && h("small", null, t("videoHint"))
          )
        )
      ),
      editor && h(TopicEditor, {
        t,
        request,
        fail,
        onClose: () => setEditor(false),
        saved: (id) => {
          setEditor(false);
          setTopic(id);
          created(id);
        }
      })
    );
  }
  function VisionChoice({ t, images, setImages, busy, pictures }) {
    return h(
      "div",
      { className: "wc-field" },
      h(
        "label",
        { className: "wc-check" },
        h("input", {
          type: "checkbox",
          checked: images,
          disabled: busy,
          onChange: (e) => setImages(e.target.checked)
        }),
        t("vision"),
        pictures > 0 ? ` (${pictures})` : null
      ),
      h("small", null, t("visionHint"))
    );
  }
  function DocumentChoice({ t, documents, setDocuments, busy, total, pending }) {
    return h(
      "div",
      { className: "wc-field" },
      h(
        "label",
        { className: "wc-check" },
        h("input", {
          type: "checkbox",
          checked: documents,
          disabled: busy,
          onChange: (e) => setDocuments(e.target.checked)
        }),
        t("fileChoice"),
        total > 0 ? ` (${pending} / ${total})` : null
      ),
      h("small", null, t(total == null ? "fileAutoHint" : "fileHint"))
    );
  }
  function Automatic({ t, topic, categories, request, fail, onClose, saved }) {
    const [groups, setGroups] = useState(topic.auto.map((r) => r.category));
    const previous = topic.auto[0];
    const [documents, setDocuments] = useState(!!previous?.documents);
    const [images, setImages] = useState(previous ? !!previous.images : true);
    const [model, setModel] = useState(previous?.model ?? "");
    const [catalog, setCatalog] = useState(null), [retry, setRetry] = useState(0);
    useEffect(() => {
      let valid = true;
      setCatalog(null);
      request({ action: "models" }).then(
        (data) => {
          if (!valid) return;
          setCatalog(data);
          setModel((value) => value || data.defaultModel || data.models[0]?.name || "");
        },
        (e) => {
          if (valid) {
            setCatalog({ models: [] });
            fail(e.message);
          }
        }
      );
      return () => {
        valid = false;
      };
    }, [retry]);
    const available = catalog?.models.some((m) => m.name === model);
    const [busy, setBusy] = useState(false);
    const save = async () => {
      setBusy(true);
      try {
        await request({
          action: "saveAuto",
          topic: topic.id,
          revision: topic.revision,
          groups,
          images,
          documents,
          model
        });
        saved();
      } catch (e) {
        fail(e.message);
        setBusy(false);
      }
    };
    return h(
      Dialog,
      {
        t,
        title: t("auto"),
        symbol: "ai",
        onClose,
        locked: busy,
        refreshing: !catalog,
        footer: h(
          React.Fragment,
          null,
          h("button", { onClick: onClose, disabled: busy }, t("cancel")),
          h(
            "button",
            { className: "wc-primary", disabled: busy || !!groups.length && !available, onClick: save },
            t("syncSave")
          )
        )
      },
      h(
        "div",
        { className: "wc-fields" },
        h(
          "div",
          { className: "wc-field" },
          h("strong", null, topic.name),
          h("p", null, t("autoHint")),
          h("small", null, t("retryHint")),
          h(
            "label",
            { className: "wc-field" },
            t("autoModel"),
            h(
              "select",
              {
                value: available ? model : "",
                disabled: busy || !catalog?.models.length,
                onChange: (e) => setModel(e.target.value)
              },
              !available && h("option", { value: "", disabled: true }, !catalog ? t("loading") : model || t("chooseModel")),
              catalog?.models.map((m) => h("option", { value: m.name, key: m.name }, m.label))
            )
          ),
          catalog && (!available || catalog.partial) && h(
            "div",
            { className: "wc-row" },
            h(
              "small",
              { className: "wc-grow" },
              t(!available ? model ? "modelChanged" : "noModel" : "modelsPartial")
            ),
            h(
              "button",
              { className: "wc-link", disabled: busy, onClick: () => setRetry((n) => n + 1) },
              t("refresh")
            )
          )
        ),
        h(
          "div",
          { className: "wc-field" },
          h(
            "div",
            { className: "wc-row wc-between" },
            h("strong", null, t("groups")),
            h(
              "button",
              { className: "wc-link", disabled: busy || !groups.length, onClick: () => setGroups([]) },
              t("autoOff")
            )
          ),
          h(
            "div",
            { className: "wc-groups" },
            categories.map(
              (c) => h(
                "label",
                { key: c.id },
                h("input", {
                  type: "checkbox",
                  checked: groups.includes(c.id),
                  disabled: busy,
                  onChange: (e) => setGroups(e.target.checked ? [...groups, c.id] : groups.filter((id) => id !== c.id))
                }),
                c.name
              )
            )
          ),
          h("small", null, t(categories.length ? "autoEmpty" : "noGroups"))
        ),
        h(VisionChoice, { t, images, setImages, busy }),
        h(DocumentChoice, { t, documents, setDocuments, busy })
      )
    );
  }

  // client/topic-actions.mjs
  function TopicActions({ t, topic, running, automatic, edit, remove }) {
    const trigger = useRef(null);
    const menu = useRef(null);
    const [open, setOpen] = useState(false);
    const label = `${t("topicActions")} · ${topic.name}`;
    const groups = topic.auto.length;
    React.useLayoutEffect(() => {
      if (!open) return;
      const panel = menu.current;
      const button = trigger.current;
      panel.showPopover?.();
      const { left, top, bottom } = button.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = panel;
      const y = bottom + height + 12 > window.innerHeight ? top - height - 4 : bottom + 4;
      panel.style.left = `${Math.max(8, Math.min(left - 4, window.innerWidth - width - 8))}px`;
      panel.style.top = `${Math.max(8, Math.min(y, window.innerHeight - height - 8))}px`;
      panel.querySelector("button").focus({ preventScroll: true });
      const dismiss = (event) => {
        if (!panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
      };
      const resize = () => setOpen(false);
      document.addEventListener("pointerdown", dismiss, true);
      document.addEventListener("focusin", dismiss, true);
      document.addEventListener("scroll", dismiss, true);
      window.addEventListener("resize", resize);
      return () => {
        document.removeEventListener("pointerdown", dismiss, true);
        document.removeEventListener("focusin", dismiss, true);
        document.removeEventListener("scroll", dismiss, true);
        window.removeEventListener("resize", resize);
      };
    }, [open]);
    const finish = (action) => {
      setOpen(false);
      trigger.current.focus({ preventScroll: true });
      action?.(topic);
    };
    const navigate = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        return finish();
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const items = [...menu.current.querySelectorAll("button:enabled")];
      const step2 = event.key === "ArrowDown" ? 1 : -1;
      const index = (items.indexOf(document.activeElement) + step2 + items.length) % items.length;
      const next = event.key === "Home" ? items[0] : event.key === "End" ? items.at(-1) : items[index];
      next.focus();
    };
    const item = (action, symbol, text, disabled, extra) => h(
      "button",
      { role: "menuitem", tabIndex: -1, disabled, onClick: () => finish(action) },
      icon(symbol),
      text,
      extra
    );
    return h(
      React.Fragment,
      null,
      h(
        "button",
        {
          ref: trigger,
          className: "wc-topic-more",
          "aria-label": label,
          "aria-haspopup": "menu",
          "aria-expanded": open,
          title: label,
          onClick: () => setOpen(!open)
        },
        icon("more", 18)
      ),
      open && h(
        "div",
        {
          ref: menu,
          className: "wc-topic-menu",
          popover: "manual",
          role: "menu",
          "aria-label": label,
          onKeyDown: navigate
        },
        item(
          automatic,
          "ai",
          t("auto"),
          false,
          h("small", {
            className: "wc-auto-state",
            "data-enabled": !!groups,
            "aria-label": t(groups ? "autoEnabled" : "autoDisabled")
          })
        ),
        item(edit, "edit", t("edit"), running),
        item(remove, "trash", t("remove"), running)
      )
    );
  }

  // client/assets/notion.webp
  var notion_default = "data:image/webp;base64,UklGRrIFAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSGIBAAABkHPbtrE9+97nidnZNjqn9y9wUhklK9tG7ZR20tm201nP+957zg5enjZNREwA4FKUnDRo3rX/sDGzFm8/eO7W6y+5b3eXt4J3KNEBNVr3Gjxq/JxFW/eduPTg7aeM5X6YDCTFHBosf5qxXJUYYxRRJTWSB5ogdYV8w8skKTH8G0VUleVq5OtRQFIAq5iJstqB3FAX6T/1XovQoAhv9ofzQJeMaoEMzM8FPHoFWhXyVBv4nnaogW87O0tkjqeMqf5oZYy57ua6/f/Vy1yrr1Rb/qpGW5jCYMvXustoKkG/LKolJJjMYAopdjKYcknNK4xWfnUG4NH+k4gNed8AAFKMZlADmnEPCqZYwnwlVFUkxlAwCvmqhSvgUpxgXkmqisR/RVn+572tUQjONb7A8uXnx3ePb1w8snf7ivnTxowe1ARwKOpQa+H9n/Hbh8dXzxzes2bB9DEjh/bt0LRhDZSceABWUDggKgQAAHAVAJ0BKjAAMAA+GQqDQSEFV1XVBABhLSACju+zv5x+HP7Jdmx1c9k/2y0An07+4/lx+1X+q1gn+Cf0P8gP6J/ov9VnFPx3+i/kp/d/2X2C/+u/lPzA0Wf+S9Cv+//t/9c9OPzF/kfzI/sn2I/xb+Qf27+s/tV/lv/p9QHUQ/pgoJirwKRzLnIvLem0QFH6Q0mtHp1thvWs/ZHxl9hVi8UEvEJy92xEHUILQUj+Wn3LTeC2AAD+//7FssJghf8wmtT7hV9ZiVMZSy+Uhx69r/SDyk3W9eRNing/yuAdpclVvnuxpOXcbxFplp5Gpgndjz6kX8/RrGZrPwpPk+r/UWL9hHvrryOdwudqY/8J9+73Ku+vVGsGV8aQMQlOpWsprPk2aPTXb2i00cNiSRX5LUbdTnvCocSCTNUtKmOPjm+bPgjNN6t1bC9p89PYdvjl5HO9SwpW9ZZ1DM4U/sKT2mygGqQlzuaXVzZSdXrFFbK8mugulwMjf5LNMC893Gneyigo4gIxzcVl45pbxlqPXCQ8dTj8OgJE5TiTgjRwKRyKQSbM1gX02jUSpKtdIl/puO7p4dgMCwmX3//MSw3M1mIbEz/Chk7SjAdZK0Ewn9Ia/t/PXrGMvGgFRH3mqEIfA9FQDA1Z3/+7VuKkEinXCx68VrZLFsdZ6dkbBnVtrK/7VCIVP4Afl5orHZ9LZkU6J8up//+O1sQ2fWTPW7oSVDmp/g2QUoD2ZsFNtA/4vLK9sgjLyaBaRBm643W/62jujnDBRcjS5ZPBIPX6uAZy/X3vW3mhqX+tX/9n9tGrHmQLlB0BLPdLI/87i57fnTs1wiIQC566K73j/+y8+4BQQ+4KpBd0pQx1mnh9TdK79hC+NRLc3YNxtEyPoQ15YZauk6644jS3xMU4qJi1vZR+TgcS9SoK7ip8jusrX+htpIl//gYCAEkcALIEIf8MjZlMkkkuOxD954o5HfDo6fbCxdsvDZtu/rWqEI9ciscIr3cOqpkw6rD+/TH//0luBhI9OZmVsfQgD5NgAVWn9j3q/l9aUQO92NsscQ8a8/Y9sQX512ev6rNmAC8xngyjcprfpUstLyvM64ebWlaZZna4kHEmKJhqpYt3010QKrdelG6P//rvTrbdrrfdRSsOT7T5I98JzhbZ3TKUlmKzHJ//IeW7YiV3MIST0kuh7iXGya+2YnKGspm9y2F9kigChJHFP/oVgUWeE4DENvxo9QjF//Gxd2r/J3lriOToYDvcNB6T5QzWRh6FbggCTq/X7I8tBynl5S7piqhkbXqPoHT+VSX133bOxQn79h1zO5wJ9GnxEGSGgHKNOOVXmX/5oeX6QPbArPom//5r+F0sjncv5vP75xjOBhKOHOwfwKlu8usamQMuaGc7t3klfv/mgWpq/8EKd5fzp/LwAAA=";

  // client/assets/obsidian.webp
  var obsidian_default = "data:image/webp;base64,UklGRuAEAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSEMBAAABkGvb1rE9+3y/VVtBm9LWPbDMSOekTWmzsm0nv22b15CR6sd7zrNjnPFeQERMAAAkAaVbDt96+bG8vKKysqq6pvaXNdVVlZUV5eUfX90+um0+kCT4WQQrnn7hf//6ah0gAETkFElTVfvnqmokLyWLQJIST2ga+N+DKt+mJEkSznE20OcsryAJKxkFep3jJuBDULrVUIuF0wx+yGjRThodK/ddpvq6+cqXsbyG5qut2VtPm7f+Dned3gZirz/2Btz1x95A7PXH3kDs9XfE3YC/dm/9bbHX4q23zlv7O2/VV6melA/203wdWhzRc7C1ya1B/WjoTccWRn4i7kAi6S3nvMyxMlUEeV2MzINFHCyBQFD0kaSZhf9oZiSr50MACDJ29Rr/exg8mAPBzwLkbj7/vn1ofHLqn06OD3d8vLS9EEgAAABWUDggdgMAAJASAJ0BKjAAMAA+GQqEQSEFVqvVBABhLYAYVRlHbvvBk8cADbV+YDbOetG9C/y1v2A+EL9gP2q9pm5Z/SB1PJ8f9zzk323QlPhf89n5Z89Hzn/v/cF/l/9E/0f5n9jN7Gf7VOjYn9ECTeR/7h0DOd11HRrZuw3+cMHM7CW62TtNQNHC91nAYs5kDxTCTVlfVK8qoYiaSgzxfzACEQAA/v/+7w/0gJfbeWP5KAgsDBoxUR8gyVo+9Es8+vSr5M00FYJmQcStE5QhT5jDarb9E7uXYf2/zm/7/nTHX1efZIrb/FsQpU1/+S8c1im1v+cpcRDB08S+d0FnnUhhHt8x6cOn5r9an2V13QmS77Jokz8AZSwG4Lmpcaee1OSoszq0oA51f3bW36U5/eL9Eni99x938MadIlKC1rsrJoEVEZz1H5OUh1Vcz/LHJXJ7PkXt8XSNHgB+eT5XXmXyo8N1ZPFxDatr3WK+ue4Ux1SOLP2av/2WlbR83f/hoNFPygGjzFIuIsTqTnkKaX5O6ZqwrdBVG3bxy/u/JubQD4VOw9mnqWF9X/8vysakzYImZmH/w1/wpR5v9R1DNiC2bhTnX5lPzZkdyQMFIja/V0f2L/r4I0viBVO88B//17T1vJZK7wELz+eHl/DSi9Guga9YWPfzTdGMylxV0lnqa/QXyyM0juj2erNMpno5MbpDNqat9P65vpynLjU0WXOTeFRCuWuIrxwSx+2KJG5+JljIqTMlNYF4iFIr3KFYGZ4nA/dVIBP/nW1YAQ/Jv9+aY6jnQAV663kN68p5bi1Rv9xhYJ/BZydbQqlYHYnldRf7BwysL7aNVgvjmvLrYA2V1P/9rkb+n4r1wR+Mz/4a+smxjykhCe52jzKQNJwgaaN5aDxX9T1nPAt6MUcDAWEgAxeuEtneZQPtLmPabtVd3LXTHkfe8m6z1jOfFf+XPYZ+Npdtxb1CizKHwj/8tFkKvWts0amH9jbH6661Qx8is1KracRf5bt7L44Tfkj6crSHSv78knD3NKSPsv0Hp85m3F6yjwSVr8BWsN3bhj/plKyl6UVP2/+Hw3H/MeA5jng/Wf+UtGn+hNHF3tmP8fTFYI0TxwmpHqk8yOJ6vh1weGmDg8o4JDZWuW2S1uXoq45Nk5nqAGQ25F1lQntSC6j/MV/CJ1Y4jwPQAAA=";

  // client/assets/ima.webp
  var ima_default = "data:image/webp;base64,UklGRoQGAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSHABAAABkGzbtmk7c+/zYtu2bdu2nXxDWmq2Xcwf2EnJtn7ANs4+e87C8yqmFBETAAAuAVC7Xd9REyZOmjJ1+szZc+bmnj1z+rQpkyZOGNWvfR0AiUPeHui4+dr7fyrGfx9vbOsK+Dw8KuwPyk2SsdAkqdw8UhkegEf9u2KIpIqRjIF61Bgezld6qFQmUz2r6l2CI0plNNVRJOgaM1pRpj7AXgWZDTqCkvcV7UQ9Ld38i2iH+tmmTybTHDiKtjR5mmgpauEcayuWKNpateq/jxXmlplbbG6RuQWisXnm5pqbbW35NFvUgpGU7Un9gq04qMUH0Q71tV2ZW8zsRN4vj+0KdjLthev+O9IK498+8G6HUiup9nuPpOZlBVpg0JU6CeBymp6VsiySZBGRjFkmXWqZ4wC4EnXXvpXBDxvrl3TI7UqU6b762PNXn3//C0Wa/v7y6uWJNT3LlnDINylRqlrL7oPHTJxUpBPHDuneqnqpEglyA1ZQOCDuBAAAcBsAnQEqMAAwAD4VCINBIQY7M78EAFEoAtF/A76PgrvF+xXKGF068vy/Sl26vmN/ZL9M99A64D0AP0z61PyO8Cz4FfMPxS6AH1Y0AP4V9a/oH44fjRrCH8Z/lP4ofuj/m84++Wf0/8h/xg2Q38r/sH5H85LQA/kf8u/xX8n/Yf/HfCT/h/2P9YPYH+O/27/B+4F/FP49/Zv7Z+1X95//n0zdRb+nopsAqS5PWGG/JorYh3sHEpdelplCigShdlHi99Qa5qG2f7DspAz1uBsDgRK1wV4SyF2q/DA4SJAlfMHao4sAAP73KyZMGs/1a0AMOTMf07Uu/YhzVOV1IPig3xTTuW6fzMUGGSxQW90V6KrkpVJWrkfon/8cqyAi2P4t31B57cPYoCHemTP581mpxvhkn1nf+F5MfYCWxECoRC2O0KCy7cJiKbU6rLhCWCkdyYYUu1Ut7Ge9tFwMHxmK/1vX//0WgGlH2PUUa33a07DUAdx1uql3t1fTi5jOIt6Xrcak+0i4aNv51j8MAMtnBwWNJaUSPfZi//2/3nENZO/gvdbPCQbpaq8oWGb0O0/4zpGa1Auf38uMkMByJDqdjfDHNUfC1FUJ3gOL2XgqZ0yccZuXZ/uK8xBCFXLBTe6jlQPJu1xGcNcsZuYjT/+Pn/MtDONiv+lW3Lournl65NthfovWpRyg5ZLkm8Ie3tw409CQAxtLEG//GZC0krpq9L7dMTcB9lB8mX9/ZInsEnaEehkLOQUt3TF0CC47OC38pmsk5VhVJ4fhlbZTcXyrR2CRYFdB50eDNgeunEvRHAqULhC0nAKky6BTU+ljn8dSPLuOXBLs21oodKDSeaST+UFVxaluwTefqhZCUuzpjfpV/FOWjFW7basH9i4/cwmYnVDo5EhWtgjdcrp1WlXfCK6wkRlGQ+Oaus0e4BjiWHtxDTv+cP5VabCnixo1eDh/pvBMVguZCl7aS5chXL0EISV/lISXl533oX740/f1Hh7xpsvym83XU3/T4TJzhBnLP0CEv/T/4uVpvMGCNRFY00fROFaMZaYJxtswHdHytyf38g5JjgP1RfhyE20xqiOJAvFf62fXlq6ABpClHOC7b/g1dYx9j9caNxd1D1VgN6kbT1714A/GZHejmUoxSOW3Yt/X6F3az9gJOCa204GmB4h9U3Yz+Rk7ILzRCOHXU2TwLXfgGVMy6jqDRQ/j4LunQuAhv0ZBc5dvZ0XJsp0e3eMP5m9Fr04sofVOvz+ZvDbUgeMhsFYsIv5t3dgMip9ZUDExrv95H/mr8r3XQKyApioDJabxp0e6LbV1iySfhvRRyeoKxBZoGOwRIrNAFgv4vpPKkCP/yoaXCjo58wkv28M8wpk/fYn+T/K6Mgc1DlRfQT/FeLkX4d5VJLVsg8gGh8Wibb9+S58PVBQfkP//9+R8URylThUhSPXwCtQu9N6UEQ+ZCtGapkxzwwlnInNHof/dMDo10EOfpKyLTWJKSCh3OZfIRhuP87s/Exub//CnKjbWFbY8v+wLhXaeqGyFQKVjNUuJydD3C5xHkgMU0IEWjKDi+fno1TNB90w051COENu73k4VyecEPlO7bcw0bX8mLa59FMg4PV94ONe7alAQivxKkCrb1eryoGQNk6p4xclL/MnH7oQxTEc3KQi+05AGIpo4kQAJobIAAAA=";

  // client/sync-settings.mjs
  var destinations = { notion: "Notion", obsidian: "Obsidian", ima: "ima" };
  var logos = { notion: notion_default, obsidian: obsidian_default, ima: ima_default };
  function DestinationLogo({ kind }) {
    return h("img", {
      className: "wc-destination-logo",
      src: logos[kind],
      alt: "",
      width: 22,
      height: 22,
      draggable: false
    });
  }
  function step(number, title, hint, ...children) {
    return h(
      "section",
      { className: "wc-setup-step" },
      h("span", { "aria-hidden": true }, number),
      h("div", { className: "wc-field" }, h("strong", null, title), h("small", null, hint), ...children)
    );
  }
  function portal(href, label) {
    return h("a", { href, target: "_blank", rel: "noopener noreferrer", className: "wc-portal" }, label, " ↗");
  }
  function ConnectionDialog({ t, request, onClose, item, revision, save }) {
    const { kind, configured, legacy } = item;
    const [form, setForm] = useState({
      target: item.target ?? (kind === "obsidian" ? "微信信息库" : ""),
      vault: item.vault ?? "",
      key: "",
      clientId: "",
      inherit: false
    });
    const [busy, setBusy] = useState("");
    const [error, setError] = useState("");
    const [checked, setChecked] = useState("");
    const [bases, setBases] = useState(null);
    const [vaults, setVaults] = useState([]);
    const [manual, setManual] = useState(false);
    const [removing, setRemoving] = useState(false);
    const edit = (patch) => {
      setError("");
      setChecked("");
      if (kind === "ima" && ("key" in patch || "clientId" in patch)) {
        setBases(null);
        patch.target = "";
      }
      if ("vault" in patch || "target" in patch) patch.inherit = false;
      setForm((prev) => ({ ...prev, ...patch }));
    };
    const run = async (action) => {
      if (busy) return;
      setBusy(action);
      setError("");
      setChecked("");
      try {
        if (action === "syncSettings") return save(await request({ action, kind, revision, remove: true }));
        const data = await request({ action, kind, revision, ...form });
        if (action === "syncImaBases") {
          setBases(data.items);
          const previous = form.target || item.target;
          edit({ target: data.items.some((b) => b.id === previous) ? previous : "" });
          if (!data.items.length) setError(t("syncImaEmpty"));
        } else if (action === "syncTest") setChecked(data.label);
        else save(data);
      } catch (e) {
        setError(e.message);
        if (action === "syncImaBases") setBases(null);
      } finally {
        setBusy("");
      }
    };
    useEffect(() => {
      if (kind !== "obsidian") return;
      let valid = true;
      setBusy("syncVaults");
      request({ action: "syncVaults" }).then(
        ({ items }) => {
          if (!valid) return;
          setVaults(items);
          setManual(!items.length || !!item.vault && !items.includes(item.vault));
          if (!item.vault && items.length === 1) edit({ vault: items[0] });
        },
        () => {
          if (valid) setManual(true);
        }
      ).finally(() => {
        if (valid) setBusy("");
      });
      return () => {
        valid = false;
      };
    }, []);
    const field = (name, label, placeholder, secret = false) => h(
      "label",
      { className: "wc-setup-input" },
      label,
      h("input", {
        type: secret ? "password" : "text",
        autoComplete: secret ? "new-password" : "off",
        spellCheck: false,
        placeholder: secret && configured ? t("syncKeep") : placeholder,
        disabled: !!busy,
        value: form[name],
        onChange: (e) => edit({ [name]: e.target.value })
      })
    );
    const ready = !!form.target.trim() && (kind === "obsidian" ? !!form.vault.trim() : kind === "notion" ? configured || !!form.key.trim() : bases?.some((b) => b.id === form.target) || configured && !bases && !form.key && !form.clientId);
    const actions = h(
      React.Fragment,
      null,
      (configured || legacy) && h(
        "button",
        { className: "wc-danger-link wc-link", disabled: !!busy, onClick: () => setRemoving(true) },
        t("syncDisconnect")
      ),
      h("button", { disabled: !!busy, onClick: onClose }, t("cancel")),
      h(
        "button",
        { disabled: !!busy || !ready, onClick: () => run("syncTest") },
        busy === "syncTest" ? t("loading") : t("syncTest")
      ),
      h(
        "button",
        { className: "wc-primary", disabled: !!busy || !ready, onClick: () => run("syncConfigure") },
        busy === "syncConfigure" ? t("loading") : t("syncSave")
      )
    );
    return h(
      Dialog,
      {
        t,
        title: `${destinations[kind]} · ${t("syncConfigure")}`,
        symbol: "library",
        onClose,
        locked: !!busy,
        refreshing: !!busy,
        footer: removing ? h(
          React.Fragment,
          null,
          h("button", { disabled: !!busy, onClick: () => setRemoving(false) }, t("cancel")),
          h("button", { disabled: !!busy, onClick: () => run("syncSettings") }, t("syncDisconnect"))
        ) : actions
      },
      removing ? h("p", null, t("syncDisconnectHint")) : h(
        "div",
        { className: "wc-fields" },
        kind === "notion" && h(
          React.Fragment,
          null,
          step(
            1,
            t("syncTokenTitle"),
            t("syncTokenStep"),
            portal("https://www.notion.so/developers/tokens", t("syncTokenPortal")),
            field("key", t("syncToken"), "ntn_…", true)
          ),
          step(
            2,
            t("syncParentTitle"),
            t("syncParentStep"),
            field("target", t("syncNotion"), "https://www.notion.so/…")
          )
        ),
        kind === "obsidian" && h(
          React.Fragment,
          null,
          step(
            1,
            t("syncVaultTitle"),
            t("syncVaultStep"),
            vaults.length > 0 && h(
              "select",
              {
                "aria-label": t("syncVaultTitle"),
                value: manual ? "manual" : form.vault,
                disabled: !!busy,
                onChange: (e) => {
                  const value = e.target.value;
                  setManual(value === "manual");
                  edit({ vault: value === "manual" ? "" : value });
                }
              },
              h("option", { value: "", disabled: true }, t("syncVaultTitle")),
              vaults.map((path) => h("option", { key: path, value: path }, path)),
              h("option", { value: "manual" }, t("syncManualPath"))
            ),
            manual && field("vault", t("syncManualPath"), t("syncAbsolute"))
          ),
          step(
            2,
            t("syncFolderTitle"),
            t("syncFolderStep"),
            field("target", t("syncFolder"), "微信信息库/活动"),
            legacy && item.target === form.target && h(
              "label",
              { className: "wc-check" },
              h("input", {
                type: "checkbox",
                disabled: !!busy,
                checked: form.inherit,
                onChange: (e) => edit({ inherit: e.target.checked })
              }),
              t("syncInherit")
            )
          )
        ),
        kind === "ima" && h(
          React.Fragment,
          null,
          step(
            1,
            t("syncImaTitle"),
            t("syncImaStep"),
            portal("https://ima.qq.com/agent-interface", t("syncImaPortal")),
            field("clientId", "Client ID", "Client ID", true),
            field("key", "API Key", "API Key", true)
          ),
          step(
            2,
            t("syncImaSelect"),
            t("syncImaAddable"),
            h(
              "button",
              {
                disabled: !!busy || !(form.key.trim() && form.clientId.trim() || configured && !form.key && !form.clientId),
                onClick: () => run("syncImaBases")
              },
              icon("refresh"),
              busy === "syncImaBases" ? t("loading") : t("syncImaLoad")
            ),
            bases?.length > 0 ? h(
              "select",
              {
                "aria-label": t("syncImaSelect"),
                value: form.target,
                disabled: !!busy,
                onChange: (e) => edit({ target: e.target.value })
              },
              h("option", { value: "", disabled: true }, t("syncImaSelect")),
              bases.map((b) => h("option", { key: b.id, value: b.id }, b.name))
            ) : configured && !form.key && !form.clientId && h("strong", null, item.label)
          )
        ),
        h("small", null, t(kind === "obsidian" ? "syncLocalHint" : "syncPrivate")),
        checked && h(
          "p",
          { className: "wc-checked", role: "status" },
          icon("check"),
          t(kind === "notion" ? "syncReadable" : "syncChecked"),
          " · ",
          checked
        )
      ),
      error && h("p", { className: "wc-invalid", role: "alert" }, error)
    );
  }
  function SyncSettings({ t, request, fail, onClose, saved }) {
    const [config, setConfig] = useState(null);
    const [editing, setEditing] = useState(null);
    const [busy, setBusy] = useState(false);
    const [changed, setChanged] = useState(false);
    useEffect(() => {
      let valid = true;
      request({ action: "syncConnections" }).then(
        (data) => {
          if (valid) setConfig(data);
        },
        (e) => {
          if (valid) {
            onClose();
            fail(e.message);
          }
        }
      );
      return () => {
        valid = false;
      };
    }, []);
    const save = (data) => {
      setConfig(data);
      setChanged(true);
      setEditing(null);
    };
    const toggle = async (kind, enabled) => {
      setBusy(true);
      try {
        save(await request({ action: "syncSettings", kind, enabled, revision: config.revision }));
      } catch (e) {
        fail(e.message);
      } finally {
        setBusy(false);
      }
    };
    const close = changed ? saved : onClose;
    return h(
      React.Fragment,
      null,
      h(
        Dialog,
        {
          t,
          title: t("syncSettings"),
          symbol: "library",
          onClose: close,
          locked: busy,
          footer: h("button", { className: "wc-primary", disabled: busy, onClick: close }, t("syncFinish"))
        },
        h(
          "div",
          { className: "wc-destinations" },
          h("small", null, t("syncHint")),
          config ? Object.entries(destinations).map(([kind, label]) => {
            const item = config.targets.find((c) => c.kind === kind) ?? { kind };
            const status = item.legacy ? "syncMigrate" : !item.configured ? "syncUnconfigured" : item.enabled ? "syncEnabled" : "syncDisabled";
            return h(
              "section",
              { className: "wc-destination wc-connection", key: kind },
              h(
                "div",
                { className: "wc-row wc-between" },
                h(
                  "div",
                  { className: "wc-row" },
                  h(DestinationLogo, { kind }),
                  h("strong", null, label),
                  h("small", { className: item.enabled ? "wc-enabled" : "" }, t(status))
                ),
                h(
                  "button",
                  {
                    "aria-label": `${label} · ${t("syncConfigure")}`,
                    disabled: busy,
                    onClick: () => setEditing(item)
                  },
                  t("syncConfigure")
                )
              ),
              item.configured ? h(
                "div",
                { className: "wc-row wc-between" },
                h("small", { className: "wc-grow" }, item.label),
                h(
                  "label",
                  { className: "wc-check" },
                  h("input", {
                    type: "checkbox",
                    "aria-label": `${label} ${t("syncEnable")}`,
                    disabled: busy,
                    checked: item.enabled,
                    onChange: (e) => toggle(kind, e.target.checked)
                  }),
                  t("syncEnable")
                )
              ) : h(
                "small",
                null,
                t(
                  item.legacy ? "syncMigrateHint" : { notion: "syncNotionBrief", obsidian: "syncObsidianBrief", ima: "syncImaBrief" }[kind]
                )
              )
            );
          }) : t("loading")
        )
      ),
      editing && h(ConnectionDialog, {
        t,
        request,
        item: editing,
        revision: config.revision,
        onClose: () => setEditing(null),
        save
      })
    );
  }

  // client/sync.mjs
  async function download(request, fail, topic, ids) {
    try {
      const { items } = await request({ action: "syncPreview", topic: topic.id, ids, name: "markdown" });
      const url = URL.createObjectURL(
        new Blob([items.map((i) => i.text).join("\n---\n\n")], { type: "text/markdown;charset=utf-8" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `${topic.name.replace(/[\\/:*?"<>|]/g, "_")}-${items.length}.md`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 3e4);
    } catch (e) {
      fail(e.message);
    }
  }
  function FilePicker({ t, target, change, refresh }) {
    const { kind, list, choice, loading, error } = target;
    const label = destinations[kind];
    const value = choice?.id ? `file:${choice.id}` : choice ? "new" : "";
    const titles = /* @__PURE__ */ new Set(), duplicates = /* @__PURE__ */ new Set();
    for (const { title } of list?.files ?? []) {
      if (titles.has(title)) duplicates.add(title);
      titles.add(title);
    }
    return h(
      React.Fragment,
      null,
      h(
        "div",
        { className: "wc-row" },
        h(
          "select",
          {
            className: "wc-grow",
            "aria-label": `${label} ${t("syncFile")}`,
            disabled: !list || loading,
            value,
            onChange: (e) => change(e.target.value === "new" ? { title: list.title } : { id: e.target.value.slice(5) })
          },
          !choice && h("option", { value: "", disabled: true }, t(loading ? "loading" : "syncPickFile")),
          h("option", { value: "new" }, t("syncNewFile")),
          list?.files.map(
            (file) => h(
              "option",
              { key: file.id, value: `file:${file.id}`, disabled: file.readOnly },
              `${kind === "obsidian" ? file.id : file.title}${duplicates.has(file.title) ? ` · ${file.id}` : ""}${file.readOnly ? ` · ${t("syncReadOnly")}` : ""}`
            )
          )
        ),
        h(
          "button",
          {
            className: "wc-quiet",
            disabled: loading,
            title: t("refresh"),
            "aria-label": `${label} ${t("refresh")}`,
            onClick: refresh
          },
          icon("refresh")
        )
      ),
      value === "new" && h(
        "div",
        { className: "wc-row" },
        h("input", {
          className: "wc-grow",
          disabled: loading,
          "aria-label": `${label} ${t("syncFilename")}`,
          placeholder: t("syncFilename"),
          value: choice.title,
          onChange: (e) => change({ title: e.target.value })
        }),
        kind === "obsidian" && !/\.md$/i.test(choice.title.trim()) && h("small", null, ".md")
      ),
      error && h("small", { className: "wc-invalid", role: "alert" }, error),
      list && !choice && h("small", { className: "wc-invalid" }, t("syncAmbiguous")),
      list && choice && h(
        "small",
        null,
        t(
          kind === "ima" ? choice.id ? "syncImaAppend" : "syncImaCreate" : choice.id ? "syncAppend" : "syncCreate"
        )
      )
    );
  }
  function SyncDialog({ t, request, fail, onClose, topic, ids }) {
    const [config, setConfig] = useState(null);
    const [settings, setSettings] = useState(false);
    const source = config?.source ?? false;
    const setSource = (value) => setConfig((old) => ({ ...old, source: value }));
    const [retry, setRetry] = useState(false);
    const [includeLegacy, setIncludeLegacy] = useState(false);
    const [preview, setPreview] = useState(null);
    const [progress, setProgress] = useState(null);
    const stop = useRef(false);
    const running = progress && !progress.done;
    const update = (kind, patch, revision) => {
      setConfig(
        (old) => !old || old.revision !== revision ? old : { ...old, targets: old.targets.map((c) => c.kind === kind ? { ...c, ...patch } : c) }
      );
    };
    const refresh = async (kind, revision) => {
      update(kind, { loading: true, error: "" }, revision);
      try {
        const list = await request({ action: "syncFiles", topic: topic.id, name: kind, revision });
        update(kind, { list, choice: list.choice, loading: false }, revision);
      } catch (e) {
        update(kind, { loading: false, list: null, choice: null, error: e.message }, revision);
      }
    };
    const load = async () => {
      setConfig(null);
      setPreview(null);
      setIncludeLegacy(false);
      try {
        const { targets, revision } = await request({ action: "syncConnections" });
        const enabled = targets.filter((c) => c.enabled && c.configured).map((c) => ({ ...c, selected: true, loading: true }));
        setConfig({ revision, targets: enabled, source });
        for (const c of enabled) refresh(c.kind, revision);
      } catch (e) {
        onClose();
        fail(e.message);
      }
    };
    useEffect(() => {
      load();
    }, []);
    useEffect(() => {
      let valid = true;
      setRetry(false);
      setIncludeLegacy(false);
      if (!config) return;
      const selected = config.targets.filter((c) => c.selected);
      if (!selected.length || config.targets.some((c) => c.loading)) return;
      const timer = setTimeout(async () => {
        const plans2 = await Promise.all(
          selected.map(async ({ kind, list, choice, error }) => {
            if (!list || !choice) return { kind, error };
            try {
              const data = await request({
                action: "syncPreview",
                topic: topic.id,
                ids,
                source: config.source,
                name: kind,
                revision: config.revision,
                catalog: list.catalog,
                choice
              });
              return { kind, ...data };
            } catch (e) {
              return { kind, error: e.message };
            }
          })
        );
        if (!valid) return;
        const available = plans2.filter((p) => p.token);
        const items = available[0]?.items;
        if (available.some(
          (p) => p.items.length !== items.length || p.items.some((item, i) => item.digest !== items[i].digest)
        )) {
          setPreview({ config, plans: [] });
          fail(t("syncChanged"));
          return;
        }
        setPreview({ config, plans: plans2, items });
      }, 160);
      return () => {
        valid = false;
        clearTimeout(timer);
      };
    }, [config]);
    const current = preview?.config === config ? preview : null;
    const plans = current?.plans ?? [];
    const refreshing = !config || !current && config.targets.some((c) => c.selected);
    const display = refreshing ? preview : current;
    const visiblePlans = display?.plans ?? [];
    const canSend = (i) => i.state === "ready" || i.state === "unknown" && retry || i.state === "legacy" && includeLegacy;
    const pending = plans.filter((p) => p.items?.some(canSend));
    const incomplete = config?.targets.some((c) => c.selected && !plans.find((p) => p.kind === c.kind)?.token);
    const send = async () => {
      if (progress || !pending.length || incomplete) return;
      stop.current = false;
      const results = {};
      setProgress({ results, done: false });
      for (const plan of pending) {
        if (stop.current) break;
        try {
          results[plan.kind] = await request({ action: "syncSend", token: plan.token, retry, includeLegacy });
        } catch (e) {
          results[plan.kind] = { state: "unknown", reason: e.message };
        }
        setProgress({ results: { ...results }, done: false });
      }
      setProgress({ results, done: true });
    };
    const targetCard = (c) => {
      const plan = c.selected && visiblePlans.find((p) => p.kind === c.kind);
      const items = plan?.items ?? [];
      const count = items.filter(canSend).length;
      const skipped = items.filter((i) => i.state === "synced" || i.state === "legacy" && !includeLegacy).length;
      const result = progress?.results[c.kind];
      const sent = result?.state === "sent" ? result.count : 0;
      const unknown = items.filter((i) => i.state === "unknown" && (!retry || progress?.done && !sent)).length + (result?.state === "unknown" ? items.filter((i) => canSend(i) && i.state !== "unknown").length : 0);
      const unsent = items.length - sent - skipped - unknown;
      const edit = (patch) => update(c.kind, patch, config.revision);
      return h(
        "div",
        { className: "wc-destination", key: c.kind },
        h(
          "label",
          { className: "wc-check" },
          h("input", {
            type: "checkbox",
            checked: c.selected,
            disabled: !!progress,
            onChange: (e) => edit({ selected: e.target.checked })
          }),
          h(DestinationLogo, { kind: c.kind }),
          destinations[c.kind]
        ),
        h("small", null, c.list?.label || c.label, c.kind === "ima" && ` / ${t("syncImaRoot")}`),
        c.selected && !progress && h(FilePicker, {
          t,
          target: c,
          change: (choice) => edit({ choice }),
          refresh: () => refresh(c.kind, config.revision)
        }),
        progress && plan?.file && h("strong", null, plan.file.title, c.kind === "obsidian" ? ".md" : ""),
        (!refreshing && plan?.error && !c.error || progress && c.error || result?.reason) && h("small", { className: "wc-invalid", role: "alert" }, result?.reason || plan?.error || c.error),
        items.length > 0 && h(
          "small",
          { "aria-busy": refreshing },
          t(progress ? "syncSent" : "syncReady"),
          " ",
          progress ? sent : count,
          " · ",
          t("syncSkipped"),
          " ",
          skipped,
          unknown > 0 && ` · ${t("syncUnknown")} ${unknown}`,
          progress?.done && unsent > 0 && ` · ${t("syncUnsent")} ${unsent}`
        )
      );
    };
    const toggle = (key, value, set, disabled = false) => h(
      "label",
      { className: "wc-check" },
      h("input", { type: "checkbox", checked: value, disabled, onChange: (e) => set(e.target.checked) }),
      t(key)
    );
    return h(
      React.Fragment,
      null,
      h(
        Dialog,
        {
          t,
          title: t(progress?.done ? "syncDone" : "sync"),
          symbol: "library",
          onClose,
          locked: running,
          refreshing,
          footer: h(
            React.Fragment,
            null,
            running ? h(
              "button",
              {
                onClick: () => {
                  stop.current = true;
                  setProgress({ ...progress, stopping: true });
                },
                disabled: progress.stopping
              },
              t(progress.stopping ? "syncStopping" : "syncStop")
            ) : h("button", { onClick: onClose }, t(progress ? "close" : "cancel")),
            !progress && h(
              "button",
              { className: "wc-primary", disabled: !pending.length || incomplete, onClick: send },
              t("syncConfirm")
            )
          )
        },
        !config ? t("loading") : h(
          "div",
          { className: "wc-fields" },
          h(
            "div",
            { className: "wc-field" },
            h(
              "div",
              { className: "wc-row wc-between" },
              h("strong", null, t("syncChoose")),
              !progress && h("button", { className: "wc-link", onClick: () => setSettings(true) }, t("syncSettings"))
            ),
            !config.targets.length ? h("small", null, t("syncEmpty")) : !progress && h("small", null, t("syncBatchHint")),
            config.targets.filter((c) => !progress || c.selected).map(targetCard),
            !progress && current && incomplete && h("small", { className: "wc-invalid" }, t("syncIncomplete"))
          ),
          !progress && h(
            "div",
            { className: "wc-field" },
            toggle("syncSource", source, setSource),
            h("small", null, t("syncScope")),
            h("small", null, t("syncVersion")),
            visiblePlans.some((p) => p.items?.some((i) => i.state === "legacy")) && toggle("syncLegacy", includeLegacy, setIncludeLegacy, refreshing),
            visiblePlans.some((p) => p.items?.some((i) => i.state === "unknown")) && toggle("syncRetry", retry, setRetry, refreshing)
          ),
          display?.items && h(
            "div",
            { className: "wc-field", "aria-busy": refreshing },
            h(
              "strong",
              null,
              t("syncPreview"),
              " · ",
              refreshing ? t("loading") : `${topic.name} (${ids.length})`
            ),
            !progress && !pending.length && !incomplete && h("small", null, t("syncPending")),
            h(
              "div",
              { className: "wc-sync-preview", inert: refreshing ? "" : void 0 },
              display.items.map((item, i) => {
                const to = visiblePlans.filter((p) => p.items && canSend(p.items[i])).map((p) => destinations[p.kind]);
                return h(
                  "details",
                  { key: item.id, open: ids.length === 1 },
                  h(
                    "summary",
                    null,
                    item.title,
                    !progress && h("small", null, " · ", to.join(" / ") || t("syncSkipped"))
                  ),
                  h("pre", null, item.text)
                );
              })
            )
          ),
          running && h(
            "div",
            { role: "status" },
            t("syncBusy"),
            " ",
            Object.keys(progress.results).length,
            " / ",
            pending.length
          )
        )
      ),
      settings && h(SyncSettings, {
        t,
        request,
        fail,
        onClose: () => setSettings(false),
        saved: () => {
          setSettings(false);
          load();
        }
      })
    );
  }

  // client/columns.mjs
  var memory = /* @__PURE__ */ new Map();
  function topicWidths(topic) {
    const key = `dsh-chatsift:columns:v1:${topic}`;
    if (!memory.has(key)) {
      let widths2;
      try {
        widths2 = JSON.parse(localStorage.getItem(key));
      } catch {
      }
      memory.set(key, new Map(Object.entries(widths2 ?? {}).filter(([, size]) => Number.isFinite(size))));
    }
    const widths = memory.get(key);
    return {
      get: (id) => widths.get(id),
      save(id, width) {
        if (width == null) widths.delete(id);
        else widths.set(id, width);
        try {
          localStorage.setItem(key, JSON.stringify(Object.fromEntries(widths)));
        } catch {
        }
      }
    };
  }
  function ColumnHead({ id, name, initial, widths, t }) {
    const min = id === "infoName" ? 170 : 88;
    const max = 1200;
    const clamp = (n) => Math.round(Math.max(min, Math.min(max, n)));
    const [width, setWidth] = useState(() => clamp(widths.get(id) ?? initial));
    const drag = useRef(null);
    const change = (size) => {
      const next = clamp(size ?? initial);
      setWidth(next);
      widths.save(id, size == null ? null : next);
    };
    const move = (event) => clamp(drag.current.start + event.clientX - drag.current.x);
    return h(
      "th",
      { scope: "col", style: { width } },
      h("span", { className: "wc-column-name", title: name }, name),
      h("span", {
        className: "wc-resize",
        role: "separator",
        tabIndex: 0,
        "aria-label": name,
        "aria-orientation": "vertical",
        "aria-valuenow": width,
        "aria-valuemin": min,
        "aria-valuemax": max,
        title: t("columnResize"),
        onPointerDown: (e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, start: width };
        },
        onPointerMove: (e) => {
          if (drag.current && e.isPrimary) setWidth(move(e));
        },
        onPointerUp: (e) => {
          if (!drag.current || !e.isPrimary) return;
          change(move(e));
          drag.current = null;
        },
        onLostPointerCapture: () => {
          if (drag.current) setWidth(drag.current.start);
          drag.current = null;
        },
        onDoubleClick: () => change(null),
        onKeyDown: (e) => {
          if (!["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return;
          e.preventDefault();
          change(e.key === "Home" ? null : width + (e.key === "ArrowRight" ? 16 : -16));
        }
      })
    );
  }

  // client/information.mjs
  var senderOf = (row, t) => row.deleted ? t("deleted") : row.sender || t("legacy");
  function summaryFields(fields, keyword) {
    const compact = fields.filter((f) => f.type === "text" && f.value && f.value.length <= 36);
    const match = keyword && fields.find((f) => f.value?.includes(keyword));
    if (!match) return compact.slice(0, 3);
    const index = match.value.indexOf(keyword);
    const from = Math.max(0, index - 10), to = index + keyword.length + 16;
    const value = (from ? "…" : "") + match.value.slice(from, to) + (to < match.value.length ? "…" : "");
    return [{ ...match, value }, ...compact.filter((f) => f !== match).slice(0, 2)];
  }
  function Star({ t, info, toggle }) {
    const label = t(info.favorite ? "unstar" : "favorite");
    return h(
      "button",
      {
        className: "wc-star",
        title: label,
        "aria-label": label,
        "aria-pressed": info.favorite,
        onClick: () => toggle(info)
      },
      info.favorite ? "★" : "☆"
    );
  }
  function Labels({ t, info }) {
    return h(
      "span",
      { className: "wc-tags" },
      info.tags.map((tag) => h("span", { className: "wc-tag", key: tag }, tag)),
      info.edited && h("span", null, t("edited"))
    );
  }
  function InfoEditor({ t, info, available, request, fail, onClose, saved }) {
    const [title, setTitle] = useState(info.title), [summary, setSummary] = useState(info.summary);
    const [values, setValues] = useState(info.fields.map((f) => f.value ?? ""));
    const [text, setText] = useState(info.tags.join("，")), [busy, setBusy] = useState(false);
    const tags = [
      ...new Set(
        text.split(/[,，]/).map((s) => s.trim()).filter(Boolean)
      )
    ];
    const save = async () => {
      setBusy(true);
      try {
        const row = await request({
          action: "editInfo",
          info: info.id,
          topic: info.topic,
          revision: info.revision,
          title,
          summary,
          values,
          tags
        });
        saved({ ...info, ...row });
      } catch (e) {
        fail(e.message);
        setBusy(false);
      }
    };
    return h(
      Dialog,
      {
        t,
        title: t("editInfo"),
        symbol: "library",
        onClose,
        locked: busy,
        footer: h(
          React.Fragment,
          null,
          h("button", { disabled: busy, onClick: onClose }, t("cancel")),
          h(
            "button",
            { className: "wc-primary", disabled: busy || !title.trim() || !summary.trim(), onClick: save },
            t("saveInfo")
          )
        )
      },
      h(
        "div",
        { className: "wc-fields" },
        h(
          "label",
          { className: "wc-field" },
          t("infoName"),
          h("input", { value: title, maxLength: 160, disabled: busy, onChange: (e) => setTitle(e.target.value) })
        ),
        h(
          "div",
          { className: "wc-field" },
          h(
            "label",
            { className: "wc-field" },
            t("tags"),
            h("input", {
              value: text,
              disabled: busy,
              placeholder: t("tagHint"),
              onChange: (e) => setText(e.target.value)
            })
          ),
          h(
            "div",
            { className: "wc-row" },
            available.filter((tag) => !tags.includes(tag)).slice(0, 10).map(
              (tag) => h(
                "button",
                {
                  key: tag,
                  className: "wc-link",
                  disabled: busy,
                  onClick: () => setText([...tags, tag].join("，"))
                },
                "+ ",
                tag
              )
            )
          )
        ),
        h(
          "label",
          { className: "wc-field" },
          t("summary"),
          h("textarea", {
            value: summary,
            maxLength: 1e3,
            disabled: busy,
            onChange: (e) => setSummary(e.target.value)
          })
        ),
        info.fields.map(
          (f, i) => h(
            "label",
            { key: f.name, className: "wc-field" },
            f.name,
            h(f.type === "long" || values[i].includes("\n") ? "textarea" : "input", {
              value: values[i],
              disabled: busy,
              maxLength: 4e3,
              onChange: (e) => setValues(values.map((v, n) => n === i ? e.target.value : v))
            })
          )
        )
      )
    );
  }
  function Compare({ t, topic, selection, request, fail, onClose, saved }) {
    const [pairs, setPairs] = useState(selection ? [selection] : null), [index, setIndex] = useState(0);
    const [primary, setPrimary] = useState(0), [busy, setBusy] = useState(false);
    const [ignored, setIgnored] = useState(null);
    const move = (n) => {
      setIndex(n);
      setPrimary(0);
    };
    useEffect(() => {
      if (selection) return;
      let active = true;
      request({ action: "similar", topic: topic.id }).then(
        ({ pairs: pairs2, items }) => {
          if (!active) return;
          const byId = new Map(items.map((item) => [item.id, item]));
          setPairs(pairs2.map((ids) => ids.map((id) => byId.get(id))));
          setIndex((i) => Math.max(0, Math.min(i, pairs2.length - 1)));
          setPrimary(0);
          setBusy(false);
        },
        (e) => {
          if (active) {
            onClose();
            fail(e.message);
          }
        }
      );
      return () => {
        active = false;
      };
    }, [ignored, selection, topic.id]);
    const pair = pairs?.[index];
    const decide = async (action) => {
      if (busy) return;
      setBusy(true);
      const records = action === "restorePair" ? ignored : [pair[primary], pair[1 - primary]].map(({ id, revision }) => ({ id, revision }));
      try {
        await request({ action, topic: topic.id, records });
        if (action === "mergeInfo") saved();
        else setIgnored(action === "ignorePair" ? records : null);
      } catch (e) {
        setBusy(false);
        fail(e.message);
      }
    };
    return h(
      Dialog,
      {
        t,
        title: t("mergeCheck"),
        symbol: "library",
        wide: true,
        onClose,
        locked: busy,
        footer: h(
          React.Fragment,
          null,
          ignored && h(
            "button",
            { className: "wc-link wc-undo", disabled: busy, onClick: () => decide("restorePair") },
            t("undoIgnore")
          ),
          h("button", { disabled: busy, onClick: onClose }, t(selection ? "cancel" : "close")),
          pair && !selection && h(
            "button",
            { disabled: busy, title: t("ignoreHint"), onClick: () => decide("ignorePair") },
            t("ignorePair")
          ),
          pair && h(
            "button",
            { className: "wc-primary", disabled: busy, onClick: () => decide("mergeInfo") },
            t("mergeConfirm")
          )
        )
      },
      !pairs ? t("loading") : !pair ? t("noPairs") : h(
        "div",
        { className: "wc-fields" },
        pairs.length > 1 && h(
          "div",
          { className: "wc-row wc-between" },
          h("button", { disabled: busy || !index, onClick: () => move(index - 1) }, t("previous")),
          `${index + 1} / ${pairs.length}`,
          h(
            "button",
            { disabled: busy || index === pairs.length - 1, onClick: () => move(index + 1) },
            t("next")
          )
        ),
        h(
          "div",
          { className: "wc-compare" },
          pair.map(
            (item, i) => h(
              "section",
              { className: "wc-field" + (primary === i ? " wc-main" : ""), key: item.id },
              h(
                "button",
                { disabled: busy, "aria-pressed": primary === i, onClick: () => setPrimary(i) },
                primary === i && icon("check"),
                t(primary === i ? "primary" : "makePrimary")
              ),
              h("strong", null, item.title),
              h("small", null, senderOf(item, t), " · ", item.groupName, " · ", item.stamp),
              h(Labels, { t, info: item }),
              h("p", null, item.summary),
              item.fields.map(
                (f) => h("p", { key: f.name }, h("small", null, f.name, " · "), f.value || t("missingValue"))
              )
            )
          )
        ),
        h(
          "div",
          { className: "wc-field" },
          !selection && h("small", null, t("ignoreHint")),
          h("small", null, t("mergeRule"))
        )
      )
    );
  }
  function Grid({ t, topic, items, check, open, toggle }) {
    const fields = [...new Set(items.flatMap((i) => i.fields.map((f) => f.name)))];
    const widths = topicWidths(topic);
    const grid = useRef(null);
    React.useLayoutEffect(() => {
      const panel = grid.current, title = panel.querySelector("th");
      const pin = () => panel.toggleAttribute("data-pin", panel.clientWidth - title.offsetWidth >= 160);
      const observer = new ResizeObserver(pin);
      observer.observe(panel);
      observer.observe(title);
      pin();
      return () => observer.disconnect();
    }, []);
    const columns = [
      ["infoName", 338],
      ["author", 148],
      ["groups", 144],
      ["range", 164],
      ...fields.map((name) => [`field:${name}`, 188, name]),
      ["tags", 140],
      ["summary", 300]
    ];
    return h(
      "div",
      { className: "wc-grid", ref: grid },
      h(
        "table",
        null,
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            columns.map(
              ([id, initial, name]) => h(ColumnHead, { key: id, id, initial, name: name ?? t(id), widths, t })
            )
          )
        ),
        h(
          "tbody",
          null,
          items.map((info) => {
            const values = new Map(info.fields.map((f) => [f.name, f.value]));
            const posts = info.posts.length ? info.posts : [info];
            const cells = [
              [...new Set(posts.map((p) => senderOf(p, t)))].join("、"),
              [...new Set(posts.map((p) => p.groupName))].join("、"),
              posts.at(-1).stamp,
              ...fields.map((name) => values.get(name)),
              info.tags.join("、"),
              info.summary
            ];
            return h(
              "tr",
              { key: info.id },
              h(
                "td",
                null,
                h(
                  "div",
                  { className: "wc-bar" },
                  check(info),
                  h(Star, { t, info, toggle }),
                  h("button", { className: "wc-link", onClick: () => open(info), title: info.title }, info.title)
                )
              ),
              cells.map((cell, i) => h("td", { key: i, title: cell || "" }, cell || "—"))
            );
          })
        )
      )
    );
  }
  function Details({ t, info, onClose, request, remove, fail, sync, toggle, edit, count }) {
    const [photo, setPhoto] = useState(null);
    const posts = info.posts;
    const [context, setContext] = useState(false);
    const [sources, setSources] = useState(null);
    useEffect(() => {
      let valid = true;
      request({ action: "sources", info: info.id, context }).then(
        ({ items }) => {
          if (valid) setSources(items);
        },
        (e) => {
          if (valid) {
            onClose();
            fail(e.message);
          }
        }
      );
      return () => {
        valid = false;
      };
    }, [info.id, context]);
    return h(
      Dialog,
      {
        t,
        drawer: true,
        symbol: "library",
        title: t("infoDetail"),
        onClose,
        footer: h(
          React.Fragment,
          null,
          h("button", { className: "wc-link wc-danger-link", onClick: remove }, t("deleteInfo")),
          h("button", { onClick: edit }, t("editInfo")),
          h("button", { className: "wc-primary", onClick: sync }, t("sync")),
          h("button", { onClick: onClose }, t("close"))
        )
      },
      h(
        "div",
        { className: "wc-fields" },
        h(
          "div",
          { className: "wc-field" },
          h(
            "div",
            { className: "wc-bar" },
            h("h2", { className: "wc-grow" }, info.title),
            h(Star, { t, info, toggle })
          ),
          h(Labels, { t, info }),
          h("pre", null, info.summary)
        ),
        h(
          "dl",
          { className: "wc-facts" },
          ...info.fields.map(
            (f) => h(React.Fragment, { key: f.name }, h("dt", null, f.name), h("dd", null, f.value || t("missingValue")))
          )
        ),
        posts.length > 0 && h(
          "div",
          { className: "wc-field" },
          h("strong", null, t("history"), " · ", count("posts", posts.length)),
          h("small", null, posts[0].stamp, " — ", posts.at(-1).stamp),
          h(
            "small",
            null,
            count("people", new Set(posts.map((p) => p.sender).filter(Boolean)).size),
            " · ",
            count("groupTotal", new Set(posts.map((p) => p.groupName)).size)
          ),
          posts.map((p) => h("small", { key: p.id }, p.stamp, " · ", senderOf(p, t), " · ", p.groupName))
        ),
        photo && h(
          Dialog,
          { t, title: t("image"), wide: true, symbol: "chat", onClose: () => setPhoto(null) },
          h(Photo, { row: photo, t, request })
        ),
        h(
          "div",
          { className: "wc-field" },
          h("strong", null, t("author"), " · ", senderOf(info, t)),
          h("small", null, info.groupName, " · ", info.stamp || t("unknown")),
          h("small", null, t("extracted"), " · ", new Date(info.extracted).toLocaleString())
        ),
        h(
          "div",
          { className: "wc-field" },
          h(
            "div",
            { className: "wc-row wc-between" },
            h("strong", null, t("source")),
            h(
              "button",
              { className: "wc-link", "aria-pressed": context, onClick: () => setContext(!context) },
              t(context ? "hideContext" : "context")
            )
          ),
          !sources ? t("loading") : sources.map(
            (m) => h(
              "div",
              { key: m.id, className: "wc-source" + (m.source ? " wc-cited" : "") },
              h("small", null, senderOf(m, t), " · ", m.groupName, " · ", m.stamp || t("unknown")),
              !m.deleted && (m.file ? h(Attachment, { row: m, t, request }) : m.picture ? h(Photo, { t, row: m, request, open: setPhoto }) : h("pre", null, m.body)),
              m.pages?.map(
                (page) => h(
                  "details",
                  { key: page.url },
                  h("summary", null, t("webSource"), " · ", new URL(page.url).hostname),
                  h("small", null, page.url),
                  h("pre", null, page.excerpt)
                )
              )
            )
          )
        )
      )
    );
  }
  function Information({
    t,
    count,
    topic,
    categories,
    request,
    fail,
    open,
    refresh,
    extractNow,
    running,
    scroller,
    sync,
    toggle,
    saved
  }) {
    const [filter, setFilter] = useState({ ...allDates, category: null, keyword: "", limit: 50, page: 1 });
    const [keyword, setKeyword] = useState("");
    const [dates, setDates] = useState(allDates);
    const [result, setResult] = useState(null);
    const [table, setTable] = useState(false), [compare, setCompare] = useState(null), [exporting, setExporting] = useState(false);
    const lastFilter = useRef(null);
    const check = (info) => h("input", {
      type: "checkbox",
      "aria-label": info.title,
      checked: checked.includes(info.id),
      onChange: (e) => setChecked(e.target.checked ? [...checked, info.id] : checked.filter((id) => id !== info.id))
    });
    const excel = async () => {
      if (!checked.length || exporting) return;
      setExporting(true);
      try {
        const blob = await request({
          action: "excel",
          topic: topic.id,
          ...filter,
          ...dateParams(filter),
          ids: checked
        });
        const link = document.createElement("a"), url = URL.createObjectURL(blob);
        link.href = url;
        link.download = topic.name.replace(/[\\/:*?"<>|]/g, "_") + "-" + checked.length + ".xlsx";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 3e4);
      } catch (e) {
        fail(e.message);
      } finally {
        setExporting(false);
      }
    };
    const [checked, setChecked] = useState([]);
    useEffect(() => {
      let valid = true;
      const changed = lastFilter.current !== filter;
      lastFilter.current = filter;
      if (changed) {
        setChecked([]);
        setResult(null);
      }
      request({ action: "information", topic: topic.id, ...filter, ...dateParams(filter) }).then(
        (data) => {
          if (valid) {
            setResult(data);
            setChecked((old) => old.filter((id) => data.items.some((i) => i.id === id)));
            if (changed && scroller.current) scroller.current.scrollTop = 0;
          }
        },
        (e) => {
          if (valid) fail(e.message);
        }
      );
      return () => {
        valid = false;
      };
    }, [topic.id, filter, refresh]);
    const search = (category, value, range = dates) => {
      if (dateError(range)) return fail(t(dateError(range)));
      setKeyword(value);
      setDates(range);
      setFilter({ ...filter, ...range, category, keyword: value.trim(), page: 1 });
    };
    const clear = () => {
      setDates(allDates);
      setKeyword("");
      setFilter({ ...allDates, category: null, keyword: "", page: 1, limit: filter.limit });
    };
    return h(
      "div",
      { className: "wc-info" },
      compare && h(Compare, {
        t,
        request,
        topic,
        fail,
        selection: compare.items,
        onClose: () => setCompare(null),
        saved: () => {
          setCompare(null);
          setChecked([]);
          saved();
        }
      }),
      h(
        "div",
        { className: "wc-filters" },
        h("h2", { className: "wc-topic-title" }, topic.name),
        h(
          "form",
          {
            className: "wc-search",
            onSubmit: (e) => {
              e.preventDefault();
              search(filter.category, keyword);
            }
          },
          h(
            "select",
            {
              "aria-label": t("groups"),
              value: filter.category || "",
              onChange: (e) => search(Number(e.target.value) || null, keyword)
            },
            h("option", { value: "" }, t("all")),
            ...categories.map((c) => h("option", { key: c.id, value: c.id }, c.name))
          ),
          h(
            "div",
            { className: "wc-search-input" },
            h(
              "label",
              null,
              icon("search"),
              h("input", {
                type: "search",
                value: keyword,
                maxLength: 500,
                placeholder: t("infoSearch"),
                "aria-label": t("infoSearch"),
                onChange: (e) => {
                  setKeyword(e.target.value);
                  if (!e.target.value && filter.keyword) search(filter.category, "");
                }
              })
            ),
            h("button", null, t("search"))
          ),
          h(Dates, {
            t,
            dates,
            onChange: (range) => {
              setDates(range);
              if (!dateError(range)) search(filter.category, keyword, range);
            }
          })
        ),
        h(
          "div",
          { className: "wc-row wc-tools" },
          h(
            "select",
            {
              "aria-label": t("tags"),
              value: filter.tag || "",
              onChange: (e) => setFilter({ ...filter, tag: e.target.value, page: 1 })
            },
            h("option", { value: "" }, t("allTags")),
            [...new Set([filter.tag, ...result?.tags ?? []].filter(Boolean))].map(
              (tag) => h("option", { value: tag, key: tag }, tag)
            )
          ),
          h(
            "label",
            { className: "wc-check" },
            h("input", {
              type: "checkbox",
              checked: !!filter.favorite,
              onChange: (e) => setFilter({ ...filter, favorite: e.target.checked, page: 1 })
            }),
            t("onlyStars")
          ),
          (filter.favorite || filter.tag || filter.category || filter.keyword || filter.startDate) && h("button", { className: "wc-link", onClick: clear }, t("clear")),
          h("div", { className: "wc-grow" }),
          topic.count > 1 && h("button", { className: "wc-link", onClick: () => setCompare({}) }, t("similar")),
          h(
            "div",
            { className: "wc-toggle" },
            ["list", "table"].map(
              (key, i) => h("button", { key, "aria-pressed": table === !!i, onClick: () => setTable(!!i) }, t(key))
            )
          )
        ),
        result?.total > 0 && h(
          "div",
          { className: "wc-row wc-sync-bar" },
          h(
            "label",
            { className: "wc-check" },
            h("input", {
              type: "checkbox",
              checked: checked.length === result.items.length,
              onChange: (e) => setChecked(e.target.checked ? result.items.map((i) => i.id) : [])
            }),
            t("syncPage"),
            checked.length > 0 && ` (${checked.length})`
          ),
          checked.length === 2 && h(
            "button",
            {
              className: "wc-link",
              onClick: () => setCompare({ items: result.items.filter((i) => checked.includes(i.id)) })
            },
            t("merge")
          ),
          h(
            "button",
            {
              className: "wc-link",
              disabled: !checked.length || exporting,
              onClick: excel,
              title: t("excelPick")
            },
            t("excel")
          ),
          h(
            "button",
            {
              className: "wc-link",
              disabled: !checked.length,
              onClick: () => download(request, fail, topic, checked)
            },
            t("syncLocal")
          ),
          h("button", { className: "wc-ai", disabled: !checked.length, onClick: () => sync(checked) }, t("sync"))
        )
      ),
      !result ? h("small", null, t("loading")) : !result.total ? h(
        "div",
        { className: "wc-empty" },
        icon("library", 56),
        h("h2", null, t(topic.count ? "noMatch" : "noInfo")),
        topic.count ? h("button", { className: "wc-link", onClick: clear }, t("clear")) : h("button", { className: "wc-link", disabled: running, onClick: extractNow }, t("extract"))
      ) : h(
        React.Fragment,
        null,
        table ? h(Grid, {
          t,
          topic: topic.id,
          items: result.items,
          check,
          open: (info) => open(info, result.tags),
          toggle
        }) : result.items.map(
          (info) => h(
            "div",
            { className: "wc-pick", key: info.id },
            h("label", null, check(info)),
            h(
              "button",
              { className: "wc-insight", onClick: () => open(info, result.tags) },
              h("strong", null, highlight(info.title, filter.keyword)),
              h(Labels, { t, info }),
              h("span", { className: "wc-excerpt" }, highlight(info.summary, filter.keyword)),
              h(
                "span",
                { className: "wc-tags" },
                ...summaryFields(info.fields, filter.keyword).map(
                  (f) => h("span", { key: f.name }, f.name, " · ", highlight(f.value, filter.keyword))
                )
              ),
              h(
                "small",
                null,
                highlight(senderOf(info, t), filter.keyword),
                " · ",
                info.groupName,
                " · ",
                info.stamp || t("unknown"),
                " · ",
                count("sourceCount", info.sources),
                info.fileCount > 0 && " · " + count("fileCount", info.fileCount),
                info.posts.length ? " · " + count("posts", info.posts.length) : ""
              )
            ),
            h(Star, { t, info, toggle })
          )
        ),
        h(Pagination, {
          t,
          count,
          result,
          limit: filter.limit,
          change: (page, limit = filter.limit) => setFilter({ ...filter, page, limit })
        })
      )
    );
  }

  // client/styles.css
  var styles_default = ".wc-root {\n  --bg: var(--dsw-alias-bg-base, #fff);\n  --ink: var(--dsw-alias-label-primary, #1f252c);\n  --muted: var(--dsw-alias-label-secondary, #626b7a);\n  --line: var(--dsw-alias-border-l1, #e7e9ed);\n  --edge: var(--dsw-alias-border-l2, #d5d9e0);\n  --accent: var(--dsw-alias-brand-primary, #3069da);\n  --soft: color-mix(in srgb, var(--ink) 4%, var(--bg));\n  --tint: color-mix(in srgb, var(--accent) 9%, var(--bg));\n  --danger: var(--dsw-alias-state-error-primary, #c43d42);\n  width: 100%;\n  flex: 1 1 auto;\n  height: 100%;\n  min-width: 0;\n  overflow: auto;\n  background: var(--bg);\n  color: var(--ink);\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1.55;\n  scrollbar-gutter: stable;\n}\n.wc-root * {\n  box-sizing: border-box;\n  min-width: 0;\n}\n.wc-root :is(h1, h2, h3, p, pre) {\n  margin: 0;\n}\n.wc-root h1 {\n  font-size: 22px;\n  line-height: 1.4;\n  letter-spacing: -0.5px;\n  font-weight: 650;\n}\n.wc-root h2 {\n  font-size: 16px;\n  font-weight: 600;\n}\n.wc-root h3 {\n  font-size: 14px;\n  font-weight: 600;\n}\n.wc-root :is(p, pre, strong, small) {\n  overflow-wrap: anywhere;\n}\n.wc-root pre {\n  white-space: pre-wrap;\n  font: inherit;\n  line-height: 1.8;\n  user-select: text;\n}\n.wc-root small,\n.wc-sub {\n  font-size: 13px;\n  color: var(--muted);\n}\n.wc-wrap {\n  /* 顶栏已通过宿主顶部安全区避让窗口按钮，内容区始终使用面板实际宽度。 */\n  width: 100%;\n  padding: 0 clamp(12px, 2.5%, 32px) 24px;\n}\n.wc-root :is(button, input, select, textarea) {\n  background: var(--bg);\n  border: 1px solid var(--edge);\n  border-radius: 9px;\n  padding: 8px 11px;\n  min-height: 36px;\n  color: var(--ink);\n  font: inherit;\n  line-height: 1.4;\n}\n.wc-root :is(input, select, textarea) {\n  width: 100%;\n  caret-color: var(--accent);\n}\n.wc-root textarea {\n  resize: vertical;\n  min-height: 92px;\n  line-height: 1.65;\n  display: block;\n}\n.wc-root input::placeholder,\n.wc-root textarea::placeholder {\n  color: var(--muted);\n  opacity: 0.85;\n}\n.wc-root button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  padding: 7px 13px;\n  cursor: pointer;\n  white-space: nowrap;\n  font-weight: 500;\n  transition:\n    background 0.15s,\n    transform 0.15s,\n    border-color 0.15s;\n}\n.wc-root button:enabled:hover {\n  background: var(--soft);\n  border-color: var(--muted);\n}\n.wc-root button:enabled:active {\n  transform: scale(0.98);\n}\n.wc-root :disabled {\n  opacity: 0.52;\n  cursor: default;\n}\n.wc-root :focus-visible {\n  outline: 2px solid var(--accent);\n  outline-offset: 2px;\n}\n.wc-root svg {\n  flex: none;\n}\n.wc-root .wc-primary {\n  color: #fff;\n  background: var(--accent);\n  border-color: transparent;\n}\n.wc-root .wc-primary:enabled:hover {\n  background: color-mix(in srgb, var(--accent), black 12%);\n  border-color: transparent;\n}\n.wc-root .wc-quiet {\n  background: transparent;\n  border-color: transparent;\n  color: var(--muted);\n  padding-inline: 8px;\n}\n.wc-root .wc-quiet:enabled:hover {\n  border-color: transparent;\n  color: var(--ink);\n}\n.wc-row,\n.wc-actions,\n.wc-heading,\n.wc-meta,\n.wc-bar,\n.wc-nav,\n.wc-search {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.wc-actions,\n.wc-heading,\n.wc-meta,\n.wc-row {\n  flex-wrap: wrap;\n}\n.wc-heading,\n.wc-between,\n.wc-nav {\n  justify-content: space-between;\n}\n.wc-grow {\n  flex: 1;\n}\n.wc-root .wc-search {\n  flex-wrap: wrap;\n}\n.wc-search > select {\n  flex: 1 1 clamp(150px, 22%, 220px);\n}\n/* 管理入口和下拉框始终同一行，窄面板下搜索框整体移到下一行。 */\n.wc-category-filter {\n  flex: 1 1 clamp(260px, 32%, 340px);\n  gap: 6px;\n}\n.wc-category-filter button,\n.wc-category-row button {\n  flex: none;\n}\n.wc-category-row {\n  padding: 10px 0;\n  gap: 4px;\n}\n.wc-category-row + .wc-category-row {\n  border-top: 1px solid var(--line);\n}\n.wc-category-row small {\n  display: block;\n}\n.wc-root .wc-category-row button:last-child {\n  color: var(--danger);\n}\n.wc-search-input {\n  flex: 100 1 320px;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto;\n  gap: 10px;\n}\n.wc-search > .wc-range {\n  flex-basis: 100%;\n}\n.wc-search label {\n  position: relative;\n}\n.wc-search label svg {\n  position: absolute;\n  left: 12px;\n  top: 50%;\n  transform: translateY(-50%);\n  color: var(--muted);\n}\n.wc-root .wc-search input[type='search'] {\n  padding-left: 36px;\n}\n.wc-range {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n  color: var(--muted);\n}\n.wc-dates {\n  display: grid;\n  align-items: center;\n  grid-template-columns: 1fr auto 1fr;\n  gap: 8px;\n  width: min(100%, 330px);\n}\n.wc-root .wc-dates input {\n  padding: 6px 8px;\n  min-height: 36px;\n  font-size: 13px;\n  color-scheme: inherit;\n}\n.wc-root .wc-range .wc-link[aria-pressed='true'],\n.wc-root .wc-nav [aria-current='page'] {\n  background: var(--tint);\n  color: var(--accent);\n  font-weight: 600;\n}\n.wc-range .wc-actions {\n  gap: 4px;\n}\n.wc-root .wc-range .wc-link {\n  padding-inline: 10px;\n  color: var(--muted);\n}\n.wc-nav {\n  position: sticky;\n  bottom: 0;\n  background: var(--bg);\n  border-top: 1px solid var(--line);\n  padding: 12px 0;\n  flex-wrap: wrap;\n  z-index: 1;\n  font-size: 13px;\n  font-variant-numeric: tabular-nums;\n}\n.wc-root .wc-nav select {\n  width: auto;\n  min-height: 32px;\n  padding: 4px 8px;\n}\n.wc-nav .wc-bar {\n  flex-wrap: wrap;\n  gap: 4px;\n}\n.wc-root .wc-nav button {\n  min-width: 32px;\n  min-height: 32px;\n  padding: 4px 8px;\n}\n.wc-root .wc-nav .wc-number {\n  border-color: transparent;\n}\n\n.wc-root .wc-link {\n  border: none;\n  min-height: 28px;\n  font-size: 13px;\n  color: var(--accent);\n  padding: 3px 6px;\n  background: transparent;\n}\n.wc-root mark {\n  background: color-mix(in srgb, #f6c743 36%, transparent);\n  color: inherit;\n}\n.wc-empty {\n  display: grid;\n  justify-items: center;\n  text-align: center;\n  gap: 8px;\n  padding: clamp(44px, 12vh, 120px) 0;\n}\n.wc-empty > svg {\n  padding: 13px;\n  border-radius: 17px;\n  background: var(--tint);\n  color: var(--accent);\n  margin-bottom: 8px;\n}\n.wc-empty .wc-actions {\n  margin-top: 12px;\n}\n.wc-center {\n  text-align: center;\n  margin-top: 20px;\n}\n\n.wc-root dialog {\n  --wc-ready-height: auto;\n  position: fixed;\n  inset: 0;\n  margin: auto;\n  width: min(440px, calc(100vw - 32px));\n  max-width: none;\n  max-height: 80dvh;\n  padding: 0;\n  border: 1px solid var(--line);\n  border-radius: 16px;\n  color: var(--ink);\n  background: var(--bg);\n  box-shadow: 0 18px 64px #0003;\n  font: inherit;\n  overflow: hidden;\n}\n.wc-root dialog[open] {\n  display: flex;\n  flex-direction: column;\n}\n.wc-root dialog::backdrop {\n  background: #10152260;\n}\n.wc-modal-head {\n  padding: 20px 22px 12px;\n}\n.wc-modal-body {\n  padding: 4px 22px;\n  overflow: auto;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  user-select: text;\n}\n.wc-modal-foot {\n  justify-content: flex-end;\n  padding: 18px 22px 20px;\n}\n.wc-modal-head h2 svg {\n  color: var(--accent);\n}\n.wc-modal-head.wc-alert h2 svg {\n  color: var(--danger);\n}\n.wc-heading h1 {\n  margin-right: 4px;\n}\n.wc-root .wc-search {\n  margin-bottom: 20px;\n}\n.wc-root dialog {\n  width: min(500px, calc(100vw - 32px));\n  max-height: calc(100dvh - 36px);\n  white-space: normal;\n}\n.wc-root dialog[role='alertdialog'] {\n  width: min(390px, calc(100vw - 32px));\n}\n/* 刷新时让正文填满上一次的可用空间，页脚和居中位置保持不动，仍受视口最大高度约束。 */\n.wc-root dialog[aria-busy='true'] {\n  height: var(--wc-ready-height);\n}\n.wc-root dialog[aria-busy='true'] > .wc-modal-body {\n  flex-grow: 1;\n}\n.wc-root :is(.wc-field, small)[aria-busy='true'] {\n  opacity: 0.55;\n}\n.wc-root .wc-modal-body {\n  white-space: normal;\n  padding-block: 6px;\n}\n.wc-root .wc-modal-head button {\n  min-height: 28px;\n  padding: 4px;\n}\n.wc-root .wc-modal-foot {\n  border-top: 1px solid var(--line);\n  margin-top: 16px;\n  padding-block: 16px;\n}\n.wc-fields {\n  display: grid;\n  gap: 20px;\n}\n.wc-field {\n  display: grid;\n  gap: 8px;\n}\n.wc-field label,\n.wc-field strong {\n  font-weight: 550;\n}\n.wc-required {\n  color: var(--danger);\n  margin-left: 4px;\n}\n.wc-root .wc-drop {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  width: 100%;\n  padding: 22px 12px;\n  min-height: 140px;\n  border: 1px dashed var(--edge);\n  border-radius: 12px;\n  background: var(--soft);\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.wc-drop > svg,\n.wc-drop span,\n.wc-root .wc-day svg {\n  color: var(--accent);\n}\n.wc-drop > svg {\n  margin-bottom: 6px;\n}\n.wc-drop span {\n  font-size: 13px;\n}\n.wc-root .wc-drop:is(:hover:enabled, .wc-over) {\n  background: var(--tint);\n  border-color: var(--accent);\n}\n.wc-root .wc-new {\n  display: grid;\n  gap: 8px;\n  border-left: 2px solid var(--accent);\n  padding: 2px 0 2px 14px;\n  margin: 4px 0;\n}\n.wc-new .wc-row {\n  justify-content: flex-end;\n}\n.wc-new small {\n  margin-bottom: 4px;\n}\n.wc-notice {\n  background: var(--tint);\n  color: var(--ink);\n  padding: 9px 12px;\n  border-radius: 10px;\n  margin: 0 0 18px;\n  font-size: 13px;\n}\n.wc-notice > .wc-quiet {\n  min-height: 28px;\n  padding: 3px;\n}\n.wc-notice > svg {\n  color: var(--accent);\n}\n.wc-day {\n  padding: 11px 0;\n  color: var(--muted);\n  font-weight: 500;\n  font-size: 13px;\n  border-bottom: 1px solid var(--line);\n  font-variant-numeric: tabular-nums;\n}\n.wc-item {\n  display: flex;\n  gap: 13px;\n  align-items: flex-start;\n  padding: 17px 4px;\n}\n.wc-message-bulk-bar {\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 8px;\n  margin: 6px 0 4px;\n  padding: 8px 4px;\n  border-bottom: 1px solid var(--line);\n}\n.wc-message-bulk-bar > .wc-check {\n  white-space: nowrap;\n}\n.wc-message-bulk-bar > small {\n  text-align: right;\n  white-space: nowrap;\n}\n.wc-root .wc-message-bulk-bar button {\n  min-height: 32px;\n  padding: 5px 10px;\n}\n.wc-message-check {\n  display: flex;\n  flex: none;\n  align-items: center;\n  padding-top: 10px;\n  cursor: pointer;\n}\n.wc-item + .wc-item {\n  border-top: 1px solid var(--line);\n}\n.wc-item .wc-meta {\n  gap: 4px 12px;\n  font-size: 13px;\n  color: var(--muted);\n  margin-bottom: 5px;\n}\n.wc-meta strong {\n  font-size: 14px;\n  color: var(--ink);\n  font-weight: 600;\n}\n.wc-item time {\n  margin-left: auto;\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n}\n.wc-root .wc-avatar {\n  display: grid;\n  place-items: center;\n  width: 36px;\n  height: 36px;\n  flex: none;\n  border-radius: 11px;\n  color: var(--accent);\n  background: var(--tint);\n  font-weight: 600;\n  font-size: 15px;\n}\n.wc-root .wc-danger {\n  color: #fff;\n  background: var(--danger);\n  border-color: transparent;\n}\n.wc-root .wc-danger:enabled:hover {\n  background: color-mix(in srgb, var(--danger), black 12%);\n  border-color: transparent;\n}\n.wc-preview {\n  margin-top: 12px;\n  padding: 12px;\n  background: var(--soft);\n  border-radius: 10px;\n}\n.wc-preview pre {\n  margin-top: 6px;\n  max-height: 8em;\n  overflow: auto;\n}\n.wc-preview .wc-picture img {\n  max-height: 150px;\n}\n.wc-root .wc-modal-body .wc-actions {\n  margin-top: 14px;\n}\n.wc-root .wc-photo {\n  display: block;\n  border: 0;\n  background: var(--soft);\n  padding: 0;\n  border-radius: 9px;\n  overflow: hidden;\n  cursor: zoom-in;\n  width: fit-content;\n  max-width: min(260px, 100%);\n  margin-top: 8px;\n  white-space: normal;\n}\n.wc-photo img {\n  display: block;\n  max-width: 100%;\n  max-height: 185px;\n  object-fit: contain;\n}\n.wc-photo small {\n  display: block;\n  padding: 14px;\n}\n.wc-root dialog.wc-image-dialog {\n  width: min(900px, calc(100vw - 32px));\n}\n.wc-picture {\n  margin-top: 12px;\n  display: grid;\n  justify-items: center;\n  align-items: center;\n  background: var(--soft);\n  border-radius: 10px;\n  overflow: hidden;\n  min-height: 110px;\n}\n.wc-picture img {\n  display: block;\n  max-width: 100%;\n  max-height: calc(100dvh - 260px);\n  object-fit: contain;\n}\n.wc-picture small {\n  padding: 16px;\n}\n.wc-root .wc-heading {\n  margin-bottom: 12px;\n}\n.wc-root .wc-heading button {\n  transition: transform 0.15s;\n}\n.wc-root .wc-ai {\n  color: var(--accent);\n  border-color: color-mix(in srgb, var(--accent) 30%, var(--line));\n}\n.wc-tabs {\n  display: flex;\n  gap: 24px;\n  margin-bottom: 20px;\n  border-bottom: 1px solid var(--line);\n}\n.wc-root .wc-tabs button {\n  border: 0;\n  border-radius: 0;\n  background: none;\n  color: var(--muted);\n  padding: 10px 2px 12px;\n}\n.wc-root .wc-tabs [aria-selected='true'] {\n  box-shadow: inset 0 -2px var(--accent);\n  color: var(--accent);\n  font-weight: 600;\n}\n/* 两栏能并排时额外宽度优先给结果；不足时专题栏独占一行，按可用宽度自动分列。 */\n.wc-library {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0 24px;\n}\n.wc-topic-rail {\n  flex: 1 1 184px;\n}\n.wc-topics {\n  display: flex;\n  flex-direction: column;\n  border-right: 1px solid var(--line);\n  padding-right: 16px;\n}\n.wc-root .wc-topics > h2 {\n  margin: 0 0 14px 10px;\n}\n/* 新增入口放在专题列表下方，与列表行保持同宽。 */\n.wc-root .wc-add-topic {\n  width: 100%;\n  justify-content: center;\n  flex: none;\n  margin: 10px 0 8px;\n  border-style: dashed;\n  color: var(--accent);\n}\n.wc-root .wc-add-topic:enabled:hover {\n  background: var(--tint);\n  color: var(--accent);\n  border-color: var(--accent);\n}\n.wc-topic-list {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));\n  gap: 4px;\n}\n.wc-topic-row {\n  display: flex;\n  align-items: center;\n  padding-right: 4px;\n  border-radius: 9px;\n}\n.wc-topic-row:hover,\n.wc-topic-row:has([aria-expanded='true']) {\n  background: var(--soft);\n}\n.wc-topic-row:has([aria-pressed='true']) {\n  color: var(--accent);\n  background: var(--tint);\n}\n.wc-root .wc-topic-row > button {\n  border: none;\n  background: transparent;\n  outline-offset: -2px;\n}\n.wc-root .wc-topic-select,\n.wc-root .wc-topic-select:enabled:hover {\n  flex: 1;\n  color: inherit;\n  background: transparent;\n  justify-content: space-between;\n  padding: 9px 6px 9px 10px;\n}\n.wc-topic-select span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.wc-topic-select small {\n  flex: none;\n  font-variant-numeric: tabular-nums;\n}\n.wc-root .wc-topic-more {\n  flex: none;\n  padding: 5px;\n  min-height: 28px;\n  color: var(--muted);\n  border-radius: 6px;\n}\n.wc-root .wc-topic-more:is(:hover, [aria-expanded='true']) {\n  color: var(--ink);\n  background: color-mix(in srgb, var(--ink) 9%, transparent);\n}\n/* 菜单在浏览器顶层渲染，使用触发按钮的视口坐标定位。 */\n.wc-topic-menu {\n  position: fixed;\n  inset: auto;\n  margin: 0;\n  z-index: 10;\n  width: min(140px, calc(100vw - 16px));\n  max-height: calc(100dvh - 16px);\n  overflow: auto;\n  padding: 5px;\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  background: var(--bg);\n  color: var(--ink);\n  box-shadow:\n    0 6px 24px #0002,\n    0 2px 5px #0001;\n}\n.wc-root .wc-topic-menu button {\n  width: 100%;\n  border: 0;\n  justify-content: flex-start;\n  gap: 9px;\n  padding: 8px 10px;\n  border-radius: 7px;\n}\n.wc-root .wc-topic-menu button:last-child {\n  color: var(--danger);\n}\n.wc-root .wc-topic-menu button:last-child:enabled:hover {\n  background: color-mix(in srgb, var(--danger) 8%, transparent);\n}\n.wc-auto-state {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  margin-left: auto;\n  font-size: 12px;\n}\n.wc-auto-state::before {\n  content: '';\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--danger);\n}\n.wc-auto-state[data-enabled='true']::before {\n  background: #20a464;\n}\n.wc-root .wc-topic-title {\n  margin-bottom: 14px;\n  overflow-wrap: anywhere;\n}\n.wc-info {\n  flex: 999 1 570px;\n}\n.wc-root .wc-insight {\n  display: grid;\n  text-align: left;\n  justify-content: stretch;\n  gap: 7px;\n  white-space: normal;\n  padding: 17px 10px;\n  width: 100%;\n  border: 0;\n  border-top: 1px solid var(--line);\n  border-radius: 0;\n  font-weight: 400;\n  line-height: 1.55;\n  overflow-wrap: anywhere;\n}\n.wc-root .wc-insight:enabled:hover {\n  border-color: var(--line);\n}\n.wc-insight strong {\n  font-size: 16px;\n  font-weight: 600;\n}\n.wc-pick {\n  display: flex;\n  align-items: flex-start;\n  border-top: 1px solid var(--line);\n}\n.wc-pick > label {\n  padding: 22px 4px;\n  cursor: pointer;\n  display: flex;\n}\n.wc-root .wc-pick > .wc-insight {\n  border-top: 0;\n  flex: 1;\n}\n.wc-pick:has(:checked) {\n  background: var(--tint);\n}\n.wc-sync-bar {\n  padding: 8px 0;\n  gap: 6px;\n  font-size: 13px;\n}\n.wc-sync-bar .wc-check {\n  margin-right: auto;\n}\n.wc-root .wc-tools select {\n  width: auto;\n  max-width: 155px;\n  min-height: 32px;\n  padding: 5px 9px;\n}\n.wc-tools {\n  font-size: 13px;\n  margin: 6px 0 10px;\n}\n.wc-toggle {\n  display: flex;\n  padding: 3px;\n  background: var(--soft);\n  border-radius: 8px;\n}\n.wc-root .wc-toggle button {\n  background: transparent;\n  border: 0;\n  min-height: 28px;\n  padding: 4px 11px;\n  color: var(--muted);\n  border-radius: 6px;\n}\n.wc-root .wc-toggle [aria-pressed='true'] {\n  background: var(--bg);\n  color: var(--accent);\n  box-shadow: 0 1px 3px #0002;\n}\n.wc-root .wc-star {\n  color: var(--muted);\n  font-size: 21px;\n  padding: 2px 6px;\n  border: 0;\n  background: none;\n}\n.wc-root .wc-star[aria-pressed='true'] {\n  color: #d9930b;\n}\n.wc-pick > .wc-star {\n  margin-top: 10px;\n}\n.wc-tags .wc-tag {\n  color: var(--accent);\n  background: var(--tint);\n  overflow-wrap: anywhere;\n}\n.wc-grid {\n  max-width: 100%;\n  isolation: isolate;\n  overflow: auto;\n  border: 1px solid var(--line);\n  border-radius: 9px;\n}\n.wc-grid table {\n  table-layout: fixed;\n  border-spacing: 0;\n  width: 100%;\n  font-size: 13px;\n}\n.wc-grid :is(th, td) {\n  padding: 9px 12px;\n  text-align: left;\n  border-bottom: 1px solid var(--line);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.wc-grid th {\n  background: var(--soft);\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  font-weight: 550;\n}\n.wc-column-name {\n  display: block;\n  text-overflow: ellipsis;\n  overflow: hidden;\n}\n/* 多留一点可拖拽区域，竖线本身保持纤细。 */\n.wc-resize {\n  position: absolute;\n  inset: 0 0 0 auto;\n  width: 12px;\n  cursor: col-resize;\n  touch-action: none;\n  user-select: none;\n}\n.wc-resize::before {\n  content: '';\n  position: absolute;\n  inset: 22% 4px 22% auto;\n  width: 1px;\n  background: var(--edge);\n}\n.wc-resize:is(:hover, :focus-visible, :active)::before {\n  width: 3px;\n  background: var(--accent);\n  inset-block: 0;\n}\n.wc-grid[data-pin] :is(td, th):first-child {\n  left: 0;\n  position: sticky;\n  border-right: 1px solid var(--line);\n}\n.wc-grid td:first-child {\n  background: var(--bg);\n  z-index: 1;\n}\n.wc-grid th:first-child {\n  z-index: 3;\n}\n.wc-grid tbody tr:hover td,\n.wc-grid tr:has(:checked) td {\n  background: var(--tint);\n}\n.wc-grid .wc-bar {\n  gap: 5px;\n}\n.wc-grid .wc-star {\n  flex: none;\n}\n.wc-root .wc-grid .wc-link {\n  display: block;\n  flex: 1;\n  text-align: left;\n  white-space: normal;\n  overflow-wrap: anywhere;\n  line-height: 1.55;\n}\n.wc-compare {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr));\n  gap: 12px;\n}\n.wc-compare section {\n  align-content: start;\n  overflow-wrap: anywhere;\n  padding: 12px;\n  border: 1px solid var(--edge);\n  border-radius: 10px;\n}\n.wc-compare section.wc-main {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.wc-compare p,\n.wc-compare small {\n  white-space: pre-wrap;\n}\n.wc-facts dd {\n  overflow-wrap: anywhere;\n}\n.wc-root .wc-sync-bar button:disabled {\n  color: var(--muted);\n  border-color: var(--line);\n}\n.wc-root .wc-sync-bar .wc-link:disabled {\n  border: none;\n}\n.wc-destinations {\n  display: grid;\n  gap: 10px;\n}\n.wc-destination {\n  padding: 12px;\n  border: 1px solid var(--line);\n  border-radius: 10px;\n  display: grid;\n  gap: 8px;\n}\n/* 长文件名在选择框中截断，窄弹窗的刷新按钮始终和文件名同排。 */\n.wc-destination > .wc-row {\n  flex-wrap: nowrap;\n  min-width: 0;\n}\n.wc-destination .wc-grow {\n  min-width: 0;\n  text-overflow: ellipsis;\n}\n.wc-destination-logo {\n  display: block;\n  flex: none;\n  object-fit: contain;\n}\n.wc-destination:has(:checked) {\n  border-color: var(--accent);\n  background: var(--tint);\n}\n.wc-destination small {\n  font-size: 12px;\n}\n/* 配置步骤和对应输入同列，窄面板中路径与提示可以折行。 */\n.wc-connection {\n  padding: 14px 16px;\n  gap: 10px;\n}\n.wc-connection .wc-check {\n  font-size: 13px;\n}\n.wc-setup-step {\n  display: grid;\n  grid-template-columns: 24px minmax(0, 1fr);\n  gap: 10px;\n}\n.wc-setup-step > span {\n  display: grid;\n  place-items: center;\n  height: 24px;\n  border-radius: 50%;\n  background: var(--tint);\n  color: var(--accent);\n  font-weight: 600;\n}\n.wc-setup-input {\n  display: grid;\n  gap: 5px;\n  font-size: 13px;\n}\n.wc-root .wc-portal,\n.wc-root .wc-enabled,\n.wc-checked {\n  color: var(--accent);\n}\n.wc-portal {\n  justify-self: start;\n  text-underline-offset: 3px;\n}\n.wc-checked {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.wc-checked svg {\n  flex: none;\n}\n.wc-sync-preview {\n  overflow: auto;\n  max-height: 230px;\n}\n.wc-sync-preview details {\n  padding: 9px 0;\n  border-bottom: 1px solid var(--line);\n}\n.wc-sync-preview summary {\n  cursor: pointer;\n  font-weight: 550;\n}\n.wc-sync-preview pre {\n  background: var(--soft);\n  padding: 10px;\n  margin-top: 8px;\n  font-size: 13px;\n}\n.wc-excerpt {\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n.wc-tags {\n  display: flex;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.wc-tags:empty {\n  display: none;\n}\n.wc-tags span {\n  padding: 3px 8px;\n  border-radius: 5px;\n  background: var(--soft);\n  font-size: 12px;\n}\n.wc-notice progress {\n  width: 100%;\n  height: 5px;\n  accent-color: var(--accent);\n}\n.wc-notice span {\n  overflow-wrap: anywhere;\n}\n.wc-root .wc-field-row select {\n  width: 100px;\n  flex: none;\n}\n.wc-root .wc-add-field {\n  border-style: dashed;\n  color: var(--accent);\n}\n.wc-root .wc-danger-link {\n  margin-right: auto;\n  color: var(--danger);\n}\n.wc-root .wc-invalid {\n  color: var(--danger);\n}\n.wc-groups {\n  display: flex;\n  gap: 6px;\n  flex-wrap: wrap;\n  max-height: 130px;\n  overflow: auto;\n}\n.wc-groups label,\n.wc-check {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  cursor: pointer;\n}\n.wc-groups label {\n  padding: 6px 10px;\n  border-radius: 7px;\n  background: var(--soft);\n  font-size: 13px;\n}\n.wc-groups label:has(:checked) {\n  color: var(--accent);\n  background: var(--tint);\n}\n.wc-root input[type='checkbox'] {\n  width: 15px;\n  height: 15px;\n  min-height: 0;\n  flex: none;\n  padding: 0;\n  margin: 0;\n  appearance: auto;\n  accent-color: var(--accent);\n}\n.wc-root .wc-field .wc-range .wc-actions {\n  margin: 0;\n}\n.wc-estimate {\n  display: grid;\n  gap: 5px;\n  background: var(--soft);\n  padding: 12px;\n  border-radius: 10px;\n}\n/* 为统计、模型和重试提示预留空间，短窗口滚动到底时不会因只剩一行加载文字而回弹。 */\n.wc-estimate[role='status'] {\n  min-height: 7.5em;\n  align-content: center;\n}\n.wc-web-list {\n  max-height: 175px;\n  overflow: auto;\n  border: 1px solid var(--line);\n  border-radius: 10px;\n}\n.wc-web-list > * {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  padding: 10px 12px;\n  font-size: 13px;\n}\n.wc-web-list > * + * {\n  border-top: 1px solid var(--line);\n}\n.wc-web-list label {\n  cursor: pointer;\n}\n.wc-web-list label:has(:checked) {\n  background: var(--tint);\n}\n.wc-web-list input[type='checkbox'] {\n  margin-top: 3px;\n}\n.wc-web-list span,\n.wc-web-list small {\n  display: block;\n  overflow-wrap: anywhere;\n}\n.wc-web-list small {\n  font-size: 12px;\n  font-weight: 400;\n  direction: ltr;\n  unicode-bidi: isolate;\n}\n.wc-source details {\n  margin-top: 8px;\n  font-size: 13px;\n}\n.wc-source summary {\n  cursor: pointer;\n  color: var(--accent);\n}\n.wc-web-status {\n  display: block;\n  margin-top: 2px;\n}\n.wc-root dialog.wc-drawer {\n  margin: 0 0 0 auto;\n  border-radius: 0;\n  width: min(480px, 100vw);\n  height: 100dvh;\n  max-height: 100dvh;\n}\n.wc-drawer .wc-modal-body {\n  flex: 1;\n}\n.wc-drawer h2 {\n  overflow-wrap: anywhere;\n}\n.wc-facts {\n  display: grid;\n  grid-template-columns: minmax(70px, 26%) 1fr;\n  margin: 0;\n  border-block: 1px solid var(--line);\n  padding: 16px 0;\n  gap: 12px;\n}\n.wc-facts dt {\n  color: var(--muted);\n}\n.wc-facts dd {\n  margin: 0;\n  white-space: pre-wrap;\n}\n.wc-source {\n  padding: 10px 12px;\n  border-radius: 6px;\n  background: var(--soft);\n}\n.wc-cited {\n  background: var(--tint);\n  border-left: 3px solid var(--accent);\n}\n/* 顶栏与筛选区分别吸顶，模型任务提示可随列表滚走。短窗口保留足够的阅读空间。 */\n.wc-top,\n.wc-filters {\n  position: sticky;\n  background: var(--bg);\n  isolation: isolate;\n  display: flow-root;\n}\n.wc-top {\n  top: 0;\n  z-index: 6;\n  padding-top: calc(var(--dsh-frame-top-clearance, 0px) + 20px);\n}\n.wc-top .wc-tabs {\n  margin-bottom: 0;\n}\n.wc-filters {\n  top: var(--wc-head, 0px);\n  z-index: 5;\n  padding: 16px 0 0;\n  border-bottom: 1px solid var(--line);\n}\n.wc-root .wc-filters .wc-search {\n  margin-bottom: 12px;\n}\n.wc-filters .wc-tools {\n  margin-bottom: 4px;\n}\n.wc-filters + .wc-pick {\n  border-top: 0;\n}\n.wc-top + .wc-notice,\n.wc-filters + .wc-notice {\n  margin: 12px 0 0;\n}\n.wc-root {\n  scroll-padding-top: calc(var(--wc-head, 0px) + var(--wc-filter-height, 0px) + 8px);\n  scroll-padding-bottom: 70px;\n}\n.wc-filters.wc-flow {\n  position: relative;\n  top: auto;\n}\n.wc-topics {\n  position: sticky;\n  top: var(--wc-head, 0px);\n  align-self: start;\n  max-height: calc(100dvh - var(--wc-head, 0px));\n  overflow: auto;\n  padding-top: 16px;\n}\n.wc-root .wc-grid {\n  max-height: max(200px, calc(100dvh - var(--wc-head, 0px) - var(--wc-filter-height, 0px) - 90px));\n}\n/* 原生选择菜单保留键盘操作；统一绘制箭头，给长标签和箭头分别预留空间。 */\n.wc-root :is(.wc-wrap, .wc-modal-body) select {\n  appearance: none;\n  -webkit-appearance: none;\n  padding-right: 34px;\n  text-overflow: ellipsis;\n  background-image:\n    linear-gradient(45deg, transparent 43%, var(--muted) 44% 62%, transparent 63%),\n    linear-gradient(135deg, transparent 43%, var(--muted) 44% 62%, transparent 63%);\n  background-position:\n    right 17px center,\n    right 12px center;\n  background-size: 6px 6px;\n  background-repeat: no-repeat;\n}\n/* 输入和操作按钮按内容自然换行，短窗口留出滚动区。 */\n.wc-root .wc-modal-body,\n.wc-root .wc-modal-head,\n.wc-root .wc-modal-foot {\n  padding-inline: clamp(12px, 4%, 22px);\n}\n.wc-root .wc-modal-foot,\n.wc-heading .wc-row {\n  gap: clamp(4px, 1.2%, 10px);\n}\n.wc-root .wc-modal-foot button,\n.wc-root .wc-modal-body .wc-bar button {\n  padding-inline: clamp(6px, 2.5%, 13px);\n}\n.wc-root .wc-modal-foot .wc-undo {\n  margin-right: auto;\n}\n.wc-root .wc-tools .wc-toggle {\n  margin-left: auto;\n}\n/* 引导沿用宿主主题，窄窗口下优先保留步骤和主操作。 */\n.wc-guide {\n  display: grid;\n  gap: 14px;\n  line-height: 1.75;\n}\n.wc-guide-progress {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.wc-guide-progress span {\n  flex: 1;\n  height: 4px;\n  border-radius: 4px;\n  background: var(--line);\n}\n.wc-guide-progress span[data-filled='true'] {\n  background: var(--accent);\n}\n.wc-guide-progress small {\n  margin-left: 8px;\n  font-variant-numeric: tabular-nums;\n}\n.wc-root .wc-guide h3 {\n  font-size: 18px;\n  line-height: 1.4;\n  flex-wrap: nowrap;\n}\n.wc-guide h3 svg {\n  color: var(--accent);\n}\n.wc-guide-example {\n  padding: 12px 15px;\n  background: var(--tint);\n  border-radius: 10px;\n}\n.wc-guide-skip {\n  margin-right: auto;\n}\n\n/* 附件卡片在消息、信息来源和窄抽屉中共用；操作区空间不足时自然换行。 */\n.wc-file-card,\n.wc-file-pages,\n.wc-file-nav {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n}\n.wc-file-card {\n  max-width: 520px;\n  margin-block: 8px 4px;\n  padding: 12px 14px;\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  background: var(--bg);\n}\n.wc-root .wc-file-main {\n  flex: 1 1 210px;\n  display: flex;\n  align-items: center;\n  justify-content: flex-start;\n  gap: 12px;\n  white-space: normal;\n  text-align: left;\n  padding: 0;\n  border: none;\n  background: none;\n  color: inherit;\n}\n.wc-root button.wc-file-main:hover {\n  color: var(--accent);\n  background: none;\n}\n.wc-file-type {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 44px;\n  height: 50px;\n  background: var(--tint);\n  color: var(--accent);\n  border-radius: 7px;\n  font-size: 11px;\n  font-weight: 700;\n}\n.wc-file-type[data-kind='pdf'] {\n  color: var(--danger);\n  background: color-mix(in srgb, var(--danger) 10%, var(--bg));\n}\n.wc-file-type[data-kind='xlsx'] {\n  color: #299969;\n  background: color-mix(in srgb, #299969 10%, var(--bg));\n}\n.wc-file-name {\n  display: grid;\n  gap: 3px;\n  overflow-wrap: anywhere;\n}\n.wc-file-name strong {\n  font-weight: 600;\n}\n.wc-file-pages {\n  color: var(--muted);\n  font-size: 13px;\n}\n.wc-file-nav {\n  gap: 6px;\n  font-variant-numeric: tabular-nums;\n}\n.wc-file-nav:first-child {\n  margin-right: auto;\n}\n.wc-file-view {\n  overflow: auto;\n  max-height: calc(100dvh - 205px);\n  min-height: 120px;\n  background: var(--soft);\n  border-radius: 8px;\n  overscroll-behavior: contain;\n}\n.wc-file-view :is(img, video, audio) {\n  display: block;\n  max-width: none;\n  margin: auto;\n}\n.wc-file-view :is(video, audio, img:not([style])) {\n  max-width: 100%;\n}\n.wc-file-view pre,\n.wc-file-view details {\n  padding: 16px;\n}\n.wc-file-view summary {\n  cursor: pointer;\n  color: var(--accent);\n}\n.wc-root .wc-image-dialog .wc-modal-head h2 {\n  flex: 1;\n  overflow-wrap: anywhere;\n  word-break: break-word;\n}\n.wc-root .wc-image-dialog .wc-modal-head h2 svg {\n  flex: none;\n}\n";

  // client/guide.mjs
  var steps = [
    ["guideSave", "file"],
    ["guideGroup", "upload"],
    ["guideTopic", "ai"],
    ["guideResult", "library"]
  ];
  function Guide({ t, request, fail, finish }) {
    const [step2, change] = useState(0);
    const [busy, lock] = useState(false);
    const pending = useRef(false);
    const [key, symbol] = steps[step2];
    const last = step2 === steps.length - 1;
    async function leave(start = false) {
      if (pending.current) return;
      pending.current = true;
      lock(true);
      try {
        await request({ action: "dismissGuide" });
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
        "button",
        { className: "wc-quiet wc-guide-skip", disabled: busy, onClick: () => leave() },
        t(last ? "guideDone" : "guideSkip")
      ),
      step2 > 0 && h("button", { disabled: busy, onClick: () => change(step2 - 1) }, t("guideBack")),
      h(
        "button",
        { className: "wc-primary", disabled: busy, onClick: () => last ? leave(true) : change(step2 + 1) },
        t(last ? "guideImport" : "guideNext")
      )
    );
    return h(
      Dialog,
      { t, title: t("guide"), symbol: "guide", locked: busy, onClose: () => leave(), footer },
      h(
        "div",
        { className: "wc-guide", "aria-live": "polite", "aria-atomic": true },
        h(
          "div",
          { className: "wc-guide-progress" },
          steps.map(([name], i) => h("span", { key: name, "data-filled": i <= step2 })),
          h("small", null, `${step2 + 1} / ${steps.length}`)
        ),
        h("h3", { className: "wc-row" }, icon(symbol, 22), t(key)),
        h("p", null, t(key + "Text")),
        h("p", { className: "wc-guide-example" }, t(key + "Example"))
      )
    );
  }

  // client/page.mjs
  function createPage({ subscribe, snapshot, t, count, request }) {
    function Page() {
      React.useSyncExternalStore(subscribe, snapshot, snapshot);
      const [categories, setCategories] = useState(null);
      const presets = datePresets();
      const [filter, setFilter] = useState(() => ({ category: null, keyword: "", limit: 50, ...presets.month }));
      const [dates, setDates] = useState(() => ({ startDate: filter.startDate, endDate: filter.endDate }));
      const [keyword, setKeyword] = useState("");
      const [result, setResult] = useState({ items: [], page: 1, total: 0 });
      const [selectedMessages, setSelectedMessages] = useState([]);
      const selectPageRef = useRef(null);
      const [loading, setLoading] = useState(true);
      const [dialog, setDialog] = useState(null);
      const [removing, setRemoving] = useState(false);
      const [notice, setNotice] = useState(null);
      const [error, fail] = useState("");
      const revision = useRef(0);
      const scroller = useRef(null);
      const selectedOnPage = result.items.filter((item) => selectedMessages.includes(item.id)).length;
      const allOnPageSelected = result.items.length > 0 && selectedOnPage === result.items.length;
      useEffect(() => {
        if (selectPageRef.current) selectPageRef.current.indeterminate = selectedOnPage > 0 && !allOnPageSelected;
      }, [selectedOnPage, allOnPageSelected]);
      async function load(criteria, page = 1, refresh = false, keepPosition = false) {
        const token = ++revision.current;
        let showGuide = false;
        setLoading(true);
        setSelectedMessages([]);
        setFilter(criteria);
        try {
          if (refresh) {
            const status = await request({ action: "status" });
            if (token !== revision.current) return;
            setCategories(status.categories);
            if (criteria.category && !status.categories.some((group) => group.id === criteria.category)) {
              criteria = { ...criteria, category: null, batch: null };
              setFilter(criteria);
              setNotice(null);
              page = 1;
            }
            overview();
            showGuide = status.showGuide && categories === null;
          }
          const data = await request({
            action: "query",
            ...criteria,
            page,
            startDate: criteria.startDate || null,
            endDate: criteria.endDate || null
          });
          if (token !== revision.current) return;
          setResult(data);
          if (showGuide) setDialog((current) => current ?? { guide: true });
          if ((!keepPosition || data.page !== page) && scroller.current) scroller.current.scrollTop = 0;
        } catch (problem) {
          if (token === revision.current) {
            setResult({ items: [], page: 1, total: 0 });
            if (problem.message === t("old")) setCategories(null);
            fail(problem.message);
          }
        } finally {
          if (token === revision.current) setLoading(false);
        }
      }
      useEffect(() => {
        load(filter, 1, true);
        return () => {
          revision.current++;
          overviewToken.current++;
        };
      }, []);
      const close = () => setDialog(null);
      const categoryCreated = (saved2) => setCategories((old) => [saved2, ...old]);
      const categoryChanged = () => load(filter, result.page, true, true);
      const search = (category, value, range = dates) => {
        if (!!range.startDate !== !!range.endDate) return fail(t("incomplete"));
        if (range.startDate > range.endDate) return fail(t("reversed"));
        setDates(range);
        setKeyword(value);
        setNotice(null);
        load({ category, keyword: value.trim(), limit: filter.limit, ...range });
      };
      const editDate = (range) => {
        setDates(range);
        if (!dateError(range)) search(filter.category, keyword, range);
      };
      const imported = (info, category) => {
        close();
        setNotice(info);
        setKeyword("");
        if (info.warning) fail(info.warning);
        setDates({ startDate: filter.startDate, endDate: filter.endDate });
        load({ ...filter, category, keyword: "", batch: null }, 1, true);
      };
      const toggleBatch = () => {
        setDates(allDates);
        setKeyword("");
        load({ ...filter, ...allDates, keyword: "", batch: filter.batch ? null : notice.batch });
      };
      const removeSelected = dialog?.removeSelected;
      const confirmRemoveSelected = async () => {
        if (!removeSelected?.length || removing) return;
        setRemoving(true);
        try {
          const updated = await request({ action: "deleteMessages", ids: removeSelected });
          setCategories(updated.categories);
          close();
          await load(filter, result.page, false, true);
        } catch (problem) {
          close();
          fail(problem.message);
        } finally {
          setRemoving(false);
        }
      };
      const toggleMessage = (id, checked) => setSelectedMessages(
        (current) => checked ? current.includes(id) ? current : [...current, id] : current.filter((item) => item !== id)
      );
      const togglePageSelection = (checked) => setSelectedMessages(checked ? result.items.map((item) => item.id) : []);
      const total = (categories || []).reduce((sum, c) => sum + c.count, 0);
      const filtered = total > 0 && !!(filter.keyword || filter.category || filter.startDate);
      const [inLibrary, setInLibrary] = useState(false);
      const [viewKey, setViewKey] = useState(0);
      const [topics, setTopics] = useState([]);
      const [chosen, choose] = useState(null);
      const [job, setJob] = useState(null);
      const [history, setHistory] = useState(null);
      const [issues, setIssues] = useState(null);
      const taskStats = (task) => [
        count("savedResults", task.found),
        task.total > task.done && count("outstanding", task.total - task.done),
        task.retries > 0 && count("retried", task.retries)
      ].filter(Boolean).join(" · ");
      const reported = useRef(null);
      useEffect(() => {
        if (!job || job.state === "running" || reported.current === job.id) return;
        reported.current = job.id;
        const errors = [...job.history || [], job].filter((j) => j.error);
        if (errors.length) setIssues(errors);
      }, [job]);
      const [webErrors, setWebErrors] = useState(null);
      const [webPages, setWebPages] = useState(null);
      const showPages = async () => {
        try {
          setWebPages((await request({ action: "jobPages", job: job.id })).pages);
        } catch (e) {
          fail(e.message);
        }
      };
      const [confirm, setConfirm] = useState(null);
      const active = topics.find((item) => item.id === chosen) || topics[0];
      usePinnedFilters(scroller, inLibrary, `${active?.id}-${viewKey}`);
      const running = job?.state === "running";
      const overviewToken = useRef(0);
      const overview = async () => {
        const token = ++overviewToken.current;
        try {
          const data = await request({ action: "overview" });
          if (token !== overviewToken.current) return;
          setTopics(data.topics);
          setJob(data.job);
        } catch (e) {
          if (token === overviewToken.current) fail(e.message);
        }
      };
      useEffect(() => {
        if (!running) return;
        let valid = true, timer;
        const poll = async () => {
          try {
            const data = await request({ action: "progress" });
            if (!valid) return;
            setJob(data.job);
            if (data.job?.state !== "running") {
              if (data.job?.state === "complete" && data.job.web?.failures.length)
                setWebErrors(data.job.web.failures);
              overview();
              return;
            }
            timer = setTimeout(poll, 1e3);
          } catch (e) {
            if (valid) {
              fail(e.message);
              setJob(null);
            }
          }
        };
        timer = setTimeout(poll, 450);
        return () => {
          valid = false;
          clearTimeout(timer);
        };
      }, [running, job?.id]);
      const showTab = (library, topic) => {
        if (topic) {
          choose(topic);
          setViewKey((n) => n + 1);
        }
        setInLibrary(library);
        if (scroller.current) scroller.current.scrollTop = 0;
        if (library) overview();
      };
      const jobAction = async (action) => {
        try {
          setJob((await request({ action, job: job.id })).job);
        } catch (e) {
          fail(e.message);
        }
      };
      const confirmDelete = async () => {
        if (removing) return;
        setRemoving(true);
        try {
          await request({
            action: confirm.info ? "deleteInfo" : "deleteTopic",
            topic: confirm.topic.id,
            info: confirm.info?.id
          });
          if (!confirm.info && job?.topic === confirm.topic.id) await jobAction("dismiss");
          setConfirm(null);
          close();
          overview();
        } catch (e) {
          fail(e.message);
        } finally {
          setRemoving(false);
        }
      };
      const addTopic = () => setDialog({ editor: true });
      const startExtraction = () => {
        if (!inLibrary && dateError(dates)) return fail(t(dateError(dates)));
        setDialog({ extract: true });
      };
      const options = { t, request, fail, onClose: close };
      const saved = () => {
        close();
        overview();
      };
      const toggle = async (info) => {
        try {
          const row = await request({
            action: "favorite",
            topic: info.topic,
            info: info.id,
            revision: info.revision,
            favorite: !info.favorite
          });
          setDialog((d) => d?.info?.id === info.id ? { ...d, info: { ...d.info, ...row } } : d);
          overview();
        } catch (e) {
          fail(e.message);
          overview();
        }
      };
      const libraryView = !active ? h(
        "div",
        { className: "wc-empty" },
        icon("library", 60),
        h("h2", null, t("emptyTopics")),
        h("small", null, t("topicsHint")),
        h("button", { className: "wc-primary", onClick: addTopic }, icon("plus"), t("createTopic"))
      ) : h(
        "div",
        { className: "wc-library" },
        // 专题栏独占一行时由外层限定吸顶范围，避免遮挡下方信息。
        h(
          "div",
          { className: "wc-topic-rail" },
          h(
            "aside",
            { className: "wc-topics" },
            h("h2", null, t("topics")),
            h(
              "div",
              { className: "wc-topic-list" },
              ...topics.map(
                (topic) => h(
                  "div",
                  { className: "wc-topic-row", key: topic.id },
                  h(
                    "button",
                    {
                      className: "wc-topic-select",
                      title: topic.name,
                      "aria-pressed": topic.id === active.id,
                      onClick: () => choose(topic.id)
                    },
                    h("span", null, topic.name),
                    h("small", null, topic.count)
                  ),
                  h(TopicActions, {
                    t,
                    topic,
                    running: running && job.topic === topic.id,
                    automatic: (item) => setDialog({ automatic: item }),
                    edit: (item) => setDialog({ editor: true, topic: item }),
                    remove: (item) => setConfirm({ topic: item })
                  })
                )
              )
            ),
            h("button", { className: "wc-add-topic", onClick: addTopic }, icon("plus"), t("addTopic"))
          )
        ),
        h(Information, {
          key: `${active.id}-${viewKey}`,
          t,
          count,
          request,
          fail,
          scroller,
          categories: categories || [],
          topic: active,
          refresh: topics,
          sync: (ids) => setDialog({ sync: ids, topic: active }),
          running,
          toggle,
          saved,
          open: (info, tags) => setDialog({ info, tags }),
          extractNow: startExtraction
        })
      );
      return h(
        "section",
        { className: "wc-root", ref: scroller, "aria-label": t("title") },
        h("style", null, styles_default),
        h(
          "div",
          { className: "wc-wrap" },
          h(
            "div",
            { className: "wc-top" },
            h(
              "header",
              { className: "wc-heading" },
              h(
                "div",
                { className: "wc-row" },
                h("h1", null, t("title")),
                categories && !inLibrary && h("small", null, count("records", total))
              ),
              h(
                "div",
                { className: "wc-row" },
                h(
                  "button",
                  {
                    className: "wc-quiet",
                    title: t("guide"),
                    "aria-label": t("guide"),
                    disabled: !categories || loading,
                    onClick: () => setDialog({ guide: true })
                  },
                  icon("guide", 18)
                ),
                h(
                  "button",
                  {
                    className: "wc-quiet",
                    "aria-label": t("refresh"),
                    title: t("refresh"),
                    disabled: loading,
                    onClick: () => load(filter, result.page, true)
                  },
                  icon("refresh", 18)
                ),
                inLibrary && h("button", { onClick: () => setDialog({ syncSettings: true }) }, t("syncSettings")),
                h(
                  "button",
                  {
                    className: inLibrary ? "wc-primary" : "wc-ai",
                    disabled: !categories || loading || running || !total,
                    onClick: startExtraction
                  },
                  icon("ai"),
                  t("extract")
                ),
                !inLibrary && h(
                  "button",
                  {
                    className: "wc-primary",
                    disabled: !categories || loading,
                    onClick: () => setDialog({ import: true })
                  },
                  icon("upload"),
                  t("add")
                )
              )
            ),
            h(
              "div",
              { className: "wc-tabs", role: "tablist" },
              ...["chats", "library"].map(
                (name, index) => h(
                  "button",
                  {
                    key: name,
                    role: "tab",
                    "aria-selected": inLibrary === !!index,
                    onClick: () => showTab(!!index)
                  },
                  icon(index ? "library" : "chat"),
                  t(name)
                )
              )
            )
          ),
          job && h(
            "div",
            { className: "wc-notice wc-row", role: "status" },
            h(
              "span",
              { className: "wc-grow" },
              job.auto ? t("auto") + " · " : "",
              job.retrying ? count("retrying", job.retrying) : t(job.state),
              " · ",
              job.name,
              `  ${job.done} / ${job.total} · `,
              running ? count("found", job.found) : taskStats(job),
              job.files?.total > 0 && h("small", null, " · ", count("fileRead", `${job.files.read} / ${job.files.total}`)),
              job.web?.available > 0 && h(
                "small",
                { className: "wc-web-status" },
                job.web.total ? count("webRead", `${job.web.read} / ${job.web.total}`) : t("webSkipped"),
                job.state === "complete" && !job.found && job.web.read > 0 && " · " + t("webNone")
              )
            ),
            job.history?.length > 0 && h(
              "button",
              { className: "wc-link", onClick: () => setHistory(job.history) },
              t("queue"),
              ` (${job.history.length})`
            ),
            job.web?.failures.length > 0 && h(
              "button",
              { className: "wc-link", onClick: () => setWebErrors(job.web.failures) },
              count("webFailed", job.web.failures.length),
              " · ",
              t("webDetails")
            ),
            !running && job.web?.read > 0 && h("button", { className: "wc-link", onClick: showPages }, t("webPreview")),
            running ? h(
              "button",
              { className: "wc-link", onClick: () => jobAction("stop") },
              t(job.auto || job.queued ? "stopQueue" : "stop")
            ) : h(
              React.Fragment,
              null,
              job.found > 0 && h(
                "button",
                {
                  className: "wc-link",
                  onClick: () => {
                    showTab(true, job.topic);
                    jobAction("dismiss");
                  }
                },
                t("view")
              ),
              h(
                "button",
                { className: "wc-quiet", "aria-label": t("close"), onClick: () => jobAction("dismiss") },
                icon("close")
              )
            ),
            running && h("progress", { max: job.total, value: job.done })
          ),
          inLibrary ? libraryView : h(
            React.Fragment,
            null,
            h(
              "div",
              { className: "wc-filters" },
              h(
                "form",
                {
                  className: "wc-search",
                  onSubmit: (e) => {
                    e.preventDefault();
                    search(filter.category, keyword);
                  }
                },
                h(
                  "div",
                  { className: "wc-bar wc-category-filter" },
                  h(
                    "select",
                    {
                      "aria-label": t("all"),
                      value: filter.category || "",
                      disabled: !categories,
                      onChange: (e) => search(Number(e.target.value) || null, keyword)
                    },
                    h("option", { value: "" }, t("all")),
                    ...(categories || []).map(
                      (c) => h("option", { key: c.id, value: c.id }, `${c.name} (${c.count})`)
                    )
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      disabled: !categories || loading,
                      onClick: () => setDialog({ categories: true })
                    },
                    t("manageGroups")
                  )
                ),
                h(
                  "div",
                  { className: "wc-search-input" },
                  h(
                    "label",
                    null,
                    icon("search", 17),
                    h("input", {
                      type: "search",
                      maxLength: 500,
                      value: keyword,
                      "aria-label": t("placeholder"),
                      placeholder: t("placeholder"),
                      onChange: (e) => {
                        setKeyword(e.target.value);
                        if (!e.target.value && filter.keyword) search(filter.category, "");
                      }
                    })
                  ),
                  h("button", { disabled: !categories }, t("search"))
                ),
                h(Dates, { t, dates, onChange: editDate, disabled: !categories })
              )
            ),
            notice && h(
              "div",
              { className: "wc-notice wc-row", role: "status" },
              icon("check", 18),
              h(
                "span",
                { className: "wc-grow" },
                notice.duplicate ? t("duplicate") : count("added", notice.added),
                notice.skipped ? " · " + count("skipped", notice.skipped) : ""
              ),
              h(
                "button",
                { className: "wc-link", onClick: toggleBatch },
                t(filter.batch ? "showAll" : "thisBatch")
              )
            ),
            result.items.length > 0 && h(
              "div",
              { className: "wc-message-bulk-bar" },
              h(
                "label",
                { className: "wc-check" },
                h("input", {
                  ref: selectPageRef,
                  type: "checkbox",
                  checked: allOnPageSelected,
                  disabled: loading,
                  onChange: (event) => togglePageSelection(event.target.checked)
                }),
                t("selectPage")
              ),
              h("small", { className: "wc-sub" }, count("selectedMessages", selectedMessages.length)),
              h(
                "button",
                {
                  className: "wc-danger",
                  disabled: loading || removing || selectedMessages.length === 0,
                  onClick: () => setDialog({ removeSelected: [...selectedMessages] })
                },
                icon("trash"),
                t("remove")
              )
            ),
            h(Transcript, {
              t,
              request,
              items: result.items,
              filter,
              selected: selectedMessages,
              toggleSelection: toggleMessage,
              loading,
              open: (item) => setDialog({ photo: item })
            }),
            !result.items.length ? loading ? h("div", { className: "wc-center", role: "status" }, t("loading")) : h(
              "div",
              { className: "wc-empty" },
              icon("chat", 60),
              h("h2", null, t(filtered ? "noMatch" : "empty")),
              filtered ? h(
                "button",
                { className: "wc-link", onClick: () => search(null, "", allDates) },
                t("clear")
              ) : h("small", null, t("emptyHint"))
            ) : h(Pagination, {
              t,
              count,
              result,
              limit: filter.limit,
              loading,
              change: (page, limit = filter.limit) => load({ ...filter, limit }, page)
            })
          )
        ),
        dialog?.categories && categories && h(CategoryManager, { ...options, count, categories, created: categoryCreated, changed: categoryChanged }),
        dialog?.editor && h(TopicEditor, {
          ...options,
          topic: dialog.topic,
          saved: (id) => {
            close();
            if (!dialog.topic) choose(id);
            overview();
          }
        }),
        dialog?.extract && h(ExtractDialog, {
          ...options,
          count,
          topics,
          active: active?.id,
          categories,
          filter: inLibrary ? { ...presets.month, category: null, keyword: "", chooseGroups: true } : filter,
          created: (id) => {
            choose(id);
            overview();
          },
          started: (task) => {
            close();
            setJob(task);
          }
        }),
        dialog?.syncSettings && h(SyncSettings, { ...options, saved: close }),
        dialog?.sync && h(SyncDialog, { ...options, topic: dialog.topic, ids: dialog.sync }),
        history && h(
          Dialog,
          { t, title: t("queue"), symbol: "ai", onClose: () => setHistory(null) },
          history.map(
            (j, i) => h("p", { key: i }, j.name, " · ", t(j.state), " · ", taskStats(j), j.error && " · " + j.error)
          )
        ),
        dialog?.automatic && h(Automatic, { ...options, topic: dialog.automatic, categories: categories || [], saved }),
        dialog?.info && h(Details, {
          ...options,
          info: dialog.info,
          toggle,
          count,
          edit: () => setDialog({ ...dialog, editing: true }),
          sync: () => setDialog({ sync: [dialog.info.id], topic: active }),
          remove: () => setConfirm({ topic: active, info: dialog.info })
        }),
        dialog?.editing && h(InfoEditor, {
          ...options,
          info: dialog.info,
          available: dialog.tags,
          onClose: () => setDialog({ ...dialog, editing: false }),
          saved: (info) => {
            setDialog({ ...dialog, info, editing: false });
            overview();
          }
        }),
        confirm && h(
          Dialog,
          {
            t,
            title: t(confirm.info ? "deleteInfo" : "deleteTopic"),
            symbol: "alert",
            locked: removing,
            onClose: () => setConfirm(null),
            footer: h(
              React.Fragment,
              null,
              h("button", { disabled: removing, onClick: () => setConfirm(null) }, t("cancel")),
              h(
                "button",
                { className: "wc-danger", disabled: removing, onClick: confirmDelete },
                t(removing ? "removing" : "confirmRemove")
              )
            )
          },
          h("strong", null, confirm.info?.title || confirm.topic.name),
          h("p", null, t(confirm.info ? "deleteInfoHint" : "deleteTopicHint"))
        ),
        dialog?.guide && h(Guide, {
          t,
          request,
          fail,
          finish: (start) => {
            if (start) showTab(false);
            setDialog(start ? { import: true } : null);
          }
        }),
        dialog?.import && h(ImportDialog, {
          t,
          categories,
          topics,
          request,
          onClose: close,
          fail,
          imported,
          created: categoryCreated
        }),
        dialog?.photo && h(
          Dialog,
          {
            t,
            wide: true,
            title: t("image"),
            symbol: "chat",
            onClose: close,
            footer: h("button", { className: "wc-primary", onClick: close }, t("close"))
          },
          h(Photo, { row: dialog.photo, t, request })
        ),
        removeSelected && h(
          Dialog,
          {
            t,
            title: count("removeSelectedTitle", removeSelected.length),
            symbol: "alert",
            onClose: close,
            locked: removing,
            footer: h(
              React.Fragment,
              null,
              h("button", { onClick: close, disabled: removing }, t("cancel")),
              h(
                "button",
                { className: "wc-danger", onClick: confirmRemoveSelected, disabled: removing },
                t(removing ? "removing" : "confirmRemove")
              )
            )
          },
          h("p", null, t("removeSelectedHint")),
          h("p", { className: "wc-sub" }, count("selectedMessages", removeSelected.length))
        ),
        webPages && h(
          Dialog,
          {
            t,
            title: t("webPreview"),
            symbol: "file",
            onClose: () => setWebPages(null),
            footer: h("button", { onClick: () => setWebPages(null) }, t("close"))
          },
          h(
            "div",
            { className: "wc-fields" },
            !webPages.length ? t("webEmpty") : webPages.map(
              (page) => h(
                "div",
                { className: "wc-field", key: page.url },
                h("strong", null, new URL(page.url).hostname),
                h("small", null, page.url),
                h("pre", null, page.text)
              )
            )
          )
        ),
        webErrors && h(
          Dialog,
          {
            t,
            title: count("webFailed", webErrors.length),
            symbol: "alert",
            onClose: () => setWebErrors(null),
            footer: h("button", { className: "wc-primary", onClick: () => setWebErrors(null) }, t("ok"))
          },
          h(
            "div",
            { className: "wc-field" },
            webErrors.map(({ host, reason }, i) => h("p", { key: i }, h("strong", null, host), " · ", reason)),
            h("small", null, t("webRetry"))
          )
        ),
        issues && h(
          Dialog,
          {
            t,
            title: t("taskIssue"),
            symbol: "alert",
            onClose: () => setIssues(null),
            footer: h("button", { className: "wc-primary", onClick: () => setIssues(null) }, t("ok"))
          },
          issues.map(
            (task, index) => h(
              "div",
              { key: index, className: "wc-field" },
              h("strong", null, task.name, " · ", t(task.state)),
              h("p", null, taskStats(task)),
              h("p", null, task.error),
              task.total > task.done && h(
                "small",
                null,
                t(task.redo ? "resumeRedo" : "resumeTask"),
                (task.hasLinks || !!task.web?.total) && t("resumeLinks")
              ),
              task.found > 0 && h(
                "button",
                {
                  className: "wc-link",
                  onClick: () => {
                    setIssues(null);
                    showTab(true, task.topic);
                  }
                },
                t("view")
              )
            )
          )
        ),
        error && h(
          Dialog,
          {
            t,
            title: t("error"),
            symbol: "alert",
            onClose: () => fail(""),
            footer: h("button", { className: "wc-primary", onClick: () => fail("") }, t("ok"))
          },
          h("p", null, error)
        )
      );
    }
    return Page;
  }

  // client/main.mjs
  var main_default = {
    inject: ["slots", "locale"],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register("chatSift", { zh: dictionary(0), en: dictionary(1) }));
      const t = ctx.locale.bind("chatSift");
      const subscribe = (listener) => ctx.locale.subscribe(listener);
      const snapshot = () => ctx.locale.getSnapshot();
      const count = (key, n) => t(key).replace("{n}", n);
      const Page = createPage({ subscribe, snapshot, t, count, request: createRequest(t) });
      ctx.slots.inject(
        "sidebar.panellist",
        () => ctx.slots.register(
          { name: "sidebar.panellist", id: "dsh-chatsift", label: () => t("title"), order: 70 },
          Icon
        )
      );
      ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: "dsh-chatsift" }, Page));
    }
  };
  return __toCommonJS(main_exports);
})();
return panel.default; }});
