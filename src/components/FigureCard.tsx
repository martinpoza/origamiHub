import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type { FigureDef } from '../figures/types';
import { stepsOf } from '../lib/figure';
import { useJournal } from '../lib/store';
import { CreasePattern } from './CreasePattern';
import { FavoriteButton } from './FavoriteButton';
import { Portrait } from './Portrait';

/** draws a plate only once it is close to the viewport */
const useNearby = () => {
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '700px' });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, near] as const;
};

export function FigureCard({ figure }: { figure: FigureDef }) {
  const [ref, near] = useNearby();
  const p = useJournal().progress[figure.id];
  const steps = stepsOf(figure);
  return (
    <article ref={ref} className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-plate/85 transition-colors duration-700 group-hover:bg-plate-2/90">
        {near && (
          <>
            <CreasePattern figure={figure} className="absolute inset-0 m-auto w-[86%] scale-95 text-sand/40 opacity-0 transition duration-1000 ease-fold group-hover:scale-100 group-hover:opacity-100" />
            <Portrait figure={figure} label={false} className="appear absolute inset-0 m-auto w-[78%] transition-transform duration-1000 ease-fold group-hover:-translate-y-2" />
          </>
        )}
        <span lang="ja" className="tategaki pointer-events-none absolute left-4 top-5 text-sm text-ash">{figure.kanji}</span>
        {p && !p.completed && p.furthest > 0 && <span className="absolute inset-x-0 bottom-0 h-px bg-rule"><span className="block h-full bg-sand" style={{ width: `${(p.furthest / steps) * 100}%` }} /></span>}
        {p?.completed && <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 text-xs text-sand"><Check size={14} strokeWidth={1.5} /> Folded</span>}
      </div>
      <div className="absolute right-1 top-1 z-10"><FavoriteButton figure={figure} /></div>
      <h3 className="mt-4 text-xl leading-snug">
        <Link to={`/figure/${figure.id}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-[1.5px] focus-visible:after:outline-offset-4 focus-visible:after:outline-sand">{figure.name}</Link>
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-ash">
        <span className="text-sand">{figure.difficulty}</span>, {figure.minutes} min, {steps} steps
        <br />{figure.paper.sheets > 1 ? `${figure.paper.sheets} sheets, ` : ''}{figure.paper.size}
      </p>
    </article>
  );
}
export const CardGrid = ({ figures }: { figures: FigureDef[] }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16">
    {figures.map((f) => <FigureCard key={f.id} figure={f} />)}
  </div>
);
