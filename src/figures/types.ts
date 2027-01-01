import type { Model } from '../engine/fold';
import type { Step, Studio } from '../engine/studio';

export const CATEGORIES = ['Angels & Fantasy', 'People', 'Animals', 'Birds', 'Flowers & Plants', 'Geometric Shapes', 'Traditional Japanese Origami', 'Objects & Decorations', 'Advanced Creations'] as const;
export type Category = (typeof CATEGORIES)[number];
export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface FigureDef {
  id: string;
  name: string;
  /** Japanese name, shown as a typographic accent, and its reading */
  kanji: string;
  reading: string;
  categories: Category[];
  difficulty: Difficulty;
  minutes: number;
  paper: { size: string; sheets: number; note: string };
  /** portrait colours: [coloured side, plain side] plus optional colours for further sheets */
  tone: [string, string];
  sheets?: Record<number, [string, string]>;
  /** ISO date the figure joined the library */
  added: string;
  intro: string;
  /** what this version is, and is not */
  note?: string;
  build: (s: Studio) => void;
  /** how the finished piece is shown on covers; defaults to the last diagram */
  portrait?: (s: Studio) => Model;
}
export interface Folded { steps: Step[]; finished: Model; portrait: Model }
