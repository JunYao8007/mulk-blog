/**
 * 从原站动态的 RSS 同步最新动态到 src/data/moments.json
 * 数据源：https://mulk.cn/feed/x.html（原站 https://mulk.cn/x.html 的 RSS）
 * 用法：node scripts/sync-moments.mjs
 * 网络失败时保留已有数据，不中断构建。
 */
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'src/data/moments.json');
const FEED_URL = 'https://mulk.cn/feed/x.html';
const SOURCE_URL = 'https://mulk.cn/x.html';
const LIMIT = 10;

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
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

function parseFeed(xml) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const out = [];
  for (const raw of items.slice(0, LIMIT)) {
    const descRaw = raw.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? '';
    const desc = decodeEntities(descRaw);
    const pubDate = decodeEntities(raw.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? '');
    const link = decodeEntities(raw.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '');
    const ts = Date.parse(pubDate);
    if (!Number.isFinite(ts)) continue;

    // 提取 markdown 图片，并把正文中的图片标记去掉
    const images = [...desc.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)]
      .map((m) => m[1].trim())
      .filter(Boolean);
    const text = stripTags(desc.replace(/!\[[^\]]*\]\([^)]+\)/g, ' '));
    if (!text && images.length === 0) continue;

    out.push({
      text,
      images,
      date: new Date(ts).toISOString(),
      url: link || SOURCE_URL,
    });
  }
  return out;
}

async function main() {
  let items = [];
  try {
    const res = await fetch(FEED_URL, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; mulk-blog-sync/1.0)' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items = parseFeed(decodeEntities(await res.text()));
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
