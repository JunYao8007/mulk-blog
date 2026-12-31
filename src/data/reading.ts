import raw from './reading.json';

export interface ReadingBook {
  title: string;
  author: string;
  cover: string;
  progress: number;
  currentChapter: number;
  totalChapters: number;
  finished: boolean;
}

export interface ReadingNoteItem {
  type: 'quote' | 'thought';
  text: string;
  quote?: string;
  chapter: string;
}

export interface ReadingNote {
  title: string;
  highlightCount: number;
  thoughtCount: number;
  items: ReadingNoteItem[];
}

export interface ReadingData {
  syncedAt: string;
  books: ReadingBook[];
  notes: ReadingNote[];
}

export const reading = raw as ReadingData;

export const readingPercent = (b: ReadingBook) =>
  b.finished || b.progress >= 100 ? 100 : b.progress;

export const readingBadge = (b: ReadingBook) =>
  b.finished || b.progress >= 100 ? '已读完' : `${b.progress}%`;
