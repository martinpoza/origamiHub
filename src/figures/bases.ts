/** Folding sequences shared by many models, and a few drawing helpers. */
import type { Line, P } from '../engine/geometry';
import type { Facet, Model } from '../engine/fold';
import { type Solid, type View, project } from '../engine/pose';
import { type Mark, type Studio, H, V, horizontal, through } from '../engine/studio';

export const T = Math.SQRT2 - 1; // tan 22.5°

type Shape = { p: P[]; side?: 'front' | 'back'; light?: number; sheet?: number };
/** illustration-only polygons, for stages where the paper is no longer flat */
export const drawing = (shapes: Shape[]): Model =>
  shapes.map((s, i): Facet => ({ id: `d${i}`, sheet: s.sheet ?? 0, paper: s.p, t: [1, 0, 0, 1, 0, 0], creases: [], face: s.side ?? 'front', light: s.light ?? 1 }));
export const solid = (solids: (Omit<Solid, 'face' | 'sheet'> & Partial<Solid>)[], view: View): Model =>
  project(solids.map((s) => ({ face: 'front', sheet: 0, ...s })), view);

const pull = (from: P, to: P, bend?: number): Mark => ({ kind: 'arrow', from, to, style: 'pull', bend });
const both: Line[] = [through(0, 0, 45), through(0, 0, -45)];

/** diamond sheet → preliminary base: closed point at (0,0), open point at (0,-1) */
export const preliminaryBase = (s: Studio) => {
  s.step('Begin with the plain side facing you. Fold the sheet corner to corner both ways, opening it flat after each fold.', (q) => q.precrease(H, [0, -1]).precrease(V, [1, 0]), 'Run a fingernail along each crease. Sharp guide lines make every later fold easier.');
  s.step('Turn the paper over, then fold it edge to edge both ways and unfold again.', (q) => q.turnOver().precrease(both[0], [1, -1]).precrease(both[1], [-1, -1]));
  s.step('Turn back to the plain side. Bring the left, right and top corners down together to the bottom corner; the paper collapses into a small layered diamond.', (q) => {
    q.turnOver();
    q.mark({ kind: 'valley', line: H }, { kind: 'mountain', line: [[-0.5, -0.5], [0.5, 0.5]] }, { kind: 'mountain', line: [[-0.5, 0.5], [0.5, -0.5]] }, pull([1, 0], [0.06, -0.94], -0.25), pull([-1, 0], [-0.06, -0.94], 0.25), pull([0, 1], [0, -0.78], 0.12));
    q.valley(H, [0, 1], { mute: true }).reverse(both[1], [1, 0], { mute: true }).reverse(both[0], [-1, 0], { mute: true });
  }, 'This is the preliminary base. You should count two flaps on the left and two on the right.');
};

/** square sheet → waterbomb base: closed point at (0,0), corners at (±1,-1) */
export const waterbombBase = (s: Studio) => {
  s.step('With the plain side up, fold both diagonals and unfold.', (q) => q.precrease(both[0], [1, -1]).precrease(both[1], [1, 1]));
  s.step('Turn over. Fold the top edge to the bottom edge, crease and unfold.', (q) => q.turnOver().precrease(H, [0, 1]));
  s.step('Turn back. Push the two side edges inward and let the top edge come down to the bottom edge. The paper flattens into a triangle.', (q) => {
    q.turnOver();
    q.mark({ kind: 'mountain', line: H }, { kind: 'valley', line: [[-1, -1], [1, 1]] }, { kind: 'valley', line: [[-1, 1], [1, -1]] }, { kind: 'push', at: [1, 0], dir: [-1, 0] }, { kind: 'push', at: [-1, 0], dir: [1, 0] }, pull([0, 1], [0, -0.9], 0.15));
    q.valley(H, [0, 1], { mute: true }).reverse(both[1], [1, -0.1], { mute: true }).reverse(both[0], [-1, -0.1], { mute: true });
  }, 'This is the waterbomb base: two flaps on each side, closed at the top.');
};

const kite = (deg: number): Line => through(0, -1, deg);
/** petal-folds the upper face of a preliminary base. `tip` names the corner of the sheet that is lifted. */
const petal = (s: Studio, tip: P) => {
  s.valley(kite(67.5), [0.45, -0.5], { grab: { at: [0.42, -0.5] }, mute: true });
  s.valley(kite(112.5), [-0.45, -0.5], { grab: { at: [-0.42, -0.5] }, mute: true });
  s.valley(horizontal(-1 + Math.SQRT1_2), [0, -1], { grab: { paper: tip }, mute: true, keepOrder: true, place: { above: { paper: [0, tip[1] / 6] } } });
};
const petalMarks: Mark[] = [
  { kind: 'valley', line: [[-0.2929, -0.2929], [0.2929, -0.2929]] }, { kind: 'mountain', line: [[0, -1], [0.2929, -0.2929]] }, { kind: 'mountain', line: [[0, -1], [-0.2929, -0.2929]] },
  pull([0, -1], [0, 0.4], 0.16), { kind: 'push', at: [0.42, -0.58], dir: [-1, 0] }, { kind: 'push', at: [-0.42, -0.58], dir: [1, 0] },
];
/** preliminary base → bird base: wings point to (0, 0.414), legs to (0,-1) */
export const birdBase = (s: Studio) => {
  s.step('Fold the lower edges of the top layer to the centre line, and fold the closed top corner down over them. Crease well, then unfold all three.', (q) =>
    q.precrease(kite(67.5), [0.45, -0.5], { grab: { at: [0.42, -0.5] } }).precrease(kite(112.5), [-0.45, -0.5], { grab: { at: [-0.42, -0.5] } }).precrease(horizontal(-1 + Math.SQRT1_2), [0, 0]));
  s.step('Petal fold: lift the single top layer from the bottom corner, as far as it will go. The sides swing in to meet at the centre.', (q) => { q.mark(...petalMarks); petal(q, [0, 0.9]); }, 'Let the creases you just made do the work. The two side folds change direction as the point rises.');
  s.step('Turn the model over and make the same creases and the same petal fold on this side.', (q) => { q.turnOver(); q.mark(...petalMarks); petal(q, [0, -0.9]); }, 'You now have a bird base: two broad flaps pointing up, two slim legs pointing down.');
};
export const narrowLine = (side: 1 | -1) => kite(90 - side * 11.25);
export const narrow = (s: Studio) => {
  s.step('Fold the lower outer edges of the top layers in to the centre line.', (q) => q.valley(narrowLine(1), [0.25, -0.4], { grab: { at: [0.2, -0.4] } }).valley(narrowLine(-1), [-0.25, -0.4], { grab: { at: [-0.2, -0.4] } }), 'Leave a hair’s breadth at the centre so the thick layers can bend later.');
  s.step('Turn over and repeat on the other side.', (q) => q.turnOver().valley(narrowLine(1), [0.25, -0.4], { grab: { at: [0.2, -0.4] } }).valley(narrowLine(-1), [-0.25, -0.4], { grab: { at: [-0.2, -0.4] } }));
};

/** a slim spindle: both long corners narrowed twice */
export const spindle = (s: Studio, first: string, tip?: string) => {
  s.step(first, (q) => q.precrease(V, [1, 0]).valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]), tip);
  s.step('Fold the long edges in to the centre line again.', (q) => q.valley(through(0, 1, -78.75), [0.5, -0.3]).valley(through(0, 1, -101.25), [-0.5, -0.3]));
};

/** finished flower pictures: rings of two-facet petals seen from above */
export const blossom = (rings: { n: number; r: number; w: number; from?: number; turn?: number; side?: 'front' | 'back'; light?: number; notch?: number }[], sheet = 0): Model =>
  drawing(rings.flatMap(({ n, r, w, from = 0, turn = 0, side = 'front', light = 1, notch = 0.62 }) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((turn + (360 / n) * i) * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)], v: P = [-u[1], u[0]];
      const at = (x: number, y: number): P => [u[0] * x + v[0] * y, u[1] * x + v[1] * y];
      const sun = 0.1 * (v[0] * -0.5 + v[1] * 0.8);
      return [
        { p: [at(from, 0), at(r * notch, w), at(r, 0)], side, light: light + sun, sheet },
        { p: [at(from, 0), at(r, 0), at(r * notch, -w)], side, light: light - sun - 0.05, sheet },
      ];
    }).flat()));
