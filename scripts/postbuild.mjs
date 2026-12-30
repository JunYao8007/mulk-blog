import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'acorn';

// Astro 的 build.format: 'file' 会把 src/pages/archive/index.astro 输出为 dist/archive.html。
// 额外生成 dist/archive/index.html，让 /archive/ 与 /archive 都可访问。
if (existsSync('dist/archive.html')) {
  mkdirSync('dist/archive', { recursive: true });
  copyFileSync('dist/archive.html', 'dist/archive/index.html');
}

/** 用 acorn 精确定位 JS 注释区间，避免误伤字符串或正则里的 // */
function stripJsComments(code) {
  const comments = [];
  const opts = { ecmaVersion: 'latest', onComment: comments, allowReturnOutsideFunction: true };
  try {
    parse(code, { ...opts, sourceType: 'script' });
  } catch {
    comments.length = 0;
    try {
      parse(code, { ...opts, sourceType: 'module' });
    } catch {
      return code;
    }
  }
  let out = code;
  for (const c of comments.sort((a, b) => b.start - a.start)) {
    out = out.slice(0, c.start) + (c.type === 'Line' ? '' : ' ') + out.slice(c.end);
  }
  return out;
}

/** 去掉 CSS 注释，跳过字符串字面量 */
function stripCssComments(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  while (i < n) {
    const ch = code[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      out += ch;
      i++;
      while (i < n) {
        const c = code[i];
        out += c;
        i++;
        if (c === '\\' && i < n) {
          out += code[i];
          i++;
          continue;
        }
        if (c === quote) break;
      }
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2);
      i = end === -1 ? n : end + 2;
      out += ' ';
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path);
    } else if (entry.name.endsWith('.css') || entry.name.endsWith('.js') || entry.name.endsWith('.html')) {
      const src = readFileSync(path, 'utf8');
      let out = src;
      if (path.endsWith('.css')) out = stripCssComments(out);
      else if (path.endsWith('.js')) out = stripJsComments(out);
      out = out.replace(/<!--[\s\S]*?-->/g, '');
      if (out !== src) writeFileSync(path, out, 'utf8');
    }
  }
}

walk('dist');
