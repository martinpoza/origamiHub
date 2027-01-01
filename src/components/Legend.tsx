import { type Mark, H, Studio, V, between } from '../engine/studio';
import type { Model } from '../engine/fold';
import { demos } from '../engine/demos';
import { FoldDemo } from './FoldDemo';

const square = () => new Studio().paper('square');
const sheet = square().model;
const creased = square().precrease(H, [0, 1]).model;
const dogEar = square().valley(between([1, 1], [0.5, 0.5]), [1, 1]).model;
const flap = square().valley(between([1, 1], [0, 0]), [1, 1]).model;

const signs: { name: string; text: string; demo: keyof typeof demos; model?: Model; marks: Mark[] }[] = [
  { name: 'Valley fold', demo: 'valley', text: 'A dashed line. Fold the paper towards you, so the crease sinks like a valley.', marks: [{ kind: 'valley', line: H }, { kind: 'arrow', from: [0, 1], to: [0, -0.9], style: 'valley' }] },
  { name: 'Mountain fold', demo: 'mountain', text: 'A dash-and-dot line with a hollow arrow. Fold the paper away from you, behind the model.', marks: [{ kind: 'mountain', line: H }, { kind: 'arrow', from: [0, 1], to: [0, -0.9], style: 'mountain' }] },
  { name: 'Fold and unfold', demo: 'unfold', text: 'An arrow with a head at each end. Crease firmly, then open the paper again.', marks: [{ kind: 'valley', line: V }, { kind: 'arrow', from: [1, 0], to: [-0.95, 0], style: 'both' }] },
  { name: 'Existing crease', demo: 'crease', text: 'A faint solid line. It was made earlier and helps you find your place.', model: creased, marks: [] },
  { name: 'Push in', demo: 'push', text: 'A short broad arrow. Open the layers and press the paper inward at this point.', marks: [{ kind: 'push', at: [1, 0], dir: [-1, 0] }, { kind: 'push', at: [-1, 0], dir: [1, 0] }] },
  { name: 'Pull or open', demo: 'pull', text: 'A heavier arrow with a hollow head. Draw the layer along this path and flatten it.', model: flap, marks: [{ kind: 'arrow', from: [0.06, 0.06], to: [0.98, 0.98], style: 'pull', bend: 0.18 }] },
  { name: 'Turn over', demo: 'turn', text: 'A looped arrow in the corner. The diagram already shows the side you will see after turning.', model: dogEar, marks: [{ kind: 'turn' }] },
  { name: 'Rotate', demo: 'rotate', text: 'A circular arrow. Keep the same side up and turn the model on the table.', model: dogEar, marks: [{ kind: 'rotate', deg: 90 }] },
];

export const Legend = () => (
  <dl className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
    {signs.map((s) => (
      <div key={s.name} className="grid grid-cols-[6.5rem_1fr] items-center gap-5 sm:block">
        <FoldDemo name={s.name} demo={demos[s.demo]} model={s.model ?? sheet} marks={s.marks} />
        <div><dt className="font-serif text-lg sm:mt-4">{s.name}</dt><dd className="mt-1 text-sm text-ash">{s.text}</dd></div>
      </div>
    ))}
  </dl>
);
