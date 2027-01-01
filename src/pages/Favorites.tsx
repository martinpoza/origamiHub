import { Link } from 'react-router-dom';
import { ContinueRow } from '../components/ContinueRow';
import { CardGrid } from '../components/FigureCard';
import { figures, findFigure } from '../figures';
import type { FigureDef } from '../figures/types';
import { useJournal } from '../lib/store';

const pick = (ids: string[]) => ids.map(findFigure).filter((f): f is FigureDef => !!f);

export function Favorites() {
  const { favorites, progress, recent } = useJournal();
  const loved = pick(favorites), seen = pick(recent).slice(0, 4);
  const done = pick(Object.entries(progress).filter(([, p]) => p.completed).sort((a, b) => b[1].at - a[1].at).map(([id]) => id));
  return (
    <>
      <title>Favorites — Origami</title>
      <section className="wrap pt-12 lg:pt-20">
        <h1 className="text-5xl lg:text-7xl">Favorites</h1>
        <p className="mt-5 max-w-[48ch] text-ash">{done.length ? `You have folded ${done.length} of the ${figures.length} figures in the library.` : 'The figures you keep close, the ones on your table, and the ones already folded.'}</p>
        <div className="mt-12">
          {loved.length ? <CardGrid figures={loved} /> : (
            <div className="border-y border-rule py-16">
              <p className="font-serif text-2xl">Nothing here yet.</p>
              <p className="mt-3 max-w-[46ch] text-ash">Press the heart on any figure and it will wait for you on this page. <Link to="/#collection" className="link-rule text-sand">Browse the collection</Link></p>
            </div>
          )}
        </div>
      </section>
      <ContinueRow className="mt-24" />
      {done.length > 0 && <section className="wrap mt-24" aria-labelledby="done"><h2 id="done" className="mb-8 text-3xl">Completed</h2><CardGrid figures={done} /></section>}
      {seen.length > 0 && <section className="wrap mt-24" aria-labelledby="seen"><h2 id="seen" className="mb-8 text-3xl">Recently viewed</h2><CardGrid figures={seen} /></section>}
    </>
  );
}
