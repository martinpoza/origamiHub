/** A small language for writing tutorials: each `step` folds the model and records what to draw. */
import {
  type Line, type P, apply, centroid, compose, dist, inside, reflection, rotation, scaling, signed, translation, bisect, between,
} from './geometry';
import {
  type Facet, type Grab, type Model, type Place, type Spot, placed, reflect, reflectReverse, resetIds, score, sheetOf, split, transform, turnOver,
} from './fold';

export type Mark =
  | { kind: 'valley' | 'mountain' | 'crease'; line: Line }
  | { kind: 'arrow'; from: P; to: P; style: 'valley' | 'mountain' | 'both' | 'pull'; bend?: number }
  | { kind: 'push'; at: P; dir: P }
  | { kind: 'turn' }
  | { kind: 'rotate'; deg: number }
  | { kind: 'dot'; at: P; label?: string };

export interface Motion { from: Model; to: Model; deg?: number }
export interface Step {
  text: string;
  tip?: string;
  /** what the diagram shows. When a step opens by turning the paper, this is the model already turned. */
  before: Model;
  after: Model;
  marks: Mark[];
  motions: Motion[];
}

interface Common { place?: Place; mute?: boolean; keepOrder?: boolean; bend?: number; grab?: Grab | Grab[] | 'all' }

const grabs = (g: Common['grab']): Grab[] | 'all' => (!g || g === 'all' ? 'all' : Array.isArray(g) ? g : [g]);

export class Studio {
  model: Model = [];
  steps: Step[] = [];
  private opening: Model = [];
  private marks: Mark[] = [];
  private motions: Motion[] = [];
  private sheets = 0;
  private stash = new Map<string, Model>();

  constructor() { resetIds(); }

  /* ---- paper ---- */
  /** start with a sheet: 'diamond' has corners at (±1,0),(0,±1); 'square' at (±1,±1) */
  paper(shape: 'diamond' | 'square' | readonly P[], colourUp = false) {
    const pts: readonly P[] = shape === 'diamond' ? [[0, -1], [1, 0], [0, 1], [-1, 0]]
      : shape === 'square' ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : shape;
    this.model = sheetOf(pts, this.sheets++);
    if (colourUp) this.model = turnOver(this.model);
    return this;
  }
  rect(w: number, h: number, colourUp = false) {
    return this.paper([[-w, -h], [w, -h], [w, h], [-w, h]], colourUp);
  }
  keep(name: string) { this.stash.set(name, this.model); return this; }
  recall(name: string) { return this.stash.get(name)!; }
  /** replaces what is on the table, e.g. when a second sheet begins or modules are assembled */
  put(model: Model) { this.model = model.map((f, i) => ({ ...f, id: `k${this.steps.length}-${i}` })); return this; }

  /* ---- steps ---- */
  step(text: string, act: (s: Studio) => void, tip?: string) {
    this.opening = this.model;
    this.marks = []; this.motions = [];
    act(this);
    this.steps.push({ text, tip, before: this.opening, after: this.model, marks: this.marks, motions: this.motions });
    return this;
  }
  /** a turn that opens a step is shown as done once anything else happens in that step */
  private settle() {
    if (this.motions.length && this.marks.every((m) => m.kind === 'turn' || m.kind === 'rotate')) this.opening = this.model;
  }
  private move(from: Model, to: Model, deg?: number) { this.motions.push({ from, to, deg }); this.model = to; }

  /* ---- folds ---- */
  /** folds the paper on the `toward` side of `line` over to the front */
  valley(line: Line, toward: P, o: Common = {}) { return this.fold('valley', line, toward, o); }
  /** folds it away behind */
  mountain(line: Line, toward: P, o: Common = {}) { return this.fold('mountain', line, toward, o); }
  /** brings point a onto point b */
  bring(a: P, b: P, o: Common = {}) { return this.fold('valley', between(a, b), a, o); }

  private fold(kind: 'valley' | 'mountain', line: Line, toward: P, o: Common) {
    this.settle();
    const cut = split(this.model, line, toward, grabs(o.grab));
    if (!o.mute) {
      this.marks.push({ kind, line: cut.extent });
      this.marks.push({ kind: 'arrow', from: cut.tip, to: apply(reflection(line), cut.tip), style: kind, bend: o.bend });
    }
    this.move(cut.before, reflect(cut, line, o.place ?? (kind === 'valley' ? 'top' : 'bottom'), o.keepOrder));
    return this;
  }
  /** fold and unfold, leaving a guide crease */
  precrease(line: Line, toward: P, o: Common = {}) {
    this.settle();
    const g = grabs(o.grab), cut = split(this.model, line, toward, g);
    if (!o.mute) {
      this.marks.push({ kind: 'valley', line: cut.extent });
      this.marks.push({ kind: 'arrow', from: cut.tip, to: apply(reflection(line), cut.tip), style: 'both', bend: o.bend });
    }
    const folded = reflect(cut, line, 'top');
    const scored = score(this.model, line, g);
    this.motions.push({ from: cut.before, to: folded }, { from: folded, to: cut.before });
    this.model = scored;
    return this;
  }
  reverse(line: Line, toward: P, o: Common & { middle?: number; kind?: 'inside' | 'outside' } = {}) {
    this.settle();
    const kind = o.kind ?? 'inside';
    const cut = split(this.model, line, toward, grabs(o.grab));
    if (!o.mute) {
      const to = apply(reflection(line), cut.tip);
      this.marks.push({ kind: kind === 'inside' ? 'mountain' : 'valley', line: cut.extent });
      this.marks.push({ kind: 'arrow', from: cut.tip, to, style: kind === 'inside' ? 'mountain' : 'valley', bend: o.bend });
      if (kind === 'inside') this.marks.push({ kind: 'push', at: cut.tip, dir: [to[0] - cut.tip[0], to[1] - cut.tip[1]] });
    }
    this.move(cut.before, reflectReverse(cut, line, kind, o.middle));
    return this;
  }
  /**
   * Bends the end of a slim point. `near` is roughly where the tip is, `from` the way it points now (degrees),
   * `d` how far back from the tip to crease, `to` where it should point afterwards.
   */
  crook(near: P, from: number, d: number, to: number, kind: 'inside' | 'outside' = 'inside') {
    const tip = this.model.flatMap(placed).reduce((a, b) => (dist(a, near) < dist(b, near) ? a : b));
    const r = (from * Math.PI) / 180;
    return this.reverse(through(tip[0] - d * Math.cos(r), tip[1] - d * Math.sin(r), (from + to) / 2), tip, { kind, grab: { tip } });
  }
  outside(line: Line, toward: P, o: Common & { middle?: number } = {}) { return this.reverse(line, toward, { ...o, kind: 'outside' }); }
  /**
   * Squash fold. The flap's spine is swung onto the hinge along `line`, then its upper layer opens across `hinge`.
   * `tip` is a point on the flap beyond the crease.
   */
  squash(line: Line, tip: P, hinge: Line, lift: Spot, o: Common = {}) {
    this.settle();
    const from = this.model;
    const cut = split(from, line, tip, grabs(o.grab ?? { at: tip }));
    const over = apply(reflection(line), cut.tip);
    if (!o.mute) {
      this.marks.push({ kind: 'valley', line: cut.extent });
      this.marks.push({ kind: 'arrow', from: cut.tip, to: over, style: 'pull', bend: o.bend });
      this.marks.push({ kind: 'push', at: cut.tip, dir: [over[0] - cut.tip[0], over[1] - cut.tip[1]] });
    }
    const half = reflect(cut, line, 'top');
    const cut2 = split(half, hinge, 'at' in lift ? lift.at : over, [lift]);
    const done = reflect(cut2, hinge, o.place ?? 'top', true);
    this.move(cut2.before, done);
    return this;
  }
  /**
   * Opens a flat pocket and presses it flat the other way, so its front and back centres become the new sides.
   * `wall` is how many facets make up the back of the pocket.
   */
  openPocket(apex: P, corner: P, wall: number) {
    this.settle();
    const start = this.model, axis: Line = [apex, [apex[0], apex[1] - 1]];
    const half = split(start, axis, [-corner[0], corner[1]], 'all');
    const parent = (f: Facet) => start.findIndex((g) => g.sheet === f.sheet && inside(g.paper, centroid(f.paper)));
    const back = new Set(half.before.filter((f) => parent(f) < wall).map((f) => f.id));
    const folded = reflect(half, axis, 'bottom'), edge: Line = [apex, corner], r = reflection(edge);
    const turn = (f: Facet) => (back.has(f.id) ? { ...f, t: compose(r, f.t) } : f);
    const low = folded.filter((f) => half.moving.has(f.id)).map(turn), high = folded.filter((f) => !half.moving.has(f.id)).map(turn);
    const isBack = (f: Facet) => back.has(f.id), isFront = (f: Facet) => !back.has(f.id);
    this.move(half.before, [...low.filter(isFront), ...low.filter(isBack).reverse(), ...high.filter(isBack).reverse(), ...high.filter(isFront)]);
    return this;
  }
  turnOver() { this.marks.push({ kind: 'turn' }); this.move(this.model, turnOver(this.model)); return this; }
  rotate(deg: number) {
    this.marks.push({ kind: 'rotate', deg });
    this.move(this.model, transform(this.model, rotation(deg)), deg);
    return this;
  }
  /** silent repositioning */
  shift(x: number, y: number, k = 1) { this.model = transform(this.model, compose(translation(x, y), scaling(k))); return this; }
  mark(...m: Mark[]) { this.settle(); this.marks.push(...m); return this; }
  /** jump to a drawn state (3D shaping, assembly) */
  become(model: Model) { this.model = model; return this; }
}

/** places finished pieces together in one picture */
export const arrange = (...parts: { model: Model; x?: number; y?: number; deg?: number; k?: number }[]): Facet[] =>
  parts.flatMap(({ model, x = 0, y = 0, deg = 0, k = 1 }, n) =>
    transform(model, compose(translation(x, y), compose(rotation(deg), scaling(k)))).map((f) => ({ ...f, id: `a${n}-${f.id}`, sheet: f.sheet + n * 100 })));

/* lines people fold along all the time */
export const V: Line = [[0, -1], [0, 1]];
export const H: Line = [[-1, 0], [1, 0]];
export const vertical = (x: number): Line => [[x, -1], [x, 1]];
export const horizontal = (y: number): Line => [[-1, y], [1, y]];
export const through = (x: number, y: number, deg: number): Line => {
  const r = (deg * Math.PI) / 180;
  return [[x, y], [x + Math.cos(r), y + Math.sin(r)]];
};
export { bisect, between, dist, signed };
