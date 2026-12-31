# Junyao. 静态博客（Astro）

由 Typecho 主题 `blog/mulk` 复刻而来，沿用原有 CSS/JS 与视觉样式。

## 运行

需要 Node.js >= 22.23.4：

```bash
npm install
npm run dev      # 本地开发预览
npm run build    # 生成 dist/ 静态文件
npm run preview  # 预览构建结果
```

## 页面与 URL

与原站永久链接一致（`astro.config.mjs` 使用 `build.format: 'file'`）：

| 路径 | 内容 |
|---|---|
| `/` | 首页：复古电脑介绍、文章列表 |
| `/archive/`、`/archive.html` | 文章列表、热力图、最近文章 |
| `/<cid>.html` | 文章详情（无评论、无点赞、无随机推荐） |
| `/x.html` | 动态（本地 `src/data/moments.md` 驱动，聊天气泡 + 显示更多） |
| `/read.html` | 读书（微信读书书架 + 笔记划线，数据在 `src/data/reading.json`，首页文章下方显示书架） |
| `/about.html` | 关于 |
| `/friend.html` | 友链 |
| `/map.html` | 足迹地球（仅保留功能页，导航中无入口） |
| `/404.html` | 404 |

顶部为站点名 +「首页 / 文章 / 动态 / 关于 / 友链」横向导航，底部为备案与版权，全站内容宽度 640px。

已取消并删除相关代码：评论、留言页 `/message.html`、读书页 `/read.html` 与首页书架、涂鸦页 `/graffiti.html`、物品页 `/item.html`、相册站 `photo.mulk.cn` 迁移；首页访客编号、时间线元信息、随机文章推荐、文章与动态点赞、通知铃铛均已移除（读书页 `/read.html` 已按原站布局重新接入）。

## 内容更新

- **写文章**：在 `src/content/posts/` 新建 `<cid>.md`，front-matter 需含 `cid`、`title`、`date`、`views`、`slug`；文件名即 URL（如 `86.md` → `/86.html`）。图片放在 `public/usr/uploads/`，正文引用 `/usr/uploads/...`。
- **同步微信读书**：`.github/workflows/sync-weread.yml` 每 30 分钟运行 `scripts/sync-weread.mjs`，通过微信读书官方 Skill 拉取书架进度、划线、想法写入 `src/data/reading.json`，内容有变化时自动提交并触发部署。需在 GitHub 仓库 Settings → Secrets and variables → Actions 添加 Secret `WEREAD_API_KEY`（在 https://weread.qq.com/r/weread-skills 获取）；也支持环境变量 `WEREAD_SHOW_SECRET=1`（显示私密阅读）、`WEREAD_SHELF_LIMIT`、`WEREAD_NOTE_BOOK_LIMIT`、`WEREAD_QUOTES_PER_BOOK` 调整展示数量。
- **发动态**：只改 `src/data/moments.md` 这一个文件，在顶部按格式加一条，改完重新构建即可，不再从任何网站抓取：
  ```text
  ## 2026-12-30 21:40
  今天写了点什么
  ![](/images/xxx.jpg)
  ```
  日期用北京时间（`YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm`），正文可多行，图片单独一行写 `![](地址)` 或图片网址；`#`、`>` 开头的行是说明，不会显示。越新的放越上面，页面首屏显示 10 条，点「显示更多」再出 10 条。
  解析在 `src/data/moments.ts`（构建时读文件）。
- **从 Typecho 备份重新导出**：
  ```bash
  python3 scripts/export-typecho.py /path/to/backup.sql
  php scripts/export-theme-data.php /path/to/blog/mulk
  ```
  前者生成文章 Markdown；后者生成足迹 JSON。
- **站点信息**：`src/consts.ts`（标题、备案号、首页与文章列表篇数、首页歌曲）。
- **主题样式**：`public/theme/`（直接复制自原主题，页面内联样式抽到 `public/theme/css/pages/`；文章正文字号在 `public/theme/css/post.css` 中调为 14px）。

## 静态化说明

- 阅读量为导出时的静态快照，不再递增。
- 首页歌曲为静态轮换列表，点击跳转网易云音乐。
