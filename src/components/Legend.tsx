import type { ReactNode } from 'react';
import { PaperView } from '../engine/PaperView';
import { type Mark, H, Studio, V } from '../engine/studio';

const sheet = new Studio().paper('square').model;
const folded = (() => { const s = new Studio().paper('square'); s.step('', (q) => q.precrease(H, [0, 1])); return s.model; })();
const frame = { x: 0, y: 0, size: 2.9 };
const Sign = ({ marks, model = sheet }: { marks: Mark[]; model?: typeof sheet }) => <PaperView model={model} marks={marks} frame={frame} className="w-full" />;

const signs: { name: string; text: string; figure: ReactNode }[] = [
  { name: 'Valley fold', text: 'A dashed line. Fold the paper towards you, so the crease sinks like a valley.', figure: <Sign marks={[{ kind: 'valley', line: H }, { kind: 'arrow', from: [0, 1], to: [0, -0.9], style: 'valley' }]} /> },
  { name: 'Mountain fold', text: 'A dash-and-dot line with a hollow arrow. Fold the paper away from you, behind the model.', figure: <Sign marks={[{ kind: 'mountain', line: H }, { kind: 'arrow', from: [0, 1], to: [0, -0.9], style: 'mountain' }]} /> },
  { name: 'Fold and unfold', text: 'An arrow with a head at each end. Crease firmly, then open the paper again.', figure: <Sign marks={[{ kind: 'valley', line: V }, { kind: 'arrow', from: [1, 0], to: [-0.95, 0], style: 'both' }]} /> },
  { name: 'Existing crease', text: 'A faint solid line. It was made earlier and helps you find your place.', figure: <Sign model={folded} marks={[]} /> },
  { name: 'Push in', text: 'A short broad arrow. Open the layers and press the paper inward at this point.', figure: <Sign marks={[{ kind: 'push', at: [1, 0], dir: [-1, 0] }, { kind: 'push', at: [-1, 0], dir: [1, 0] }]} /> },
  { name: 'Pull or open', text: 'A heavier arrow with a hollow head. Draw the layer along this path and flatten it.', figure: <Sign marks={[{ kind: 'arrow', from: [0.1, 0.1], to: [1.25, 0.9], style: 'pull' }]} /> },
  { name: 'Turn over', text: 'A looped arrow in the corner. The diagram already shows the side you will see after turning.', figure: <Sign marks={[{ kind: 'turn' }]} /> },
  { name: 'Rotate', text: 'A circular arrow. Keep the same side up and turn the model on the table.', figure: <Sign marks={[{ kind: 'rotate', deg: 90 }]} /> },
];

export const Legend = () => (
  <dl className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
    {signs.map((s) => (
      <div key={s.name} className="grid grid-cols-[6.5rem_1fr] items-center gap-5 sm:block">
        <div className="bg-plate p-2 sm:p-6">{s.figure}</div>
        <div><dt className="font-serif text-lg sm:mt-4">{s.name}</dt><dd className="mt-1 text-sm text-ash">{s.text}</dd></div>
      </div>
    ))}
  </dl>
);
