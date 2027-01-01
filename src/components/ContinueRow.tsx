import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { findFigure } from '../figures';
import { stepsOf } from '../lib/figure';
import { useJournal } from '../lib/store';
import { Portrait } from './Portrait';

export const useInProgress = () => {
  const { progress } = useJournal();
  return Object.entries(progress)
    .filter(([id, p]) => findFigure(id) && p.furthest > 0 && !p.completed)
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id, p]) => ({ figure: findFigure(id)!, ...p }));
};

export function ContinueRow({ className = '' }: { className?: string }) {
  const open = useInProgress().slice(0, 3);
  if (!open.length) return null;
  return (
    <section aria-labelledby="continue" className={`wrap ${className}`}>
      <h2 id="continue" className="text-3xl">Continue learning</h2>
      <ul className="mt-6 border-t border-rule">
        {open.map(({ figure, step, furthest }) => {
          const n = stepsOf(figure);
          return (
            <li key={figure.id} className="border-b border-rule">
              <Link to={`/figure/${figure.id}#tutorial`} className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-5 py-4 sm:grid-cols-[5.5rem_1fr_12rem_auto] sm:gap-8">
                <Portrait figure={figure} label={false} className="aspect-square w-full" />
                <span><span className="block font-serif text-xl transition-colors duration-300 group-hover:text-sand">{figure.name}</span><span className="text-sm text-ash">{step >= n ? 'All steps read, not yet marked as completed' : `Step ${step + 1} of ${n}`}</span></span>
                <span aria-hidden className="h-px bg-rule max-sm:hidden"><span className="block h-full bg-sand" style={{ width: `${(Math.min(furthest, n) / n) * 100}%` }} /></span>
                <ArrowRight size={20} strokeWidth={1.3} className="text-ash transition duration-500 ease-fold group-hover:translate-x-1 group-hover:text-sand" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
