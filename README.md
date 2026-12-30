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
| `/` | 首页：Hero、Listening to、简介、文章时间线 |
| `/blog/`、`/blog.html` | 文章列表、热力图、最近文章 |
| `/<cid>.html` | 文章详情（14 篇真实文章，无评论、无点赞、无随机推荐） |
| `/about.html` | 关于 |
| `/map.html` | 足迹地球（仅保留功能页，导航中无入口） |
| `/404.html` | 404 |

侧边栏为左侧固定文字导航（`zhuo.re` 风格）：站点名 + 文章总数 +「首页 / 文章 / 关于 / 友链」，顶部横条已移除；友链外链至 `https://mulk.cn/friend.html`。

已取消并删除相关代码：评论、留言页 `/message.html`、动态页 `/x.html`、链接页 `/friend.html`、读书页 `/read.html` 与首页书架、涂鸦页 `/graffiti.html`、物品页 `/item.html`、相册站 `photo.mulk.cn` 迁移；首页访客编号、时间线元信息、随机文章推荐、文章点赞均已移除。

## 内容更新

- **写文章**：在 `src/content/posts/` 新建 `<cid>.md`，front-matter 需含 `cid`、`title`、`date`、`views`、`slug`；文件名即 URL（如 `86.md` → `/86.html`）。图片放在 `public/usr/uploads/`，正文引用 `/usr/uploads/...`。
- **从 Typecho 备份重新导出**：
  ```bash
  python3 scripts/export-typecho.py /path/to/laomuzhu.sql
  php scripts/export-theme-data.php /path/to/blog/mulk
  ```
  前者生成文章 Markdown；后者生成足迹 JSON。
- **站点信息**：`src/consts.ts`（标题、邮箱、备案号、导航、首页歌曲）。
- **主题样式**：`public/theme/`（直接复制自原主题，页面内联样式抽到 `public/theme/css/pages/`；文章正文字号在 `public/theme/css/post.css` 中调为 14px）。

## 静态化说明

- 阅读量为导出时的静态快照，不再递增。
- 首页歌曲为静态轮换列表，点击跳转网易云音乐。
