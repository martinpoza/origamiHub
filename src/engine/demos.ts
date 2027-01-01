/** Small 3D scenes that act out each sign on the symbols page. `t` runs from 0 (as drawn) to 1 (movement done). */
import { type Solid, project } from './pose';
import type { Facet } from './fold';

type V = [number, number, number];
type Piece = Pick<Solid, 'points' | 'face'>;
export interface Demo {
  at: (t: number) => Piece[];
  /** where the viewer stands once the sheet tips over: lean of the table, and turn around it */
  lean: number;
  turn: number;
  /** how far the view swings from side to side */
  swing: number;
}

const RAD = Math.PI / 180;
const plain = (...points: V[]): Piece => ({ points, face: 'back' });
const spin = (pieces: Piece[], f: (p: V) => V): Piece[] => pieces.map((s) => ({ ...s, points: s.points.map(f) }));
/** swings points about an axis lying on the sheet, through `a` with direction `u`; positive lifts the left-hand side */
const hinge = (a: [number, number], deg: number, u: [number, number]) => ([x, y, z]: V): V => {
  const l = Math.hypot(...u), ux = u[0] / l, uy = u[1] / l, dx = x - a[0], dy = y - a[1];
  const along = dx * ux + dy * uy, off = -dx * uy + dy * ux, c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  const o = off * c - z * s;
  return [a[0] + along * ux - o * uy, a[1] + along * uy + o * ux, off * s + z * c];
};

const lower = plain([-1, -1, 0], [1, -1, 0], [1, 0, 0], [-1, 0, 0]), upper = plain([-1, 0, 0], [1, 0, 0], [1, 1, 0], [-1, 1, 0]);
const left = plain([-1, -1, 0], [0, -1, 0], [0, 1, 0], [-1, 1, 0]), right = plain([0, -1, 0], [1, -1, 0], [1, 1, 0], [0, 1, 0]);
/** the sheet with its upper right corner folded in by `k`, opened by `deg` */
const cornered = (k: number, deg: number): Piece[] => [
  plain([-1, -1, 0], [1, -1, 0], [1, 1 - k, 0], [1 - k, 1, 0], [-1, 1, 0]),
  ...spin([plain([1, 1 - k, 0], [1, 1, 0], [1 - k, 1, 0])], hinge([1, 1 - k], deg, [1, -1])),
];

export const demos = {
  valley: { at: (t) => [lower, ...spin([upper], hinge([0, 0], 176 * t, [1, 0]))], lean: 56, turn: 28, swing: 12 },
  mountain: { at: (t) => [lower, ...spin([upper], hinge([0, 0], -166 * t, [1, 0]))], lean: 72, turn: -62, swing: 12 },
  unfold: { at: (t) => [left, ...spin([right], hinge([0, 0], 176 * t, [0, -1]))], lean: 56, turn: 24, swing: 12 },
  crease: { at: (t) => [...spin([lower], hinge([0, 0], 32 * t, [-1, 0])), ...spin([upper], hinge([0, 0], 32 * t, [1, 0]))], lean: 58, turn: 32, swing: 14 },
  push: {
    // the waterbomb collapse, solved exactly: both large triangles tip back while the side creases are drawn in
    at: (t) => {
      const s = Math.sin(80 * RAD * t), c = Math.cos(80 * RAD * t), m = (1 - s * s) / (1 + s * s), n = (2 * s) / (1 + s * s), up = s * 0.55;
      const o: V = [0, 0, up], p = (x: number, y: number): V => [x, y * c, up - s], e = (x: number): V => [x * m, 0, up - n];
      return [
        plain(o, p(1, 1), p(-1, 1)), plain(o, p(-1, -1), p(1, -1)),
        plain(o, p(-1, 1), e(-1)), plain(o, e(-1), p(-1, -1)), plain(o, e(1), p(1, 1)), plain(o, p(1, -1), e(1)),
      ];
    },
    lean: 52, turn: 26, swing: 16,
  },
  pull: { at: (t) => cornered(1, 176 * (1 - t)), lean: 54, turn: 18, swing: 12 },
  turn: { at: (t) => spin(cornered(0.5, 176), hinge([0, 0], -180 * t, [0, 1])), lean: 28, turn: 8, swing: 5 },
  rotate: { at: (t) => spin(cornered(0.5, 176), ([x, y, z]) => { const a = 90 * RAD * t; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; }), lean: 52, turn: 0, swing: 5 },
} satisfies Record<string, Demo>;

/** `tip` runs from 0, seen flat from above like the diagram, to 1, seen from the side */
export const stage = (d: Demo, t: number, tip: number, swing: number): Facet[] => {
  const a = (d.turn + swing * d.swing) * tip * RAD, c = Math.cos(a), s = Math.sin(a);
  const turned = spin(d.at(t), ([x, y, z]) => [x * c - y * s, x * s + y * c, z]);
  return project(turned.map((p) => ({ ...p, sheet: 0 })), { pitch: -d.lean * tip }).map((f) => ({ ...f, light: 1 + ((f.light ?? 1) - 1) * tip }));
};
