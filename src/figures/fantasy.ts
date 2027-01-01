/** Angels, people and creatures of legend. None of them needs a pen: every line is a fold. */
import type { P } from '../engine/geometry';
import { H, V, horizontal, through, vertical } from '../engine/studio';
import { spindle } from './bases';
import { assemble, fan, fanPiece, gown, head, limb, mirrored, pin, wing, wingPiece } from './pieces';
import type { FigureDef } from './types';

/** colours for an assembled figure: one pair per piece, in the order they are laid down */
const layers = (...c: [string, string][]): Record<number, [string, string]> => Object.fromEntries(c.map((v, i) => [(i + 1) * 100, v]));
const IVORY: [string, string] = ['#e9e3d5', '#f6f1e6'], GOLD: [string, string] = ['#c2a264', '#eadcb8'], SKIN = '#ead9c4';

const NOTE = 'The folds are exact. Spread pleats and the final assembly curve in space, so they are shown as drawn views.';

const all: FigureDef[] = [
  {
    id: 'angel-wings', name: 'Angel Wings', kanji: '翼', reading: 'tsubasa',
    categories: ['Angels & Fantasy', 'Objects & Decorations'], difficulty: 'Beginner', minutes: 10,
    paper: { size: '15 × 15 cm', sheets: 2, note: 'Two identical squares, white or pearl' },
    tone: IVORY, added: '2026-12-20',
    intro: 'Two squares, folded corner to corner and pleated. Because a triangle grows from nothing to its full height, every feather is a little longer than the last.',
    build(s) {
      wingPiece(s, 'Begin with the plain side up. Fold the upper left corner down to the lower right corner.', 'Pinch the lower end tightly and let the other end open. The short pleats fall, the long ones rise. Make two.', wing(-38, 82));
      s.step('Turn one wing over so the two mirror each other, and join them where they are pinched with a little glue or thread.', (q) => {
        q.mark({ kind: 'push', at: [0.02, -0.06], dir: [-1, 0] });
        assemble(q, { model: mirrored(-38, 82), x: -0.03 }, { model: wing(-38, 82), x: 0.03 });
      });
    },
  },
  {
    id: 'winged-heart', name: 'Winged Heart', kanji: '翼の心', reading: 'tsubasa no kokoro',
    categories: ['Angels & Fantasy', 'Objects & Decorations'], difficulty: 'Beginner', minutes: 15,
    paper: { size: '10 × 10 cm', sheets: 3, note: 'One red sheet for the heart, two pale sheets for the wings' },
    tone: ['#a5483f', '#eadfd0'], sheets: layers(IVORY, IVORY, ['#a5483f', '#eadfd0']), added: '2026-12-21',
    intro: 'A heart that has decided to leave. Tuck a message behind it, and hang it from a thread.',
    build(s) {
      wingPiece(s, 'For a wing, place the plain side up and fold the upper left corner down to the lower right corner.', 'Pinch the lower end and spread the feathers. Make two.', wing(-12, 68));
      s.paper('diamond');
      s.step('For the heart, fold and unfold both diagonals, then fold the top corner to the centre.', (q) => q.precrease(V, [1, 0]).precrease(H, [0, -1]).bring([0, 1], [0, 0]));
      s.step('Fold the bottom corner up to the top edge.', (q) => q.bring([0, -1], [0, 0.5]));
      s.step('Fold both halves of the lower edge up along the centre line.', (q) => q.valley(through(0, -0.25, 45), [1, 0]).valley(through(0, -0.25, 135), [-1, 0]));
      s.step('Turn over, blunt the two top points and the outer corners, and turn back.', (q) => q.turnOver()
        .valley(horizontal(0.67), [0.25, 0.75], { grab: { at: [0.25, 0.71] } }).valley(horizontal(0.67), [-0.25, 0.75], { grab: { at: [-0.25, 0.71] } })
        .valley(vertical(0.575), [0.62, 0.375]).valley(vertical(-0.575), [-0.62, 0.375]).turnOver());
      s.step('Glue the pinched ends of the wings behind the shoulders of the heart.', (q) => assemble(q,
        { model: mirrored(-12, 68), x: -0.3, y: 0.2, k: 1.15 }, { model: wing(-12, 68), x: 0.3, y: 0.2, k: 1.15 }, { model: q.model, k: 0.95 }));
    },
  },
  {
    id: 'pilgrim', name: 'Pilgrim', kanji: '巡礼', reading: 'junrei',
    categories: ['People'], difficulty: 'Beginner', minutes: 15,
    paper: { size: '15 × 15 cm and 10 × 10 cm', sheets: 3, note: 'Earth-coloured paper for the cloak, straw for the hat, brown for the staff' },
    tone: ['#6f665a', '#e7dfcd'], sheets: layers(['#8a6a48', '#cdb791'], ['#6f665a', '#e7dfcd'], ['#b99f6c', '#e5d6ae']), added: '2026-12-22',
    intro: 'A walker under a wide straw hat, on the way to somewhere quiet. One sheet each for cloak, hat and staff.',
    build(s) {
      limb(s, 'For the staff, take the smallest sheet. Crease the centre and fold both upper edges in to it.', 'staff', true);
      s.paper('diamond');
      s.step('For the hat, fold the top corner of a small sheet down to the bottom corner, then turn the long edge to the bottom.', (q) => q.valley(H, [0, 1]).rotate(180));
      s.step('Fold a narrow strip up along the long edge for the brim, and turn over.', (q) => q.valley(horizontal(0.14), [0, 0]).turnOver());
      s.step('Fold both sharp ends behind.', (q) => q.mountain(vertical(0.72), [0.85, 0.15]).mountain(vertical(-0.72), [-0.85, 0.15]));
      s.keep('hat');
      s.paper('diamond');
      s.step('For the cloak, plain side up, fold and unfold the vertical diagonal.', (q) => q.precrease(V, [1, 0]));
      s.step('Fold the left and right corners in, leaving a narrow opening from the collar to the feet.', (q) => q.valley(through(0, 1, -65), [1, 0]).valley(through(0, 1, -115), [-1, 0]));
      s.step('Fold the lower corner behind for the hem.', (q) => q.mountain(horizontal(-0.37), [0, -1]));
      s.step('Set the hat low over the point of the cloak and glue the staff behind one edge.', (q) => assemble(q, pin(q.recall('staff'), [0.56, 1.02], 176, 0.75), { model: q.model }, { model: q.recall('hat'), y: 0.55, k: 0.68 }));
    },
  },
  {
    id: 'angel', name: 'Angel', kanji: '天使', reading: 'tenshi',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '15 × 15 cm, and 7.5 × 7.5 cm for the head', sheets: 4, note: 'Pearl or cream paper; gold for the hair' },
    tone: IVORY, sheets: layers(['#ddd6c6', '#f6f1e6'], ['#ddd6c6', '#f6f1e6'], ['#d3cab7', '#f7f2e8'], ['#b6935a', '#eadcb8']), added: '2026-12-23',
    intro: 'Head bowed, wings half raised. Four sheets, each folded only a little, and a figure made entirely of folds.',
    build(s) {
      wingPiece(s, 'For a wing, place the plain side up and fold the upper left corner down to the lower right corner.', 'Pinch the lower end and spread the feathers. Make two.', wing(-52, 72));
      gown(s, 'For the gown, plain side up, fold and unfold the vertical diagonal.', 27);
      head(s, 'For the head, take the smallest sheet, plain side up, and crease the vertical diagonal.');
      s.step('Lay the wings down with their pinched ends together, set the gown over them and the head on its point.', (q) => assemble(q,
        { model: mirrored(-52, 72), x: -0.06, y: 0.5, k: 1.12 }, { model: wing(-52, 72), x: 0.06, y: 0.5, k: 1.12 },
        { model: q.recall('gown'), k: 1.05 }, { model: q.recall('head'), y: 1.12, k: 0.36 }));
    },
  },
  {
    id: 'ballerina', name: 'Ballerina', kanji: '踊り子', reading: 'odoriko',
    categories: ['People'], difficulty: 'Intermediate', minutes: 35,
    paper: { size: '10 × 20 cm strips and 7.5 × 7.5 cm squares', sheets: 8, note: 'Two strips for the tutu, squares for body, head and limbs' },
    tone: ['#c99c98', '#f3e4dc'], sheets: layers([SKIN, SKIN], [SKIN, SKIN], [SKIN, SKIN], [SKIN, SKIN], ['#c99c98', '#f3e4dc'], ['#d8b2ab', '#f6ebe3'], ['#b98582', '#f3e4dc'], ['#5a4238', SKIN]), added: '2026-12-24',
    intro: 'Arms raised, one foot drawn up, skirts at the top of their turn. The tutu is a pleated strip that opens like a fan.',
    build(s) {
      fanPiece(s, 'For the tutu, coloured side up, fold a narrow hem up along one long edge. It shows as a pale border.', 'Pinch the edge without the hem and spread the pleats. Make a second one, slightly smaller.', fan({ n: 16, from: -172, to: -8, hem: 0.12 }), 'tutu');
      limb(s, 'For an arm or a leg, take a small square. Crease the centre and fold both upper edges in to it.');
      s.step('Make four. Two stay straight for the legs. For an arm, bend the upper part inward with an inside reverse fold.', (q) => q.crook([0, 1], 90, 1.05, 150), 'Mark the bend by folding the point over and back first.');
      s.keep('right');
      s.step('Bend the second arm in the same way, then turn it over so that the two mirror each other.', (q) => q.turnOver());
      s.keep('left');
      gown(s, 'For the bodice, take a small square and crease the vertical diagonal.', 22.5, 'bodice');
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Assemble from back to front: one leg straight down, one stretched out behind, then arms, skirts, bodice and head.', (q) => assemble(q,
        pin(q.recall('limb'), [0.05, 0], 180, 0.92), pin(q.recall('limb'), [0.05, -0.05], -113, 0.88),
        pin(q.recall('left'), [-0.14, 0.45], 24, 0.52), pin(q.recall('right'), [0.14, 0.45], -24, 0.52),
        { model: q.recall('tutu'), k: 0.95, y: 0.05 }, { model: q.recall('tutu'), k: 0.68, y: 0.08 },
        { model: q.recall('bodice'), deg: 180, k: 0.42, y: 0.38 }, { model: q.recall('head'), k: 0.2, y: 0.78 }));
    },
  },
  {
    id: 'kimono-lady', name: 'Lady in Kimono', kanji: '姉様人形', reading: 'anesama ningyō',
    categories: ['People', 'Traditional Japanese Origami'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '15 × 15 cm, 15 × 7.5 cm and 7.5 × 7.5 cm', sheets: 5, note: 'Patterned washi for the kimono, plain paper for the head' },
    tone: ['#7b3f46', '#eadccb'], sheets: layers(['#7b3f46', '#eadccb'], ['#7b3f46', '#eadccb'], ['#b99b62', '#eadcb8'], ['#37302f', '#efe2d0'], ['#4a403d', '#efe2d0']), added: '2026-12-25',
    intro: 'Paper “elder sister” dolls have been made in Japan since the Edo period, and by tradition they have no face. The collar, the sash and the tilt of the head say everything.',
    build(s) {
      s.rect(1, 0.45);
      s.step('For the sleeves, take the half sheet, plain side up. Fold a narrow strip up along the lower edge, then turn over.', (q) => q.valley(horizontal(-0.36), [0, -0.45]).turnOver());
      s.step('Fold both upper corners behind so the sleeves slope down from the shoulder.', (q) => q.mountain([[0.2, 0.45], [1, 0.1]], [1, 0.45]).mountain([[-0.2, 0.45], [-1, 0.1]], [-1, 0.45]));
      s.keep('sleeves');
      s.paper('square');
      s.step('For the robe, plain side up, crease the centre line. Turn over and fold a narrow strip down along the top edge.', (q) => q.precrease(V, [1, 0]).turnOver().valley(horizontal(0.84), [0, 1]));
      s.step('Turn back. Fold both top corners down to the centre, the left side last; the strip becomes a pale collar.', (q) => q.turnOver().valley(through(0, 0.84, -45), [1, 0.8]).valley(through(0, 0.84, -135), [-1, 0.8]), 'On a kimono the wearer’s left side always lies over the right.');
      s.step('Fold both sides in at a slant, so the robe narrows toward the shoulders.', (q) => q.valley([[0.38, 0.8], [0.5, -1]], [1, -0.5]).valley([[-0.38, 0.8], [-0.5, -1]], [-1, -0.5]));
      s.step('Fold the lower edge behind to level the hem.', (q) => q.mountain(horizontal(-0.9), [0, -1]));
      s.keep('robe');
      s.rect(0.62, 0.3);
      s.step('For the sash, fold both long edges of a small strip in to the middle and turn over.', (q) => q.valley(horizontal(0.13), [0, 0.3]).valley(horizontal(-0.13), [0, -0.3]).turnOver());
      s.keep('sash');
      head(s, 'For the head and the knot of hair, take two small sheets. Plain side up, crease the vertical diagonal.');
      s.step('Lay the sleeves behind the robe, wrap the sash around the waist, and set the head above the collar with the knot behind it.', (q) => assemble(q,
        { model: q.recall('sleeves'), y: 0.2, k: 0.95 }, { model: q.recall('robe') }, { model: q.recall('sash'), y: -0.02, k: 0.8 }, { model: q.recall('head'), deg: 90, x: 0, y: 1.2, k: 0.24 }, { model: q.recall('head'), y: 1.0, k: 0.34 }));
    },
  },
  {
    id: 'unicorn', name: 'Unicorn', kanji: '一角獣', reading: 'ikkakujū',
    categories: ['Angels & Fantasy', 'Animals'], difficulty: 'Intermediate', minutes: 25,
    paper: { size: '20 × 20 cm, 15 × 15 cm and 5 × 5 cm', sheets: 3, note: 'White for the neck, silver or blue for the mane, gold for the horn' },
    tone: ['#dedbd2', '#f5f2ea'], sheets: layers(GOLD, ['#8796a3', '#dfe3e2'], ['#dedbd2', '#f5f2ea']), added: '2026-12-26',
    intro: 'A portrait in profile, like a chess knight: arched neck, lowered head, a mane of pleats, and one golden horn.',
    build(s) {
      const sweep = wing(128, 262, 14);
      wingPiece(s, 'For the mane, place the plain side up and fold the upper left corner down to the lower right corner.', 'Pinch the lower end and spread the pleats in a long sweep.', sweep, 'mane');
      limb(s, 'For the horn, take the smallest sheet. Crease the centre and fold both upper edges in to it.', 'horn', true);
      s.paper('diamond');
      s.step('For the head and neck, plain side up, crease the vertical diagonal and fold both upper edges in to it.', (q) => q.precrease(V, [1, 0]).valley(through(0, 1, -67.5), [1, 0]).valley(through(0, 1, -112.5), [-1, 0]));
      s.step('Fold the lower corner behind.', (q) => q.mountain(horizontal(-0.414), [0, -1]));
      s.step('Fold the long edges in again, a little short of the centre, to slim the neck.', (q) => q.valley(through(0, 1, -74), [0.5, -0.3]).valley(through(0, 1, -106), [-0.5, -0.3]));
      s.step('Fold in half behind along the centre line.', (q) => q.mountain(V, [-0.3, 0]));
      s.step('Push the long point forward and down between the layers for the head.', (q) => q.crook([0, 1], 90, 0.86, -28), 'An inside reverse fold. Crease the line in both directions before you push.');
      s.step('Push the sharp tip back inside for a soft muzzle.', (q) => q.crook([0.76, -0.26], -28, 0.3, 152));
      s.step('Glue the mane behind the crest of the neck and the horn behind the brow.', (q) => assemble(q,
        pin(q.recall('horn'), [0.16, 0.16], -36, 0.27), { model: sweep, x: 0.06, y: 0.16, k: 0.85 }, { model: q.model }));
    },
  },
  {
    id: 'fairy', name: 'Fairy', kanji: '妖精', reading: 'yōsei',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Advanced', minutes: 40,
    paper: { size: '10 × 10 cm and 7.5 × 7.5 cm', sheets: 9, note: 'Translucent paper for the wings, leaf green for the dress' },
    tone: ['#7f9a80', '#e4ead9'], sheets: layers(['#a9bfc0', '#e3ecea'], ['#a9bfc0', '#e3ecea'], ['#bccdc4', '#e3ecea'], ['#bccdc4', '#e3ecea'], [SKIN, SKIN], [SKIN, SKIN], ['#6f8d72', '#dfe7d2'], ['#587359', '#dfe7d2'], ['#8a5a3c', SKIN]), added: '2026-12-27',
    intro: 'Four pleated wings, a skirt like an upturned flower, and toes that never quite touch the ground.',
    build(s) {
      wingPiece(s, 'For a wing, fold the upper left corner of a square down to the lower right corner.', 'Pinch the lower end and spread the pleats. Make two large wings and two small ones.', wing(-6, 66));
      fanPiece(s, 'For the skirt, take a strip, coloured side up, and fold a narrow hem up along one long edge.', 'Pinch the edge without the hem and open the pleats into a bell.', fan({ n: 10, from: -128, to: -52, hem: 0.1 }), 'skirt');
      limb(s, 'For the legs, take two small squares. Crease the centre of each and fold both upper edges in to it.');
      gown(s, 'For the bodice, take a small square and crease the vertical diagonal.', 22.5, 'bodice');
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Assemble from back to front: large wings, small wings, legs, skirt, bodice and head.', (q) => assemble(q,
        { model: mirrored(-6, 66), x: -0.04, y: 0.55, k: 1.2 }, { model: wing(-6, 66), x: 0.04, y: 0.55, k: 1.2 },
        { model: mirrored(-6, 66), x: -0.04, y: 0.45, k: 0.75, deg: 52 }, { model: wing(-6, 66), x: 0.04, y: 0.45, k: 0.75, deg: -52 },
        { model: q.recall('limb'), deg: 176, x: 0.12, y: -0.75, k: 0.62 }, { model: q.recall('limb'), deg: 186, x: -0.02, y: -0.68, k: 0.62 },
        { model: q.recall('skirt'), y: 0.3, k: 0.95 }, { model: q.recall('bodice'), deg: 180, y: 0.52, k: 0.36 }, { model: q.recall('head'), y: 0.85, k: 0.19 }));
    },
  },
  {
    id: 'mermaid', name: 'Mermaid', kanji: '人魚', reading: 'ningyo',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Advanced', minutes: 40,
    paper: { size: '20 × 20 cm and 10 × 10 cm', sheets: 6, note: 'Sea green or foil for the tail, copper for the hair' },
    tone: ['#4f7f80', '#d5e2dc'], sheets: layers(['#a5603c', '#e6c3a0'], ['#6f9c98', '#d5e2dc'], ['#6f9c98', '#d5e2dc'], [SKIN, SKIN], ['#4a7778', '#cfdfd8'], ['#8f5032', SKIN]), added: '2026-12-28',
    intro: 'The tail is one long point, bent twice. Long hair streams behind her, pleated from a single square.',
    build(s) {
      wingPiece(s, 'For the hair, fold the upper left corner of a square down to the lower right corner.', 'Pinch the lower end and spread the pleats. Fold three: a large one for the hair, two small ones for the tail fin.', wing(150, 262), 'hair');
      s.paper('diamond');
      spindle(s, 'For the tail, take the large sheet. Crease the centre and fold both upper edges in to it.');
      s.step('Fold in half lengthwise.', (q) => q.valley(V, [0.2, 0]));
      s.step('Bend the tail to one side with an inside reverse fold.', (q) => q.crook([0, 1], 90, 1.15, 135));
      s.step('Bend it back the other way nearer the tip.', (q) => q.crook([-0.8, 0.7], 135, 0.6, 75));
      s.keep('tail');
      gown(s, 'For the body, take a small square and crease the vertical diagonal.', 22.5, 'body');
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Lay down the hair and the fin, then the body, the tail and the head.', (q) => assemble(q,
        { model: q.recall('hair'), x: 0.02, y: 0.86, k: 0.95 }, { model: wing(-112, -38), x: 0.29, y: -1.72, k: 0.55 }, { model: mirrored(-112, -38), x: 0.29, y: -1.72, k: 0.55 },
        { model: q.recall('body'), deg: 180, y: 0.3, k: 0.44 }, pin(q.recall('tail'), [0.03, 0.42], 180, 1.25), { model: q.recall('head'), deg: -8, y: 0.72, k: 0.23 }));
    },
  },
  {
    id: 'lovers', name: 'The Lovers', kanji: '恋人', reading: 'koibito',
    categories: ['People'], difficulty: 'Advanced', minutes: 40,
    paper: { size: '20 × 20 cm and 7.5 × 7.5 cm', sheets: 5, note: 'One dark paper, one light' },
    tone: ['#3d4854', '#d8d3c6'], sheets: layers(['#c39a86', '#f2e4d6'], ['#3d4854', '#d8d3c6'], ['#b78a77', '#f2e4d6'], ['#64503f', SKIN], ['#7a4b32', SKIN]), added: '2026-12-29',
    intro: 'Two gowns lean until they hold each other up. Take one away and the other falls.',
    build(s) {
      wingPiece(s, 'For her train, fold the upper left corner of a square down to the lower right corner.', 'Pinch the lower end and spread the pleats low and wide.', wing(-88, -20), 'train');
      gown(s, 'For each figure, take a large square, plain side up, and crease the vertical diagonal. Fold one dark and one light.', 18, 'robe');
      head(s, 'For each head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Lean the two figures together until the heads touch, with the train sweeping out behind.', (q) => assemble(q,
        { model: q.recall('train'), x: 0.2, y: 0.05, k: 1.2 }, { model: q.recall('robe'), deg: -9, x: -0.27, y: 0.06, k: 1.12 }, { model: q.recall('robe'), deg: 13, x: 0.27 },
        { model: q.recall('head'), deg: -16, x: -0.07, y: 1.26, k: 0.27 }, { model: q.recall('head'), deg: 24, x: 0.1, y: 1.03, k: 0.25 }));
    },
  },
  {
    id: 'moon-maiden', name: 'Moon Maiden', kanji: 'かぐや姫', reading: 'kaguya-hime',
    categories: ['Angels & Fantasy', 'People'], difficulty: 'Advanced', minutes: 45,
    paper: { size: '20 × 20 cm and 10 × 10 cm', sheets: 4, note: 'Gold paper for the moon, night blue for the gown' },
    tone: ['#56658a', '#dfe0e6'], sheets: layers(GOLD, ['#4a4450', '#77727c'], ['#56658a', '#dfe0e6'], ['#3b3640', SKIN]), added: '2026-12-30',
    intro: 'In Japan’s oldest tale a princess found in a bamboo stalk returns to the moon. Here she waits inside its curve.',
    build(s) {
      const moon = fan({ n: 30, from: 65, to: 335, inner: 0.95, reach: (t) => 0.952 + 0.48 * (1 - Math.abs(2 * t - 1)) ** 0.8 });
      s.paper('diamond');
      s.step('For the moon, plain side up, fold the top corner down to the bottom corner.', (q) => q.valley(H, [0, 1]));
      s.step('Pleat the triangle from one end to the other, all folds at right angles to the long edge.', (q) => {
        const xs = [0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75];
        q.mark(...xs.map((x, i) => ({ kind: i % 2 ? 'mountain' as const : 'valley' as const, line: [[x, -1 + Math.abs(x)], [x, 0]] as [P, P] })));
        xs.forEach((x, i) => (i % 2 ? q.mountain(vertical(x), [1, -0.001], { mute: true }) : q.valley(vertical(x), [1, -0.001], { mute: true })));
      }, 'Eight pleats are drawn. For a smoother curve make sixteen or thirty-two.');
      s.step('Hold the long edge together and let the other side spread. The strip bends round into a crescent.', (q) => q.become(moon));
      s.keep('moon');
      wingPiece(s, 'For the hair, fold the upper left corner of a dark square down to the lower right corner.', 'Pinch the lower end and spread the pleats so the hair streams to one side.', wing(262, 205), 'hair');
      gown(s, 'For the gown, plain side up, fold and unfold the vertical diagonal.', 25);
      head(s, 'For the head, take a small square, plain side up, and crease the vertical diagonal.');
      s.step('Stand the figure inside the crescent: hair first, then gown, then head.', (q) => assemble(q,
        { model: moon }, { model: q.recall('hair'), x: 0.16, y: 0.62, k: 1 }, { model: q.recall('gown'), x: 0.16, y: -0.45, k: 0.9 }, { model: q.recall('head'), deg: 10, x: 0.14, y: 0.52, k: 0.27 }));
    },
  },
  {
    id: 'seraph', name: 'Seraph', kanji: '熾天使', reading: 'shitenshi',
    categories: ['Angels & Fantasy', 'Advanced Creations'], difficulty: 'Advanced', minutes: 60,
    paper: { size: '20 × 20 cm, 15 × 15 cm and 7.5 × 7.5 cm', sheets: 9, note: 'Gold for the halo, cream and amber for the six wings' },
    tone: ['#d8c39a', '#f4ead4'], sheets: layers(GOLD, ['#c9a777', '#f0e2c6'], ['#c9a777', '#f0e2c6'], ['#d9c199', '#f4ead4'], ['#d9c199', '#f4ead4'], ['#e8dcc2', '#f4ead4'], ['#e8dcc2', '#f4ead4'], ['#b08a52', '#f0e2c6'], ['#7c5a38', '#f3e7d2']), added: '2026-12-31',
    intro: 'The highest of the angels has six wings: two to fly, two to cover, two to shelter. Behind the bowed head a pleated sun.',
    build(s) {
      const halo = fan({ n: 48, from: 0, to: 360, inner: 0.12, hem: 0.1 });
      fanPiece(s, 'For the halo, take a strip, coloured side up, and fold a narrow hem up along one long edge.', 'Open the pleats all the way round and join the two ends into a disc. Use a strip several times longer than it is wide.', halo, 'halo');
      wingPiece(s, 'For a wing, fold the upper left corner of a square down to the lower right corner.', 'Pinch the lower end and spread the feathers. Make six: two large, two medium, two small.', wing(8, 78));
      gown(s, 'For the gown, plain side up, fold and unfold the vertical diagonal.', 20);
      head(s, 'For the head, take the smallest sheet, plain side up, and crease the vertical diagonal.');
      s.step('Build it up from the back: halo, upper wings, middle wings, lower wings, gown, head.', (q) => assemble(q,
        { model: halo, y: 1.02, k: 0.72 },
        { model: mirrored(8, 78), x: -0.05, y: 0.5, k: 1.45 }, { model: wing(8, 78), x: 0.05, y: 0.5, k: 1.45 },
        { model: mirrored(8, 78), x: -0.05, y: 0.45, k: 1.25, deg: 45 }, { model: wing(8, 78), x: 0.05, y: 0.45, k: 1.25, deg: -45 },
        { model: mirrored(8, 78), x: -0.05, y: 0.35, k: 1.2, deg: 100 }, { model: wing(8, 78), x: 0.05, y: 0.35, k: 1.2, deg: -100 },
        { model: q.recall('gown'), y: -0.05, k: 1 }, { model: q.recall('head'), y: 1.02, k: 0.29 }));
    },
  },
];
export const fantasy = all.map((f) => ({ note: NOTE, ...f }));
