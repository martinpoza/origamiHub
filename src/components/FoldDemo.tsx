import { useEffect, useRef, useState } from 'react';
import { type Demo, stage } from '../engine/demos';
import { PaperView } from '../engine/PaperView';
import type { Model } from '../engine/fold';
import type { Mark } from '../engine/studio';

const FRAME = { x: 0, y: 0, size: 2.9 };
const TIP = 450, MOVE = 1500, HOLD = 800, BACK = 1100, REST = 600;
const ease = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
/** how far the fold has gone, `ms` after the sheet tipped over */
const progress = (ms: number) => {
  const m = ms % (MOVE + HOLD + BACK + REST);
  return m < MOVE + HOLD ? ease(m / MOVE) : 1 - ease((m - MOVE - HOLD) / BACK);
};

/** a sign that tips over and acts itself out while the pointer rests on it, or after a tap */
export function FoldDemo({ name, demo, model, marks }: { name: string; demo: Demo; model: Model; marks: Mark[] }) {
  const [playing, setPlaying] = useState(false);
  const [pose, setPose] = useState<{ t: number; tip: number; swing: number } | null>(null);
  const now = useRef({ t: 0, tip: 0, swing: 0 });
  const steer = useRef<number | null>(null);
  const mouse = useRef(false);

  useEffect(() => {
    const p = now.current;
    if (!playing && p.tip === 0) return;
    // the movement is the explanation and was asked for, so it always plays; only the idle swaying is optional
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now(), from = { ...p };
    let last = start, raf = 0;
    const tick = (time: number) => {
      const e = Math.max(0, time - start), dt = Math.max(0, time - last);
      last = time;
      if (playing) {
        // picks up from wherever an interrupted movement was left
        const settled = ease(e / TIP);
        p.tip = from.tip + (1 - from.tip) * settled;
        p.t = e < TIP ? from.t * (1 - settled) : progress(e - TIP);
        const goal = steer.current ?? (calm ? 0 : Math.sin(e / 1400));
        p.swing += (goal - p.swing) * (1 - Math.exp(-dt / 180));
      } else {
        const left = 1 - ease(e / TIP);
        p.tip = from.tip * left; p.t = from.t * left; p.swing = from.swing * left;
        if (left === 0) return setPose(null);
      }
      setPose({ ...p });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  return (
    <button
      type="button" aria-pressed={playing} aria-label={`${name}: show the movement`}
      className="relative block aspect-square w-full bg-plate p-2 transition-colors duration-300 hover:bg-plate-2 sm:p-6"
      onPointerEnter={(e) => { mouse.current = e.pointerType === 'mouse'; if (mouse.current) setPlaying(true); }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        steer.current = ((e.clientX - r.left) / r.width) * 4 - 2;
      }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') { steer.current = null; mouse.current = false; setPlaying(false); } }}
      onClick={() => { if (!mouse.current) setPlaying((on) => !on); }}
      onBlur={() => { if (!mouse.current) setPlaying(false); }}
    >
      <PaperView model={pose ? stage(demo, pose.t, pose.tip, pose.swing) : model} frame={FRAME} className="w-full" />
      <span className="pointer-events-none absolute inset-0 p-2 sm:p-6" style={{ opacity: pose ? Math.max(0, 1 - pose.tip * 2) : 1 }}><PaperView model={[]} marks={marks} frame={FRAME} className="w-full" /></span>
    </button>
  );
}
