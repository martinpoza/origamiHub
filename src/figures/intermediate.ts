import { type P, between } from '../engine/geometry';
import { pose } from '../engine/pose';
import { arrange, type Studio, H, V, horizontal, through, vertical } from '../engine/studio';
import { birdBase, blossom, narrow, preliminaryBase, solid, waterbombBase } from './bases';
import type { FigureDef } from './types';

/** creases that raise the legs of a bird base */
export const limbs = { neck: through(0, -0.36, -20), tail: through(0, -0.36, 198) };

/** lifts the crane's wings so it can be seen in the round */
export const craneWings = (s: Studio, deg = 74) => pose(s.model, [
  { line: [[1, -0.04], [-1, -0.04]], toward: [0, 0.3], grab: [{ at: [0.005, 0.25] }], deg: -deg },
  { line: [[-1, -0.04], [1, -0.04]], toward: [0, 0.3], grab: [{ at: [0.005, 0.25], layer: -1 }], deg: -deg },
], { yaw: 26, pitch: 40 });

export const intermediate: FigureDef[] = [
  {
    id: 'jumping-frog', name: 'Jumping Frog', kanji: '蛙', reading: 'kaeru',
    categories: ['Animals', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 10,
    paper: { size: '7.5 × 15 cm', sheets: 1, note: 'A square cut in half; card or stiff paper jumps furthest' },
    tone: ['#7e9168', '#e6e4cf'], added: '2026-09-18',
    intro: 'Press the back, slide your finger off, and it leaps. Kaeru also means “to return”, so travellers carry one for a safe journey home.',
    build(s) {
      s.paper([[-0.5, -1], [0.5, -1], [0.5, 1], [-0.5, 1]]);
      s.step('Work on the upper half. Fold each top corner to the opposite side edge and unfold, making a cross.', (q) => q.precrease(through(0, 0.5, 45), [-0.5, 1]).precrease(through(0, 0.5, -45), [0.5, 1]));
      s.step('Fold the top edge away behind through the centre of the cross, and unfold.', (q) => {
        q.mark({ kind: 'mountain', line: [[-0.5, 0.5], [0.5, 0.5]] }, { kind: 'arrow', from: [0.18, 1], to: [0.18, 0.06], style: 'mountain' });
        q.precrease(horizontal(0.5), [0, 1], { mute: true });
      });
      s.step('Push the sides in along the middle crease and bring the top edge down. The upper half collapses into a triangle.', (q) => {
        q.mark({ kind: 'valley', line: [[-0.5, 0], [0.5, 1]] }, { kind: 'valley', line: [[0.5, 0], [-0.5, 1]] }, { kind: 'push', at: [0.5, 0.5], dir: [-1, 0] }, { kind: 'push', at: [-0.5, 0.5], dir: [1, 0] }, { kind: 'arrow', from: [0, 1], to: [0, 0.05], style: 'pull', bend: 0.16 });
        q.valley(horizontal(0.5), [0, 1], { mute: true }).reverse(through(0, 0.5, -45), [0.5, 0.45], { mute: true }).reverse(through(0, 0.5, -135), [-0.5, 0.45], { mute: true });
      });
      s.step('Fold the two loose corners of the triangle up to its tip.', (q) => q.bring([0.5, 0], [0, 0.5], { grab: { at: [0.42, 0.03] } }).bring([-0.5, 0], [0, 0.5], { grab: { at: [-0.42, 0.03] } }));
      s.step('Fold both tips outward so the front legs reach past the head.', (q) => q.valley(through(0, 0, 72), [0, 0.45], { grab: { at: [0.02, 0.4] } }).valley(through(0, 0, 108), [0, 0.45], { grab: { at: [-0.02, 0.4] } }));
      s.step('Fold the long sides in to the centre, sliding them beneath the front legs.', (q) => q.valley(vertical(0.25), [0.5, -0.5], { grab: { at: [0.4, -0.5] }, place: { below: { paper: [0.45, 0.97] } } }).valley(vertical(-0.25), [-0.5, -0.5], { grab: { at: [-0.4, -0.5] }, place: { below: { paper: [0.45, 0.97] } } }), 'If the sides will not go in flat, lift the legs, fold, and lay them back on top.');
      s.step('Fold the two inner corners at the bottom out to make back feet.', (q) => q.valley(through(0.25, -1, 128), [0, -1], { grab: { at: [0.02, -0.95] } }).valley(through(-0.25, -1, 52), [0, -1], { grab: { at: [-0.02, -0.95] } }));
      s.step('Fold the lower half up.', (q) => q.valley(horizontal(-0.5), [0, -1]));
      s.step('Now fold half of that flap back down. This pleat is the spring.', (q) => q.valley(horizontal(-0.24), [0, 0], { grab: { at: [0.01, -0.15] } }), 'Do not press the spring too hard; it needs some bounce.');
      s.step('Turn over. Press down on the back edge, let your finger slip, and watch it jump.', (q) => q.turnOver());
    },
  },
  {
    id: 'traditional-crane', name: 'Traditional Crane', kanji: '鶴', reading: 'tsuru',
    categories: ['Birds', 'Animals', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 15,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Washi or kami, coloured on one side' },
    tone: ['#dcd6c8', '#f6f2e9'], added: '2026-09-20',
    intro: 'The orizuru is the heart of origami. It was already in print in 1797, and a thousand of them strung together carry a wish for health and peace.',
    build(s) {
      s.paper('diamond');
      preliminaryBase(s);
      birdBase(s);
      narrow(s);
      s.step('Push the right-hand leg up between the layers so that it points up and out. This is the neck.', (q) => q.reverse(limbs.neck, [0.05, -0.8], { grab: { at: [0.03, -0.7] } }), 'An inside reverse fold: fold the leg up and down first to mark the line, then open the body slightly and push it through.');
      s.step('Do the same with the left-hand leg for the tail.', (q) => q.reverse(limbs.tail, [-0.05, -0.8], { grab: { at: [-0.03, -0.7] } }));
      s.step('Push the tip of the neck down between its layers to form the head.', (q) => q.crook([0.41, 0.13], 50, 0.17, -28));
      s.step('Draw the wings gently apart and let the back become round.', (q) => {
        q.mark({ kind: 'arrow', from: [0.02, 0.3], to: [0.34, 0.42], style: 'pull' }, { kind: 'arrow', from: [-0.02, 0.3], to: [-0.34, 0.42], style: 'pull' });
        q.keep('flat'); q.become(craneWings(q));
      }, 'Hold the base of each wing, not the tips, and ease them outwards.');
    },
    portrait: (s) => s.recall('flat'),
  },
  {
    id: 'lotus-flower', name: 'Lotus Flower', kanji: '蓮', reading: 'hasu',
    categories: ['Flowers & Plants', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 15,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Soft paper or a cloth napkin; brittle paper will tear at the last step' },
    tone: ['#c9a3a0', '#efe2da'], added: '2026-09-22',
    intro: 'The lotus rises clean from muddy water. Its petals are hidden on the underside until the final moment, when each one is rolled up into the light.',
    build(s) {
      const sq: P[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]], di: P[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      s.paper('square');
      s.step('Fold both diagonals and unfold to find the centre.', (q) => q.precrease(through(0, 0, 45), [1, -1]).precrease(through(0, 0, -45), [1, 1]));
      s.step('Fold all four corners to the centre.', (q) => sq.forEach((c) => q.bring(c, [0, 0])));
      s.step('Fold the four new corners to the centre.', (q) => di.forEach((c) => q.bring(c, [0, 0])), 'Stay a whisker short of the centre each time; the layers need room.');
      s.step('Turn over and fold the four corners to the centre once more.', (q) => { q.turnOver(); sq.forEach(([x, y]) => q.bring([x / 2, y / 2], [0, 0])); });
      s.step('Fold each of the four centre points outward past the edge: the inner petals.', (q) => sq.forEach(([x, y]) => q.bring([0, 0], [x * 0.3, y * 0.3], { grab: { at: [x * 0.04, y * 0.04] } })));
      s.step('Hold the centre firmly. Reach beneath, take the loose flap behind one corner and roll it up around that corner. Repeat at all four.', (q) => {
        di.forEach(([x, y]) => q.mark({ kind: 'arrow', from: [x * 0.3, y * 0.3], to: [x * 0.68, y * 0.68], style: 'pull' }));
        q.become([...blossom([{ n: 4, r: 0.72, w: 0.26, side: 'back', light: 0.92 }]), ...q.model.map((f) => ({ ...f, t: f.t.map((v) => v * 0.8) as never }))]);
      }, 'Go slowly and work opposite corners in turn. The paper turns inside out as it comes around.');
      s.step('Pull the four remaining flaps out from underneath, between the petals, and cup everything upward.', (q) => {
        sq.forEach(([x, y]) => q.mark({ kind: 'arrow', from: [x * 0.26, y * 0.26], to: [x * 0.52, y * 0.52], style: 'pull' }));
        q.become(blossom([{ n: 8, r: 1, w: 0.33, turn: 22.5, light: 0.72, notch: 0.66 }, { n: 8, r: 0.8, w: 0.27, light: 0.95, notch: 0.66 }, { n: 4, r: 0.52, w: 0.24, turn: 45, side: 'back', light: 0.92 }, { n: 4, r: 0.4, w: 0.18, side: 'back', light: 1 }]));
      });
    },
    note: 'The last two stages curve in space, so they are shown as drawn views rather than flat diagrams.',
  },
  {
    id: 'lily', name: 'Lily', kanji: '百合', reading: 'yuri',
    categories: ['Flowers & Plants', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 18,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Crisp paper that holds a curl' },
    tone: ['#d9d2c0', '#f4efe2'], added: '2026-09-25',
    intro: 'A narrow trumpet that opens into four curled petals, made with four squash folds.',
    note: 'A simplified lily. The classical version adds four petal folds before narrowing.',
    build(s) {
      s.paper('diamond');
      preliminaryBase(s);
      const right = { line: through(0, 0, -67.5), tip: [0.45, -0.52] as P }, left = { line: through(0, 0, -112.5), tip: [-0.45, -0.52] as P };
      const open = (q: Studio, d: typeof right, side: 1 | -1) => q.squash(d.line, d.tip, V, { at: [side * 0.08, -0.6], layer: 2 });
      s.step('Lift the front right flap so it stands up, open it, and squash it flat and symmetrical on the centre line.', (q) => open(q, right, 1), 'Slip a pencil into the flap to open it before pressing down.');
      s.step('Turn over and squash the front right flap on this side.', (q) => { q.turnOver(); open(q, right, 1); });
      s.step('Turn one layer from left to right on the front, and one from right to left behind, to bring fresh flaps into view.', (q) => q.valley(V, [-0.2, -0.5], { grab: { at: [-0.12, -0.6] } }).mountain(V, [0.2, -0.5], { grab: { at: [0.12, -0.6], layer: -1 } }));
      s.step('Squash the left flap on the front.', (q) => open(q, left, -1));
      s.step('Turn over and squash the last flap.', (q) => { q.turnOver(); open(q, left, -1); }, 'All four faces should now look alike.');
      const slim = (q: Studio) => q.valley(through(0, 0, -78.75), [0.25, -0.65], { grab: { at: [0.24, -0.62] } }).valley(through(0, 0, -101.25), [-0.25, -0.65], { grab: { at: [-0.24, -0.62] } });
      s.step('Fold the two upper edges of the top layers in to the centre line.', slim);
      s.step('Turn over and repeat.', (q) => { q.turnOver(); slim(q); });
      s.step('Turn the closed point downwards.', (q) => q.rotate(180));
      s.step('Open the top and curl each of the four petals down around a pencil. Seen from above, the lily is complete.', (q) => {
        q.mark({ kind: 'arrow', from: [0.02, 0.96], to: [0.4, 0.72], style: 'pull', bend: 0.3 }, { kind: 'arrow', from: [-0.02, 0.96], to: [-0.4, 0.72], style: 'pull', bend: -0.3 });
        q.become(blossom([{ n: 4, r: 1, w: 0.25, notch: 0.5, turn: 45, side: 'back', light: 0.97 }, { n: 4, r: 0.42, w: 0.15, notch: 0.55, side: 'back', light: 0.84 }, { n: 4, r: 0.2, w: 0.07, turn: 45, light: 0.8 }]));
      });
    },
  },
  {
    id: 'swan', name: 'Swan', kanji: '白鳥', reading: 'hakuchō',
    categories: ['Birds', 'Animals'], difficulty: 'Intermediate', minutes: 8,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'White on both sides is loveliest' },
    tone: ['#ece7db', '#f7f3ea'], added: '2026-09-29',
    intro: 'A long curve of neck over a low, resting body. Reverse folds do all the drawing.',
    build(s) {
      s.paper('diamond');
      s.step('Fold the vertical diagonal and unfold.', (q) => q.precrease(V, [1, 0]));
      s.step('Fold both upper edges in to the centre line.', (q) => q.valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]));
      s.step('Turn over. Fold the long edges in to the centre again.', (q) => q.turnOver().valley(through(0, 1, -78.75), [0.5, -0.3]).valley(through(0, 1, -101.25), [-0.5, -0.3]), 'Narrow points need precision: press from the tip downwards.');
      s.step('Fold in half behind along the centre line.', (q) => q.mountain(V, [-0.3, 0]));
      s.step('Turn the model so the folded spine lies along the bottom.', (q) => q.rotate(90));
      s.step('Push the long point up between the layers for the neck.', (q) => q.reverse(through(-0.12, 0, 142), [-0.9, 0.01]));
      s.step('Push the tip forward between its own layers to make the head.', (q) => q.reverse(through(-0.29, 0.66, 152), [-0.322, 0.774], { grab: { at: [-0.322, 0.774] } }));
      s.step('Push the tail point up in the same way.', (q) => q.reverse(through(0.72, 0, 62), [0.95, 0.02]));
    },
  },
  {
    id: 'modular-cube', name: 'Modular Cube', kanji: '立方体', reading: 'rippōtai',
    categories: ['Geometric Shapes'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: '7.5 × 7.5 cm', sheets: 6, note: 'Six squares, two each of three colours' },
    tone: ['#b98d62', '#efe5d2'], sheets: { 1: ['#7d8a85', '#e6e6db'], 2: ['#d4c7ae', '#f1ebdd'] }, added: '2026-10-02',
    intro: 'Six identical units lock into a cube without a drop of glue. The unit is the Sonobe module, devised in the 1960s by Mitsunobu Sonobe.',
    build(s) {
      s.paper('square');
      s.step('Fold in half from side to side and unfold.', (q) => q.precrease(V, [1, 0]));
      s.step('Fold both side edges in to the centre line.', (q) => q.valley(vertical(0.5), [1, 0]).valley(vertical(-0.5), [-1, 0]));
      s.step('Fold the upper left corner down to the right-hand edge.', (q) => q.valley([[-0.5, 0], [0.5, 1]], [-0.5, 1]));
      s.step('Fold the lower right corner up to the left-hand edge. You have a parallelogram.', (q) => q.valley([[-0.5, -1], [0.5, 0]], [0.5, -1]), 'Every unit must lean the same way. Check each one against the first.');
      s.step('Turn over. Fold the two sharp points in, so that a square remains.', (q) => q.turnOver().valley([[-0.5, 0], [0, 0.5]], [-0.5, 1]).valley([[0.5, 0], [0, -0.5]], [0.5, -1]));
      s.step('Open those two points to a right angle. They are tabs; the slits on the far side are pockets. Fold six units like this.', (q) => {
        q.turnOver();
        q.become(solid([
          { points: [[-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0]] }, { points: [[-0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0]] },
          { points: [[-0.5, 0.5, 0], [0.5, 0.5, 0], [0.5, 0.5, -1]].map(([x, y, z]) => [x, y, z]) as never }, { points: [[-0.5, -0.5, 0], [0.5, -0.5, 0], [-0.5, -0.5, -1]] as never },
        ], { yaw: -34, pitch: 26 }));
      });
      const face = (sheet: number, f: (u: number, v: number) => [number, number, number], flip = false) => {
        const c = [f(-0.5, -0.5), f(0.5, -0.5), f(0.5, 0.5), f(-0.5, 0.5)], m = f(0, 0);
        const [a, b] = flip ? [0, 2] : [1, 3];
        return [{ points: [c[a], c[(a + 1) % 4], m], sheet }, { points: [c[(a + 1) % 4], c[b], m], sheet }, { points: [c[b], c[(b + 1) % 4], m], sheet }, { points: [c[(b + 1) % 4], c[a], m], sheet }];
      };
      const view = { yaw: -38, pitch: 30 };
      const front = face(0, (u, v) => [u, v, 0.5]), side = face(1, (u, v) => [0.5, v, -u]), top = face(2, (u, v) => [u, 0.5, -v]);
      s.step('Slide the tab of one unit into the pocket of another, then add a third so that three faces meet at a corner.', (q) => {
        q.mark({ kind: 'arrow', from: [0.42, 0.5], to: [-0.12, 0.1], style: 'pull' });
        q.become(solid([...front, ...side], view));
      }, 'Each tab goes into the pocket of its neighbour, never into its own unit.');
      s.step('Continue with the remaining units, keeping matching colours on opposite faces, until every tab is tucked away.', (q) => {
        q.mark({ kind: 'arrow', from: [0, 0.95], to: [0, 0.5], style: 'pull', bend: 0 });
        q.become(solid([...front, ...side, ...top], view));
      });
    },
  },
  {
    id: 'samurai-helmet', name: 'Samurai Helmet', kanji: '兜', reading: 'kabuto',
    categories: ['Traditional Japanese Origami', 'Objects & Decorations'], difficulty: 'Intermediate', minutes: 8,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Use a 50 cm square of newspaper for one you can wear' },
    tone: ['#8a5a48', '#dccaa6'], added: '2026-10-04',
    intro: 'Folded every May for Children’s Day, the kabuto wishes a child courage and good health.',
    build(s) {
      s.paper('diamond');
      helmet(s);
    },
  },
  {
    id: 'goldfish', name: 'Goldfish', kanji: '金魚', reading: 'kingyo',
    categories: ['Animals'], difficulty: 'Intermediate', minutes: 10,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Red, orange or gold' },
    tone: ['#c07a4c', '#f0e0c6'], added: '2026-10-07',
    intro: 'Goldfish drift through Japanese summers, in festival pools and on cotton yukata. The crossing folds of this one make a sweeping double tail.',
    build(s) {
      s.paper('square');
      waterbombBase(s);
      s.step('Fold the front right flap across the centre at a slant; its tip will pass below the lower edge.', (q) => q.valley(through(0, 0, -71), [0.9, -0.95], { grab: { at: [0.9, -0.97] } }));
      s.step('Fold the front left flap across it in the same way.', (q) => q.valley(through(0, 0, -109), [-0.9, -0.95], { grab: { at: [-0.9, -0.97] } }), 'The two tips cross like scissors. They are the tail.');
      s.step('Fold the two back corners in behind, leaving small fins showing.', (q) => q.mountain(through(0.3, 0, -62), [0.9, -0.95], { grab: { at: [0.9, -0.97] } }).mountain(through(-0.3, 0, -118), [-0.9, -0.95], { grab: { at: [-0.9, -0.97] } }));
      s.step('Turn the fish to swim sideways.', (q) => q.rotate(-90));
    },
  },
  {
    id: 'pinwheel', name: 'Pinwheel', kanji: '風車', reading: 'kazaguruma',
    categories: ['Geometric Shapes', 'Traditional Japanese Origami', 'Objects & Decorations'], difficulty: 'Intermediate', minutes: 10,
    paper: { size: '15 × 15 cm', sheets: 1, note: 'Two-tone paper shows the turning blades' },
    tone: ['#7f8f92', '#e8e1d0'], added: '2026-12-06',
    intro: 'The windmill base is a small marvel: pull four hidden corners and a plain square bursts into four blades.',
    build(s) {
      s.paper('square');
      s.step('Fold in half both ways and unfold.', (q) => q.precrease(V, [1, 0]).precrease(H, [0, -1]));
      s.step('Fold both side edges in to the centre line.', (q) => q.valley(vertical(0.5), [1, 0]).valley(vertical(-0.5), [-1, 0]));
      s.step('Fold the top and bottom edges in to the centre.', (q) => q.valley(horizontal(0.5), [0, 1]).valley(horizontal(-0.5), [0, -1]));
      const pull = (q: Studio, y: 1 | -1) => {
        for (const x of [1, -1]) {
          q.mark({ kind: 'arrow', from: [x * 0.06, y * 0.06], to: [x * 0.95, y * 0.03], style: 'pull', bend: 0.12 * x * y });
          q.valley([[0, 0], [x * 0.5, y * 0.5]], [x * 0.1, y * 0.4], { mute: true, grab: { paper: [x * 0.92, y * 0.7] }, place: { above: { paper: [x * 0.55, y * 0.2] } } });
          q.valley(vertical(x * 0.5), [x * 0.2, y * 0.1], { mute: true, grab: { paper: [x * 0.92, y * 0.7] }, place: { above: { paper: [x * 0.55, y * 0.2] } } });
        }
      };
      s.step('Reach inside the top flap, take its two hidden corners and pull them outward and down. Flatten into a boat shape.', (q) => pull(q, 1), 'Each corner slides out until its edge lies along the middle of the model.');
      s.step('Do the same with the lower flap. This is the windmill base.', (q) => pull(q, -1));
      s.step('Fold the upper right blade up, and the lower left blade down.', (q) => q.valley(through(0, 0, 45), [0.9, 0.04], { grab: { at: [0.9, 0.04] } }).valley(through(0, 0, 45), [-0.9, -0.04], { grab: { at: [-0.9, -0.04] } }));
    },
  },
  {
    id: 'traditional-cup', name: 'Traditional Cup', kanji: 'コップ', reading: 'koppu',
    categories: ['Objects & Decorations', 'Traditional Japanese Origami'], difficulty: 'Beginner', minutes: 3,
    paper: { size: '20 × 20 cm', sheets: 1, note: 'Clean, uncoated paper if you mean to drink from it' },
    tone: ['#9aa49a', '#efeadb'], added: '2026-12-14',
    intro: 'Five folds and it holds water. Pure function, and one of the oldest useful folds there is.',
    build(s) {
      s.paper('diamond');
      s.step('Fold the bottom corner up to the top corner.', (q) => q.valley(H, [0, -1]));
      s.step('Fold the right corner across to the left edge, so the new top edge runs level.', (q) => q.bring([1, 0], [1 - Math.SQRT2, 2 - Math.SQRT2]));
      s.step('Fold the left corner across to the right in the same way.', (q) => q.bring([-1, 0], [Math.SQRT2 - 1, 2 - Math.SQRT2]), 'The tip should land exactly on the opposite corner of the cup.');
      s.step('Fold the front top flap down and tuck it into the pocket.', (q) => q.valley(horizontal(2 - Math.SQRT2), [0, 1], { grab: { at: [0.01, 0.95] }, place: { below: { paper: [-0.8, -0.05] } } }));
      s.step('Fold the other flap down behind, then open the cup.', (q) => q.mountain(horizontal(2 - Math.SQRT2), [0, 1], { grab: { at: [0.01, 0.95], layer: -1 } }));
    },
  },
];

export function helmet(s: Studio) {
  s.step('Fold the top corner down to the bottom corner.', (q) => q.valley(H, [0, 1]));
  s.step('Bring both side corners down to the bottom corner.', (q) => q.bring([1, 0], [0, -1]).bring([-1, 0], [0, -1]));
  s.step('Fold these two points up to the top corner.', (q) => q.bring([0, -1], [0, 0], { grab: { at: [0.05, -0.8] } }).bring([0, -1], [0, 0], { grab: { at: [-0.05, -0.8] }, bend: 0.28 }));
  s.step('Fold the points outward at an angle to make the horns.', (q) => q.valley(through(0, -0.5, 64), [0, -0.05], { grab: { at: [0.02, -0.1] } }).valley(through(0, -0.5, 116), [0, -0.05], { grab: { at: [-0.02, -0.1] } }), 'These are the kuwagata, the crest of the helmet. Keep them symmetrical.');
  s.step('Fold up the lower corner, top layer only, to just below the horns.', (q) => q.valley(horizontal(-0.6), [0, -1], { grab: { at: [0.01, -0.9] } }));
  s.step('Fold the same flap up again along the base of the horns to form the brim.', (q) => q.valley(horizontal(-0.5), [0, -0.58], { grab: { upper: { at: [0.01, -0.58], layer: 1 } } }));
  s.step('Fold the remaining corner up behind, or tuck it inside the helmet.', (q) => q.mountain(horizontal(-0.5), [0, -0.9], { grab: { at: [0.01, -0.9] } }));
}
export { arrange, between };
