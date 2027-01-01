import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Maximize, Minimize, Play, RotateCcw, Square } from 'lucide-react';
import { PaperView, frameFor } from '../engine/PaperView';
import type { Motion, Step } from '../engine/studio';
import { foldFigure } from '../figures';
import type { FigureDef } from '../figures/types';
import { journal, useJournal } from '../lib/store';
import { Portrait } from './Portrait';

const FOLD_MS = 1000, REST_MS = 260, HOLD_MS = 1300;

/** plays a step's folds in order, then rests on the result */
const usePlayback = (step: Step | undefined) => {
  const [frame, setFrame] = useState<{ motion?: Motion; t: number } | null>(null);
  const raf = useRef(0);
  const stop = useCallback(() => { cancelAnimationFrame(raf.current); setFrame(null); }, []);
  const play = useCallback(() => {
    if (!step) return;
    cancelAnimationFrame(raf.current);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const moves = still ? [] : step.motions, span = FOLD_MS + REST_MS, total = moves.length * span;
    const start = performance.now();
    const tick = (now: number) => {
      const e = now - start;
      if (e < total) {
        const i = Math.max(0, Math.floor(e / span)), x = Math.min(1, Math.max(0, e - i * span) / FOLD_MS);
        setFrame({ motion: moves[i], t: x * x * (3 - 2 * x) });
      } else if (e < total + HOLD_MS) setFrame((f) => (f && !f.motion ? f : { t: 1 }));
      else return setFrame(null);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [step]);
  useEffect(() => stop, [step, stop]);
  return { frame, play, stop };
};

const ctl = 'inline-flex min-h-11 items-center justify-center gap-2.5 text-sm transition-colors duration-300 disabled:pointer-events-none disabled:text-rule';

export function TutorialReader({ figure }: { figure: FigureDef }) {
  const { steps } = foldFigure(figure);
  const saved = useJournal().progress[figure.id];
  const count = steps.length;
  // positions 0…count-1 are steps; position `count` is the finished piece
  const at = Math.min(saved?.step ?? 0, count);
  const step = steps[at] as Step | undefined;
  const furthest = Math.min(saved?.furthest ?? 0, count);
  const [full, setFull] = useState(false);
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const { frame, play, stop } = usePlayback(step);
  const view = useMemo(() => step && frameFor([step.before, step.after, ...step.motions.flatMap((m) => [m.from, m.to])], step.marks, 0.1), [step]);

  const go = useCallback((n: number) => journal.reach(figure.id, Math.max(0, Math.min(count, n))), [figure.id, count]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement && e.target.closest('input, select, textarea'))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
      else if (e.key === 'Escape' && full && !document.fullscreenElement) setFull(false);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [at, go, full]);

  useEffect(() => {
    const change = () => { if (!document.fullscreenElement) setFull(false); };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  useEffect(() => {
    document.body.style.overflow = full ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [full]);
  // keep the current number visible in the rail without moving the page
  useEffect(() => {
    const r = rail.current, el = r?.querySelector<HTMLElement>('[aria-current]');
    if (r && el) r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [at, full]);

  const toggleFull = async () => {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    } else {
      setFull(true); // fills the window even where the browser refuses true full screen
      await root.current?.requestFullscreen?.().catch(() => {});
    }
  };

  return (
    <section
      ref={root} id="tutorial" aria-label={`How to fold: ${figure.name}`}
      className={full ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink px-5 pb-5 sm:px-10' : 'wrap scroll-mt-20'}
    >
      <div className="flex min-h-16 items-center justify-between gap-4 border-b border-rule">
        <h2 className="truncate text-lg">{full ? figure.name : 'Folding instructions'}</h2>
        <div className="flex shrink-0 gap-5 sm:gap-7">
          <button type="button" className={`${ctl} text-ash hover:text-paper`} onClick={() => { stop(); journal.restart(figure.id); }} disabled={at === 0 && furthest === 0} aria-label="Restart tutorial">
            <RotateCcw size={16} strokeWidth={1.4} /><span className="max-sm:hidden">Restart</span>
          </button>
          <button type="button" className={`${ctl} text-ash hover:text-paper`} onClick={toggleFull} aria-pressed={full} aria-label={full ? 'Leave full screen' : 'Full screen'}>
            {full ? <Minimize size={16} strokeWidth={1.4} /> : <Maximize size={16} strokeWidth={1.4} />}<span className="max-sm:hidden">{full ? 'Close' : 'Full screen'}</span>
          </button>
        </div>
      </div>

      <div className={`grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] ${full ? 'min-h-0 flex-1' : ''}`}>
        <div className={`relative flex items-center justify-center bg-plate ${full ? 'min-h-[45vh] lg:min-h-0' : 'aspect-square lg:aspect-auto lg:h-[clamp(26rem,calc(100svh-15.5rem),46rem)]'}`}>
          {step ? (
            <div key={at} className="appear absolute inset-4 sm:inset-8">
              <PaperView
                className={`h-full w-full ${frame && !frame.motion ? 'appear' : ''}`} frame={view}
                key={frame && !frame.motion ? 'after' : 'live'}
                model={frame && !frame.motion ? step.after : step.before}
                marks={frame ? [] : step.marks}
                motion={frame?.motion ? { motion: frame.motion, t: frame.t } : undefined}
                label={`Diagram for step ${at + 1}: ${step.text}`}
              />
            </div>
          ) : (
            <div key="done" className="settle absolute inset-8 sm:inset-16"><Portrait figure={figure} className="h-full w-full" /></div>
          )}
          {step && (
            <button type="button" onClick={frame ? stop : play} className={`${ctl} absolute bottom-2 left-4 text-ash hover:text-paper sm:bottom-4 sm:left-6`}>
              {frame ? <Square size={14} strokeWidth={1.4} /> : <Play size={15} strokeWidth={1.4} />}{frame ? 'Stop' : 'Watch the fold'}
            </button>
          )}
        </div>

        <div className="flex flex-col pt-8 lg:pl-14 lg:pt-10" >
          {step ? (
            <div key={at} className="settle" aria-live="polite">
              <p className="font-serif text-7xl leading-none text-sand tabular-nums lg:text-8xl"><span className="sr-only">Step </span>{at + 1}</p>
              <p className="mt-7 max-w-[34ch] font-serif text-xl leading-relaxed lg:text-[1.45rem]">{step.text}</p>
              {step.tip && <p className="mt-6 max-w-[44ch] text-[0.95rem] text-ash">{step.tip}</p>}
            </div>
          ) : (
            <div className="settle" aria-live="polite">
              <p lang="ja" className="font-serif text-7xl leading-none text-sand">完</p>
              <h3 className="mt-7 text-2xl">Your {figure.name.toLowerCase()} is finished.</h3>
              <p className="mt-4 max-w-[42ch] text-ash">Fold it again tomorrow. The second one is always better, and by the fifth your hands will know the way.</p>
              <button type="button" onClick={() => journal.setCompleted(figure.id, !saved?.completed)} className={`mt-8 inline-flex min-h-12 items-center gap-3 px-7 text-sm transition-colors duration-300 ${saved?.completed ? 'bg-plate-2 text-sand hover:text-paper' : 'bg-paper text-ink hover:bg-sand'}`}>
                <Check size={16} strokeWidth={1.6} />{saved?.completed ? 'Completed. Undo?' : 'Mark as completed'}
              </button>
            </div>
          )}

          <div className="mt-10 flex items-end justify-between gap-6 lg:mt-auto lg:pt-8">
            <div className="flex items-center gap-2">
              <button type="button" className="inline-flex h-14 w-14 items-center justify-center border border-rule text-paper transition-colors duration-300 hover:border-sand disabled:pointer-events-none disabled:text-rule" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous step"><ArrowLeft size={20} strokeWidth={1.3} /></button>
              <button type="button" className="inline-flex h-14 items-center justify-center gap-4 bg-paper px-7 text-sm text-ink transition-colors duration-300 hover:bg-sand disabled:pointer-events-none disabled:bg-plate-2 disabled:text-ash" onClick={() => go(at + 1)} disabled={at === count} aria-label={at === count - 1 ? 'Finish' : 'Next step'}>
                {at >= count - 1 ? 'Finish' : 'Next step'}<ArrowRight size={20} strokeWidth={1.3} />
              </button>
            </div>
            {step && (
              <figure className="w-24 shrink-0 max-[420px]:hidden lg:w-28">
                <PaperView model={step.after} className="aspect-square w-full" label="How the paper looks after this step" />
                <figcaption className="mt-1 text-center text-xs text-ash">After this step</figcaption>
              </figure>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="h-px bg-rule" role="progressbar" aria-label="Tutorial progress" aria-valuemin={0} aria-valuemax={count} aria-valuenow={furthest}>
          <div className="h-full origin-left bg-sand transition-transform duration-700 ease-fold" style={{ transform: `scaleX(${furthest / count})` }} />
        </div>
        <div className="flex items-center justify-between gap-6 pt-2">
          <ol ref={rail} className="relative flex overflow-x-auto [scrollbar-width:none]">
            {Array.from({ length: count + 1 }, (_, i) => (
              <li key={i}>
                <button
                  type="button" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined}
                  aria-label={i === count ? 'Finished piece' : `Go to step ${i + 1}`}
                  className={`h-11 min-w-10 font-serif text-base tabular-nums transition-colors duration-300 hover:text-paper ${i === at ? 'text-sand underline decoration-1 underline-offset-8' : i <= furthest && furthest > 0 ? 'text-paper/80' : 'text-ash/70'}`}
                >{i === count ? <span lang="ja">完</span> : i + 1}</button>
              </li>
            ))}
          </ol>
          <p className="shrink-0 text-sm text-ash tabular-nums">{Math.round((furthest / count) * 100)}%<span className="max-sm:hidden"> folded</span></p>
        </div>
      </div>
    </section>
  );
}
