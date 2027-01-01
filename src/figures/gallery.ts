/** Creatures, people and small landscapes built from flat folds, pleated fans and bending ribbons. */
import type { P } from '../engine/geometry';
import { H, V, horizontal, through } from '../engine/studio';
import { assemble, curve, fan, fanPiece, gown, group, head, limb, mirrored, pin, ribbon, ribbonPiece, squeeze, wing, wingPiece } from './pieces';
import type { FigureDef } from './types';

type Tone = [string, string];
const layers = (...c: Tone[]): Record<number, Tone> => Object.fromEntries(c.map((v, i) => [(i + 1) * 100, v]));
const SKIN: Tone = ['#ead9c4', '#f3e8d8'];
const NOTE = 'The folds are exact. Spread pleats, bent ribbons and the final assembly curve in space, so they are shown as drawn views.';
const SQUARE = 'fold the upper left corner of a square, plain side up, down to the lower right corner.';
const LIMB = 'crease the centre of a small square and fold both upper edges in to it.';
const STRIP = 'take a strip, coloured side up, and fold a narrow hem up along one long edge.';
const TAPER = 'take a long strip, plain side up, and fold both long edges in at a slant so that it tapers.';
const SPREAD = 'Pinch the lower end and spread the pleats.';

const all: FigureDef[] = [
  {
    id: 'penguin', name: 'Emperor Penguin', kanji: '皇帝企鵝', reading: 'kōtei pengin',
    categories: ['Birds', 'Animals'], difficulty: 'Beginner', minutes: 15,
    paper: { size: '15 × 15 cm and 7.5 × 7.5 cm', sheets: 5, note: 'Black paper, white on the reverse, and a scrap of amber' },
    tone: ['#3a3f46', '#f1ece0'], sheets: layers(['#2f343a', '#f1ece0'], ['#2f343a', '#f1ece0'], ['#3a3f46', '#f1ece0'], ['#c48a3c', '#ead2a0'], ['#2b2f35', '#f1ece0']), added: '2027-01-01',
    intro: 'Upright, head bowed, patient. The white front is simply the other side of the sheet, left open between two dark sides.',
    build(s) {
      limb(s, `For a flipper, ${LIMB} Make two.`, 'flipper');
      limb(s, 'For the beak, do the same with a scrap of amber paper, narrowing it once more.', 'beak', true);
      s.paper('diamond');
      s.step('For the body, plain side up, fold and unfold the vertical diagonal.', (q) => q.precrease(V, [1, 0]));
      s.step('Fold both upper edges inward, leaving a white front between two dark sides.', (q) => q.valley(through(0, 1, -62), [1, 0]).valley(through(0, 1, -118), [-1, 0]));
      s.step('Fold the lower corner behind, well above the ends of the dark flaps.', (q) => q.mountain(horizontal(-0.3), [0, -1]));
      s.step('Fold both sides behind to round the shoulders and slim the body.', (q) => q.mountain(through(0.3, 0.4, -84), [0.6, -0.3]).mountain(through(-0.3, 0.4, -96), [-0.6, -0.3]));
      s.keep('body');
      head(s, 'For the head, take a small dark square, plain side up, and crease the vertical diagonal.');
      s.step('Glue the flippers behind the shoulders, the beak behind the head, and bow the head a little.', (q) => assemble(q,
        pin(q.recall('flipper'), [0.2, 0.52], -165, 0.42), pin(q.recall('flipper'), [-0.2, 0.52], 165, 0.42), { model: q.recall('body') }, pin(q.recall('beak'), [0.1, 0.86], -112, 0.15), { model: q.recall('head'), x: 0.01, y: 0.84, deg: 68, k: 0.3 }));
    },
  },
  {
    id: 'ghost', name: 'Ghost', kanji: '幽霊', reading: 'yūrei',
    categories: ['Angels & Fantasy'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: '15 × 15 cm and 7.5 × 7.5 cm', sheets: 6, note: 'White outside, black inside: the dark becomes the empty hood' },
    tone: ['#d9dedf', '#1d1f24'], sheets: layers(['#b4bec2', '#1d1f24'], ['#a7b1b5', '#1d1f24'], ['#b4bec2', '#1d1f24'], ['#a7b1b5', '#1d1f24'], ['#cdd5d7', '#1d1f24'], ['#e2e6e5', '#15161a']), added: '2027-01-01',
    intro: 'A Japanese ghost has no feet; it thins into the air. Nothing looks out of the hood but the dark side of the paper.',
    build(s) {
      const shroud = fan({ n: 18, from: -122, to: -52, notch: 0.13, reach: (t) => 0.95 + 0.55 * t * t }), sleeve = fan({ n: 8, from: -112, to: -62, notch: 0.16, reach: (t) => 0.75 + 0.25 * t });
      wingPiece(s, `For the shroud, ${SQUARE}`, `${SPREAD} Let it fall unevenly, longer toward one side, and fold back the tips.`, shroud, 'shroud');
      limb(s, `For the arms, ${LIMB} Make two, and two small pleated pieces for the sleeves.`, 'arm', true);
      s.paper('diamond');
      s.step('For the hood, dark side up, crease the vertical diagonal and fold both lower edges in to it.', (q) => q.precrease(V, [1, 0]).valley(through(0, -1, 67.5), [1, 0]).valley(through(0, -1, 112.5), [-1, 0]));
      s.step('Fold a narrow rim in along both upper edges to frame the opening.', (q) => q.valley([[0, 0.9], [0.586, 0.34]], [0.4, 0.58]).valley([[0, 0.9], [-0.586, 0.34]], [-0.4, 0.58]), 'The narrower the rim, the larger and darker the hollow.');
      s.step('Fold both sides and the lower point behind.', (q) => q.mountain(through(0.42, 0.4, -100), [0.55, 0.3]).mountain(through(-0.42, 0.4, -80), [-0.55, 0.3]).mountain(horizontal(-0.2), [0, -1]));
      s.keep('hood');
      s.step('Hang the sleeves from the arms, set both behind the shroud, and lay the hood over the top.', (q) => assemble(q,
        { model: sleeve, x: -0.5, y: 0.34, k: 0.62 }, pin(q.recall('arm'), [0, 0.34], 84, 0.38), { model: sleeve, x: 0.56, y: 0.46, k: 0.62, deg: 12 }, pin(q.recall('arm'), [0, 0.34], -76, 0.38),
        { model: shroud, y: 0.52, k: 1.15 }, { model: q.recall('hood'), y: 0.46, k: 0.5, deg: 5 }));
    },
  },
  {
    id: 'ginkgo', name: 'Ginkgo Leaves', kanji: '銀杏', reading: 'ichō',
    categories: ['Flowers & Plants'], difficulty: 'Beginner', minutes: 15,
    paper: { size: '10 × 5 cm strips, 7.5 × 7.5 cm for stems', sheets: 6, note: 'Yellow paper in two or three shades' },
    tone: ['#c9a646', '#ead9a0'], sheets: layers(['#a58a3c', '#ead9a0'], ['#a58a3c', '#ead9a0'], ['#a58a3c', '#ead9a0'], ['#b08d3a', '#ead9a0'], ['#d3b457', '#ead9a0'], ['#c49f40', '#ead9a0']), added: '2027-01-01',
    intro: 'In November the ginkgo drops all its gold in a day. Each leaf is a single pleated strip.',
    build(s) {
      const leaf = fan({ n: 14, from: 28, to: 152, notch: 0.05, reach: (t) => 1 - 0.3 * Math.exp(-(((t - 0.5) / 0.05) ** 2)) - 0.12 * Math.abs(2 * t - 1) });
      fanPiece(s, `For a leaf, ${STRIP}`, 'Pinch the plain edge and let the other open. Press the middle pleat in for the notch. Make three.', leaf, 'leaf', 0.5, true);
      limb(s, `For a stem, ${LIMB} Make three.`, 'stem', true);
      s.step('Glue a stem behind each leaf and let the three fall across each other.', (q) => assemble(q,
        pin(q.recall('stem'), [-0.5, 0.2], 196, 0.4), pin(q.recall('stem'), [0.55, 0.4], 150, 0.4), pin(q.recall('stem'), [0.1, -0.5], 172, 0.42),
        { model: leaf, x: -0.5, y: 0.15, deg: 18, k: 0.8 }, { model: leaf, x: 0.55, y: 0.35, deg: -32, k: 0.72 }, { model: leaf, x: 0.1, y: -0.55, deg: -6, k: 0.9 }));
    },
  },
  {
    id: 'mount-fuji', name: 'Mount Fuji', kanji: '富士山', reading: 'fujisan',
    categories: ['Objects & Decorations', 'Traditional Japanese Origami'], difficulty: 'Beginner', minutes: 12,
    paper: { size: '20 × 20 cm, 15 × 15 cm and a 10 × 20 cm strip', sheets: 3, note: 'Blue paper, white on the reverse, for the mountain; red for the sun' },
    tone: ['#4d6178', '#f1ece0'], sheets: layers(['#a8482f', '#d9a08a'], ['#4d6178', '#f1ece0'], ['#2f3b45', '#66737c']), added: '2027-01-01',
    intro: 'One sheet makes the mountain and its snow together. Behind it a pleated sun, before it a dark line of hills.',
    build(s) {
      const sun = fan({ n: 40, from: 0, to: 360 });
      fanPiece(s, `For the sun, ${STRIP}`, 'Open the pleats all the way round and join the ends into a disc.', sun, 'sun');
      s.paper('diamond', true);
      s.step('For the mountain, blue side up, fold the bottom corner up behind to the top corner.', (q) => q.mountain(H, [0, -1]));
      s.step('Fold the top point of the front layer down. The white reverse is the snow.', (q) => q.valley(horizontal(0.62), [0, 1], { grab: { at: [0.01, 0.9] } }));
      s.step('Fold the remaining point behind, level with the summit.', (q) => q.mountain(horizontal(0.62), [0, 1], { grab: { at: [0.01, 0.9] } }));
      s.step('Fold the corner of the snow back up, leaving a soft band.', (q) => q.valley(horizontal(0.4), [0, 0.26], { grab: { at: [0.005, 0.3] } }));
      s.keep('fuji');
      s.paper('diamond');
      s.step('For the hills, fold a smaller sheet corner to corner.', (q) => q.valley(H, [0, -1]));
      s.step('Fold the top point behind along a slanting line.', (q) => q.mountain(through(0.1, 0.54, -12), [0, 0.95]));
      s.keep('hills');
      s.step('Stand the mountain before the sun, and the hills before the mountain.', (q) => assemble(q, { model: sun, x: 0.42, y: 0.52, k: 0.42 }, { model: q.recall('fuji'), k: 1.15 }, { model: q.recall('hills'), x: -0.38, y: 0, k: 0.72 }));
    },
  },
  {
    id: 'folding-fan', name: 'Folding Fan', kanji: '扇子', reading: 'sensu',
    categories: ['Objects & Decorations', 'Traditional Japanese Origami'], difficulty: 'Beginner', minutes: 8,
    paper: { size: '30 × 10 cm', sheets: 1, note: 'Patterned paper with a contrasting reverse' },
    tone: ['#7a3038', '#d9bd84'], added: '2027-01-01',
    intro: 'The fan that folds is a Japanese invention, more than a thousand years old. Its shape, widening as it opens, stands for a future that does the same.',
    build(s) {
      fanPiece(s, `For the leaf of the fan, ${STRIP}`, 'Pinch the plain end, tie it with thread, and open the pleats.', fan({ n: 26, from: 15, to: 165, hem: 0.1 }), 'fan');
    },
  },
  {
    id: 'sailing-junk', name: 'Sailing Ship', kanji: '帆船', reading: 'hansen',
    categories: ['Objects & Decorations'], difficulty: 'Beginner', minutes: 20,
    paper: { size: '15 × 15 cm and 10 × 10 cm', sheets: 4, note: 'Dark paper for the hull, russet for the sails' },
    tone: ['#8f5036', '#e3cdb0'], sheets: layers(['#a2603f', '#e3cdb0'], ['#b87a50', '#e3cdb0'], ['#8f5036', '#e3cdb0'], ['#3c4349', '#a9b1b1']), added: '2027-01-01',
    intro: 'The ribbed sails of an old trading junk are natural pleats. Three of them fill above a hull of four folds.',
    build(s) {
      const sail = wing(52, 104, 9);
      wingPiece(s, `For a sail, ${SQUARE}`, 'Pinch the lower end and open the pleats a little, like a sail filling. Make three sizes.', sail, 'sail');
      s.rect(1, 0.42);
      s.step('For the hull, fold a strip in half lengthwise, plain sides together.', (q) => q.valley(H, [0, 0.42]));
      s.step('Fold both lower corners behind at a slant.', (q) => q.mountain([[1, 0], [0.62, -0.42]], [1, -0.42]).mountain([[-1, 0], [-0.7, -0.42]], [-1, -0.42]));
      s.step('Fold a narrow rail down along the upper edge.', (q) => q.valley(horizontal(-0.09), [0, 0], { grab: 'all' }));
      s.keep('hull');
      s.step('Glue the sails behind the hull, the tallest in the middle.', (q) => assemble(q, { model: sail, x: 0.42, y: -0.15, k: 0.95, deg: -6 }, { model: sail, x: -0.02, y: -0.15, k: 1.35 }, { model: sail, x: -0.52, y: -0.15, k: 0.85, deg: 6 }, { model: q.recall('hull') }));
    },
  },
  {
    id: 'chrysanthemum', name: 'Chrysanthemum', kanji: '菊', reading: 'kiku',
    categories: ['Flowers & Plants', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: 'Strips 20, 15, 10 and 6 cm long', sheets: 4, note: 'Four tones from deep to pale' },
    tone: ['#b06a52', '#ecd2b8'], sheets: layers(['#8d4a3c', '#ecd2b8'], ['#a9614b', '#ecd2b8'], ['#c5866a', '#ecd2b8'], ['#e0b894', '#ecd2b8']), added: '2027-01-01',
    intro: 'The imperial flower of Japan. Four pleated discs with pointed edges, each turned a little against the last.',
    build(s) {
      const disc = (n: number) => fan({ n, from: 0, to: 360, notch: 0.14 });
      fanPiece(s, `For one ring of petals, ${STRIP}`, 'Open the pleats right round, glue the two ends together and press the centre flat. Make four discs, each smaller than the last.', disc(32), 'disc', 0.5, true);
      s.step('Stack the discs from large to small, turning each one so its points fall between those below.', (q) => assemble(q, { model: disc(32) }, { model: disc(32), k: 0.76, deg: 11 }, { model: disc(24), k: 0.52, deg: 4 }, { model: disc(16), k: 0.28 }));
    },
  },
  {
    id: 'icarus', name: 'Icarus', kanji: '飛翔', reading: 'hishō',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Advanced', minutes: 50,
    paper: { size: '20 × 20 cm for the wings, 10 × 10 cm for the body', sheets: 9, note: 'Gold for the sun, cream for the wings, bronze for the body' },
    tone: ['#d9cdb4', '#f4ecd9'], sheets: layers(['#b4552f', '#e0b070'], ['#d9cdb4', '#f4ecd9'], ['#d9cdb4', '#f4ecd9'], ['#b98a62', '#dcbc98'], ['#b98a62', '#dcbc98'], ['#b98a62', '#dcbc98'], ['#b98a62', '#dcbc98'], ['#a5744d', '#dcbc98'], ['#5b3d2b', '#dcbc98']), added: '2027-01-01',
    intro: 'The moment before the fall: arms wide, wings at full stretch, too close to a pleated sun.',
    build(s) {
      const sun = fan({ n: 48, from: 0, to: 360, notch: 0.12 }), right = wing(-48, 34, 16, 0.13), left = mirrored(-48, 34, 16, 0.13);
      fanPiece(s, `For the sun, ${STRIP}`, 'Open the pleats all the way round and join the ends into a disc with a pointed rim.', sun, 'sun', 0.5, true);
      wingPiece(s, `For a wing, ${SQUARE}`, `${SPREAD} Make two.`, wing(-48, 34, 16), 'wing', right);
      limb(s, `For arms and legs, ${LIMB} Make four.`);
      gown(s, 'For the torso, crease the vertical diagonal of a small square.', 22.5, 'torso');
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Set the body between the wings, tilted as if climbing, with the sun behind one shoulder.', (q) => assemble(q,
        { model: sun, x: 0.62, y: 1.12, k: 0.62 },
        ...group([
          { model: left, x: -0.06, y: 0.3, k: 1.75 }, { model: right, x: 0.06, y: 0.3, k: 1.75 },
          pin(q.recall('limb'), [-0.12, 0.34], 66, 0.36), pin(q.recall('limb'), [0.12, 0.34], -66, 0.36),
          pin(q.recall('limb'), [-0.05, -0.28], 176, 0.58), pin(q.recall('limb'), [0.06, -0.26], 196, 0.55),
          { model: q.recall('torso'), deg: 180, y: 0.17, k: 0.42 }, { model: q.recall('head'), y: 0.51, k: 0.19 },
        ], 0, 0, -14)));
    },
  },
  {
    id: 'sun-goddess', name: 'Sun Goddess', kanji: '天照', reading: 'amaterasu',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Advanced', minutes: 50,
    paper: { size: '30 cm strips, 20 × 20 cm and 7.5 × 7.5 cm', sheets: 6, note: 'Gold for the sun, white and vermilion for the robes' },
    tone: ['#e6dccb', '#b4492f'], sheets: layers(['#c29a50', '#efdcae'], ['#a9482f', '#e5c9a8'], ['#d9cfbd', '#b4492f'], ['#d9cfbd', '#b4492f'], ['#e9e1d2', '#b4492f'], ['#3b3130', '#8a7a70']), added: '2027-01-01',
    intro: 'When Amaterasu hid in a cave, the world went dark. Here she has just stepped out.',
    build(s) {
      const rays = fan({ n: 60, from: 0, to: 360, notch: 0.16 }), disc = fan({ n: 48, from: 0, to: 360 }), sleeve = wing(-78, -14, 9);
      fanPiece(s, `For the rays, ${STRIP}`, 'Open the pleats all the way round and join the ends. Make a second, smaller disc in vermilion with a plain rim.', rays, 'rays', 0.5, true);
      wingPiece(s, `For a sleeve, ${SQUARE}`, `${SPREAD} Make two; they hang from the shoulders.`, sleeve, 'sleeve');
      gown(s, 'For the robe, vermilion side up, fold and unfold the vertical diagonal.', 26);
      head(s, 'For the head, take the smallest sheet, plain side up, and crease the vertical diagonal.');
      s.step('Lay down the rays and the inner disc, then sleeves, robe and head.', (q) => assemble(q,
        { model: rays, y: 0.72, k: 1.12 }, { model: disc, y: 0.72, k: 0.62 }, { model: mirrored(-78, -14, 9), x: -0.06, y: 0.62, k: 0.95 }, { model: sleeve, x: 0.06, y: 0.62, k: 0.95 },
        { model: q.recall('gown'), y: -0.25, k: 1.05 }, { model: q.recall('head'), y: 0.88, k: 0.27 }));
    },
  },
  {
    id: 'dragon', name: 'Dragon', kanji: '龍', reading: 'ryū',
    categories: ['Advanced Creations', 'Angels & Fantasy', 'Animals'], difficulty: 'Advanced', minutes: 60,
    paper: { size: '60 × 8 cm strips and 10 × 10 cm squares', sheets: 10, note: 'Jade for the body, gold for spines, mane and horns' },
    tone: ['#5d7f6c', '#d9d6b8'], sheets: layers(['#b8954f', '#e9d9a8'], ['#55755f', '#d9d6b8'], ['#55755f', '#d9d6b8'], ['#5f846f', '#d9d6b8'], ['#55755f', '#d9d6b8'], ['#55755f', '#d9d6b8'], ['#b8954f', '#e9d9a8'], ['#c9a860', '#e9d9a8'], ['#c9a860', '#e9d9a8'], ['#6c957d', '#d9d6b8'], ['#b8954f', '#e9d9a8']), added: '2027-01-01',
    intro: 'The eastern dragon has no wings and needs none; it swims through the sky and brings the rain. One pleated ribbon, bent into three waves.',
    build(s) {
      const path = curve([[-1.5, 0.35], [-1.3, 0.02], [-0.95, -0.12], [-0.62, 0.2], [-0.35, 0.55], [0, 0.42], [0.1, 0], [0.22, -0.42], [0.62, -0.55], [0.92, -0.2], [0.86, 0.25], [0.95, 0.62]]);
      const w = (t: number) => 0.015 + 0.17 * Math.sin(Math.min(1, t * 1.25) * 1.9) * (t > 0.8 ? 1 - (t - 0.8) * 1.3 : 1);
      const body = ribbon(path, w, 64), spines = ribbon(path, (t) => w(t) * 1.55 + 0.01, 64, 0.42), mane = fan({ n: 16, from: 70, to: 250, notch: 0.25, reach: (t) => 0.7 + 0.3 * Math.sin(t * 3) });
      ribbonPiece(s, `For the body, ${TAPER}`, 'Hold the thick end and bend the strip into three waves, pleat by pleat.', body, 'body');
      s.step('Make a second strip in gold, a little wider, and fold every other pleat in at the edge. Laid beneath the body it shows as a row of spines.', (q) => q.become([...spines, ...body.map((f) => ({ ...f, id: `${f.id}-top`, sheet: 1 }))]));
      limb(s, `For legs and horns, ${LIMB} Make six in different sizes.`);
      s.step('For a leg, bend the point with an inside reverse fold.', (q) => q.crook([0, 1], 90, 1.0, 168)); s.keep('leg');
      wingPiece(s, `For the mane, ${SQUARE}`, `${SPREAD} Fold back the tips so they end in points.`, mane, 'mane');
      gown(s, 'For the head, crease the vertical diagonal of a small square.', 22.5, 'skull');
      s.step('Fold the long point back on itself for a blunt snout.', (q) => q.valley(horizontal(0.5), [0, 1])); s.keep('skull');
      s.step('Assemble: spines, far legs, body, near legs, mane, horns and head.', (q) => assemble(q,
        { model: spines }, pin(q.recall('leg'), [-0.5, 0.38], 205, 0.3), pin(q.recall('leg'), [0.5, -0.5], 215, 0.3), { model: body },
        pin(q.recall('leg'), [-0.62, 0.2], 180, 0.34), pin(q.recall('leg'), [0.36, -0.5], 185, 0.34),
        { model: mane, x: 0.96, y: 0.72, k: 0.42, deg: 0 }, pin(q.recall('limb'), [0.98, 0.8], 30, 0.24), pin(q.recall('limb'), [1.04, 0.82], 8, 0.24),
        { model: q.recall('skull'), x: 1.08, y: 0.68, deg: -108, k: 0.34 }));
    },
  },
  {
    id: 'crane-in-flight', name: 'Crane in Flight', kanji: '飛鶴', reading: 'hikaku',
    categories: ['Birds', 'Animals', 'Advanced Creations'], difficulty: 'Advanced', minutes: 45,
    paper: { size: '15 × 15 cm and 7.5 × 7.5 cm', sheets: 7, note: 'White paper, black on the reverse' },
    tone: ['#e8e3d7', '#2b2d31'], sheets: layers(['#c9c5bb', '#2b2d31'], ['#3a3c40', '#8a8a86'], ['#3a3c40', '#8a8a86'], ['#34363a', '#8a8a86'], ['#e8e3d7', '#2b2d31'], ['#e8e3d7', '#2b2d31'], ['#efeade', '#2b2d31']), added: '2027-01-01',
    intro: 'Neck stretched forward, legs trailing, wings at the top of the beat. The black wing edges are the reverse of the sheet, turned up as a hem.',
    build(s) {
      const near = fan({ n: 18, from: 62, to: 158, hem: 0.16, notch: 0.06, reach: (t) => 1.12 - 0.5 * t }), far = fan({ n: 16, from: 40, to: 112, hem: 0.14, notch: 0.06, reach: (t) => 1.05 - 0.4 * t });
      fanPiece(s, `For a wing, ${STRIP}`, 'Pinch the plain edge and spread the pleats, longer toward the front. Make two.', near, 'wing', 0.5, true);
      limb(s, `For neck, legs and tail, ${LIMB} Make four.`);
      s.step('For the neck, bend the tip gently downward for the head.', (q) => q.crook([0, 1], 90, 0.34, 130)); s.keep('neck');
      gown(s, 'For the body, crease the vertical diagonal of a small square.', 16, 'body');
      s.step('Assemble from the far side to the near: far wing, legs, tail, neck, body, near wing.', (q) => assemble(q,
        { model: far, x: 0.14, y: 0.08, k: 1.05 }, pin(q.recall('limb'), [-0.55, -0.1], 100, 0.48), pin(q.recall('limb'), [-0.55, -0.14], 106, 0.48), pin(q.recall('limb'), [-0.25, -0.02], 80, 0.34),
        pin(q.recall('neck'), [0.28, -0.02], -78, 0.52), { model: q.recall('body'), x: -0.15, y: -0.04, deg: 82, k: 0.52 }, { model: near, x: 0.06, y: 0, k: 1.1 }));
    },
  },
  {
    id: 'pegasus', name: 'Pegasus', kanji: '天馬', reading: 'tenma',
    categories: ['Angels & Fantasy', 'Animals', 'Advanced Creations'], difficulty: 'Advanced', minutes: 60,
    paper: { size: '20 × 20 cm, 15 × 15 cm and 10 × 10 cm', sheets: 10, note: 'White or pearl, with a cool grey for mane and tail' },
    tone: ['#dedad0', '#f5f2ea'], sheets: layers(['#c2beb4', '#f5f2ea'], ['#a9a69e', '#f5f2ea'], ['#a9a69e', '#f5f2ea'], ['#8d98a0', '#dfe3e2'], ['#8d98a0', '#dfe3e2'], ['#dedad0', '#f5f2ea'], ['#dedad0', '#f5f2ea'], ['#dedad0', '#f5f2ea'], ['#dedad0', '#f5f2ea'], ['#ece8de', '#f5f2ea']), added: '2027-01-01',
    intro: 'The white horse that sprang into the air and never quite came down. Reverse folds for neck and legs, pleats for everything the wind moves.',
    build(s) {
      const near = wing(58, 142, 16, 0.12), far = wing(40, 108, 14, 0.12), tail = wing(150, 222, 9);
      wingPiece(s, `For a wing, ${SQUARE}`, `${SPREAD} Make two, and two smaller pleated pieces for mane and tail.`, wing(58, 142, 16), 'wing', near);
      limb(s, `For a leg, ${LIMB}`);
      s.step('Bend the lower part back with an inside reverse fold. Make four, two bent and two nearly straight.', (q) => q.crook([0, 1], 90, 0.95, 150)); s.keep('leg');
      gown(s, 'For the body, crease the vertical diagonal of a square.', 17, 'body');
      s.paper('diamond');
      s.step('For neck and head, crease the vertical diagonal and fold both upper edges in to it.', (q) => q.precrease(V, [1, 0]).valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]));
      s.step('Fold the lower corner behind, then slim the long edges.', (q) => q.mountain(horizontal(-0.414), [0, -1]).valley(through(0, 1, -74), [0.5, -0.3]).valley(through(0, 1, -106), [-0.5, -0.3]));
      s.step('Fold in half behind, and push the point forward and down for the head.', (q) => q.mountain(V, [-0.3, 0]).crook([0, 1], 90, 0.86, -28));
      s.step('Push the tip back inside for the muzzle.', (q) => q.crook([0.76, -0.26], -28, 0.3, 152)); s.keep('neck');
      s.step('Assemble from the far side to the near: far wing and legs, tail, mane, near legs, body, neck, near wing.', (q) => assemble(q, ...group([
        { model: far, x: 0.06, y: 0.14, k: 1.25 }, pin(q.recall('leg'), [0.3, -0.06], -128, 0.42), pin(q.recall('limb'), [-0.38, 0], 128, 0.5),
        { model: tail, x: -0.52, y: 0.06, k: 0.7 }, { model: wing(128, 262, 12), x: 0.42, y: 0.46, k: 0.5, deg: -14 },
        pin(q.recall('leg'), [0.26, -0.08], -152, 0.44), pin(q.recall('limb'), [-0.36, -0.02], 142, 0.52),
        { model: q.recall('body'), x: 0.1, y: -0.02, deg: 90, k: 0.66 }, { model: q.recall('neck'), x: 0.42, y: 0.34, deg: -24, k: 0.74 }, { model: near, x: 0.0, y: 0.08, k: 1.35 }], 0, 0, 12)));
    },
  },
  {
    id: 'parasol', name: 'Lady with Parasol', kanji: '日傘', reading: 'higasa',
    categories: ['People', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 35,
    paper: { size: '20 × 20 cm, a 10 × 20 cm strip and 7.5 × 7.5 cm', sheets: 6, note: 'Patterned paper for the robe, oiled paper for the parasol' },
    tone: ['#5f7285', '#e6ddcc'], sheets: layers(['#3f332a', '#8d775f'], ['#a8503a', '#ecd9b8'], ['#4f6173', '#e6ddcc'], ['#5f7285', '#e6ddcc'], ['#b99b62', '#eadcb8'], ['#332e2d', '#8d775f']), added: '2027-01-01',
    intro: 'A summer afternoon, seen from behind. The ribs of a paper parasol are already pleats.',
    build(s) {
      const shade = squeeze(fan({ n: 22, from: -172, to: -8, hem: 0.1, notch: 0.04 }), 1, 0.62);
      fanPiece(s, `For the parasol, ${STRIP}`, 'Pinch the plain edge and open the pleats into a shallow dome.', shade, 'shade');
      limb(s, `For the handle, ${LIMB}`, 'handle', true);
      wingPiece(s, `For the trailing sleeve, ${SQUARE}`, `${SPREAD} Keep it narrow.`, wing(-112, -70, 7), 'sleeve');
      gown(s, 'For the robe, plain side up, fold and unfold the vertical diagonal.', 17);
      s.rect(0.62, 0.3);
      s.step('For the sash, fold both long edges of a small strip in to the middle and turn over.', (q) => q.valley(horizontal(0.13), [0, 0.3]).valley(horizontal(-0.13), [0, -0.3]).turnOver()); s.keep('sash');
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Rest the parasol on one shoulder, behind the head.', (q) => assemble(q,
        pin(q.recall('handle'), [0.5, 1.42], 156, 0.72), { model: shade, x: 0.5, y: 1.5, k: 0.92, deg: -24 }, { model: wing(-112, -70, 7), x: 0.1, y: 0.56, k: 0.85 },
        { model: q.recall('gown'), y: -0.2, k: 1.05 }, { model: q.recall('sash'), y: 0.2, k: 0.34 }, { model: q.recall('head'), y: 0.94, k: 0.25, deg: 6 }));
    },
  },
  {
    id: 'flamenco', name: 'Flamenco Dancer', kanji: '舞', reading: 'mai',
    categories: ['People'], difficulty: 'Advanced', minutes: 45,
    paper: { size: '20 × 10 cm strips and 7.5 × 7.5 cm squares', sheets: 8, note: 'Deep red for the skirts, black hair' },
    tone: ['#9c3a34', '#e8c9b0'], sheets: layers(['#7d2b29', '#d9a890'], ['#9c3a34', '#e8c9b0'], ['#b65045', '#e8c9b0'], SKIN, SKIN, ['#2f2a2a', '#c2a264'], ['#8a302d', '#e8c9b0'], ['#2c2626', '#8d775f']), added: '2027-01-01',
    intro: 'Three skirts caught in mid-turn, one arm overhead, a small black fan. All the weight is in the sweep of the hem.',
    build(s) {
      const skirt = (k: number) => fan({ n: 20, from: -128, to: -22, hem: 0.09, notch: 0.05, reach: (t) => k * (0.86 + 0.42 * t * t) });
      fanPiece(s, `For a skirt, ${STRIP}`, 'Pinch the plain edge and sweep the pleats to one side, longer at the back. Make three sizes.', skirt(1), 'skirt', 0.5, true);
      limb(s, `For an arm, ${LIMB}`);
      s.step('Bend it softly with an inside reverse fold. Make two, and turn the second over.', (q) => q.crook([0, 1], 90, 1.05, 145)); s.keep('right');
      s.step('The second arm, turned over.', (q) => q.turnOver()); s.keep('left');
      gown(s, 'For the bodice, crease the vertical diagonal of a small square.', 20, 'bodice');
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Assemble: skirts from large to small, arms, fan, bodice and head. Lean the whole figure back.', (q) => assemble(q, ...group([
        { model: skirt(1), x: 0, y: 0.1, k: 1.25 }, { model: skirt(1), x: 0, y: 0.1, k: 0.98 }, { model: skirt(1), x: 0, y: 0.1, k: 0.7 },
        pin(q.recall('right'), [0.14, 0.58], -10, 0.5), pin(q.recall('left'), [-0.14, 0.56], 96, 0.44), { model: fan({ n: 10, from: 60, to: 190, hem: 0.12 }), x: -0.72, y: 0.1, k: 0.3 },
        { model: q.recall('bodice'), deg: 180, k: 0.46, y: 0.47 }, { model: q.recall('head'), k: 0.19, y: 0.9, deg: 12 }], 0, 0, 8)));
    },
  },
  {
    id: 'mother-and-child', name: 'Mother and Child', kanji: '母子', reading: 'boshi',
    categories: ['People'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '20 × 20 cm, 10 × 10 cm and 7.5 × 7.5 cm', sheets: 5, note: 'Two warm tones that belong together' },
    tone: ['#8f6f63', '#ecdccb'], sheets: layers(['#a98577', '#ecdccb'], ['#8f6f63', '#ecdccb'], ['#4d3a33', '#ecdccb'], ['#c9a78d', '#f2e6d6'], ['#6b4c3d', '#ecdccb']), added: '2027-01-01',
    intro: 'One bows, one leans. A large form shelters a small one, and that is the whole story.',
    build(s) {
      wingPiece(s, `For the shawl, ${SQUARE}`, `${SPREAD} It wraps around behind.`, wing(-96, -38, 9), 'shawl');
      gown(s, 'For each robe, plain side up, crease the vertical diagonal. Fold one large and one small.', 20, 'robe');
      head(s, 'For each head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Lean the mother over the child, heads tilted toward each other.', (q) => assemble(q,
        { model: mirrored(-96, -38, 9), x: -0.02, y: 0.72, k: 1.18 }, { model: q.recall('robe'), deg: -7, x: -0.06, y: 0, k: 1.15 }, { model: q.recall('head'), deg: -30, x: 0.18, y: 1.2, k: 0.28 },
        { model: q.recall('robe'), deg: 9, x: 0.52, y: -0.28, k: 0.6 }, { model: q.recall('head'), deg: 20, x: 0.4, y: 0.38, k: 0.2 }));
    },
  },
  {
    id: 'peacock', name: 'Peacock', kanji: '孔雀', reading: 'kujaku',
    categories: ['Birds', 'Animals'], difficulty: 'Intermediate', minutes: 35,
    paper: { size: '30, 24 and 16 cm strips, 15 × 15 cm', sheets: 6, note: 'Teal, green and gold' },
    tone: ['#2f6670', '#d2b46a'], sheets: layers(['#2c5b5f', '#d2b46a'], ['#47806f', '#d2b46a'], ['#2f6670', '#d2b46a'], ['#d2b46a', '#eadcb8'], ['#244f66', '#a9c4c4'], ['#2b5d78', '#a9c4c4']), added: '2027-01-01',
    intro: 'Three pleated strips, one behind another, each with a golden hem. The bird itself is almost an afterthought.',
    build(s) {
      const tail = (n: number) => fan({ n, from: -12, to: 192, hem: 0.1, notch: 0.06 });
      fanPiece(s, `For the train, ${STRIP}`, 'Pinch the plain edge and open the pleats past a half circle. Make three sizes.', tail(34), 'train', 0.5, true);
      gown(s, 'For the body, crease the vertical diagonal of a square.', 18, 'body');
      head(s, 'For the head, take the smallest square, plain side up, and crease the vertical diagonal.');
      s.step('Stack the three fans, then set the body, a small crest and the head before them.', (q) => assemble(q,
        { model: tail(38), k: 1.3 }, { model: tail(32), k: 1.0 }, { model: tail(26), k: 0.7 }, { model: fan({ n: 7, from: 55, to: 125, notch: 0.3 }), y: 0.46, k: 0.26 },
        { model: q.recall('body'), y: -0.1, k: 0.62 }, { model: q.recall('head'), y: 0.47, k: 0.17 }));
    },
  },
  {
    id: 'seahorse', name: 'Seahorse', kanji: '龍の落とし子', reading: 'tatsu no otoshigo',
    categories: ['Animals'], difficulty: 'Advanced', minutes: 40,
    paper: { size: '40 × 6 cm strips and 7.5 × 7.5 cm', sheets: 5, note: 'Amber or coral, with a paler crest' },
    tone: ['#bd7f4c', '#efd9b4'], sheets: layers(['#d8ae74', '#efd9b4'], ['#d8ae74', '#efd9b4'], ['#bd7f4c', '#efd9b4'], ['#b27443', '#efd9b4'], ['#d8ae74', '#efd9b4']), added: '2027-01-01',
    intro: 'In Japanese it is “the dragon’s lost child”. The body is one pleated ribbon that ends in a curl.',
    build(s) {
      const path = curve([[0.16, 1.02], [-0.06, 1.05], [-0.16, 0.82], [0, 0.55], [0.14, 0.22], [0.08, -0.15], [-0.08, -0.5], [-0.1, -0.85], [0.1, -1.08], [0.32, -0.98], [0.34, -0.76], [0.2, -0.7], [0.15, -0.82]]);
      const w = (t: number) => (t < 0.1 ? 0.13 : t < 0.42 ? 0.12 + 0.13 * Math.sin(((t - 0.1) / 0.32) * 1.57) : 0.25 * (1 - (t - 0.42) / 0.6) + 0.004);
      const body = ribbon(path, w, 46);
      ribbonPiece(s, `For the body, ${TAPER}`, 'Curl the thin end tightly, then bend the rest into a long S.', body, 'body');
      limb(s, `For the snout, ${LIMB}`, 'snout');
      wingPiece(s, `For the crest and the back fin, ${SQUARE}`, `${SPREAD} Make one of each.`, wing(150, 215, 8), 'fin');
      s.step('Glue the crest and fin behind the body and set the snout in place.', (q) => assemble(q,
        { model: ribbon(path, (t) => (t < 0.6 ? w(t) * 1.28 : w(t)), 46, 0.3) }, { model: fan({ n: 9, from: 150, to: 212, notch: 0.12 }), x: 0.02, y: 0.18, k: 0.5 }, { model: body },
        pin(q.recall('snout'), [0.1, 1.06], -98, 0.26), { model: fan({ n: 9, from: 62, to: 165, notch: 0.25 }), x: -0.02, y: 1.08, k: 0.26 }));
    },
  },
  {
    id: 'hummingbird', name: 'Hummingbird', kanji: '蜂鳥', reading: 'hachidori',
    categories: ['Birds', 'Animals'], difficulty: 'Intermediate', minutes: 30,
    paper: { size: '10 × 10 cm and 7.5 × 7.5 cm', sheets: 6, note: 'Green foil for the body, translucent paper for the wings' },
    tone: ['#4c7d63', '#d3dfc9'], sheets: layers(['#9db5a8', '#d3dfc9'], ['#3a3a3a', '#8d8d88'], ['#3f6a55', '#d3dfc9'], ['#4c7d63', '#d3dfc9'], ['#a0463c', '#d3dfc9'], ['#b4c8ba', '#d3dfc9']), added: '2027-01-01',
    intro: 'It stands still in the air by moving faster than anyone can see. Wings up, tail fanned, bill like a needle.',
    build(s) {
      const near = wing(72, 148, 14, 0.1), far = wing(34, 88, 12, 0.1), tail = fan({ n: 9, from: -140, to: -92, notch: 0.12 });
      wingPiece(s, `For a wing, ${SQUARE}`, `${SPREAD} Make two, and a shorter one for the tail.`, wing(72, 148, 14), 'wing', near);
      limb(s, `For the bill, ${LIMB}`, 'bill', true);
      gown(s, 'For the body, crease the vertical diagonal of a small square.', 17, 'body');
      head(s, 'For the head, take the smallest square, plain side up, and crease the vertical diagonal.');
      s.step('Assemble: far wing, bill, tail, body, head, near wing.', (q) => assemble(q,
        { model: far, x: 0.1, y: 0.2, k: 0.95 }, pin(q.recall('bill'), [0.3, 0.36], -68, 0.36), { model: tail, x: -0.28, y: -0.32, k: 0.55 },
        { model: q.recall('body'), deg: 142, x: 0.04, y: 0.04, k: 0.56 }, { model: q.recall('head'), x: 0.27, y: 0.33, deg: 100, k: 0.25 }, { model: near, x: 0.06, y: 0.14, k: 1.1 }));
    },
  },
  {
    id: 'manta', name: 'Manta Ray', kanji: '鱝', reading: 'ei',
    categories: ['Animals'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '15 × 15 cm and 7.5 × 7.5 cm', sheets: 6, note: 'Deep blue, pale on the reverse' },
    tone: ['#42566b', '#d6dcdc'], sheets: layers(['#33445a', '#d6dcdc'], ['#33445a', '#d6dcdc'], ['#33445a', '#d6dcdc'], ['#4a6179', '#d6dcdc'], ['#4a6179', '#d6dcdc'], ['#3d5167', '#d6dcdc']), added: '2027-01-01',
    intro: 'A wide, quiet shape that flies under water. The pleats ripple like the real thing.',
    build(s) {
      const broad = (t: number) => 0.5 + 0.62 * t ** 1.6, w = fan({ n: 16, from: -88, to: 14, notch: 0.03, reach: broad }), m = fan({ n: 16, from: 268, to: 166, notch: 0.03, reach: broad });
      wingPiece(s, `For a wing, ${SQUARE}`, `${SPREAD} Make two.`, w, 'wing');
      limb(s, `For the tail, ${LIMB} Make two shorter ones for the horns.`, 'tail', true);
      head(s, 'For the body, take a small square, plain side up, and crease the vertical diagonal.', 'body');
      s.step('Join the wings where they are pinched. Lay tail and horns beneath, and the body over the join.', (q) => assemble(q,
        pin(q.recall('tail'), [0, -0.25], 174, 0.8), pin(q.recall('tail'), [0.1, 0.24], -10, 0.14), pin(q.recall('tail'), [-0.1, 0.24], 10, 0.14), { model: m, x: -0.02, y: 0.16, k: 1.25 }, { model: w, x: 0.02, y: 0.16, k: 1.25 }, { model: q.recall('body'), y: 0.02, k: 0.44 }));
    },
  },
  {
    id: 'luna-moth', name: 'Luna Moth', kanji: '大水青', reading: 'ōmizuao',
    categories: ['Animals'], difficulty: 'Intermediate', minutes: 35,
    paper: { size: '15 × 15 cm and 10 × 10 cm', sheets: 8, note: 'Pale green tissue or glassine' },
    tone: ['#a9c0a0', '#e6ecd6'], sheets: layers(['#97b08f', '#e6ecd6'], ['#97b08f', '#e6ecd6'], ['#a3bb9a', '#e6ecd6'], ['#a3bb9a', '#e6ecd6'], ['#b3c9a9', '#e6ecd6'], ['#b3c9a9', '#e6ecd6'], ['#8c7a58', '#e6ecd6'], ['#e5dfc9', '#f2eee0']), added: '2027-01-01',
    intro: 'It lives for a week and never eats. Four pleated wings, two long streamers, a body like a seed.',
    build(s) {
      const up = wing(-4, 52, 14, 0.06), low = wing(-88, -24, 10, 0.06);
      wingPiece(s, `For an upper wing, ${SQUARE}`, `${SPREAD} Make two large wings and two smaller ones.`, wing(-4, 52, 14), 'wing', up);
      const trail = ribbon(curve([[0.04, 0], [0.16, -0.45], [0.2, -0.85], [0.52, -1.2]]), (t) => 0.035 + 0.045 * t, 26), other = ribbon(curve([[-0.04, 0], [-0.16, -0.45], [-0.2, -0.85], [-0.52, -1.2]]), (t) => 0.035 + 0.045 * t, 26);
      ribbonPiece(s, `For a streamer, ${TAPER}`, 'Bend it into a slow curve. Make two that mirror each other.', trail, 'streamer');
      gown(s, 'For the body, take the smallest square and crease the vertical diagonal.', 14, 'body');
      s.step('Assemble: streamers, lower wings, upper wings, antennae, body.', (q) => assemble(q,
        { model: trail }, { model: other }, { model: low, x: 0.03, y: 0.12, k: 1 }, { model: mirrored(-88, -24, 10, 0.06), x: -0.03, y: 0.12, k: 1 },
        { model: up, x: 0.02, y: 0.16, k: 1.2 }, { model: mirrored(-4, 52, 14, 0.06), x: -0.02, y: 0.16, k: 1.2 }, { model: fan({ n: 8, from: 48, to: 132, notch: 0.5 }), y: 0.3, k: 0.26 }, { model: q.recall('body'), deg: 180, y: 0.16, k: 0.42 }));
    },
  },
  {
    id: 'nautilus', name: 'Nautilus', kanji: '鸚鵡貝', reading: 'ōmugai',
    categories: ['Animals', 'Geometric Shapes'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '60 × 10 cm', sheets: 2, note: 'A long strip, cream with a russet reverse; a scrap for the tentacles' },
    tone: ['#d9c6a4', '#a2603f'], sheets: layers(['#a2603f', '#e6c7a8'], ['#d9c6a4', '#a2603f']), added: '2027-01-01',
    intro: 'Each chamber of the shell is a fixed fraction larger than the one before. A tapering pleated strip does the same sum without being asked.',
    build(s) {
      const grow = (a: number) => 0.06 * Math.exp(0.182 * a), turns = Math.PI * 4.75;
      const path = (t: number): P => { const a = Math.max(0, t) * turns, r = (grow(a) + (a > 6.283 ? grow(a - 6.283) : 0)) / 2; return [Math.cos(a + 0.9) * r, Math.sin(a + 0.9) * r]; };
      const shell = ribbon(path, (t) => { const a = t * turns; return (grow(a) - (a > 6.283 ? grow(a - 6.283) : 0)) / 2; }, 76);
      ribbonPiece(s, `For the shell, ${TAPER}`, 'Roll the thin end tightly and let the coil widen as the strip does.', shell, 'shell');
      wingPiece(s, `For the tentacles, ${SQUARE}`, `${SPREAD} Fold back the tips.`, fan({ n: 11, from: -140, to: -60, notch: 0.25 }), 'arms');
      s.step('Tuck the tentacles into the mouth of the shell.', (q) => {
        const e = path(0.985);
        assemble(q, { model: fan({ n: 11, from: 232, to: 306, notch: 0.25 }), x: e[0], y: e[1] + 0.06, k: 0.55 }, { model: shell });
      });
    },
  },
  {
    id: 'swallow', name: 'Swallow', kanji: '燕', reading: 'tsubame',
    categories: ['Birds', 'Animals'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '15 × 15 cm and 10 × 10 cm', sheets: 6, note: 'Midnight blue; one scrap of russet' },
    tone: ['#35455c', '#e6ddcc'], sheets: layers(['#2e3c50', '#e6ddcc'], ['#2e3c50', '#e6ddcc'], ['#35455c', '#e6ddcc'], ['#35455c', '#e6ddcc'], ['#9c4a34', '#e6ddcc'], ['#3e5069', '#e6ddcc']), added: '2027-01-01',
    intro: 'The swallow returns in spring to the same house. Swept wings, a forked tail, no hesitation.',
    build(s) {
      const w = fan({ n: 12, from: -34, to: 10, notch: 0.08, reach: (t) => 0.22 + 0.78 * t ** 1.7 }), m = fan({ n: 12, from: 214, to: 170, notch: 0.08, reach: (t) => 0.22 + 0.78 * t ** 1.7 });
      wingPiece(s, `For a wing, ${SQUARE}`, `${SPREAD} Keep the front edge long and straight. Make two.`, w, 'wing');
      limb(s, `For the forked tail, ${LIMB} Make two.`, 'fork', true);
      gown(s, 'For the body, crease the vertical diagonal of a small square.', 13, 'body');
      head(s, 'For the head, take a scrap of russet paper, plain side up, and crease the vertical diagonal.');
      s.step('Assemble: tail, wings, body, head. Bank the whole bird to one side.', (q) => assemble(q, ...group([
        pin(q.recall('fork'), [0.02, -0.22], 194, 0.52), pin(q.recall('fork'), [-0.02, -0.22], 166, 0.52), { model: m, x: -0.02, y: 0.3, k: 1.45 }, { model: w, x: 0.02, y: 0.3, k: 1.45 },
        { model: q.recall('head'), deg: 180, y: 0.46, k: 0.2 }, { model: q.recall('body'), deg: 180, y: 0.16, k: 0.6 }], 0, 0, -24)));
    },
  },
  {
    id: 'koi', name: 'Koi', kanji: '鯉', reading: 'koi',
    categories: ['Animals', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 35,
    paper: { size: '30 × 10 cm strip and 7.5 × 7.5 cm squares', sheets: 6, note: 'White with vermilion, or all vermilion' },
    tone: ['#b9522f', '#f1e4d2'], sheets: layers(['#d9b9a0', '#f1e4d2'], ['#d9b9a0', '#f1e4d2'], ['#d9b9a0', '#f1e4d2'], ['#d9b9a0', '#f1e4d2'], ['#b9522f', '#f1e4d2'], ['#a24527', '#f1e4d2']), added: '2027-01-01',
    intro: 'A koi that climbs the waterfall becomes a dragon. This one is still deciding, seen from above, turning.',
    build(s) {
      const path = curve([[-0.3, -1.0], [-0.02, -0.62], [0.16, -0.2], [0.12, 0.3], [-0.14, 0.72], [-0.34, 0.95]]);
      const body = ribbon(path, (t) => 0.035 + 0.25 * Math.sin(Math.min(1, t * 1.02) ** 0.8 * 2.75) ** 0.85, 30), f = wing(-70, 0, 8, 0.1);
      ribbonPiece(s, `For the body, ${TAPER}`, 'Spread the middle pleats so the strip swells, and bend it into a slow curve.', body, 'body');
      wingPiece(s, `For a fin, ${SQUARE}`, `${SPREAD} Make two for the sides and two for the tail.`, wing(-70, 0, 8), 'fin', f);
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Lay the body over the fins and set the head at the thick end.', (q) => assemble(q,
        { model: f, x: 0.2, y: 0.36, k: 0.5, deg: -8 }, { model: mirrored(-70, 0, 8, 0.1), x: -0.06, y: 0.28, k: 0.5, deg: 22 },
        { model: f, x: -0.3, y: -0.94, k: 0.55, deg: -48 }, { model: mirrored(-70, 0, 8, 0.1), x: -0.3, y: -0.94, k: 0.55, deg: 4 }, { model: body }, { model: q.recall('head'), x: -0.24, y: 0.82, deg: 218, k: 0.3 }));
    },
  },
];
export const gallery = all.map((f) => ({ note: NOTE, ...f }));
