import { type P, between } from '../engine/geometry';
import { pick } from '../engine/fold';
import { pose } from '../engine/pose';
import { arrange, H, V, horizontal, through, vertical } from '../engine/studio';
import { solid, waterbombBase, T } from './bases';
import type { FigureDef } from './types';

const A4 = [[-0.7, -1], [0.7, -1], [0.7, 1], [-0.7, 1]] as P[];

export const beginner: FigureDef[] = [
  {
    id: 'paper-crane', name: 'Paper Crane', kanji: '折り鳥', reading: 'oridori',
    categories: ['Birds', 'Animals'], difficulty: 'Beginner', minutes: 5,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Any light origami paper' },
    tone: ['#c9d0cf', '#f2ede2'], added: '2026-09-04',
    intro: 'A first crane, pared back to its gesture: a slim neck, a beak, a wing tucked close. A handful of folds and no complicated bases, so it makes a fine introduction before the classical version.',
    build(s) {
      s.paper('diamond');
      s.step('Place the plain side up. Fold the vertical diagonal and unfold it.', (q) => q.precrease(V, [1, 0]));
      s.step('Fold both lower edges in to the centre line to make a kite.', (q) => q.valley(through(0, -1, 67.5), [1, 0]).valley(through(0, -1, 112.5), [-1, 0]), 'The narrow point will become the neck, so make it sharp.');
      s.step('Fold the kite in half, the left side going behind.', (q) => q.mountain(V, [-0.4, 0]));
      s.step('Turn the model so the closed edge runs along the bottom.', (q) => q.rotate(90));
      s.step('Push the slim point up between the two sides of the body to raise the neck.', (q) => q.reverse(through(0.12, 0, 52), [0.9, 0.02]), 'Fold it up and down once on this line first. Then open the layers and let the neck slide in between.');
      s.step('Push the tip of the neck down between its own layers for the beak.', (q) => q.reverse(through(-0.03, 0.66, 48), [-0.06, 0.82], { grab: { at: [-0.04, 0.78] } }));
      s.step('Fold the loose corner on the front up past the back: a small folded wing.', (q) => q.valley(through(0.1, 0, 135), [-0.4, 0.05], { grab: { at: [-0.38, 0.05] } }));
      s.step('Fold the other wing up behind in the same way.', (q) => q.mountain(through(0.1, 0, 135), [-0.4, 0.05], { grab: { at: [-0.38, 0.05], layer: -1 } }), 'Ease the wings slightly outward and the crane will stand.');
    },
  },
  {
    id: 'paper-boat', name: 'Paper Boat', kanji: '舟', reading: 'fune',
    categories: ['Objects & Decorations'], difficulty: 'Beginner', minutes: 5,
    paper: { size: 'A4 or any 5 : 7 sheet', sheets: 1, note: 'Waxed or greaseproof paper will float longer' },
    tone: ['#8fa0a6', '#efe9dc'], added: '2026-09-04',
    intro: 'The boat everyone has launched on a puddle at least once. Halfway through it is also a perfectly good hat.',
    build(s) {
      s.paper(A4);
      s.step('Lay the sheet upright. Fold the top edge down to the bottom edge.', (q) => q.valley(H, [0, 1]));
      s.step('Fold in half from side to side, crease, and unfold to mark the centre.', (q) => q.precrease(V, [0.5, -0.5]));
      s.step('Fold both top corners down to meet on the centre line.', (q) => q.bring([0.7, 0], [0, -0.7]).bring([-0.7, 0], [0, -0.7]));
      s.step('Fold the front brim up, and tuck its two corners behind.', (q) => q.valley(horizontal(-0.7), [0, -1], { grab: { at: [0.1, -0.9] } })
        .mountain([[0, 0], [0.7, -0.7]], [0.7, -0.4], { grab: { at: [0.62, -0.5] }, mute: true }).mountain([[0, 0], [-0.7, -0.7]], [-0.7, -0.4], { grab: { at: [-0.62, -0.5] }, mute: true }));
      s.step('Turn over. Fold in the corners of the other brim, then fold that brim up too.', (q) => q.turnOver()
        .valley([[0.7, -0.7], [0.4, -1]], [0.7, -1], { grab: { at: [0.62, -0.95] } }).valley([[-0.7, -0.7], [-0.4, -1]], [-0.7, -1], { grab: { at: [-0.62, -0.95] } })
        .valley(horizontal(-0.7), [0, -1], { grab: { at: [0.1, -0.9] } }), 'Stop here and you have a paper hat.');
      s.step('Put your thumbs inside the hat. Pull front and back apart until the side corners meet, and press flat as a diamond.', (q) => {
        q.mark({ kind: 'push', at: [0.7, -0.7], dir: [-1, 0] }, { kind: 'push', at: [-0.7, -0.7], dir: [1, 0] }, { kind: 'arrow', from: [0, -0.6], to: [0, -1.05], style: 'pull', bend: 0 });
        q.openPocket([0, 0], [-0.7, -0.7], pick(q.model, { paper: [0.05, -0.1] })); q.rotate(45);
      });
      s.step('Fold the front lower corner up to the top corner.', (q) => q.valley(horizontal(-0.495), [0, -0.9], { grab: { highest: q.model.length / 2 } }));
      s.step('Fold the back lower corner up behind to match.', (q) => q.mountain(horizontal(-0.495), [0, -0.9]));
      s.step('Open the pocket again and flatten it the other way into a smaller diamond.', (q) => {
        q.mark({ kind: 'push', at: [0.495, -0.495], dir: [-1, 0] }, { kind: 'push', at: [-0.495, -0.495], dir: [1, 0] }, { kind: 'arrow', from: [0, -0.4], to: [0, -0.78], style: 'pull', bend: 0 });
        q.openPocket([0, 0], [-0.495, -0.495], q.model.length / 2); q.rotate(45);
      });
      s.step('Hold the two loose points at the top and draw them gently apart. The hull opens and the sail rises in the middle.', (q) => {
        q.mark({ kind: 'arrow', from: [0.06, -0.03], to: [0.5, -0.05], style: 'pull', bend: -0.2 }, { kind: 'arrow', from: [-0.06, -0.03], to: [-0.5, -0.05], style: 'pull', bend: 0.2 });
        q.become(solid([
          { points: [[-0.34, 0, 0], [0.34, 0, 0], [0, 0.5, 0]], face: 'front' },
          { points: [[-1, 0.12, 0], [0, 0, 0.3], [0, -0.42, 0.06], [-0.55, -0.42, 0]], face: 'back' }, { points: [[1, 0.12, 0], [0.55, -0.42, 0], [0, -0.42, 0.06], [0, 0, 0.3]], face: 'back' },
          { points: [[-1, 0.12, 0], [-0.55, -0.42, 0], [0, -0.42, -0.06], [0, 0, -0.3]], face: 'front' }, { points: [[1, 0.12, 0], [0, 0, -0.3], [0, -0.42, -0.06], [0.55, -0.42, 0]], face: 'front' },
        ], { yaw: 24, pitch: 16 }));
      }, 'Spread the base with a finger so the boat stands on its own.');
    },
  },
  {
    id: 'paper-airplane', name: 'Paper Airplane', kanji: '紙飛行機', reading: 'kamihikōki',
    categories: ['Objects & Decorations'], difficulty: 'Beginner', minutes: 3,
    paper: { size: 'A4', sheets: 1, note: 'Ordinary 80 g office paper flies best' },
    tone: ['#d8d3c6', '#f4f0e6'], added: '2026-09-05',
    intro: 'The classic dart. Its long, narrow wings favour speed over hang time; throw it level and firmly.',
    build(s) {
      s.paper(A4);
      s.step('Hold the sheet upright. Fold it in half lengthwise, crease and unfold.', (q) => q.precrease(V, [0.5, 0]));
      s.step('Fold the two top corners in to the centre crease.', (q) => q.valley(through(0, 1, -45), [0.7, 1]).valley(through(0, 1, -135), [-0.7, 1]));
      s.step('Fold the new slanting edges in to the centre crease as well.', (q) => q.valley(through(0, 1, -67.5), [0.6, 0.3]).valley(through(0, 1, -112.5), [-0.6, 0.3]), 'A sharp, symmetrical nose matters more than anything else for a straight flight.');
      s.keep('dart');
      s.step('Fold the whole plane in half behind, along the centre crease.', (q) => q.mountain(V, [-0.5, 0]));
      s.step('Fold the front wing down so its edge passes the body.', (q) => q.valley([[0.015, 1], [0.17, -1]], [0.5, -0.8], { grab: { upper: { paper: [0.6, -0.8] } } }));
      s.step('Fold the other wing down behind to match.', (q) => q.mountain([[0.015, 1], [0.17, -1]], [0.5, -0.8], { grab: { lower: { paper: [-0.6, -0.8] } } }));
      s.step('Lift both wings until they are level, and it is ready to fly.', (q) => {
        q.mark({ kind: 'arrow', from: [-0.3, -0.6], to: [0.35, -0.6], style: 'pull' });
        const r = [[0.015, 1], [0.17, -1]] as const, l = [[-0.015, 1], [-0.17, -1]] as const;
        q.become(pose(q.recall('dart'), [
          { line: V, toward: [0.5, 0], grab: 'all', deg: 86 }, { line: [l[0], l[1]], toward: [-0.6, -0.8], grab: 'all', deg: 80 },
          { line: [[0, 1], [0, -1]], toward: [-0.5, 0], grab: 'all', deg: 86 }, { line: [r[1], r[0]], toward: [0.6, -0.8], grab: 'all', deg: 80 },
        ].map((_, i, a) => [a[0], a[3], a[2], a[1]][i]) as never, { yaw: 0, pitch: -58, roll: -52 }));
      }, 'If it dives, bend the trailing edges up very slightly.');
    },
  },
  {
    id: 'origami-heart', name: 'Origami Heart', kanji: '心', reading: 'kokoro',
    categories: ['Objects & Decorations'], difficulty: 'Beginner', minutes: 4,
    paper: { size: '10 × 10 cm', sheets: 1, note: 'Coloured on one side' },
    tone: ['#a8574b', '#eadfd0'], added: '2026-09-06',
    intro: 'A flat heart that slips easily into a letter. Everything depends on the centre line, so take your time with the first two creases.',
    build(s) {
      s.paper('diamond');
      s.step('With the plain side up, fold and unfold both diagonals.', (q) => q.precrease(V, [1, 0]).precrease(H, [0, -1]));
      s.step('Fold the top corner down to the centre.', (q) => q.bring([0, 1], [0, 0]));
      s.step('Fold the bottom corner up to meet the top edge.', (q) => q.bring([0, -1], [0, 0.5]));
      s.step('Fold the right half of the lower edge up so that it lies along the centre line.', (q) => q.valley(through(0, -0.25, 45), [1, 0]));
      s.step('Do the same on the left.', (q) => q.valley(through(0, -0.25, 135), [-1, 0]), 'The two halves should meet without overlapping.');
      s.step('Turn over. Fold the two top points down and the outer corners in, just a little, to round the shape.', (q) => q.turnOver()
        .valley(horizontal(0.67), [0.25, 0.75], { grab: { at: [0.25, 0.71] } }).valley(horizontal(0.67), [-0.25, 0.75], { grab: { at: [-0.25, 0.71] } })
        .valley(vertical(0.575), [0.62, 0.375]).valley(vertical(-0.575), [-0.62, 0.375]));
      s.step('Turn back to the front.', (q) => q.turnOver());
    },
  },
  {
    id: 'tulip', name: 'Tulip', kanji: '鬱金香', reading: 'chūrippu',
    categories: ['Flowers & Plants'], difficulty: 'Beginner', minutes: 7,
    paper: { size: '12 × 12 cm', sheets: 2, note: 'One sheet for the flower, one green sheet for the stem' },
    tone: ['#b4685c', '#eddccb'], sheets: { 1: ['#7c8a68', '#dfe0cb'], 100: ['#b4685c', '#eddccb'] }, added: '2026-09-11',
    intro: 'Two small sheets, two quiet shapes: a three-pointed bloom and a stem with a single leaf.',
    build(s) {
      s.paper('diamond');
      s.step('For the flower, place the plain side up and fold the bottom corner to the top corner.', (q) => q.valley(H, [0, -1]));
      s.step('Fold the right corner up at a slant so its tip stands beside the top point.', (q) => q.valley(through(0.16, 0, 35), [1, 0]));
      s.step('Fold the left corner up to match.', (q) => q.valley(through(-0.16, 0, 145), [-1, 0]), 'Three points, like a crown, with the middle one tallest.');
      s.step('Fold the two lower corners behind to round the base, and set the flower aside.', (q) => q.mountain(through(0.28, 0, 50), [0.5, 0.05]).mountain(through(-0.28, 0, 130), [-0.5, 0.05]));
      s.keep('bloom');
      s.paper('diamond');
      s.step('For the stem, take the green sheet plain side up. Fold both upper edges in to the centre line.', (q) => q.valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]), 'Crease the centre diagonal first if you find it hard to judge by eye.');
      s.step('Fold the long edges in to the centre once more.', (q) => q.valley(through(0, 1, -78.75), [0.35, -0.4]).valley(through(0, 1, -101.25), [-0.35, -0.4]));
      s.step('Fold the right half over the left along the centre.', (q) => q.valley(V, [0.3, 0]));
      s.step('Fold the lower point up at an angle: this is the leaf.', (q) => q.valley(through(0, -0.42, 155), [-0.05, -1]));
      s.step('Slip the stem into the base of the flower. A drop of glue will hold it.', (q) => {
        q.mark({ kind: 'arrow', from: [0, 1], to: [0, 1.45], style: 'pull', bend: 0 });
        q.put(arrange({ model: q.model, y: -0.2 }, { model: q.recall('bloom'), x: 0, y: 0.5, k: 0.62 }));
      });
    },
  },
  {
    id: 'butterfly', name: 'Butterfly', kanji: '蝶', reading: 'chō',
    categories: ['Animals', 'Traditional Japanese Origami'], difficulty: 'Beginner', minutes: 8,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Thin paper with a pattern on one side' },
    tone: ['#c2a36b', '#efe6d3'], added: '2026-09-12',
    intro: 'Folded in pairs, butterflies have decorated sake bottles at Japanese weddings for centuries. This is the friendliest of the family.',
    build(s) {
      s.paper('square');
      waterbombBase(s);
      s.step('Rotate the triangle so the closed point faces down.', (q) => q.rotate(180));
      const l = between([1, 1], [0.12, 0.12]), r = between([-1, 1], [-0.12, 0.12]);
      s.step('Fold the two front corners down, stopping just short of the bottom point.', (q) => q.valley(l, [1, 1], { grab: { at: [0.9, 0.95] } }).valley(r, [-1, 1], { grab: { at: [-0.9, 0.95] } }));
      s.step('Turn over. Fold the bottom point up so that it peeks past the top edge, leaving the lower wings hanging.', (q) => q.turnOver().valley(horizontal(0.555), [0, 0], { grab: { at: [0.02, 0.1] } }), 'The paper will resist and curve. That tension gives the wings their life; do not flatten the wings completely.');
      s.step('Wrap the small protruding tip over the top edge to lock it.', (q) => q.mountain(horizontal(1), [0, 1.1], { grab: { at: [0.01, 1.04] } }));
      s.keep('flat');
      s.step('Turn over, pinch the body along the centre, and let the wings lift.', (q) => {
        q.turnOver(); q.mark({ kind: 'mountain', line: [[0, 0.2], [0, 1]] });
        q.become(pose(q.model, [{ line: V, toward: [0.5, 0.5], grab: 'all', deg: 24 }, { line: [V[1], V[0]], toward: [-0.5, 0.5], grab: 'all', deg: 24 }], { yaw: -14, pitch: -30, roll: -14 }));
      });
    },
  },
  {
    id: 'whale', name: 'Whale', kanji: '鯨', reading: 'kujira',
    categories: ['Animals'], difficulty: 'Beginner', minutes: 5,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Deep blue or grey, white on the reverse' },
    tone: ['#5f7480', '#e9e6dc'], added: '2026-11-20',
    intro: 'A broad brow, a low belly and a flick of the tail. The kite base at its simplest.',
    build(s) {
      s.paper('diamond');
      s.step('Plain side up, fold the horizontal diagonal and unfold.', (q) => q.precrease(H, [0, 1]));
      s.step('Fold the two left-hand edges in to the centre line.', (q) => q.valley(through(-1, 0, 22.5), [0, 1]).valley(through(-1, 0, -22.5), [0, -1]), 'This kite shape is the starting point of many animals.');
      s.step('Fold the right-hand corner back until it touches the edges of the flaps.', (q) => q.bring([1, 0], [T, 0]));
      s.step('Fold the whole model in half, the lower half going behind.', (q) => q.mountain(H, [0, -0.3]));
      s.step('Push the tail point up between the layers.', (q) => q.reverse(through(-0.32, 0, 116), [-0.9, 0.02]));
    },
  },
  {
    id: 'penguin', name: 'Penguin', kanji: '企鵝', reading: 'pengin',
    categories: ['Birds', 'Animals'], difficulty: 'Beginner', minutes: 6,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Black on one side, white on the other' },
    tone: ['#3f4246', '#efeae0'], added: '2026-11-28',
    intro: 'Dark coat, pale front, all from one square: the two sides of the sheet are the whole costume.',
    build(s) {
      s.paper('diamond', true);
      s.step('Dark side up, fold and unfold the vertical diagonal.', (q) => q.precrease(V, [1, 0]));
      s.step('Fold the left and right corners in, part of the way to the centre.', (q) => q.valley(through(0, 1, -66), [1, 0]).valley(through(0, 1, -114), [-1, 0]));
      s.step('Fold the edges of both flaps back out to form the wings.', (q) => q.valley(through(0, 1, -75), [0.08, -0.3], { grab: { at: [0.1, -0.2] } }).valley(through(0, 1, -105), [-0.08, -0.3], { grab: { at: [-0.1, -0.2] } }));
      s.step('Fold the bottom corner up behind.', (q) => q.mountain(horizontal(-0.55), [0, -1]));
      s.step('Fold the whole model in half behind, right side under left.', (q) => q.mountain(V, [0.4, 0]));
      s.step('Push the top point down between the layers so that it pokes out in front as a beak.', (q) => q.reverse(through(0, 0.7, 140), [-0.01, 0.95]), 'Fold the tip over and back first to mark the line, then open the layers and push it through.');
    },
  },
];
