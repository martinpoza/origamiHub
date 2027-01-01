import { Studio } from '../engine/studio';
import { beginner } from './beginner';
import { advanced } from './advanced';
import { fantasy } from './fantasy';
import { gallery } from './gallery';
import { intermediate } from './intermediate';
import { single } from './single';
import type { FigureDef, Folded } from './types';

export const figures: FigureDef[] = [...single, ...gallery, ...fantasy, ...beginner, ...intermediate, ...advanced];

const cache = new Map<string, Folded>();
/** folds a figure once and remembers every stage */
export const foldFigure = (f: FigureDef): Folded => {
  let r = cache.get(f.id);
  if (!r) {
    const s = new Studio();
    f.build(s);
    r = { steps: s.steps, finished: s.model, portrait: f.portrait?.(s) ?? s.model };
    cache.set(f.id, r);
  }
  return r;
};
export const findFigure = (id?: string) => figures.find((f) => f.id === id);
