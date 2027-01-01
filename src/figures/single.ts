/** Figures from one square, or at most two. */
import { type Line, type P, apply, reflection } from '../engine/geometry';
import { type Grab, type Model } from '../engine/fold';
import { type Studio, H, V, horizontal, through, vertical } from '../engine/studio';
import { drawing } from './bases';
import { assemble, curve, fan, limb, ribbon, squeeze } from './pieces';
import type { FigureDef } from './types';

const FLAT = 'One square from beginning to end, with no cutting or glue. The folds are exact; the standing figure in the last picture is a drawn view.';
const GATHERED = 'One square from beginning to end. The pleats are exact; once gathered and spread they curve in space, so the last stages are drawn views.';

/**
 * A pleat that turns a flap. Both creases run out from `s`: the first at angle `a`, the second at `b` (as measured before folding).
 * The part of the paper holding `tip` swings by twice the difference. Returns where the tip lands.
 */
const turn = (q: Studio, s: P, a: number, b: number, tip: P, side: 'behind' | 'front' = 'behind', grab: Grab | 'all' = 'all', mute = false): P => {
  const one = through(s[0], s[1], a), two = through(s[0], s[1], 2 * a - b), mid = apply(reflection(one), tip);
  const fold = (l: Line, t: P, g: Grab | 'all') => (side === 'behind' ? q.mountain(l, t, { grab: g, mute }) : q.valley(l, t, { grab: g, mute }));
  fold(one, tip, grab); fold(two, mid, { tip: mid });
  return apply(reflection(two), mid);
};
/** the same on both sides */
const turnBoth = (q: Studio, s: P, a: number, b: number, tip: P, side: 'behind' | 'front' = 'behind', grab: 'all' | 'tip' = 'all', mute = false): P => {
  turn(q, [-s[0], s[1]], 180 - a, 180 - b, [-tip[0], tip[1]], side, grab === 'all' ? 'all' : { tip: [-tip[0], tip[1]] }, mute);
  return turn(q, s, a, b, tip, side, grab === 'all' ? 'all' : { tip }, mute);
};
/** pleats a square along its diagonal, ready to be gathered at the neck */
const gather = (s: Studio) => {
  const n = 8, xs = Array.from({ length: n - 1 }, (_, i) => 1 - (2 * (i + 1)) / n), ruled = (x: number): Line => [[x, Math.abs(x) - 1], [x, 1 - Math.abs(x)]];
  s.paper('diamond');
  s.step('Plain side up, with a corner at the top. Divide the sheet into eight equal strips that run from top to bottom, unfolding each time.', (q) => {
    xs.forEach((x) => { q.precrease(vertical(x), [1, 0], { mute: true }); });
    q.mark(...xs.map((x) => ({ kind: 'valley' as const, line: ruled(x) })));
  }, 'Eight strips keep the diagram clear. Halve them again on thin paper: sixteen give the fine pleats of the finished picture.');
  const pleat = (q: Studio, i: number, mute: boolean) => (i % 2 ? q.mountain(vertical(xs[i]), [1, 0.001], { mute }) : q.valley(vertical(xs[i]), [1, 0.001], { mute }));
  s.step('Fold the right corner to the front, and the next strip behind.', (q) => { pleat(q, 0, false); pleat(q, 1, false); });
  s.step('Carry on, front and back in turn, until the sheet is one pleated band, longest in the middle.', (q) => {
    xs.slice(2).forEach((x, i) => q.mark({ kind: i % 2 ? 'mountain' : 'valley', line: ruled(x) }));
    xs.slice(2).forEach((_, i) => pleat(q, i + 2, true));
  }, 'Press it under a book. The crisper the pleats, the better they will open.');
};
type Poly = { p: P[]; light?: number; side?: 'front' | 'back' };
const mirror = (ps: Poly[]): Poly[] => [...ps, ...ps.map((f) => ({ ...f, p: f.p.map(([x, y]): P => [-x, y]), light: (f.light ?? 1) * 0.86 }))];
const at = (model: Model, x: number, y: number, k = 1): Model => model.map((f, i) => ({ ...f, id: `${f.id}-${x}-${y}-${k}-${i}`, paper: f.paper.map(([a, b]): P => [x + a * k, y + b * k]) }));
const stack = (...m: Model[]): Model => m.flatMap((v, k) => v.map((f, i) => ({ ...f, id: `s${k}-${i}` })));

/** one long pleated plume of five, bending away from the middle */
const ribbonTail = (k: number): Model => {
  const end: P = [k * 0.42, -1.45 + Math.abs(k) * 0.16];
  return ribbon(curve([[k * 0.02, 0.02], [k * 0.07, -0.45], [k * 0.2, -0.95], end]), (t) => 0.022 + 0.085 * Math.sin(3.1 * t ** 1.5), 24, 0.14, k % 2 ? 'back' : 'front');
};

const all: FigureDef[] = [
  {
    id: 'night-angel', name: 'Night Angel', kanji: '夜の天使', reading: 'yoru no tenshi',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'Thin black paper; washi or tissue holds the curves best' }, tone: ['#55525c', '#b39a62'], added: '2027-01-02',
    intro: 'Dark wings held wide above a gown that sweeps the floor. Gather a pleated square at the waist and she is already there.',
    note: GATHERED,
    build(s) {
      gather(s);
      const skirt = fan({ n: 15, from: -128, to: -56, notch: 0.03, reach: (t) => 1.2 + 0.1 * Math.sin(t * 3.14) }), feathers = (k: 1 | -1) => fan({ n: 9, from: k > 0 ? -34 : 214, to: k > 0 ? 42 : 138, notch: 0.13, reach: (t) => 0.5 + 0.66 * Math.sin(0.15 + t * 1.5) });
      const torso = fan({ n: 6, from: 62, to: 118, reach: () => 0.46 });
      s.step('Tie the band tightly with thread, a little above the middle. Let the lower part open into a long skirt.', (q) => q.become(stack(torso, skirt)));
      const wings = [at(feathers(-1), -0.1, 0.3), at(feathers(1), 0.1, 0.3)];
      s.step('Above the thread, draw the outer pleats out to the left and right for the wings. Keep the middle ones together.', (q) => q.become(stack(...wings, torso, skirt)));
      const head = at(drawing(mirror([{ p: [[0, 0.3], [0.13, 0.2], [0.17, 0.03], [0, -0.1]], light: 1.12 }])), 0, 0.5);
      const arms = drawing(mirror([{ p: [[0.14, 0.42], [0.2, 0.36], [0.33, 0.1], [0.27, 0.08]], light: 1.2 }, { p: [[0.27, 0.08], [0.33, 0.1], [0.5, 0.16], [0.44, 0.07]], light: 0.95 }]));
      s.step('Fold the long middle point down over the front for a bowed hood. Pinch one pleat on each side into a slender arm.', (q) => q.become(stack(...wings, torso, skirt, arms, head)));
    },
  },
  {
    id: 'guardian', name: 'Hooded Angel', kanji: '守護天使', reading: 'shugo tenshi',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'Kraft or bark paper, paler on the reverse' }, tone: ['#b07a45', '#dcb88c'], added: '2027-01-02',
    intro: 'A deep hood, wide sleeves, wings raised as if to shelter someone. The face is a blank fold of the paler side.',
    note: GATHERED,
    build(s) {
      gather(s);
      const skirt = fan({ n: 9, from: -112, to: -68, reach: () => 1.3 }), panel = drawing(mirror([{ p: [[0.02, 0.28], [0.13, 0.22], [0.62, -0.98], [0.3, -1.2]], light: 1.16 }]));
      const wing = (k: 1 | -1) => fan({ n: 10, from: k > 0 ? -18 : 198, to: k > 0 ? 50 : 130, notch: 0.05, side: 'back', reach: (t) => 0.5 + 0.55 * t });
      const wings = [at(wing(-1), -0.08, 0.18), at(wing(1), 0.08, 0.18)];
      s.step('Tie the band with thread, one third of the way down. Open the lower part, and fold the outermost pleat on each side forward as the edge of a cloak.', (q) => q.become(stack(at(skirt, 0, 0.15), panel, drawing(mirror([{ p: [[0, 0.2], [0.13, 0.22], [0, 0.95]], light: 1 }])))));
      s.step('Above the thread, fan the pleats out to both sides for the wings, leaving the middle point standing.', (q) => q.become(stack(...wings, at(skirt, 0, 0.15), panel, drawing(mirror([{ p: [[0, 0.2], [0.13, 0.22], [0, 0.95]], light: 1 }])))));
      const sleeves = drawing(mirror([{ p: [[0.1, 0.24], [0.24, 0.14], [0.56, -0.28], [0.36, -0.3]], light: 1.1 }, { p: [[0.36, -0.3], [0.56, -0.28], [0.47, -0.56]], light: 0.72 }, { p: [[0.56, -0.28], [0.5, -0.24], [0.64, -0.5]], light: 1, side: 'back' }]));
      const hood = drawing(mirror([{ p: [[0, 0.7], [0.15, 0.58], [0.18, 0.36], [0, 0.14]], light: 1.06 }, { p: [[0, 0.63], [0.095, 0.52], [0.09, 0.39], [0, 0.24]], light: 0.45 }, { p: [[0, 0.58], [0.065, 0.5], [0.06, 0.4], [0, 0.28]], light: 1.1, side: 'back' }]));
      s.step('The two side corners of the sheet hang free beside the gown. Bring them forward as sleeves, and open their ends.', (q) => q.become(stack(...wings, at(skirt, 0, 0.15), panel, sleeves, drawing(mirror([{ p: [[0, 0.2], [0.13, 0.22], [0, 0.95]], light: 1 }])))));
      s.step('Fold the standing point down and up again so the pale side shows, then wrap its edges forward into a hood.', (q) => q.become(stack(...wings, at(skirt, 0, 0.15), panel, sleeves, hood)));
    },
  },
  {
    id: 'wraith', name: 'Wraith', kanji: '亡霊', reading: 'bōrei',
    categories: ['Angels & Fantasy'], difficulty: 'Intermediate', minutes: 15,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Midnight blue or black, the same on both sides if you can find it' }, tone: ['#46505f', '#272c36'], added: '2027-01-02',
    intro: 'Arms out, hood forward, and nobody inside. The sleeves are two corners of the square, the trailing hem is a third.',
    note: FLAT,
    build(s) {
      s.paper('diamond', true);
      s.step('Begin with the coloured side up. Fold the top corner behind to the bottom corner.', (q) => q.mountain(H, [0, 1]));
      s.step('Fold that corner up again behind, so that a triangle stands above the long edge. It will be the hood.', (q) => q.mountain(horizontal(-0.29), [0, -1], { grab: { at: [0, -0.95], layer: -1 } }));
      s.step('Make a slanting pleat on both sides: fold the corner behind, then out again. The sleeves now stand clear of the cloak.', (q) => { turnBoth(q, [0.42, 0], -84, -73, [1, 0]); });
      s.step('Fold in half, the right side going behind.', (q) => q.mountain(V, [0.5, -0.1]));
      s.step('Open the cloak so it stands. Bring the sleeves forward, bend their ends down for hands, and hook the hood over at the top.', (q) => q.become(drawing([
        { p: [[0.42, -0.86], [0.86, -0.74], [0.42, -0.62]], light: 0.7 }, { p: [[0.86, -0.74], [0.76, -0.7], [0.84, -0.44]], light: 1.05 },
        { p: [[-0.3, 0.16], [-0.1, 0.24], [-0.16, 0.02], [-0.42, 0.06]], light: 0.72 }, { p: [[-0.3, 0.16], [-0.42, 0.06], [-0.78, 0.1], [-0.72, 0.2]], light: 0.86 }, { p: [[-0.72, 0.2], [-0.78, 0.1], [-0.84, -0.16]], light: 0.66 }, { p: [[-0.72, 0.2], [-0.84, -0.16], [-0.68, 0.1]], light: 0.5 },
        { p: [[-0.24, 0.2], [-0.12, 0.24], [-0.14, -0.9], [-0.34, -0.8]], light: 0.5, side: 'back' }, { p: [[-0.3, 0.2], [-0.2, 0.22], [-0.27, -0.84], [-0.44, -0.76]], light: 0.95 },
        { p: [[-0.12, 0.24], [0.42, 0.12], [0.42, -0.86], [-0.14, -0.9]], light: 0.9 }, { p: [[-0.12, 0.24], [0.14, 0.18], [-0.14, -0.9]], light: 1.06 },
        { p: [[-0.28, 0.24], [-0.06, 0.18], [0.0, 0.5], [-0.14, 0.74], [-0.27, 0.56]], light: 0.35, side: 'back' },
        { p: [[-0.06, 0.18], [0.3, 0.3], [0.4, 0.14], [0.2, 0.04]], light: 0.78 }, { p: [[-0.06, 0.18], [-0.14, 0.74], [0.2, 0.62], [0.3, 0.3]], light: 1.08 }, { p: [[-0.14, 0.74], [0.24, 0.94], [0.36, 0.9], [0.2, 0.62]], light: 1.2 }, { p: [[0.24, 0.94], [0.36, 0.9], [0.47, 0.72]], light: 0.74 }, { p: [[-0.28, 0.24], [-0.31, 0.5], [-0.14, 0.74], [-0.22, 0.48]], light: 0.95 },
        { p: [[0.42, 0.2], [0.24, 0.3], [0.08, 0.12], [0.34, -0.14]], light: 1.16 }, { p: [[0.24, 0.3], [0.08, 0.12], [-0.34, 0.06], [-0.3, 0.17]], light: 1.25 }, { p: [[0.08, 0.12], [0.34, -0.14], [-0.36, -0.06], [-0.34, 0.06]], light: 0.98 }, { p: [[-0.3, 0.17], [-0.34, 0.06], [-0.36, -0.06], [-0.46, -0.02], [-0.42, 0.12]], light: 0.8 }, { p: [[-0.42, 0.12], [-0.36, -0.06], [-0.48, -0.36]], light: 0.62 },
      ])), 'Curl the hem back a little and it will balance on its own.');
    },
  },
  {
    id: 'reaper', name: 'The Reaper', kanji: '死神', reading: 'shinigami',
    categories: ['Angels & Fantasy'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: '20 × 20 cm and 15 × 15 cm', sheets: 2, note: 'Black for the robe, bone or grey for the scythe' }, tone: ['#3a393d', '#151416'], sheets: { 0: ['#a39a88', '#d8cfbd'], 100: ['#a39a88', '#d8cfbd'], 200: ['#4d4b53', '#121113'] }, added: '2027-01-02',
    intro: 'A tall robe, a hollow hood and a scythe. One sheet for each.', note: GATHERED,
    build(s) {
      limb(s, 'For the scythe, crease the centre of the smaller square and fold both upper edges in to it.', 'staff', true);
const blade = curve([[0, 0.7], [-0.28, 0.82], [-0.6, 0.74], [-0.88, 0.46]]);
      const scythe = stack(drawing([{ p: [[-0.03, -1.28], [0, -1.28], [0.0, 0.76], [-0.03, 0.72]], light: 1.1 }, { p: [[0, -1.28], [0.035, -1.28], [0.035, 0.74], [0, 0.76]], light: 0.8 }]), ribbon(blade, (t) => 0.075 * (1 - t) ** 0.7, 9));
      s.step('Roll the thick end tightly around the centre line until the shaft is slim. Push the thin end over to one side and ease it into a curve for the blade.', (q) => q.become(scythe)); s.keep('scythe');
      gather(s);
      const robe = fan({ n: 13, from: -113, to: -67, reach: (t) => 1.28 + 0.05 * Math.sin(t * 9) }), stand = drawing(mirror([{ p: [[0, -0.05], [0.12, 0.02], [0, 0.8]] }]));
      s.step('Tie the band with thread, one third of the way down, and let the long part fall open as a robe.', (q) => q.become(stack(stand, robe)));
      const hood = drawing(mirror([{ p: [[0.02, 0.62], [0.17, 0.4], [0.2, 0.14], [0, -0.1]], light: 1.1 }, { p: [[0.01, 0.46], [0.105, 0.34], [0.1, 0.16], [0, 0.03]], light: 0.8, side: 'back' }]));
      const sleeves = drawing([{ p: [[-0.12, 0.05], [-0.06, -0.16], [-0.46, -0.36], [-0.5, -0.2]], light: 1.15 }, { p: [[-0.5, -0.2], [-0.46, -0.36], [-0.4, -0.62]], light: 0.75 }, { p: [[0.12, 0.05], [0.05, -0.15], [0.3, -0.42], [0.42, -0.34]], light: 0.95 }, { p: [[0.3, -0.42], [0.42, -0.34], [0.3, -0.66]], light: 0.65 }]);
      s.step('Wrap the edges of the standing point forward into a deep hood. Draw the two free side corners out as sleeves.', (q) => q.become(stack(robe, sleeves, hood))); s.keep('robe');
      s.step('Slide the staff through one sleeve.', (q) => assemble(q, { model: q.recall('scythe'), x: -0.44, y: 0, deg: 3 }, { model: q.recall('robe') }));
    },
  },
  {
    id: 'snow-queen', name: 'Snow Queen', kanji: '雪の女王', reading: 'yuki no joō',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'White or ice blue, with a shimmer if you have it' }, tone: ['#b9cbd6', '#eef3f4'], added: '2027-01-02',
    intro: 'The pleats that would be wings on an angel stand up here as a high collar, like frost on a window.', note: GATHERED,
    build(s) {
      gather(s);
      const gownFan = fan({ n: 13, from: -128, to: -74, hem: 0.07, reach: (t) => 1.5 - 0.42 * t }), collar = fan({ n: 18, from: -8, to: 188, notch: 0.16, side: 'back', reach: (t) => 0.42 + 0.3 * Math.sin(t * 3.1416) });
      const bodice = drawing(mirror([{ p: [[0, 0.06], [0.16, 0.1], [0.06, -0.24], [0, -0.3]], light: 1.1 }]));
      s.step('Tie the band with thread, two fifths of the way down. Sweep the long pleats to one side as a train.', (q) => q.become(stack(drawing([{ p: [[-0.05, 0], [0.05, 0], [0.08, 0.72], [0, 0.8], [-0.08, 0.72]] }]), gownFan)));
      s.step('Fold back one corner at the top of every pleat, then open the upper part into a half circle.', (q) => q.become(stack(collar, gownFan)));
      const top = drawing(mirror([{ p: [[0, 0.5], [0.1, 0.42], [0.12, 0.26], [0, 0.1]], light: 1.06 }, { p: [[0, 0.5], [0.1, 0.42], [0.13, 0.62]], light: 0.9 }, { p: [[0, 0.5], [0.05, 0.47], [0.02, 0.7]], light: 1.12 }]));
      s.step('Fold the middle pleats forward and down. Shape the bodice, a plain oval head, and three small points for a crown.', (q) => q.become(stack(collar, gownFan, bodice, top)));
    },
  },
  {
    id: 'waltz', name: 'Waltz', kanji: '円舞', reading: 'enbu',
    categories: ['People'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Soft paper in one clear colour, paler on the reverse' }, tone: ['#a9546a', '#f0d3cd'], added: '2027-01-02',
    intro: 'The third beat of the bar. The skirt has not yet caught up with the turn.', note: GATHERED,
    build(s) {
      gather(s);
      const skirt = fan({ n: 22, from: -176, to: -22, hem: 0.1, reach: (t) => 0.82 + 0.42 * Math.sin(0.35 + t * 2.2) });
      const point = drawing([{ p: [[-0.07, 0], [0.07, 0], [0.14, 0.62], [0, 0.78], [-0.1, 0.6]] }]);
      s.step('Turn a narrow pale hem up at the lower end of the band. Tie it with thread just above the middle and swing the skirt open.', (q) => q.become(stack(point, skirt)));
      const body = drawing([{ p: [[-0.05, 0], [0.05, 0], [0.16, 0.38], [0, 0.34]], light: 1.12 }, { p: [[-0.05, 0], [0, 0.34], [-0.13, 0.4]], light: 0.88 }]);
      const arms = drawing([{ p: [[0.1, 0.38], [0.16, 0.34], [0.5, 0.56], [0.44, 0.58]], light: 1.1 }, { p: [[0.44, 0.58], [0.5, 0.56], [0.46, 1.0]], light: 0.92 }, { p: [[-0.1, 0.4], [-0.13, 0.33], [-0.52, 0.3], [-0.5, 0.36]], light: 0.95 }, { p: [[-0.5, 0.36], [-0.52, 0.3], [-0.9, 0.52]], light: 1.1 }]);
      const face = drawing([{ p: [[0.0, 0.4], [0.1, 0.5], [0.09, 0.66], [0, 0.72]], light: 1.12 }, { p: [[0, 0.4], [0, 0.72], [-0.1, 0.65], [-0.09, 0.49]], light: 0.86 }, { p: [[-0.03, 0.72], [-0.1, 0.65], [-0.19, 0.74], [-0.1, 0.8]], light: 1 }]);
      s.step('Separate one pleat on each side of the upper part and bend it into an arm: one overhead, one held out.', (q) => q.become(stack(arms, point, body, skirt)));
      s.step('Roll the middle point down into a small oval head with a knot of hair, and tilt it.', (q) => q.become(stack(arms, body, skirt, face)));
    },
  },
  {
    id: 'firebird', name: 'Firebird', kanji: '火の鳥', reading: 'hi no tori',
    categories: ['Birds', 'Angels & Fantasy'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'Vermilion, gold on the reverse' }, tone: ['#b8482c', '#e2ad58'], added: '2027-01-02',
    intro: 'One square, tied once. Everything above the thread flies and everything below it burns.', note: GATHERED,
    build(s) {
      gather(s);
      const plume = (k: number) => ribbonTail(k), wing = (k: 1 | -1) => fan({ n: 11, from: k > 0 ? 2 : 178, to: k > 0 ? 76 : 104, notch: 0.13, hem: 0.1, reach: (t) => 0.6 + 0.5 * Math.sin(0.5 + t * 1.9) });
      const wings = [at(wing(-1), -0.06, 0.1), at(wing(1), 0.06, 0.1)], tail = stack(...[-2, 2, -1, 1, 0].map(plume));
      s.step('Tie the band with thread at the middle. Divide the lower pleats into five groups and draw them apart as plumes.', (q) => q.become(stack(drawing([{ p: [[-0.06, 0], [0.06, 0], [0.08, 0.7], [0, 0.95], [-0.08, 0.7]] }]), tail)));
      s.step('Turn back the tips of the upper pleats so the gold side shows, and open them to the left and right for the wings.', (q) => q.become(stack(...wings, tail)));
      const neck = drawing([{ p: [[-0.1, 0.02], [0.02, -0.2], [0.04, 0.3], [-0.02, 0.46]], light: 1.14 }, { p: [[0.1, 0.02], [0.02, -0.2], [0.04, 0.3]], light: 0.85 }, { p: [[-0.02, 0.46], [0.04, 0.3], [0.1, 0.52], [0.04, 0.62]], light: 1.05 }, { p: [[0.1, 0.52], [0.04, 0.62], [0.27, 0.47]], light: 0.8 }, { p: [[0.04, 0.62], [-0.01, 0.53], [-0.12, 0.76]], light: 1, side: 'back' }]);
      s.step('Narrow the long middle point for the neck and bend its tip over for the head.', (q) => q.become(stack(...wings, tail, neck)));
    },
  },
  {
    id: 'fighting-fish', name: 'Fighting Fish', kanji: '闘魚', reading: 'tōgyo',
    categories: ['Animals'], difficulty: 'Beginner', minutes: 20,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Cobalt, with a lighter reverse for the hem' }, tone: ['#3f5fa0', '#c9a6b8'], added: '2027-01-02',
    intro: 'More fin than fish. The body is the part of the paper you leave alone.', note: GATHERED,
    build(s) {
      gather(s);
      const tail = fan({ n: 20, from: 112, to: 250, hem: 0.09, notch: 0.06, reach: (t) => 0.85 + 0.3 * Math.sin(t * 6.3 + 1) }), fin = at(fan({ n: 10, from: 78, to: 142, notch: 0.08, hem: 0.06, reach: (t) => 0.5 + 0.22 * t }), 0.32, 0.06), low = at(fan({ n: 9, from: 214, to: 272, notch: 0.08, hem: 0.06, reach: (t) => 0.62 - 0.2 * t }), 0.34, -0.06);
      const body = drawing([{ p: [[-0.06, 0.05], [-0.06, 0], [0.9, 0], [0.6, 0.17], [0.3, 0.2]], light: 1.14 }, { p: [[-0.06, 0], [-0.06, -0.05], [0.32, -0.2], [0.62, -0.15], [0.9, 0]], light: 0.84 }]), side = at(fan({ n: 5, from: 190, to: 235, notch: 0.1, side: 'back' }), 0.55, -0.02, 0.26);
      s.step('Turn a narrow hem back at one end of the band. Tie it with thread one third from the other end and open the long part into a tail.', (q) => q.become(stack(tail, body)));
      s.step('Lift the edge pleats on both sides of the body for the upper and lower fins.', (q) => q.become(stack(tail, fin, low, body)));
      s.step('Round the front with two small folds behind, and draw out one pleat for the side fin.', (q) => q.become(stack(tail, fin, low, body, side)));
    },
  },
  {
    id: 'winged-spirit', name: 'Winged Spirit', kanji: '翼人', reading: 'yokujin',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Advanced', minutes: 35,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'Violet paper, thin and strong' }, tone: ['#7d6bab', '#cfc4e0'], added: '2027-01-02',
    intro: 'Caught in the middle of a leap, wings thrown back, one knee still bent from the ground.', note: GATHERED,
    build(s) {
      gather(s);
      const near = at(fan({ n: 9, from: 104, to: 178, notch: 0.1, reach: (t) => 1.28 - 0.62 * t }), 0.2, 0.16), far = at(fan({ n: 7, from: 96, to: 140, notch: 0.1, reach: (t) => 1.3 - 0.3 * t }), 0.27, 0.2).map((f) => ({ ...f, light: (f.light ?? 1) * 0.78 }));
      const point = drawing([{ p: [[0.1, 0.1], [0.26, 0.04], [0.62, 0.52]], light: 1.1 }]);
      const torso = drawing([{ p: [[0.14, 0.2], [0.36, 0.16], [0.2, -0.3]], light: 1.15 }, { p: [[0.14, 0.2], [0.2, -0.3], [0.0, -0.22]], light: 0.86 }]);
      const legs = drawing([
        { p: [[0.2, -0.3], [0.08, -0.24], [-0.16, -0.66], [-0.05, -0.74]], light: 0.82 }, { p: [[-0.16, -0.66], [-0.05, -0.74], [-0.5, -1.12]], light: 0.98 },
        { p: [[0.0, -0.22], [0.2, -0.3], [0.13, -0.66], [-0.02, -0.62]], light: 1.12 }, { p: [[0.13, -0.66], [0.0, -0.53], [-0.44, -0.5], [-0.42, -0.56]], light: 0.9 }, { p: [[-0.44, -0.5], [-0.42, -0.56], [-0.64, -0.4]], light: 1.1 },
      ]);
      const raised = drawing([{ p: [[0.3, 0.17], [0.34, 0.08], [0.66, 0.2], [0.62, 0.25]], light: 1 }, { p: [[0.62, 0.25], [0.66, 0.2], [0.92, 0.42]], light: 1.15 }]);
      const face = drawing([{ p: [[0.26, 0.2], [0.33, 0.18], [0.48, 0.33], [0.45, 0.46]], light: 1.15 }, { p: [[0.26, 0.2], [0.45, 0.46], [0.3, 0.44], [0.24, 0.33]], light: 0.88 }]);
      s.step('Tie the band with thread just below the middle. Divide the lower pleats into two bundles and press each one narrow.', (q) => q.become(stack(point, torso, drawing([{ p: [[0.0, -0.22], [0.1, -0.27], [-0.2, -1.1]], light: 1.1 }, { p: [[0.1, -0.27], [0.2, -0.3], [0.02, -1.15]], light: 0.85 }]))));
      s.step('Bend both bundles at the knee, one sharply and one only a little.', (q) => q.become(stack(point, legs, torso)));
      s.step('Above the thread, fold back the tip of every pleat, then sweep both halves backward as wings.', (q) => q.become(stack(far, legs, torso, point, near)));
      s.step('Narrow the middle point for an arm reaching forward, and turn its base up into a small oval head.', (q) => q.become(stack(far, raised, legs, torso, face, near)));
    },
  },
  {
    id: 'djinn', name: 'Djinn', kanji: '魔神', reading: 'majin',
    categories: ['Angels & Fantasy'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'Deep teal, gold on the reverse' }, tone: ['#2f6f7c', '#d6b56c'], added: '2027-01-02',
    intro: 'Broad shoulders, folded arms, and smoke where the feet should be.', note: GATHERED,
    build(s) {
      gather(s);
      const smoke = ribbon(curve([[0, 0.1], [0.04, -0.2], [0.34, -0.42], [0.3, -0.72], [-0.12, -0.8], [-0.34, -0.98], [-0.14, -1.18], [0.12, -1.12], [0.08, -1.0]]), (t) => 0.27 * (1 - t) ** 0.9 + 0.012, 40);
      const chest = drawing(mirror([{ p: [[0, 0.5], [0.14, 0.52], [0.46, 0.4], [0.24, 0], [0, -0.06]], light: 1.1 }])), crest = drawing([{ p: [[-0.2, 0.45], [0.2, 0.45], [0, 1.1]] }]);
      s.step('Tie the band loosely, one third of the way down. Draw the long part out into a taper and let it curl like smoke.', (q) => q.become(stack(crest, smoke, chest)), 'Roll it around a pencil, loosen it, then set the curve with your fingers.');
      const arms = drawing([{ p: [[0.46, 0.4], [0.3, 0.44], [0.3, 0.12], [0.5, 0.08]], light: 0.9 }, { p: [[-0.46, 0.4], [-0.3, 0.44], [-0.3, 0.12], [-0.5, 0.08]], light: 1.15 }, { p: [[0.5, 0.08], [0.32, 0.18], [-0.24, 0.24], [-0.26, 0.14]], light: 0.82 }, { p: [[-0.5, 0.08], [-0.3, 0.2], [0.26, 0.14], [0.24, 0.03]], light: 1.22 }, { p: [[0.26, 0.14], [0.24, 0.03], [0.16, 0.035], [0.17, 0.155]], side: 'back' }]);
      s.step('The two side corners hang free. Bring them forward and fold them across each other for the arms.', (q) => q.become(stack(crest, smoke, chest, arms)));
      const turban = drawing(mirror([{ p: [[0, 0.44], [0.1, 0.52], [0.13, 0.68], [0, 0.68]], light: 1.06 }, { p: [[0, 0.64], [0.18, 0.7], [0.2, 0.82], [0, 0.78]], light: 1, side: 'back' }, { p: [[0, 0.76], [0.2, 0.82], [0.1, 0.96], [0, 0.98]], light: 0.88, side: 'back' }, { p: [[0, 0.72], [0.045, 0.8], [0, 1.1]], light: 1.12, side: 'back' }]));
      s.step('Fold the upper point down and up again so the gold reverse shows, and wrap it into a turban.', (q) => q.become(stack(smoke, chest, arms, turban)));
    },
  },
  {
    id: 'cobra', name: 'Cobra', kanji: '眼鏡蛇', reading: 'megane hebi',
    categories: ['Animals'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'Olive or black, gold on the reverse' }, tone: ['#66683c', '#d4b46a'], added: '2027-01-02',
    intro: 'The hood is spread, the body drawn up in one long breath.', note: GATHERED,
    build(s) {
      gather(s);
      const body = ribbon(curve([[0, 0.4], [0.02, 0.0], [0.1, -0.4], [0.02, -0.72], [-0.4, -0.84], [-0.62, -0.98], [-0.3, -1.12], [0.3, -1.08], [0.72, -0.98], [0.94, -0.78]]), (t) => 0.13 * (1 - t) ** 0.55 + 0.01, 54);
      const spread = at(fan({ n: 18, from: -76, to: 256, hem: 0.08, reach: (t) => 0.36 + 0.2 * Math.abs(Math.cos((t - 0.5) * 6.0)) ** 2 - 0.06 }), 0, 0.5);
      s.step('Tie the band with thread, one quarter of the way down. Press the long part narrow, and bend it into an S with the tail curled around.', (q) => q.become(stack(drawing([{ p: [[-0.1, 0.38], [0.1, 0.38], [0.14, 0.9], [0, 1.02], [-0.14, 0.9]] }]), body)));
      s.step('Turn back a narrow hem, then open the short end into a wide hood.', (q) => q.become(stack(spread, body)));
      const skull = drawing(mirror([{ p: [[0, 0.72], [0.12, 0.66], [0.14, 0.52], [0.05, 0.34], [0, 0.32]], light: 1.14 }]));
      s.step('Fold the middle pleats down over the front and shape a small, flat head.', (q) => q.become(stack(body, spread, skull)));
    },
  },
  {
    id: 'veiled-lady', name: 'Veiled Lady', kanji: '祈り', reading: 'inori',
    categories: ['People'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '25 × 25 cm', sheets: 1, note: 'White or pearl on one side, a deep colour on the other' }, tone: ['#5d6f96', '#ece7dc'], added: '2027-01-02',
    intro: 'Kneeling, hands together, under a veil that reaches the ground behind her.', note: GATHERED,
    build(s) {
      gather(s);
      const veil = at(fan({ n: 13, from: -104, to: -44, side: 'back', reach: (t) => 1.5 + 0.28 * t }), 0, 0.82);
      const robe = drawing([{ p: [[-0.06, 0.42], [0.2, 0.2], [0.1, -0.68], [-0.28, -0.36]], light: 1.08 }, { p: [[-0.28, -0.36], [0.1, -0.68], [-0.5, -0.68], [-0.56, -0.58]], light: 0.84 }, { p: [[-0.28, -0.36], [-0.56, -0.58], [-0.46, -0.4]], light: 1.16 }]);
      const sleeves = drawing([{ p: [[-0.06, 0.34], [0.06, 0.12], [-0.3, 0.0], [-0.34, 0.1]], light: 1.2 }, { p: [[0.06, 0.12], [-0.3, 0.0], [-0.14, -0.26]], light: 0.78 }, { p: [[-0.34, 0.1], [-0.3, 0.0], [-0.44, 0.3]], light: 1.05, side: 'back' }]);
      s.step('Tie the band with thread close to the upper end, and open the pleats to one side so that they sweep the ground.', (q) => q.become(veil));
      s.step('Turn the front pleats over to the coloured side. Bend them once at the knee so the figure kneels.', (q) => q.become(stack(veil, robe)));
      const hood = drawing([{ p: [[-0.02, 0.86], [-0.2, 0.74], [-0.24, 0.56], [-0.1, 0.42]], light: 1.1 }, { p: [[-0.02, 0.86], [-0.1, 0.42], [0.1, 0.5]], light: 0.8 }]), drape = drawing([{ p: [[0.02, 0.98], [-0.16, 0.9], [-0.06, 0.46], [0.02, 0.1]], light: 1.14, side: 'back' }, { p: [[0.02, 0.98], [0.02, 0.1], [0.3, 0.16], [0.22, 0.72]], light: 0.97, side: 'back' }]);
      s.step('Draw the free side corner forward for a sleeve, with its tip turned up where the hands meet.', (q) => q.become(stack(veil, robe, sleeves)));
      s.step('Bow the upper end for the head, and lay the edge of the veil over it.', (q) => q.become(stack(veil, robe, sleeves, hood, drape)));
    },
  },
  {
    id: 'bat', name: 'Bat', kanji: '蝙蝠', reading: 'kōmori',
    categories: ['Animals'], difficulty: 'Beginner', minutes: 15,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Charcoal or deep violet' }, tone: ['#554a63', '#8d8296'], added: '2027-01-02',
    intro: 'In China and Japan the bat is a sign of good fortune: its written name sounds like the word for it.', note: GATHERED,
    build(s) {
      gather(s);
      const span = (k: 1 | -1) => fan({ n: 8, from: k > 0 ? -62 : 242, to: k > 0 ? 24 : 156, notch: 0.16, reach: (t) => 0.42 + 0.85 * t ** 1.2 }), wings = [at(span(-1), -0.05, 0.05), at(span(1), 0.05, 0.05)];
      const ends = drawing(mirror([{ p: [[0, 0.1], [0.08, 0.06], [0.1, 0.42], [0, 0.5]] }, { p: [[0, 0], [0.08, 0.04], [0, -0.55]], light: 0.9 }]));
      s.step('Tie the band in the middle with thread. Spread the pleats to both sides, the longest along the top.', (q) => q.become(stack(ends, ...wings)));
      const body = drawing(mirror([{ p: [[0, 0.16], [0.1, 0.1], [0.11, -0.12], [0, -0.42]], light: 1.14 }, { p: [[0, 0.12], [0.1, 0.16], [0.11, 0.26], [0, 0.3]], light: 1.26 }, { p: [[0.11, 0.26], [0.03, 0.292], [0.12, 0.46]], light: 0.95 }]));
      s.step('Fold the middle pleats forward and shape them into a slim body, with two small points for the ears.', (q) => q.become(stack(...wings, body)));
    },
  },
  {
    id: 'jellyfish', name: 'Jellyfish', kanji: '海月', reading: 'kurage',
    categories: ['Animals'], difficulty: 'Beginner', minutes: 20,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Translucent paper, rose or pale violet' }, tone: ['#b98aa6', '#f0dde2'], added: '2027-01-02',
    intro: 'Its Japanese name is written “sea moon”. Hang it by a thread near a window.', note: GATHERED,
    build(s) {
      gather(s);
      const bell = squeeze(fan({ n: 20, from: -6, to: 186, hem: 0.09, notch: 0.05, reach: (t) => 0.86 + 0.06 * Math.sin(t * 3.1416) }), 0.86, 0.95);
      const arm = (k: number) => ribbon(curve([[k * 0.1, 0.06], [k * 0.13 + 0.05, -0.34], [k * 0.15 - 0.06, -0.72], [k * 0.2 + 0.07, -1.06 - 0.1 * (2 - Math.abs(k))], [k * 0.24 - 0.02, -1.36 - 0.12 * (2 - Math.abs(k))]]), (t) => 0.05 * (1 - t) + 0.008, 24, 0.1, k % 2 ? 'back' : 'front');
      const arms = stack(...[-2, 2, -1, 1, 0].map(arm));
      s.step('Tie the band in the middle with thread. Divide the lower pleats into five narrow strands and let them wave.', (q) => q.become(stack(drawing([{ p: [[-0.07, 0], [0.07, 0], [0.09, 0.74], [0, 0.86], [-0.09, 0.74]] }]), arms)));
      s.step('Turn a pale hem back along the upper end, then open it into a dome that falls over the strands.', (q) => q.become(stack(arms, bell)), 'For a full bell, bring the two ends of the fan round and glue them together behind.');
    },
  },
  {
    id: 'tango', name: 'Tango', kanji: '二人', reading: 'futari',
    categories: ['People'], difficulty: 'Advanced', minutes: 45,
    paper: { size: '20 × 20 cm, twice', sheets: 2, note: 'One black sheet, one red' }, tone: ['#a8362f', '#e7bfa6'], sheets: { 100: ['#3c3a42', '#8f8a8c'], 200: ['#a8362f', '#e7bfa6'], 300: ['#45434c', '#8f8a8c'] }, added: '2027-01-02',
    intro: 'Two sheets, one line of balance. Neither figure would stand without the other.', note: GATHERED,
    build(s) {
      gather(s);
      const skirt = at(fan({ n: 15, from: -96, to: -12, hem: 0.07, reach: (t) => 1.02 + 0.28 * t }), 0.1, -0.06);
      const lady = drawing([{ p: [[0.02, -0.04], [0.18, -0.08], [0.46, 0.36], [0.24, 0.42]], light: 1.12 }, { p: [[0.18, -0.08], [0.46, 0.36], [0.52, 0.28]], light: 0.82 }, { p: [[0.3, 0.42], [0.46, 0.36], [0.62, 0.5], [0.56, 0.66], [0.4, 0.58]], light: 1.06 }, { p: [[0.56, 0.66], [0.62, 0.5], [0.74, 0.5], [0.72, 0.62]], light: 0.78 }, { p: [[0.06, -0.14], [0.16, -0.16], [-0.06, -0.72], [-0.12, -0.66]], light: 0.95 }, { p: [[-0.12, -0.66], [-0.06, -0.72], [-0.02, -1.22]], light: 1.15 }]);
      const armW = drawing([{ p: [[0.26, 0.42], [0.3, 0.34], [-0.08, 0.5], [-0.06, 0.57]], light: 1.2 }]);
      s.step('For the dancer in red, tie the band in the middle and sweep the skirt out to one side. Leave one narrow bundle straight for the leg.', (q) => q.become(stack(skirt, drawing([{ p: [[0.02, -0.04], [0.18, -0.08], [0.62, 0.6]] }]), lady.slice(4))));
      s.step('Lean the upper part back. Shape a slender body, an oval head and one arm.', (q) => q.become(stack(skirt, lady, armW))); s.keep('red');
      gather(s);
      const man = drawing([
        { p: [[-0.34, -0.14], [-0.16, -0.1], [-0.2, -0.7], [-0.32, -0.68]], light: 0.82 }, { p: [[-0.32, -0.68], [-0.2, -0.7], [-0.16, -1.28], [-0.24, -1.28]], light: 0.95 },
        { p: [[-0.38, -0.12], [-0.22, -0.16], [-0.5, -0.7], [-0.62, -0.64]], light: 1.14 }, { p: [[-0.62, -0.64], [-0.5, -0.7], [-0.9, -1.28], [-0.97, -1.24]], light: 0.9 },
        { p: [[-0.38, -0.12], [-0.16, -0.1], [0.06, 0.5], [-0.3, 0.54]], light: 1.06 }, { p: [[-0.16, -0.1], [0.06, 0.5], [0.08, 0.34]], light: 0.7 }, { p: [[-0.38, -0.12], [-0.3, 0.54], [-0.42, 0.44]], light: 0.82 },
        { p: [[-0.16, 0.56], [-0.02, 0.54], [0.08, 0.7], [0.04, 0.84], [-0.1, 0.84]], light: 1.15 }, { p: [[-0.16, 0.56], [-0.1, 0.84], [-0.2, 0.74]], light: 0.8 },
      ]);
      const hold = drawing([{ p: [[-0.28, 0.5], [-0.22, 0.34], [0.1, 0.08], [0.16, 0.16]], light: 1.28 }, { p: [[0.1, 0.08], [0.16, 0.16], [0.4, 0.2], [0.36, 0.13]], light: 0.95 }]);
      s.step('For the partner, tie the black sheet in the middle and divide both ends: two long legs below, shoulders and head above.', (q) => q.become(man)); s.keep('black');
      s.step('Lean the two together. His arm passes around her back; hers rests on his shoulder.', (q) => assemble(q, { model: q.recall('black') }, { model: q.recall('red') }, { model: hold }));
    },
  },
];
export const single = all;
