import { type M, type P, apply, compose, det, reflection, rotation } from '../engine/geometry';
import { type Facet, type Model } from '../engine/fold';
import { pose } from '../engine/pose';
import { arrange, type Studio, H, V, horizontal, through, vertical } from '../engine/studio';
import { birdBase, blossom, drawing, narrow, preliminaryBase, spindle, waterbombBase } from './bases';
import { helmet } from './intermediate';
import type { FigureDef } from './types';

/** neck and tail for everything descended from the bird base */
const neckAndTail = (s: Studio, neck: number, tail: number, at = -0.36) => {
  s.step('Inside-reverse-fold the right-hand point upward between the layers for the neck.', (q) => q.reverse(through(0, at, neck), [0.05, -0.8], { grab: { at: [0.03, -0.7] } }), 'Mark the line by folding the point up and down once before reversing it.');
  s.step('Inside-reverse-fold the left-hand point for the tail.', (q) => q.reverse(through(0, at, tail), [-0.05, -0.8], { grab: { at: [-0.03, -0.7] } }));
};
const wingHinge = (y: number): [[P, P], [P, P]] => [[[1, y], [-1, y]], [[-1, y], [1, y]]];

/** the flat square twist at the heart of a Kawasaki-style rose, computed facet by facet */
const squareTwist = (c: number): Model => {
  const x: M = reflection([[c, 0], [c, 1]]), e: M = reflection([[c, 0], [0, c]]);
  const quarter = (n: number) => rotation(90 * n);
  const centre = compose(x, e);
  const pleat: P[] = [[c, 0], [c, 1], [0, 1], [0, c]], corner: P[] = [[c, 0], [1, 0], [1, 1], [c, 1]];
  const out: Facet[] = [];
  const add = (id: string, paper: P[], t: M) => out.push({ id, sheet: 0, paper, t, creases: [], face: det(t) > 0 ? 'back' : 'front', light: 1 });
  // walk round the centre: each pleat hangs off the centre square, each corner off its pleat
  const inv = rotation(0);
  const turnOf = (n: number): M => compose(centre, compose(quarter(n), compose(e, compose(quarter(-n), inv))));
  for (let n = 0; n < 4; n++) {
    const T = turnOf(n), local = (p: P): P => apply(quarter(n), p);
    const px = compose(quarter(n), compose(x, quarter(-n)));
    add(`c${n}`, corner.map(local), compose(T, px));
  }
  for (let n = 0; n < 4; n++) add(`p${n}`, pleat.map((p) => apply(quarter(n), p)), turnOf(n));
  add('m', [[c, 0], [0, c], [-c, 0], [0, -c]], centre);
  return out;
};

/** rose seen from above: petals wound around a tight centre */
const spiralRose = (turns: number, petals: number, k = 1): Model => {
  const shapes: { p: P[]; side: 'front' | 'back'; light: number }[] = [];
  for (let ring = turns; ring >= 1; ring--) {
    const r = (ring / turns) ** 1.15, inner = r * 0.48;
    for (let i = 0; i < petals; i++) {
      const a0 = ((i / petals) * 360 + ring * 33) * (Math.PI / 180), w = (Math.PI * 2) / petals;
      const at = (a: number, d: number): P => [Math.cos(a) * d * k, Math.sin(a) * d * k];
      const sun = 0.09 * Math.cos(a0 + w / 2 - 2.1), base = 0.72 + 0.3 * (1 - ring / turns);
      shapes.push({ p: [at(a0 - 0.12, inner), at(a0 - 0.1, r * 0.9), at(a0 + w * 0.5, r * 1.04), at(a0 + w * 1.12, r * 0.84), at(a0 + w * 1.1, inner)], side: 'front', light: base + sun });
      shapes.push({ p: [at(a0 - 0.1, r * 0.9), at(a0 + w * 0.5, r * 1.04), at(a0 + w * 1.12, r * 0.84), at(a0 + w * 0.52, r * 0.9)], side: 'front', light: base + sun + 0.17 });
    }
  }
  return drawing(shapes);
};

export const advanced: FigureDef[] = [
  {
    id: 'dragon', name: 'Dragon', kanji: '龍', reading: 'ryū',
    categories: ['Advanced Creations', 'Angels & Fantasy', 'Animals'], difficulty: 'Advanced', minutes: 35,
    paper: { size: '20 × 20 cm or larger', sheets: 1, note: 'Thin, strong paper; the neck is many layers thick' },
    tone: ['#5f7365', '#d9d6c2'], added: '2026-10-16',
    intro: 'The eastern dragon brings rain rather than fire. A bird base stretched to its limit gives a serpentine neck, a barbed tail and ribbed wings.',
    build(s) {
      s.paper('diamond');
      preliminaryBase(s); birdBase(s); narrow(s);
      neckAndTail(s, -37, 218);
      s.step('Push the neck back over itself about halfway along, so it bends upright.', (q) => q.crook([0.61, -0.19], 16, 0.36, 82, 'outside'), 'Spread the neck layers and turn the end of it over the outside.');
      s.step('Wrap the tip over the outside once more for the head.', (q) => q.crook([0.33, 0.06], 82, 0.14, 0, 'outside'));
      s.step('Bend the tail upward in the same way.', (q) => q.crook([-0.61, -0.19], 166, 0.3, 112, 'outside'));
      wings(s);
    },
  },
  {
    id: 'rose', name: 'Rose', kanji: '薔薇', reading: 'bara',
    categories: ['Flowers & Plants', 'Advanced Creations'], difficulty: 'Advanced', minutes: 20,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Soft paper, the same colour on both sides if you can' },
    tone: ['#a65a55', '#e3c3b5'], added: '2026-10-20',
    intro: 'The traditional rose asks only for patience: corners to the centre, again and again, and then every layer peeled back into a petal.',
    build(s) {
      const sq: P[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]], di: P[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      s.paper('square');
      s.step('Fold both diagonals and unfold.', (q) => q.precrease(through(0, 0, 45), [1, -1]).precrease(through(0, 0, -45), [1, 1]));
      s.step('Fold the four corners to the centre.', (q) => sq.forEach((c) => q.bring(c, [0, 0])));
      s.step('Fold the four corners of the smaller square to the centre.', (q) => di.forEach((c) => q.bring(c, [0, 0])));
      s.step('And a third time.', (q) => sq.forEach(([x, y]) => q.bring([x / 2, y / 2], [0, 0])), 'The paper is now eight layers thick. Burnish each crease with the back of a spoon.');
      s.step('Fold the four topmost points outward from the centre: the first petals.', (q) => sq.forEach(([x, y]) => q.bring([0, 0], [x * 0.21, y * 0.21], { grab: { at: [x * 0.03, y * 0.03] } })));
      s.step('The next four points now show in the middle. Fold them outward too, a little less far.', (q) => di.forEach(([x, y]) => q.bring([0, 0], [x * 0.18, y * 0.18], { grab: { at: [x * 0.04, y * 0.04] } })));
      s.step('Fold back the last four points at the very heart.', (q) => sq.forEach(([x, y]) => q.bring([0, 0], [x * 0.07, y * 0.07], { grab: { at: [x * 0.02, y * 0.02] } })));
      s.step('Fold the four outer corners behind to round the flower.', (q) => di.forEach(([x, y]) => q.mountain([[x * 0.37 - y, y * 0.37 + x], [x * 0.37 + y, y * 0.37 - x]], [x * 0.5, y * 0.5])), 'Curl each petal edge over a toothpick to soften the geometry.');
    },
  },
  {
    id: 'kawasaki-rose', name: 'Kawasaki Rose', kanji: '川崎薔薇', reading: 'kawasaki bara',
    categories: ['Flowers & Plants', 'Advanced Creations'], difficulty: 'Advanced', minutes: 60,
    paper: { size: '20 × 20 cm or larger', sheets: 1, note: 'Strong, flexible paper such as elephant hide or glassine' },
    tone: ['#8f3f42', '#d7aaa0'], added: '2026-10-24',
    intro: 'In the 1980s the mathematician Toshikazu Kawasaki showed that a rose could be twisted rather than folded flat. Its secret is a square that rotates as the paper gathers around it.',
    note: 'A study of the twist at the heart of Kawasaki’s design, not a transcription of his published diagrams. The flat twist is exact; the spiral shaping is drawn and best learned by hand.',
    build(s) {
      s.paper('square');
      const grid = (q: Studio, v: number[]) => v.forEach((k) => { q.precrease(vertical(k), [k > 0 ? 1 : -1, 0], { mute: true }); q.precrease(horizontal(k), [0, k > 0 ? 1 : -1], { mute: true }); });
      s.step('Fold in half both ways and unfold.', (q) => q.precrease(V, [1, 0]).precrease(H, [0, -1]));
      s.step('Fold each edge to the centre line and unfold. The sheet is now divided in quarters.', (q) => { q.precrease(vertical(0.5), [1, 0]).precrease(vertical(-0.5), [-1, 0]).precrease(horizontal(0.5), [0, 1]).precrease(horizontal(-0.5), [0, -1]); });
      s.step('Halve every division to make a grid of eight by eight.', (q) => {
        [-0.75, -0.25, 0.25, 0.75].forEach((k) => q.mark({ kind: 'valley', line: [[k, -1], [k, 1]] }, { kind: 'valley', line: [[-1, k], [1, k]] }));
        grid(q, [-0.75, -0.25, 0.25, 0.75]);
      }, 'Accuracy here decides everything. Fold edge to existing crease, never crease to crease.');
      s.step('Around the centre, crease the four short diagonals of a tilted square, folding each one behind and unfolding.', (q) => {
        const d: P[] = [[0.25, 0], [0, 0.25], [-0.25, 0], [0, -0.25]];
        d.forEach((a, i) => q.mark({ kind: 'mountain', line: [a, d[(i + 1) % 4]] }));
        q.become(q.model.map((f) => ({ ...f, creases: [...f.creases, ...d.map((a, i) => [a, d[(i + 1) % 4]] as const)] })));
      }, 'Pinch only the short diagonals. Creases running further will show in the petals.');
      s.step('Now the twist. Raise the creases beside the tilted square as four pleats, each running out to one edge, and let the centre turn through ninety degrees until everything lies flat.', (q) => {
        const d: P[] = [[0.25, 0], [0, 0.25], [-0.25, 0], [0, -0.25]];
        d.forEach((a, i) => q.mark({ kind: 'valley', line: [a, d[(i + 1) % 4]] }));
        const arm: [P, P][] = [[[0.25, 0], [0.25, 1]], [[0, 0.25], [-1, 0.25]], [[-0.25, 0], [-0.25, -1]], [[0, -0.25], [1, -0.25]]];
        const other: [P, P][] = [[[0, 0.25], [0, 1]], [[-0.25, 0], [-1, 0]], [[0, -0.25], [0, -1]], [[0.25, 0], [1, 0]]];
        arm.forEach((l) => q.mark({ kind: 'mountain', line: l })); other.forEach((l) => q.mark({ kind: 'valley', line: l }));
        q.mark({ kind: 'arrow', from: [0.5, 0.12], to: [0.12, 0.5], style: 'pull', bend: 0.4 }, { kind: 'arrow', from: [-0.5, -0.12], to: [-0.12, -0.5], style: 'pull', bend: 0.4 });
        q.become(squareTwist(0.25));
      }, 'Collapse all four pleats together, a little at a time. Nothing should be forced.');
      s.step('Stand the four pleats upright and keep turning the centre in the same direction. Walls rise around it in a shallow bowl.', (q) => {
        q.mark({ kind: 'arrow', from: [0.34, -0.1], to: [0.1, 0.34], style: 'pull', bend: 0.45 }, { kind: 'arrow', from: [-0.34, 0.1], to: [-0.1, -0.34], style: 'pull', bend: 0.45 });
        q.become(spiralRose(2, 4));
      });
      s.step('Hold the base and twist the centre with tweezers or a fingertip until the layers wind into a spiral.', (q) => {
        q.mark({ kind: 'arrow', from: [0.3, -0.12], to: [0.02, 0.32], style: 'pull', bend: 0.45 });
        q.become(spiralRose(4, 4));
      });
      s.step('Curl the edge of every petal outward and down over a toothpick, starting at the outside.', (q) => {
        ([[0.7, 0.45], [-0.45, 0.7], [-0.7, -0.45], [0.45, -0.7]] as P[]).forEach(([x, y]) => q.mark({ kind: 'arrow', from: [x * 0.85, y * 0.85], to: [x * 1.3, y * 1.3], style: 'pull', bend: 0.35 }));
        q.become(spiralRose(5, 5));
      });
    },
  },
  {
    id: 'phoenix', name: 'Phoenix', kanji: '鳳凰', reading: 'hōō',
    categories: ['Birds', 'Angels & Fantasy', 'Advanced Creations'], difficulty: 'Advanced', minutes: 45,
    paper: { size: '20 × 20 cm, and 15 × 15 cm for the plumes', sheets: 4, note: 'One large sheet for the bird, three for the tail' },
    tone: ['#a9623f', '#ecd6ae'], sheets: { 0: ['#a9623f', '#ecd6ae'], 100: ['#bf9152', '#ecd6ae'], 200: ['#bf9152', '#ecd6ae'], 300: ['#bf9152', '#ecd6ae'], 400: ['#a9623f', '#ecd6ae'] }, added: '2026-10-28',
    intro: 'The hōō appears only in times of peace, and crowns the roof of Byōdō-in. Three long plumes stream from a bird with lifted wings.',
    build(s) {
      s.paper('diamond');
      spindle(s, 'Begin with a small sheet for the plumes. Crease the centre, then fold both upper edges in to the centre line.');
      s.step('Fold the blunt end up, so the feather widens and shows a pale tip. Make three.', (q) => q.valley(horizontal(-0.62), [0, -1]));
      s.keep('plume');
      s.paper('diamond');
      preliminaryBase(s); birdBase(s); narrow(s);
      s.step('Inside-reverse-fold the right-hand point up for the neck.', (q) => q.reverse(through(0, -0.36, -20), [0.05, -0.8], { grab: { at: [0.03, -0.7] } }));
      s.step('Reverse the tip for the head. Leave the left-hand point straight; it carries the tail.', (q) => q.crook([0.41, 0.13], 50, 0.17, -25));
      s.keep('bird');
      s.step('Spread the three plumes in a fan, slide their points into the open layers around the straight leg. A touch of glue keeps them in place.', (q) => {
        q.mark({ kind: 'arrow', from: [-0.5, -0.75], to: [-0.04, -0.8], style: 'pull' });
        const plume = q.recall('plume');
        const fan = [-108, -80, -52].map((deg) => {
          const r = (deg * Math.PI) / 180, k = 0.62;
          return { model: plume, deg, k, x: -0.05 + Math.sin(r) * k * 0.98, y: -0.5 - Math.cos(r) * k * 0.98 };
        });
        q.put([...arrange(...[{ model: [] as Model }, ...fan]), ...q.recall('bird').map((f) => ({ ...f, sheet: 400, id: `b${f.id}` }))]);
      });
    },
  },
  {
    id: 'complex-butterfly', name: 'Complex Butterfly', kanji: '揚羽蝶', reading: 'agehachō',
    categories: ['Animals', 'Advanced Creations'], difficulty: 'Advanced', minutes: 30,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Thin two-tone paper; the reverse colours the wing tips' },
    tone: ['#4f6272', '#d9c9a5'], added: '2026-11-02',
    intro: 'A swallowtail with banded wings. Folding the corners in before the waterbomb base hides a second colour inside, ready to be opened at the end.',
    build(s) {
      s.paper('square', true);
      s.step('Coloured side up, fold both diagonals and unfold.', (q) => q.precrease(through(0, 0, 45), [1, -1]).precrease(through(0, 0, -45), [1, 1]));
      s.step('Fold a small triangle in at each corner, about an eighth of the way to the centre.', (q) => ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as P[]).forEach(([x, y]) => q.bring([x, y], [x * 0.76, y * 0.76])), 'These become the contrasting bands on the wings, so keep all four the same size.');
      s.step('Turn over. Fold the top edge to the bottom edge and unfold.', (q) => q.turnOver().precrease(H, [0, 1]));
      s.step('Push in the sides and bring the top down, collapsing the sheet into a waterbomb base with clipped corners.', (q) => {
        q.mark({ kind: 'mountain', line: H }, { kind: 'valley', line: [[-0.88, -0.88], [0.88, 0.88]] }, { kind: 'valley', line: [[-0.88, 0.88], [0.88, -0.88]] }, { kind: 'push', at: [1, 0], dir: [-1, 0] }, { kind: 'push', at: [-1, 0], dir: [1, 0] }, { kind: 'arrow', from: [0, 1], to: [0, -0.9], style: 'pull', bend: 0.15 });
        q.valley(H, [0, 1], { mute: true }).reverse(through(0, 0, -45), [1, -0.1], { mute: true }).reverse(through(0, 0, 45), [-1, -0.1], { mute: true });
      });
      s.step('Turn the closed point downward.', (q) => q.rotate(180));
      const l: [P, P] = [[0.1, 1], [0.55, 0.55]], r: [P, P] = [[-0.1, 1], [-0.55, 0.55]];
      s.step('Fold the two front wings down and slightly outward.', (q) => q.valley(l, [0.9, 0.95], { grab: { at: [0.6, 0.9] } }).valley(r, [-0.9, 0.95], { grab: { at: [-0.6, 0.9] } }), 'Let the lower wings point a little away from each other.');
      s.step('Fold the leading edge of each upper wing behind at a shallow slant.', (q) => q.mountain(through(0.14, 1, -9), [0.7, 0.97]).mountain(through(-0.14, 1, 189), [-0.7, 0.97]), 'A tiny fold, but it stiffens the wing and gives it a swept outline.');
      s.step('Turn over and fold the bottom point up past the top edge.', (q) => q.turnOver().valley(horizontal(0.53), [0, 0], { grab: { at: [0.02, 0.1] } }), 'The paper will strain. Hold the fold for a few seconds and let the wings bow.');
      s.step('Fold the protruding tip over the top edge to lock the body.', (q) => q.mountain(horizontal(1), [0, 1.05], { grab: { at: [0.005, 1.03] } }));
      s.step('Turn over, pinch the body between finger and thumb, and lift the wings.', (q) => {
        q.turnOver(); q.mark({ kind: 'mountain', line: [[0, 0.3], [0, 1]] });
        q.become(pose(q.model, [{ line: V, toward: [0.5, 0.5], grab: 'all', deg: 26 }, { line: [V[1], V[0]], toward: [-0.5, 0.5], grab: 'all', deg: 26 }], { yaw: 16, pitch: -28, roll: 18 }));
      });
    },
  },
  {
    id: 'modular-star', name: 'Modular Star', kanji: '星', reading: 'hoshi',
    categories: ['Geometric Shapes', 'Objects & Decorations', 'Advanced Creations'], difficulty: 'Advanced', minutes: 40,
    paper: { size: '7.5 × 7.5 cm', sheets: 8, note: 'Eight squares, four each of two colours' },
    tone: ['#b59a63', '#efe6cf'], sheets: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i * 100, i % 2 ? ['#6f7d80', '#dfe0d8'] : ['#b59a63', '#efe6cf']])) as Record<number, [string, string]>, added: '2026-11-10',
    intro: 'Eight small parallelograms hook into one another to form a ring with a star at its centre. No glue: the last unit locks the first.',
    build(s) {
      s.paper('square');
      s.step('Fold in half from top to bottom.', (q) => q.valley(H, [0, 1]));
      s.step('Fold in half from side to side and unfold.', (q) => q.precrease(V, [1, -0.5]));
      s.step('Push the upper left corner down inside between the two layers.', (q) => q.reverse(through(0, 0, 45), [-1, -0.1]), 'Fold it forward and back once along the line; it will then slip inside easily.');
      s.step('Fold the lower right corner of the front layer up, tucking it inside.', (q) => q.valley(through(0, -1, 45), [1, -1], { grab: { at: [0.9, -0.95] }, mute: true, place: { below: { at: [0.5, -0.2] } } }).mark({ kind: 'mountain', line: [[0, -1], [1, 0]] }, { kind: 'arrow', from: [1, -1], to: [0.06, -0.06], style: 'mountain' }));
      s.step('Fold the same corner of the back layer inside to match. Make eight of these parallelograms.', (q) => q.valley(through(0, -1, 45), [1, -1], { grab: { at: [0.9, -0.95] }, place: { above: { at: [0.5, -0.2], layer: -1 } } }));
      s.keep('unit');
      const ring = (q: Studio, n: number) => arrange(...Array.from({ length: n }, (_, i) => {
        const deg = -45 * i, r = (deg * Math.PI) / 180, p: P = [-0.44, 1.063];
        return { model: q.recall('unit'), deg, x: p[0] * Math.cos(r) - p[1] * Math.sin(r), y: p[0] * Math.sin(r) + p[1] * Math.cos(r) };
      }));
      s.step('Slide the pointed end of one unit between the open layers of the next, until the edges meet at a right angle.', (q) => { q.mark({ kind: 'arrow', from: [0.1, -0.1], to: [0.8, -0.35], style: 'pull' }); q.put(ring(q, 2)); }, 'Always work in the same direction around the ring.');
      s.step('Fold the two small protruding tips over the edge and inside. This locks the pair. Add a third and fourth unit.', (q) => q.put(ring(q, 4)));
      s.step('Continue with the remaining four.', (q) => q.put(ring(q, 7)));
      s.step('Slide the eighth unit over the seventh and under the first to close the star.', (q) => q.put(ring(q, 8)));
    },
  },
  {
    id: 'dragonfly', name: 'Dragonfly', kanji: '蜻蛉', reading: 'tonbo',
    categories: ['Animals', 'Advanced Creations'], difficulty: 'Advanced', minutes: 30,
    paper: { size: '15 × 15 cm', sheets: 3, note: 'One dark sheet for the body, two translucent sheets for the wings' },
    tone: ['#4f6b66', '#cfd3c4'], sheets: Object.fromEntries([[0, ['#a9b5ad', '#dfe3da']], [1, ['#4f6b66', '#cfd3c4']], [100, ['#a9b5ad', '#dfe3da']], [200, ['#a9b5ad', '#dfe3da']], [300, ['#4f6b66', '#cfd3c4']]]) as Record<number, [string, string]>, added: '2026-11-13',
    intro: 'Samurai wore the dragonfly on their helmets because it flies only forward. Three slender forms are crossed to make it.',
    build(s) {
      s.paper('diamond');
      const k = Math.SQRT2 - 1;
      s.step('For a pair of wings, crease both diagonals, then fold the two upper edges in to the vertical centre line.', (q) => q.precrease(V, [1, 0]).precrease(H, [0, -1]).valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]));
      s.step('Fold the lower edges in to the centre line as well, to make a long diamond.', (q) => q.valley(through(0, -1, 67.5), [k, -0.6]).valley(through(0, -1, 112.5), [-k, -0.6]), 'Where the flaps collide, let the upper ones lie over the lower ones.');
      s.step('Turn over and lay the strip on its side. Make a second, identical strip.', (q) => q.turnOver().rotate(90));
      s.keep('wing');
      s.paper('diamond');
      spindle(s, 'For the body, crease the centre of the dark sheet and fold both upper edges in to the centre line.');
      s.step('Turn over and narrow it a third time.', (q) => q.turnOver().valley(through(0, 1, -84.375), [0.25, -0.5]).valley(through(0, 1, -95.625), [-0.25, -0.5]), 'Thick, so press hard. The long thin end is the tail.');
      s.step('Fold the blunt end up, then fold part of it back down to shape head and thorax.', (q) => q.valley(horizontal(-0.69), [0, -1]).valley(horizontal(-0.53), [0, -0.42], { grab: { at: [0.005, -0.45] } }));
      s.step('Turn over, and turn the head to the top.', (q) => q.turnOver().rotate(180));
      s.step('Cross the two wing strips behind the thorax, angled slightly forward and back, and fix them with a dab of glue. Bend the wings upward a little.', (q) => {
        q.mark({ kind: 'arrow', from: [0.5, 0.45], to: [0.08, 0.45], style: 'pull', bend: 0.1 }, { kind: 'arrow', from: [-0.5, 0.45], to: [-0.08, 0.45], style: 'pull', bend: 0.1 });
        q.put(arrange({ model: [] }, { model: q.recall('wing'), deg: 15, y: 0.3, k: 0.95 }, { model: q.recall('wing'), deg: -15, y: 0.3, k: 0.95 }, { model: q.model }));
      });
    },
  },
  {
    id: 'traditional-samurai', name: 'Traditional Samurai', kanji: '侍', reading: 'samurai',
    categories: ['Traditional Japanese Origami', 'People', 'Advanced Creations'], difficulty: 'Advanced', minutes: 30,
    paper: { size: '15 × 15 cm, 10 × 10 cm and 7.5 × 7.5 cm', sheets: 3, note: 'Dark patterned washi for the robe, metallic paper for the helmet' },
    tone: ['#3f4650', '#e9e1cf'], sheets: { 0: ['#3f4650', '#e9e1cf'], 1: ['#8d8b84', '#d8d5cb'], 2: ['#8a5a48', '#dccaa6'], 100: ['#3f4650', '#e9e1cf'], 200: ['#a5a39a', '#d8d5cb'], 300: ['#8a5a48', '#dccaa6'] }, added: '2026-11-15',
    intro: 'Robe, sword and horned helmet, in the spirit of the paper dolls set out for Boys’ Day. Three simple pieces assembled into one stern figure.',
    build(s) {
      s.paper('square');
      s.step('For the robe, plain side up, crease the centre line and unfold.', (q) => q.precrease(V, [1, 0]));
      s.step('Turn over. Fold a narrow strip down along the top edge.', (q) => q.turnOver().valley(horizontal(0.86), [0, 1]));
      s.step('Turn over again. Fold both top corners down to the centre line; the strip becomes a white collar.', (q) => q.turnOver().valley(through(0, 0.86, -45), [1, 0.8]).valley(through(0, 0.86, -135), [-1, 0.8]), 'For a proper kimono, lay the wearer’s left side over the right.');
      s.step('Fold both sides in to the centre line so the robe closes below the collar.', (q) => q.valley(vertical(0.5), [1, -0.5]).valley(vertical(-0.5), [-1, -0.5]));
      s.step('Fold the lower edge up behind.', (q) => q.mountain(horizontal(-0.78), [0, -1]));
      s.keep('robe');
      s.paper('diamond');
      spindle(s, 'For the sword, take the smallest sheet. Crease the centre and fold both upper edges in to it.');
      s.step('Fold in half lengthwise, and fold the blunt end up for the hilt.', (q) => q.valley(V, [0.2, 0]).valley(horizontal(-0.72), [-0.02, -1]));
      s.keep('sword');
      s.paper('diamond');
      helmet(s);
      s.step('Set the helmet over the point of the robe and slide the sword through at the waist.', (q) => {
        q.mark({ kind: 'arrow', from: [0, -0.55], to: [0, -0.95], style: 'pull', bend: 0 });
        q.put(arrange({ model: [] }, { model: q.recall('robe') }, { model: q.recall('sword'), deg: -62, k: 0.8, x: 0.06, y: -0.3 }, { model: q.model, y: 1.04, k: 0.8 }));
      });
    },
  },
  {
    id: 'complex-crane', name: 'Complex Crane', kanji: '舞鶴', reading: 'maizuru',
    categories: ['Birds', 'Advanced Creations'], difficulty: 'Advanced', minutes: 30,
    paper: { size: '20 × 20 cm or larger', sheets: 1, note: 'Thin washi; the wings are pleated through several layers' },
    tone: ['#e6e0d2', '#f7f3ea'], added: '2026-11-18',
    intro: 'Maizuru, the dancing crane. The familiar bird with a bowed neck and wings pleated into rows of feathers.',
    build(s) {
      s.paper('diamond');
      preliminaryBase(s); birdBase(s); narrow(s);
      neckAndTail(s, -20, 200);
      s.step('Push the upper part of the neck over in a second bend, so the head is bowed.', (q) => q.crook([0.41, 0.13], 50, 0.3, 12));
      s.step('Reverse the very tip once more for the beak.', (q) => q.crook([0.51, -0.04], 12, 0.1, -65));
      wings(s);
    },
  },
];

/** pleated wings, then the lifted finish */
function wings(s: Studio) {
  s.step('Pleat the front wing: fold it down, then fold it back up a little above the first line.', (q) => q
    .valley(horizontal(0.1), [0, 0.3], { grab: { at: [0.005, 0.3] } })
    .valley(horizontal(0.03), [0, -0.2], { grab: { upper: { at: [0.004, -0.1], layer: 1 } } }), 'Each pleat reads as a row of feathers.');
  s.step('Turn over and pleat the other wing to match.', (q) => q.turnOver()
    .valley(horizontal(0.1), [0, 0.3], { grab: { at: [0.005, 0.3] } })
    .valley(horizontal(0.03), [0, -0.2], { grab: { upper: { at: [0.004, -0.1], layer: 1 } } }));
  s.step('Turn back, lift the wings away from the body and shape the curves with your fingers.', (q) => {
    q.turnOver(); q.keep('flat'); q.mark({ kind: 'arrow', from: [0.02, 0.14], to: [0.34, 0.3], style: 'pull' }, { kind: 'arrow', from: [-0.02, 0.14], to: [-0.34, 0.3], style: 'pull' });
    const [a, b] = wingHinge(-0.03);
    q.become(pose(q.model, [
      { line: a, toward: [0, 0.3], grab: [{ at: [0.005, 0.0] }], deg: -74 }, { line: b, toward: [0, 0.3], grab: [{ at: [0.005, 0.0], layer: -1 }], deg: -74 },
    ], { yaw: 26, pitch: 40 }));
  });
}
export { blossom, waterbombBase };
