/**
 * The folding engine.
 *
 * A model is a stack of convex facets, bottom to top. Every facet remembers where it sits on
 * the original sheet (`paper`) and the rigid motion (`t`) that carries it to where it lies now.
 * Folding cuts facets along a line, finds everything still connected to the flap being moved,
 * and reflects it. Paper can therefore never stretch or tear in a diagram.
 */
import {
  type Line, type M, type P, EPS, ID, add, apply, area, centroid, clip, clipSegment, compose, det, dist,
  inside, inverse, mul, reflection, sameMatrix, sharedSegment, signed,
} from './geometry';

export interface Facet {
  id: string;
  /** which sheet of paper it belongs to */
  sheet: number;
  paper: readonly P[];
  t: M;
  /** pre-creases, in paper coordinates */
  creases: readonly Line[];
  /** set on illustration-only polygons (posed 3D views): explicit side and light */
  face?: 'front' | 'back';
  light?: number;
}
export type Model = readonly Facet[];

export const placed = (f: Facet): P[] => f.paper.map((p) => apply(f.t, p));
export const faceOf = (f: Facet): 'front' | 'back' => f.face ?? (det(f.t) > 0 ? 'back' : 'front');

/**
 * Chooses a flap. `at` is a point on the model as it lies now; `layer` counts from the top
 * (0 = topmost, -1 = bottom). `paper` instead names a point on the original sheet, and `tip` the
 * topmost facet with a corner nearest to the given point.
 */
export type Spot = { at: P; layer?: number } | { tip: P } | { paper: P; sheet?: number };
/** `upper`/`lower` take a whole bundle: every layer from the named one to the top, or to the bottom; `highest`/`lowest` count facets */
export type Grab = Spot | { upper: Spot } | { lower: Spot } | { highest: number } | { lowest: number };
export type Place = 'top' | 'bottom' | { above: Spot } | { below: Spot };

let counter = 0;
const nextId = () => `f${counter++}`;
export const resetIds = () => { counter = 0; };

export const sheetOf = (paper: readonly P[], sheet = 0): Model => [{ id: nextId(), sheet, paper, t: ID, creases: [] }];

export const pick = (model: Model, g: Spot): number => {
  if ('paper' in g) {
    const i = model.findIndex((f) => (g.sheet === undefined || f.sheet === g.sheet) && inside(f.paper, g.paper, 1e-6));
    if (i < 0) throw new Error(`no facet at paper point ${g.paper}`);
    return i;
  }
  if ('tip' in g) {
    const reach = model.map((f) => Math.min(...placed(f).map((p) => dist(p, g.tip))));
    const best = Math.min(...reach);
    return reach.findLastIndex((d) => d < best + 1e-4);
  }
  const hits = model.map((f, i) => (inside(placed(f), g.at) ? i : -1)).filter((i) => i >= 0);
  const n = g.layer ?? 0;
  const hit = n >= 0 ? hits[hits.length - 1 - n] : hits[-n - 1];
  if (hit === undefined) throw new Error(`no layer ${n} at ${g.at} (${hits.length} there)`);
  return hit;
};

/** paper edges two facets have in common */
export const joints = (a: Facet, b: Facet): Line[] => {
  if (a.sheet !== b.sheet) return [];
  const out: Line[] = [];
  for (let i = 0; i < a.paper.length; i++)
    for (let j = 0; j < b.paper.length; j++) {
      const s = sharedSegment(a.paper[i], a.paper[(i + 1) % a.paper.length], b.paper[j], b.paper[(j + 1) % b.paper.length]);
      if (s) out.push(s);
    }
  return out;
};

const restrict = (creases: readonly Line[], poly: readonly P[]) =>
  creases.map((c) => clipSegment(poly, c)).filter((c): c is Line => !!c);

export interface Split {
  /** every facet after cutting, in the old stacking order, still unmoved */
  before: Facet[];
  moving: Set<string>;
  /** the visible extent of the crease */
  extent: Line;
  tip: P;
}

/** cuts the flap free along a line without moving it yet */
export const split = (model: Model, line: Line, toward: P, grabs: Grab[] | 'all'): Split => {
  const sign = Math.sign(signed(line, toward));
  if (!sign) throw new Error('the moving side must not lie on the crease');
  const local = model.map((f) => {
    const inv = inverse(f.t);
    const l: Line = [apply(inv, line[0]), apply(inv, line[1])];
    const s = sign * Math.sign(det(f.t));
    return { move: clip(f.paper, l, s), stay: clip(f.paper, l, -s) };
  });
  const movers: (Facet | null)[] = model.map((f, i) => (local[i].move.length ? { ...f, paper: local[i].move } : null));

  const chosen = new Set<number>();
  if (grabs === 'all') movers.forEach((m, i) => m && chosen.add(i));
  else {
    const queue: number[] = [];
    for (const g of grabs) {
      const shadow = movers.map((m) => m ?? { ...model[0], paper: [[99, 99], [99.1, 99], [99, 99.1]] as P[], sheet: -9 });
      if ('highest' in g || 'lowest' in g) movers.forEach((m, j) => m && ('highest' in g ? j >= model.length - g.highest : j < g.lowest) && queue.push(j));
      else if ('upper' in g || 'lower' in g) {
        const i = pick(shadow, 'upper' in g ? g.upper : g.lower);
        movers.forEach((m, j) => m && ('upper' in g ? j >= i : j <= i) && queue.push(j));
      } else queue.push(pick(shadow, g));
    }
    while (queue.length) {
      const i = queue.pop()!;
      if (chosen.has(i)) continue;
      chosen.add(i);
      movers.forEach((m, j) => {
        if (!m || chosen.has(j)) return;
        const linked = joints(movers[i]!, m).some((s) => s.some((p) => Math.abs(signed(line, apply(m.t, p))) > 1e-4));
        if (linked) queue.push(j);
      });
    }
  }

  const before: Facet[] = [];
  const moving = new Set<string>();
  const along: number[] = [];
  const u = mul([line[1][0] - line[0][0], line[1][1] - line[0][1]], 1 / dist(line[0], line[1]));
  let far = 0, tips: P[] = [];
  model.forEach((f, i) => {
    if (!chosen.has(i)) return void before.push(f);
    const { move, stay } = local[i];
    if (stay.length) before.push({ ...f, id: nextId(), paper: stay, creases: restrict(f.creases, stay) });
    const m: Facet = stay.length ? { ...f, id: nextId(), paper: move, creases: restrict(f.creases, move) } : f;
    before.push(m);
    moving.add(m.id);
    for (const p of placed(m)) {
      const d = sign * signed(line, p);
      if (Math.abs(d) < 1e-4) along.push((p[0] - line[0][0]) * u[0] + (p[1] - line[0][1]) * u[1]);
      if (d > far + 1e-4) { far = d; tips = [p]; }
      else if (Math.abs(d - far) <= 1e-4 && !tips.some((q) => dist(p, q) < 1e-4)) tips.push(p);
    }
  });
  if (!moving.size) throw new Error('nothing to fold');
  if (!along.length) throw new Error('crease does not touch the flap');
  const lo = Math.min(...along), hi = Math.max(...along);
  return { before, moving, extent: [add(line[0], mul(u, lo)), add(line[0], mul(u, hi))], tip: centroid(tips) };
};

const insertAt = (rest: Facet[], place: Place): number => {
  if (place === 'top') return rest.length;
  if (place === 'bottom') return 0;
  return 'above' in place ? pick(rest, place.above) + 1 : pick(rest, place.below);
};

/** reflects a cut flap across the crease. Turning paper over reverses its layers unless `keepOrder` is set. */
export const reflect = (cut: Split, line: Line, place: Place, keepOrder = false): Facet[] => {
  const r = reflection(line);
  const rest = cut.before.filter((f) => !cut.moving.has(f.id));
  const moved = cut.before.filter((f) => cut.moving.has(f.id)).map((f) => ({ ...f, t: compose(r, f.t) }));
  if (!keepOrder) moved.reverse();
  rest.splice(insertAt(rest, place), 0, ...moved);
  return rest;
};

/** reverse fold: the two halves of a flap separate and the tip passes between them (or wraps around them) */
export const reflectReverse = (cut: Split, line: Line, kind: 'inside' | 'outside', middle?: number): Facet[] => {
  const r = reflection(line);
  const flap = cut.before.filter((f) => cut.moving.has(f.id));
  const first = flap[middle ?? Math.ceil(flap.length / 2)];
  if (!first) throw new Error('a reverse fold needs at least two layers');
  // the stationary half of the same facet sits just below it in the cut list and belongs to the upper layers
  const at = cut.before.indexOf(first), twin = cut.before[at - 1];
  const cutoff = twin && !cut.moving.has(twin.id) && sameMatrix(twin.t, first.t) && joints(twin, first).length ? at - 1 : at;
  const turn = (f: Facet) => ({ ...f, t: compose(r, f.t) });
  const low = cut.before.slice(0, cutoff), high = cut.before.slice(cutoff);
  const still = (a: Facet[]) => a.filter((f) => !cut.moving.has(f.id));
  const moved = (a: Facet[]) => a.filter((f) => cut.moving.has(f.id)).map(turn).reverse();
  if (kind === 'inside') return [...still(low), ...moved(low), ...moved(high), ...still(high)];
  // an outside reverse wraps only the layers it is hinged to, not everything else on the table
  const held = (f: Facet, side: Facet[]) => side.some((m) => cut.moving.has(m.id) && joints(f, m).length > 0);
  const below = still(low), above = still(high);
  const first0 = below.findIndex((f) => held(f, low)), last0 = above.findLastIndex((f) => held(f, high));
  below.splice(first0 < 0 ? 0 : first0, 0, ...moved(low));
  above.splice(last0 < 0 ? above.length : last0 + 1, 0, ...moved(high));
  return [...below, ...above];
};

export const transform = (model: Model, m: M): Facet[] => model.map((f) => ({ ...f, t: compose(m, f.t) }));
export const turnOver = (model: Model): Facet[] => transform(model, [-1, 0, 0, 1, 0, 0]).reverse();

/** scores a crease through every layer it crosses (or the chosen flap) without moving anything */
export const score = (model: Model, line: Line, grabs: Grab[] | 'all' = 'all'): Facet[] => {
  const only = grabs === 'all' ? null : new Set(grabs.map((g) => pick(model, g as Spot)));
  return model.map((f, i) => {
    if (only && !only.has(i)) return f;
    const inv = inverse(f.t), a = apply(inv, line[0]), b = apply(inv, line[1]);
    const d = mul([b[0] - a[0], b[1] - a[1]], 20 / dist(a, b));
    const s = clipSegment(f.paper, [[a[0] - d[0], a[1] - d[1]], add(a, d)]);
    return s ? { ...f, creases: [...f.creases, s] } : f;
  });
};

export const bounds = (model: Model): [number, number, number, number] => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const f of model) for (const [x, y] of placed(f)) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
};

/** Physical sanity checks, used by `npm test`. Returns human-readable problems. */
export const audit = (model: Model): string[] => {
  const real = model.filter((f) => f.face === undefined);
  const problems: string[] = [];
  const hinges: { i: number; j: number; seg: Line; flat: boolean }[] = [];
  for (let i = 0; i < real.length; i++)
    for (let j = i + 1; j < real.length; j++)
      for (const s of joints(real[i], real[j])) {
        const a = s.map((p) => apply(real[i].t, p)), b = s.map((p) => apply(real[j].t, p));
        if (dist(a[0], b[0]) > 1e-4 || dist(a[1], b[1]) > 1e-4) problems.push(`tear between ${i} and ${j}`);
        hinges.push({ i, j, seg: a as unknown as Line, flat: sameMatrix(real[i].t, real[j].t) });
      }
  const at = (s: Line, t: number): P => [s[0][0] + (s[1][0] - s[0][0]) * t, s[0][1] + (s[1][1] - s[0][1]) * t];
  for (const h of hinges) {
    for (let k = h.i + 1; k < h.j; k++) {
      const poly = placed(real[k]);
      if ([0.12, 0.37, 0.5, 0.63, 0.88].some((t) => inside(poly, at(h.seg, t), 1e-3))) problems.push(`layer ${k} passes through hinge ${h.i}-${h.j}`);
    }
    if (h.flat) continue;
    for (const g of hinges) {
      if (g === h || g.flat || !(h.i < g.i && g.i < h.j && h.j < g.j)) continue;
      const s = sharedSegment(h.seg[0], h.seg[1], g.seg[0], g.seg[1]);
      if (!s) continue;
      const side = (i: number) => Math.sign(signed(h.seg, centroid(placed(real[i]))));
      if (side(h.i) === side(g.i)) problems.push(`hinges ${h.i}-${h.j} and ${g.i}-${g.j} cross`);
    }
  }
  const sheets = new Map<number, number>();
  for (const f of real) sheets.set(f.sheet, (sheets.get(f.sheet) ?? 0) + Math.abs(area(f.paper)));
  return problems;
};
export { EPS };
