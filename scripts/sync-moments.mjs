/**
 * 从原站动态页同步全部动态到 src/data/moments.json
 * 数据源：https://mulk.cn/x.html（按分页链接逐页抓取）
 * 用法：node scripts/sync-moments.mjs
 * 网络失败时保留已有数据，不中断构建；内容无变化时不改写文件。
 */
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'src/data/moments.json');
const SOURCE_URL = 'https://mulk.cn/x.html';
const MAX_PAGES = 30;

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(s) {
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parsePage(html) {
  const items = [];
  const re = /<li id="comment-(\d+)"[^>]*>([\s\S]*?)<\/li>/g;
  for (const m of html.matchAll(re)) {
    const id = m[1];
    const raw = m[2];
    const datetime = decodeEntities(raw.match(/<time class="c-time" datetime="([^"]+)"/)?.[1] ?? '');
    const ts = Date.parse(datetime);
    if (!Number.isFinite(ts)) continue;

    const content = raw.match(/<div class="c-content">([\s\S]*?)<\/div>/)?.[1] ?? '';
    const images = [...content.matchAll(/<img[^>]+src="([^"]+)"/g)]
      .map((x) => decodeEntities(x[1]).trim())
      .filter(Boolean);
    const text = stripTags(decodeEntities(content.replace(/<img[^>]*>/g, ' ')));
    if (!text && images.length === 0) continue;

    items.push({
      text,
      images,
      date: new Date(ts).toISOString(),
      url: `${SOURCE_URL}#comment-${id}`,
    });
  }

  const next = html.match(/<a class="pg-btn" href="([^"]*comment-page-\d+[^"]*)"[^>]*>下一页<\/a>/)?.[1] ?? '';
  return { items, next: next ? decodeEntities(next) : '' };
}

async function fetchAll() {
  const items = [];
  const seen = new Set();
  let url = SOURCE_URL;

  for (let page = 0; page < MAX_PAGES && url && !seen.has(url); page++) {
    seen.add(url);
    const res = await fetch(url, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; mulk-blog-sync/1.0)' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} @ ${url}`);
    const parsed = parsePage(await res.text());
    items.push(...parsed.items);
    url = parsed.next;
  }
  items.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return items;
}

async function main() {
  let items = [];
  try {
    items = await fetchAll();
    if (items.length === 0) throw new Error('未解析到动态');
  } catch (err) {
    console.warn(`[sync-moments] 拉取失败，保留现有数据: ${err.message}`);
    try {
      const cur = JSON.parse(await readFile(OUT, 'utf8'));
      if (Array.isArray(cur.items) && cur.items.length) {
        console.log(`[sync-moments] 现有 ${cur.items.length} 条动态`);
        return;
      }
    } catch {}
    items = [];
  }

  // 内容与现有文件一致时不改写，避免定时任务产生无意义提交
  try {
    const cur = JSON.parse(await readFile(OUT, 'utf8'));
    if (JSON.stringify(cur.items) === JSON.stringify(items)) {
      console.log(`[sync-moments] 动态无变化（${items.length} 条）`);
      return;
    }
  } catch {}

  const data = {
    source: SOURCE_URL,
    syncedAt: new Date().toISOString(),
    items,
  };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`[sync-moments] 已同步 ${items.length} 条动态 -> ${OUT}`);
}

main();
