import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Search, X } from 'lucide-react';
import { figures } from '../figures';
import { CATEGORIES, DIFFICULTIES, type FigureDef } from '../figures/types';
import { stepsOf } from '../lib/figure';
import { CardGrid } from './FigureCard';

const SORTS: Record<string, { label: string; by: (a: FigureDef, b: FigureDef) => number }> = {
  book: { label: 'Library order', by: () => 0 },
  easy: { label: 'Easiest first', by: (a, b) => DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty) || a.minutes - b.minutes },
  quick: { label: 'Quickest first', by: (a, b) => a.minutes - b.minutes },
  steps: { label: 'Fewest steps', by: (a, b) => stepsOf(a) - stepsOf(b) },
  name: { label: 'Name, A to Z', by: (a, b) => a.name.localeCompare(b.name) },
  new: { label: 'Newest first', by: (a, b) => b.added.localeCompare(a.added) },
};
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function Collection() {
  const [params, setParams] = useSearchParams();
  // the field keeps its own text: the address bar follows it, a moment later
  const [q, setQ] = useState(params.get('q') ?? '');
  const category = params.get('category') ?? '', level = params.get('level') ?? '';
  const sort = SORTS[params.get('sort') ?? ''] ? params.get('sort')! : 'book';
  const set = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true, preventScrollReset: true });
  const search = (text: string) => { setQ(text); set('q', text); };
  const clear = () => { setQ(''); setParams({}, { replace: true, preventScrollReset: true }); };

  const { shown, counts } = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const base = figures.filter((f) => {
      const text = fold([f.name, f.reading, f.kanji, f.difficulty, ...f.categories].join(' '));
      return words.every((w) => text.includes(w)) && (!level || f.difficulty === level);
    });
    return {
      shown: base.filter((f) => !category || f.categories.includes(category as never)).sort(SORTS[sort].by),
      counts: Object.fromEntries(CATEGORIES.map((c) => [c, base.filter((f) => f.categories.includes(c)).length])),
    };
  }, [q, category, level, sort]);

  const tab = (on: boolean) => `inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap transition-colors duration-300 ${on ? 'text-sand underline decoration-1 underline-offset-8' : 'text-ash hover:text-paper'}`;
  const filtered = q || category || level;
  return (
    <section id="collection" aria-labelledby="collection-title" className="wrap mt-24 scroll-mt-20 lg:mt-36">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        <h2 id="collection-title" className="text-4xl lg:text-6xl">The collection</h2>
        <label className="flex w-full items-center gap-3 border-b border-rule text-ash transition-colors duration-300 focus-within:border-sand sm:w-80">
          <Search size={17} strokeWidth={1.4} />
          <input type="search" value={q} onChange={(e) => search(e.target.value)} placeholder="Search by name" aria-label="Search the collection" className="h-12 w-full bg-transparent text-paper outline-none [&::-webkit-search-cancel-button]:hidden" />
          {q && <button type="button" onClick={() => search('')} aria-label="Clear search" className="inline-flex h-11 w-9 items-center justify-center hover:text-paper"><X size={16} strokeWidth={1.4} /></button>}
        </label>
      </div>

      <div className="mt-8 -mx-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:px-0">
        <div role="group" aria-label="Category" className="flex gap-x-7 text-[0.95rem] lg:flex-wrap">
          <button type="button" aria-pressed={!category} className={tab(!category)} onClick={() => set('category', '')}>Everything</button>
          {CATEGORIES.map((c) => (
            <button type="button" key={c} aria-pressed={category === c} className={tab(category === c)} onClick={() => set('category', category === c ? '' : c)}>{c}<span className="text-xs tabular-nums text-ash">{counts[c]}</span></button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-8 border-t border-rule pt-2 text-sm">
        <div role="group" aria-label="Difficulty" className="flex gap-x-6">
          <button type="button" aria-pressed={!level} className={tab(!level)} onClick={() => set('level', '')}>All levels</button>
          {DIFFICULTIES.map((d) => <button type="button" key={d} aria-pressed={level === d} className={tab(level === d)} onClick={() => set('level', level === d ? '' : d)}>{d}</button>)}
        </div>
        <div className="flex items-center gap-8 text-ash max-sm:w-full max-sm:justify-between">
          <p aria-live="polite" className="tabular-nums">{shown.length} {shown.length === 1 ? 'figure' : 'figures'}</p>
          <label className="relative inline-flex items-center hover:text-paper">
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value === 'book' ? '' : e.target.value)} className="h-11 appearance-none bg-transparent pr-7 text-right">
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
            <ChevronDown size={15} strokeWidth={1.4} className="pointer-events-none absolute right-0" />
          </label>
        </div>
      </div>

      <div className="mt-10 min-h-[50vh]">
        {shown.length ? <CardGrid figures={shown} /> : (
          <div className="py-24 text-center">
            <p className="font-serif text-2xl">Nothing folded by that description.</p>
            <p className="mt-3 text-ash">Try a shorter word, or a different category or level.</p>
          </div>
        )}
        {filtered && <p className="mt-14 text-center"><button type="button" onClick={clear} className="link-rule text-sand">Show the whole collection</button></p>}
      </div>
    </section>
  );
}
