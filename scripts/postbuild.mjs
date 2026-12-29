import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

// Astro 的 build.format: 'file' 会把 src/pages/blog/index.astro 输出为 dist/blog.html。
// 额外生成 dist/blog/index.html，让原站的 /blog/ 链接继续可用。
if (existsSync('dist/blog.html')) {
  mkdirSync('dist/blog', { recursive: true });
  copyFileSync('dist/blog.html', 'dist/blog/index.html');
}
