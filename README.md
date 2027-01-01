# Origami: The Art of Folding

A digital origami library that runs on your own computer. Browse 54 paper figures, from cranes and flowers to angels, dancers, a dragon and Icarus, open one, and follow an illustrated tutorial, one fold at a time.

## Start

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:5757>. On Windows you can double-click `start-origami.cmd` instead: it installs what is missing, starts the library and opens your browser.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the library |
| `npm test` | Folds every figure and checks the paper never tears or passes through itself |
| `npm run build` | Type-checks and builds a production version into `dist/` |
| `npm run preview` | Serves the production version |

## Using it

- **Collection**: search by name (English or Japanese reading), filter by category and difficulty, sort. Filters live in the address, so they can be bookmarked.
- **Tutorials**: move with the buttons, the numbers, or the left and right arrow keys. *Watch the fold* animates the current step. *Full screen* leaves only the instructions. *Restart* returns to step one.
- **Symbols**: explains the lines and arrows. Rest the pointer on an example (or tap it) to see the fold in 3D.
- **Scenery**: a flock of paper cranes over folded hills. It follows the pointer, and scrolling travels through it. It pauses when the tab is hidden.
- **Favorites**: your favorites, tutorials in progress, completed and recently viewed figures.

Favorites and progress are stored in the browser's `localStorage`, under the address `localhost:5757`. Clearing the browser's site data erases them.

## How the diagrams work

There are no image files. Each tutorial is a short program that folds a virtual sheet:

```ts
s.step('Fold the top corner down to the bottom corner.', (q) => q.valley(H, [0, 1]));
```

The engine cuts the affected facets along the crease, finds everything connected to the flap, and reflects it. Diagrams, arrows, animations, covers and the crease patterns behind them all come from that one result. None of the figures needs a pen: no faces to draw, nothing to paint.

Stages that curve or stand up in space (spread pleats, assembled figures, the shaping of roses, the cube assembly, the boat's last pull) are drawn views instead.

## Structure

```
src/
  engine/       geometry, folding, 3D posing, tutorial language, SVG renderer
  figures/      the 54 figures: text, metadata and folding sequences
  components/   cards, tutorial reader, collection, legend, page shell
  pages/        home, figure, favorites, symbols, not found
  lib/          saved progress and figure helpers
scripts/        verify-figures.ts, run by npm test
```

## Adding a figure

Add an entry to one of the files in `src/figures/`, then run `npm test`. The cover, step count, crease pattern and filters follow automatically.

## Credits

Traditional models belong to everyone. The cube uses the Sonobe unit by Mitsunobu Sonobe. The Kawasaki Rose is a simplified study of the twist in Toshikazu Kawasaki's design, not a copy of his diagrams. Typefaces: Shippori Mincho and Zen Kaku Gothic New (SIL Open Font License).
