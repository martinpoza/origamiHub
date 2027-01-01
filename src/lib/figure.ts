import type { PaperStyle } from '../engine/PaperView';
import type { Model } from '../engine/fold';
import { figures, foldFigure } from '../figures';
import type { FigureDef } from '../figures/types';

const styles = new Map<string, PaperStyle>();
export const styleOf = (f: FigureDef): PaperStyle => {
  if (!styles.has(f.id)) styles.set(f.id, { front: f.tone[0], back: f.tone[1], sheets: f.sheets });
  return styles.get(f.id)!;
};
export const stepsOf = (f: FigureDef) => foldFigure(f).steps.length;
export const numberOf = (f: FigureDef) => String(figures.indexOf(f) + 1).padStart(2, '0');

/** the last stage at which the largest sheet is still described facet by facet: its creases, unfolded, form the pattern */
export const creasePattern = (f: FigureDef): Model => {
  const sheetCount = (m: Model) => m.filter((x) => x.face === undefined && x.sheet < 100).length;
  return foldFigure(f).steps.map((s) => s.after).reduce<Model>((best, m) => (sheetCount(m) >= sheetCount(best) ? m : best), [])
    .filter((x) => x.face === undefined && x.sheet < 100);
};
