import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, Check } from 'lucide-react';
import { CreasePattern } from '../components/CreasePattern';
import { FavoriteButton } from '../components/FavoriteButton';
import { FigureCard } from '../components/FigureCard';
import { Portrait } from '../components/Portrait';
import { TutorialReader } from '../components/TutorialReader';
import { figures, findFigure } from '../figures';
import { numberOf, stepsOf } from '../lib/figure';
import { journal, useJournal } from '../lib/store';
import { NotFound } from './NotFound';

export function FigurePage() {
  const f = findFigure(useParams().id);
  const { progress } = useJournal();
  useEffect(() => { if (f) journal.visit(f.id); }, [f]);
  if (!f) return <NotFound />;

  const p = progress[f.id], n = stepsOf(f);
  const related = figures.filter((g) => g !== f)
    .map((g) => ({ g, score: g.categories.filter((c) => f.categories.includes(c)).length * 2 + (g.difficulty === f.difficulty ? 1 : 0) }))
    .sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.g);
  const start = () => document.getElementById('tutorial')?.scrollIntoView({ behavior: 'smooth' });
  const facts: [string, string][] = [
    ['Difficulty', f.difficulty], ['Time', `${f.minutes} minutes`], ['Steps', String(n)],
    ['Paper', `${f.paper.sheets > 1 ? `${f.paper.sheets} sheets, ` : ''}${f.paper.size}`], ['Advice', f.paper.note],
  ];

  return (
    <>
      <title>{`${f.name} — Origami`}</title>
      <section className="wrap grid items-center gap-x-16 gap-y-10 pt-6 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-12 lg:pb-16">
        <div className="relative aspect-square w-full bg-plate/85 lg:order-2 lg:col-span-7">
          <CreasePattern figure={f} className="absolute inset-[6%] text-sand/15" />
          <Portrait figure={f} className="settle absolute inset-0 m-auto w-[76%]" />
          <span lang="ja" className="tategaki absolute left-5 top-6 text-xl text-ash lg:left-8 lg:top-9 lg:text-2xl">{f.kanji}</span>
        </div>
        <div className="lg:col-span-5">
          <p className="text-sm text-ash"><Link to="/#collection" className="hover:text-paper">Collection</Link>, no. {numberOf(f)}</p>
          <h1 className="mt-4 text-[clamp(2rem,11vw,3rem)] leading-[1.05] tracking-[-0.015em] lg:text-7xl">{f.name}</h1>
          <p className="mt-3 font-serif text-lg text-sand">{f.reading}</p>
          <p className="mt-7 max-w-[52ch] text-[1.05rem] leading-relaxed text-paper/90">{f.intro}</p>
          <dl className="mt-9 border-t border-rule text-[0.95rem]">
            {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-rule py-2.5"><dt className="text-ash">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <button type="button" onClick={start} className="inline-flex min-h-13 items-center gap-4 bg-paper px-8 text-sm text-ink transition-colors duration-300 hover:bg-sand">
              {p?.completed ? 'Fold it again' : p && p.step > 0 && p.step < n ? `Continue at step ${p.step + 1}` : 'Begin folding'} <ArrowDown size={17} strokeWidth={1.4} />
            </button>
            <FavoriteButton figure={f} text />
            <button type="button" aria-pressed={!!p?.completed} onClick={() => journal.setCompleted(f.id, !p?.completed)} className={`inline-flex min-h-11 items-center gap-2.5 text-sm transition-colors duration-300 ${p?.completed ? 'text-sand' : 'text-paper hover:text-sand'}`}>
              <Check size={18} strokeWidth={1.4} />{p?.completed ? 'Completed' : 'Mark as completed'}
            </button>
          </div>
        </div>
      </section>

      <div className="mt-20 lg:mt-24"><TutorialReader key={f.id} figure={f} /></div>

      <div className="wrap mt-10 flex flex-wrap justify-between gap-x-12 gap-y-4 text-sm text-ash">
        <p className="max-w-[62ch]">{f.note}</p>
        <p>Use the left and right arrow keys to turn the page. <Link to="/symbols" className="link-rule text-sand">What the lines and arrows mean</Link></p>
      </div>

      <section aria-labelledby="related" className="wrap mt-28 lg:mt-36">
        <h2 id="related" className="text-3xl">Fold next</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">{related.map((g) => <FigureCard key={g.id} figure={g} />)}</div>
      </section>
    </>
  );
}
