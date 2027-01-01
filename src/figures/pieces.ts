/** Pieces shared by the angels, people and fantasy figures: pleated fans, gowns, heads and limbs. */
import type { P } from '../engine/geometry';
import type { Model } from '../engine/fold';
import { type Studio, arrange, V, horizontal, through, vertical } from '../engine/studio';
import { drawing, spindle } from './bases';

interface Fan {
  /** number of pleats */
  n: number;
  /** directions of the first and last pleat, in degrees */
  from: number; to: number;
  /** length of each crease, for t from 0 to 1 across the fan */
  reach?: (t: number) => number;
  /** where the creases begin */
  inner?: number;
  /** depth of a turned-up hem showing the other side of the paper */
  hem?: number;
  side?: 'front' | 'back';
  /** how much shorter every second crease is, which gives pointed tips */
  notch?: number;
}
/** a pleated sheet, pinched at one end and spread. Every facet lies between two neighbouring creases. */
export const fan = ({ n, from, to, reach = () => 1, inner = 0, hem = 0, side = 'front', notch = 0 }: Fan): Model => {
  const at = (i: number, r: number): P => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  return drawing(Array.from({ length: n }, (_, i) => {
    const cut = (k: number) => reach(k / n) * (k % 2 ? 1 : 1 - notch), a = cut(i), b = cut(i + 1), light = (i % 2 ? 0.8 : 1.06) + 0.04 * Math.sin(i * 1.7);
    const strip = (x0: number, x1: number, y0: number, y1: number) => [at(i, x0), at(i, x1), at(i + 1, y1), at(i + 1, y0)].filter((p, k, all) => k === 0 || Math.hypot(p[0] - all[k - 1][0], p[1] - all[k - 1][1]) > 1e-6);
    const out: { p: P[]; side: 'front' | 'back'; light: number }[] = [{ p: strip(inner, a, inner, b), side, light }];
    if (hem) out.push({ p: strip(a - hem, a, b - hem, b), side: side === 'front' ? 'back' : 'front', light });
    return out.filter((s) => s.p.length > 2);
  }).flat());
};
/** feathers that lengthen from `from` to `to`, as they do when a folded triangle is pleated */
export const wing = (from: number, to: number, n = 12, notch = 0): Model => fan({ n, from, to, notch, reach: (t) => 0.06 + 0.94 * t });
export const mirrored = (from: number, to: number, n = 12, notch = 0): Model => wing(180 - from, 180 - to, n, notch);

/** a smooth curve through the given points */
export const curve = (pts: P[]) => (t: number): P => {
  const x = Math.min(0.99999, Math.max(0, t)) * (pts.length - 1), i = Math.floor(x), u = x - i;
  const at = (k: number) => pts[Math.max(0, Math.min(pts.length - 1, k))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const mix = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u);
  return [mix(0), mix(1)];
};
/** a tapered strip, pleated across, that bends along `path`. `width` is the half-width at t. */
export const ribbon = (path: (t: number) => P, width: (t: number) => number, n: number, notch = 0, side: 'front' | 'back' = 'front'): Model => {
  const edge = (i: number, s: 1 | -1): P => {
    const t = i / n, a = path(t - 0.004), b = path(t + 0.004), p = path(t), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = Math.max(0.004, width(t)) * (i % 2 ? 1 : 1 - notch) * s;
    return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
  };
  return drawing(Array.from({ length: n }, (_, i) => ({ p: [edge(i, 1), edge(i, -1), edge(i + 1, -1), edge(i + 1, 1)], side, light: i % 2 ? 0.82 : 1.05 })));
};
/** seen at a slant: drawn pieces squeezed along one direction */
export const squeeze = (model: Model, kx: number, ky: number): Model => model.map((f) => ({ ...f, paper: f.paper.map(([x, y]): P => [x * kx, y * ky]) }));

const pleatLines = (x0: number, x1: number, n: number) => Array.from({ length: n - 1 }, (_, i) => x1 - ((x1 - x0) * (i + 1)) / n);
/** accordion pleats across the whole model, from the right edge to the left */
const accordion = (s: Studio, x0: number, x1: number, n: number, low: number, top: (x: number) => number) => {
  const lines = pleatLines(x0, x1, n), ruled = (x: number): [P, P] => [[x, low], [x, top(x)]];
  s.step(`Divide the paper into ${n} equal strips: halve it, halve each half, and so on, unfolding every time.`, (q) => {
    lines.forEach((x) => { q.precrease(vertical(x), [x1, low + 0.01], { mute: true }); });
    q.mark(...lines.map((x) => ({ kind: 'valley' as const, line: ruled(x) })));
  }, 'Eight strips are drawn to keep the diagram clear. With thin paper fold sixteen, for the finer pleats in the finished picture.');
  const pleat = (q: Studio, i: number, mute: boolean) => (i % 2 ? q.mountain(vertical(lines[i]), [x1, low + 0.01], { mute }) : q.valley(vertical(lines[i]), [x1, low + 0.01], { mute }));
  s.step('Fold the last strip over to the front, then the next one behind.', (q) => { pleat(q, 0, false); pleat(q, 1, false); });
  s.step('Carry on, front and back in turn, until the whole sheet is one narrow pleated band.', (q) => {
    lines.slice(2).forEach((x, i) => q.mark({ kind: i % 2 ? 'mountain' : 'valley', line: ruled(x) }));
    lines.slice(2).forEach((_, i) => pleat(q, i + 2, true));
  }, 'Press the finished band under a book for a minute. Sharp pleats spread more evenly.');
};
/** a square becomes a fan of lengthening feathers */
export const wingPiece = (s: Studio, opening: string, closing: string, shown: Model, name = 'wing', pointed?: Model) => {
  s.paper('square');
  s.step(opening, (q) => q.valley(through(0, 0, 45), [-1, 1]), 'Both faces of the wing are now the coloured side.');
  accordion(s, -1, 1, 8, -1, (x) => x);
  s.step(closing, (q) => q.become(shown));
  if (pointed) s.step('Fold back one corner at the tip of every pleat, so each feather ends in a point.', (q) => q.become(pointed), 'Tiny folds, always on the same side of the pleat. A toothpick helps.');
  s.keep(name);
};
/** a strip becomes an even fan with a pale hem */
export const fanPiece = (s: Studio, opening: string, closing: string, shown: Model, name: string, h = 0.5, pointed = false) => {
  s.rect(1, h, true);
  s.step(opening, (q) => q.valley(horizontal(-h * 0.8), [0, -h]));
  accordion(s, -1, 1, 8, -h * 0.8, () => h);
  if (pointed) s.step('Fold the hemmed end of the whole band over at a slant. Opened out, the edge will run in points.', (q) => q.valley([[-1, -h * 0.8], [-0.75, -h * 0.8 + 0.16]], [-0.751, -h * 0.79]));
  s.step(closing, (q) => q.become(shown));
  s.keep(name);
};

/** a long strip, tapered and pleated across, that can be bent into any curve */
export const ribbonPiece = (s: Studio, opening: string, closing: string, shown: Model, name: string) => {
  s.rect(1, 0.24);
  s.step(opening, (q) => q.valley([[-1, 0.24], [1, 0.03]], [1, 0.24]).valley([[-1, -0.24], [1, -0.03]], [1, -0.24]));
  s.step('Turn over to the smooth side.', (q) => q.turnOver());
  accordion(s, -1, 1, 8, -0.24, () => 0.24);
  s.step(closing, (q) => q.become(shown), 'A pleated strip bends both ways. Close the pleats on the inside of a curve and open them on the outside.');
  s.keep(name);
};

/** tall triangular gown, point at the top. `half` is the slant of its sides. */
export const gown = (s: Studio, opening: string, half = 22.5, name = 'gown', tip?: string) => {
  s.paper('diamond');
  s.step(opening, (q) => q.precrease(V, [1, 0]));
  s.step(half > 23 ? 'Fold both upper edges inward, leaving a slender pale panel open down the middle.' : 'Fold both upper edges in to the centre line.', (q) => q.valley(through(0, 1, half - 90), [1, 0]).valley(through(0, 1, -90 - half), [-1, 0]), tip);
  const t = Math.tan((half * Math.PI) / 180), y = Math.max((t - 1) / (t + 1), 1 - Math.SQRT2 * Math.cos(((2 * half - 45) * Math.PI) / 180));
  s.step('Fold the lower corner away behind, level with the edges of the flaps. This is the hem.', (q) => {
    q.mountain(horizontal(y), [0, -1]);
    if (half < 22.5) for (const k of [1, -1]) q.mountain([[0, 1], [k * t * (1 - y), y]], [k, y], { mute: true });
  });
  s.keep(name);
};
/** a bowed head, parted down the middle. It has no face: only the shape of the hair. */
export const head = (s: Studio, opening: string, name = 'head') => {
  s.paper('diamond');
  s.step(opening, (q) => q.precrease(V, [1, 0]));
  s.step('Fold both upper edges in to the centre line, then turn the long point downwards. The seam is the parting of the hair.', (q) => q.valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]).rotate(180), 'Leave it blank. The tilt of a head says more than a drawn face.');
  s.step('Fold the crown, the chin and both sides behind to make a soft oval.', (q) => q.mountain(horizontal(0.41), [0, 1]).mountain(horizontal(-0.56), [0, -1]).mountain(through(0.24, 0.41, -52), [0.56, 0.4]).mountain(through(-0.24, 0.41, 232), [-0.56, 0.4]));
  s.keep(name);
};
/** a slender arm or leg, folded in half so that it can bend */
export const limb = (s: Studio, opening: string, name = 'limb', slim = false) => {
  s.paper('diamond');
  spindle(s, opening);
  if (slim) s.step('Turn over and narrow it a third time.', (q) => q.turnOver().valley(through(0, 1, -84.375), [0.25, -0.5]).valley(through(0, 1, -95.625), [-0.25, -0.5]), 'The layers are thick by now. Press with a spoon.');
  s.step('Fold it in half lengthwise.', (q) => q.valley(V, [0.2, 0]));
  s.keep(name);
};
/** puts finished pieces together, first piece lowest */
export const assemble = (q: Studio, ...parts: Parameters<typeof arrange>) => q.put(arrange({ model: [] }, ...parts));
/** places a piece so that its point `held` lands on `at`, turned by `deg` */
export const pin = (model: Model, at: P, deg: number, k: number, held: P = [0, -1]) => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r) * k, n = Math.sin(r) * k;
  return { model, deg, k, x: at[0] - c * held[0] + n * held[1], y: at[1] - n * held[0] - c * held[1] };
};
type Part = { model: Model; x?: number; y?: number; deg?: number; k?: number };
/** moves several placed pieces as one */
export const group = (parts: Part[], x: number, y: number, deg = 0, k = 1): Part[] => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r) * k, n = Math.sin(r) * k;
  return parts.map((p) => ({ model: p.model, deg: (p.deg ?? 0) + deg, k: (p.k ?? 1) * k, x: x + c * (p.x ?? 0) - n * (p.y ?? 0), y: y + n * (p.x ?? 0) + c * (p.y ?? 0) }));
};
