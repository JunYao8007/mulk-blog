import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import likeCounts from './like-counts.json';

export interface Moment {
  id: string;      // 由日期生成，点赞状态据此保存在浏览器本地
  date: string;    // ISO（北京时间 +08:00）
  text: string;
  images: string[];
  likes: number;
}

const FILE = resolve(process.cwd(), 'src/data/moments.md');
const IMAGE_EXT = /\.(?:jpe?g|png|webp|gif|avif|svg)(?:[?#].*)?$/i;

function parseDate(s: string): string | null {
  const m = s.trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!m) return null;
  const [, y, mo, d, h, mi, sec] = m;
  const t = Date.parse(
    `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}T` +
    `${(h ?? '0').padStart(2, '0')}:${(mi ?? '0').padStart(2, '0')}:${(sec ?? '0').padStart(2, '0')}+08:00`
  );
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

function imageOf(line: string): string {
  const md = line.match(/^!\[[^\]]*\]\(\s*<?([^)\s>]+)>?/);
  if (md) return md[1];
  return /^(https?:\/\/|\/)\S+$/.test(line) && IMAGE_EXT.test(line) ? line : '';
}

/** 解析 src/data/moments.md：每条以 "## 日期" 开头，正文与 ![](图片) 逐行书写 */
export function loadMoments(): Moment[] {
  const lines = readFileSync(FILE, 'utf8').split(/\r?\n/);
  const items: Moment[] = [];
  const used = new Set<string>();
  let key = '', iso = '', text: string[] = [], images: string[] = [];

  const push = () => {
    if (!iso) return;
    const body = text.join('\n').trim();
    if (!body && images.length === 0) return;
    let n = 2;
    const base = 'm' + key.replace(/\D/g, '');
    let id = base;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    items.push({
      id,
      date: iso,
      text: body,
      images,
      likes: (likeCounts as Record<string, number>)[id] ?? 0,
    });
  };

  for (const line of lines) {
    const s = line.trim();
    if (s.startsWith('## ')) {
      push();
      key = s.slice(3).trim();
      iso = parseDate(key) ?? '';
      text = [];
      images = [];
      continue;
    }
    if (!iso || !s || s.startsWith('#') || s.startsWith('>') || s.startsWith('<!--')) continue;
    const img = imageOf(s);
    if (img) images.push(img);
    else text.push(s);
  }
  push();

  items.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return items;
}

export const moments = loadMoments();
