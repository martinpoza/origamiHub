import { useSyncExternalStore } from 'react';

/** Everything the reader does is kept in this browser under one key. */
export interface Progress { step: number; furthest: number; completed: boolean; at: number }
interface Journal { favorites: string[]; progress: Record<string, Progress>; recent: string[] }

const KEY = 'origami-hub:journal';
const EMPTY: Journal = { favorites: [], progress: {}, recent: [] };

const read = (): Journal => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return EMPTY;
    return {
      favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
      progress: raw.progress && typeof raw.progress === 'object' ? raw.progress : {},
      recent: Array.isArray(raw.recent) ? raw.recent : [],
    };
  } catch { return EMPTY; }
};

let state = read();
const listeners = new Set<() => void>();
const commit = (next: Journal) => {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep working in memory */ }
  listeners.forEach((l) => l());
};
window.addEventListener('storage', (e) => {
  if (e.key === KEY) { state = read(); listeners.forEach((l) => l()); }
});

export const useJournal = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);

const patch = (id: string, p: Partial<Progress>) => {
  const old = state.progress[id] ?? { step: 0, furthest: 0, completed: false, at: 0 };
  commit({ ...state, progress: { ...state.progress, [id]: { ...old, ...p, at: Date.now() } } });
};
export const journal = {
  toggleFavorite: (id: string) =>
    commit({ ...state, favorites: state.favorites.includes(id) ? state.favorites.filter((f) => f !== id) : [id, ...state.favorites] }),
  visit: (id: string) => {
    if (state.recent[0] !== id) commit({ ...state, recent: [id, ...state.recent.filter((r) => r !== id)].slice(0, 12) });
  },
  reach: (id: string, step: number) => patch(id, { step, furthest: Math.max(step, state.progress[id]?.furthest ?? 0) }),
  restart: (id: string) => patch(id, { step: 0, furthest: 0 }),
  setCompleted: (id: string, completed: boolean) => patch(id, { completed }),
};
