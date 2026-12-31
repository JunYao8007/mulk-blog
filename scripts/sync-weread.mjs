// 从微信读书官方 Agent Skill 拉取书架进度与笔记划线，写入 src/data/reading.json
// 文档：https://github.com/Tencent/WeChatReading
// 需要在环境变量中配置 WEREAD_API_KEY（获取地址：https://weread.qq.com/r/weread-skills）
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const API_KEY = (process.env.WEREAD_API_KEY || '').trim();
const GATEWAY = 'https://i.weread.qq.com/api/agent/gateway';
const SKILL_VERSION = '1.0.7';

const SHOW_SECRET = process.env.WEREAD_SHOW_SECRET === '1';
const SHELF_LIMIT = parseInt(process.env.WEREAD_SHELF_LIMIT || '0', 10) || 0;
const NOTE_BOOK_LIMIT = parseInt(process.env.WEREAD_NOTE_BOOK_LIMIT || '0', 10) || 0;
const QUOTES_PER_BOOK = parseInt(process.env.WEREAD_QUOTES_PER_BOOK || '0', 10) || 0;

const OUT = resolve(process.cwd(), 'src/data/reading.json');

if (!API_KEY) {
  console.error('缺少环境变量 WEREAD_API_KEY，请先在 https://weread.qq.com/r/weread-skills 获取 API Key 并配置为仓库 Secret');
  process.exit(1);
}

async function api(apiName, params = {}) {
  const res = await fetch(GATEWAY, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      api_name: apiName,
      ...params,
      skill_version: SKILL_VERSION,
    }),
  });
  if (!res.ok) {
    throw new Error(`${apiName} HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json && typeof json === 'object' && json.errcode && json.errcode !== 0) {
    throw new Error(`${apiName} errcode=${json.errcode} ${json.errmsg || ''}`.trim());
  }
  if (json && json.data && typeof json.data === 'object' && !Array.isArray(json.data)) {
    return json.data;
  }
  return json;
}

function beijingNow() {
  const s = new Date(Date.now() + 8 * 3600 * 1000).toISOString();
  return `${s.slice(0, 10)} ${s.slice(11, 16)}`;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function fetchShelfBooks() {
  const shelf = await api('/shelf/sync');
  let books = Array.isArray(shelf.books) ? shelf.books.slice() : [];
  if (!SHOW_SECRET) books = books.filter((b) => b.secret !== 1);
  books.sort((a, b) => (b.readUpdateTime || 0) - (a.readUpdateTime || 0));
  if (SHELF_LIMIT > 0) books = books.slice(0, SHELF_LIMIT);

  return mapLimit(books, 4, async (b) => {
    const bookId = String(b.bookId);
    let progress = 0;
    let chapterUid = 0;
    let chapterOffset = 0;
    try {
      const pr = await api('/book/getprogress', { bookId });
      const pb = pr.book || pr;
      progress = Number(pb.progress) || 0;
      chapterUid = pb.chapterUid || 0;
      chapterOffset = pb.chapterOffset || 0;
    } catch (e) {
      console.warn(`读取进度失败 ${b.title}: ${e.message}`);
    }

    let totalChapters = 0;
    let currentChapter = 0;
    try {
      const ci = await api('/book/chapterinfo', { bookId });
      const chapters = Array.isArray(ci.chapters) ? ci.chapters : [];
      totalChapters = chapters.length;
      if (chapters.length) {
        const idx = chapters.findIndex((c) => c.chapterUid === chapterUid);
        if (progress >= 100) currentChapter = chapters.length;
        else if (idx >= 0) currentChapter = idx + 1;
        else currentChapter = chapterOffset > 0 ? 1 : 0;
      }
    } catch (e) {
      console.warn(`读取章节目录失败 ${b.title}: ${e.message}`);
    }

    const finished = progress >= 100 || b.finishReading === 1;
    if (finished && totalChapters) currentChapter = totalChapters;

    return {
      title: b.title || '',
      author: b.author || '',
      cover: b.cover || '',
      progress: Math.max(0, Math.min(100, Math.round(progress))),
      currentChapter,
      totalChapters,
      finished,
    };
  });
}

async function fetchNotebooks() {
  const all = [];
  let lastSort;
  for (let guard = 0; guard < 50; guard++) {
    const params = { count: 100 };
    if (lastSort !== undefined) params.lastSort = lastSort;
    const r = await api('/user/notebooks', params);
    const list = Array.isArray(r.books) ? r.books : [];
    all.push(...list);
    if (!r.hasMore || !list.length) break;
    const last = list[list.length - 1];
    if (last.sort === undefined || last.sort === lastSort) break;
    lastSort = last.sort;
  }
  return all;
}

async function fetchReviews(bookId) {
  const reviews = [];
  let synckey = 0;
  for (let guard = 0; guard < 50; guard++) {
    const params = { bookid: String(bookId), count: 100 };
    if (synckey) params.synckey = synckey;
    const r = await api('/review/list/mine', params);
    const list = Array.isArray(r.reviews) ? r.reviews : [];
    for (const item of list) reviews.push(item.review || item);
    if (!r.hasMore || !list.length) break;
    const next = r.synckey;
    if (!next || next === synckey) break;
    synckey = next;
  }
  return reviews;
}

async function fetchNotes() {
  let books = await fetchNotebooks();
  books = books.filter((b) => (Number(b.noteCount) || 0) + (Number(b.reviewCount) || 0) > 0);
  if (NOTE_BOOK_LIMIT > 0) books = books.slice(0, NOTE_BOOK_LIMIT);

  return mapLimit(books, 3, async (nb) => {
    const bookId = String(nb.bookId);
    const meta = nb.book || {};
    const title = meta.title || '';

    let updated = [];
    let chapters = [];
    try {
      const bl = await api('/book/bookmarklist', { bookId });
      updated = Array.isArray(bl.updated) ? bl.updated : [];
      chapters = Array.isArray(bl.chapters) ? bl.chapters : [];
    } catch (e) {
      console.warn(`读取划线失败 ${title}: ${e.message}`);
    }

    const chapterTitle = new Map();
    chapters.forEach((c) => {
      chapterTitle.set(c.chapterUid, c.title || '');
    });

    let reviews = [];
    try {
      reviews = await fetchReviews(bookId);
    } catch (e) {
      console.warn(`读取想法失败 ${title}: ${e.message}`);
    }

    const items = [];
    updated.forEach((u, i) => {
      const text = (u.markText || '').trim();
      if (!text) return;
      items.push({
        type: 'quote',
        text,
        chapter: chapterTitle.get(u.chapterUid) || u.chapterTitle || '',
        _t: Number(u.createTime) || 0,
        _o: i,
      });
    });
    reviews.forEach((rv) => {
      const text = (rv.content || '').trim();
      const quote = (rv.abstract || '').trim();
      if (!text && !quote) return;
      const chapTitle = rv.chapterName || chapterTitle.get(rv.chapterUid) || '';
      items.push({
        type: 'thought',
        quote,
        text,
        chapter: chapTitle,
        _t: Number(rv.createTime) || 0,
        _o: 100000 + items.length,
      });
    });
    items.sort((a, b) => (a._t !== b._t ? a._t - b._t : a._o - b._o));
    let finalItems = items.map(({ _t, _o, ...rest }) => rest);
    if (QUOTES_PER_BOOK > 0) finalItems = finalItems.slice(0, QUOTES_PER_BOOK);

    return {
      title,
      highlightCount: Number(nb.noteCount) || updated.length,
      thoughtCount: Number(nb.reviewCount) || reviews.filter((r) => (r.content || '').trim()).length,
      items: finalItems,
    };
  });
}

async function main() {
  console.log('正在拉取微信读书书架…');
  const books = await fetchShelfBooks();
  console.log(`书架 ${books.length} 本`);
  console.log('正在拉取笔记与划线…');
  const notes = await fetchNotes();
  console.log(`笔记 ${notes.length} 本`);

  const data = { syncedAt: beijingNow(), books, notes };
  let old = '';
  try {
    old = readFileSync(OUT, 'utf8');
  } catch {}
  const next = JSON.stringify(data, null, 2) + '\n';

  // 内容（不含 syncedAt）没变时不更新时间，避免每次定时任务都触发提交
  try {
    const prev = JSON.parse(old);
    if (JSON.stringify({ books: prev.books, notes: prev.notes }) === JSON.stringify({ books, notes })) {
      console.log('书架与笔记内容无变化');
      return;
    }
  } catch {}

  if (old === next) {
    console.log('数据无变化');
    return;
  }
  writeFileSync(OUT, next, 'utf8');
  console.log('已写入 src/data/reading.json');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
