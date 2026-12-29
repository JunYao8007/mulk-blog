import { defineConfig } from 'astro/config';
import remarkBreaks from 'remark-breaks';

export default defineConfig({
  site: 'https://blog.mulk.cn',
  output: 'static',
  // Typecho 的 Markdown 把单换行渲染为 <br>，这里保持一致
  markdown: {
    remarkPlugins: [remarkBreaks],
  },
  build: {
    // 输出 /85.html、/item.html 等文件，与 Typecho 原永久链接保持一致
    format: 'file',
  },
});
