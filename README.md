# Junyao. 静态博客（Astro）

由 Typecho 主题 `blog/mulk` 复刻而来，现使用 Danny 风格静态主题（Geist 字体、底部胶囊导航）。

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
| `/` | 首页：Junyao 锁屏字标与介绍 |
| `/blog.html` | 主页：文章列表（已读标记）、动态简览、书架封面与页脚备案 |
| `/archive/`、`/archive.html` | 归档：按年份分组，日期在左 |
| `/<cid>.html` | 文章详情（无评论、无点赞、无随机推荐） |
| `/x.html` | 动态（本地 `src/data/moments.md` 驱动，聊天气泡 + 显示更多） |
| `/read.html` | 读书（书籍封面卡片 + 笔记划线，数据在 `src/data/reading.json`） |
| `/about.html` | 关于 |
| `/friend.html` | 友链（头像直接引用各博主线上链接）与「我的信息」 |
| `/guestbook.html` | 留言（暂为空白） |
| `/map.html` | 足迹地球（仅保留功能页，导航中无入口） |
| `/404.html` | 404 |

底部为黑色胶囊形浮动导航，展开后含 More 子面板（Friends / Guestbook / Moments / Articles / Books / Map / Email），全站内容宽度 500px，浅色模式。

已移除：暗黑模式、评论、旧主题残留样式与脚本、涂鸦/物品/相册、首页访客编号、随机文章推荐、点赞与通知铃铛。

## 内容更新

- **写文章**：在 `src/content/posts/` 新建 `<cid>.md`，front-matter 需含 `cid`、`title`、`date`、`views`、`slug`；文件名即 URL（如 `86.md` → `/86.html`）。图片放在 `public/usr/uploads/`，正文引用 `/usr/uploads/...`。
- **同步微信读书**：`.github/workflows/sync-weread.yml` 每 30 分钟运行 `scripts/sync-weread.mjs`，通过微信读书官方 Skill 拉取书架进度、划线、想法写入 `src/data/reading.json`，内容有变化时自动提交并触发部署。需在 GitHub 仓库 Settings → Secrets and variables → Actions 添加 Secret `WEREAD_API_KEY`（在 https://weread.qq.com/r/weread-skills 获取）；也支持环境变量 `WEREAD_SHOW_SECRET=1`（显示私密阅读）、`WEREAD_SHELF_LIMIT`、`WEREAD_NOTE_BOOK_LIMIT`、`WEREAD_QUOTES_PER_BOOK` 调整展示数量。
- **发动态**：只改 `src/data/moments.md` 这一个文件，在顶部按格式加一条，改完重新构建即可：
  ```text
  ## 2026-12-30 21:40
  今天写了点什么
  ![](https://photo.mulk.cn/photos/xxx.jpg)
  ```
  日期用北京时间（`YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm`），正文可多行，图片单独一行写外部图片链接（动态图片不存本地）；`#`、`>` 开头的行是说明，不会显示。越新的放越上面，页面首屏显示 10 条，点「显示更多」再出 10 条。
  解析在 `src/data/moments.ts`（构建时读文件）。
- **从 Typecho 备份重新导出**：
  ```bash
  python3 scripts/export-typecho.py /path/to/backup.sql
  php scripts/export-theme-data.php /path/to/blog/mulk
  ```
  前者生成文章 Markdown；后者生成足迹 JSON。
- **站点信息**：`src/consts.ts`（标题、描述、备案号、邮箱、文章列表每页篇数）。
- **主题资源**：`public/theme/`（`css/danny.css` 全局样式、`css/danny-post.css` 文章样式、`js/danny-menu.js` 胶囊菜单、`js/last-read.js` 已读记录；`css/pages/map.css`、`css/pages/404.css`、`assets/footprint/globe.js` 仅地图与 404 使用；`fonts/GeistVF.woff2` 字体、`reading/book-*.jpg` 书籍封面）。

## 静态化说明

- 阅读量为导出时的静态快照，不再递增。
