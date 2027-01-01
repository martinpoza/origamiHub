import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { PaperView } from '../engine/PaperView';
import { Collection } from '../components/Collection';
import { ContinueRow } from '../components/ContinueRow';
import { CreasePattern } from '../components/CreasePattern';
import { FigureCard } from '../components/FigureCard';
import { Portrait } from '../components/Portrait';
import { figures, findFigure, foldFigure } from '../figures';
import { numberOf, stepsOf, styleOf } from '../lib/figure';

const WEEK = 7 * 24 * 3600 * 1000;

function Hero() {
  const crane = findFigure('traditional-crane')!;
  return (
    <section className="wrap relative grid overflow-x-clip min-h-[calc(100svh-4.5rem)] grid-rows-[1fr_auto] pb-10 lg:pb-14">
      <div className="pointer-events-none relative min-h-[46vh] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[62%]">
        <CreasePattern figure={crane} className="absolute inset-0 m-auto h-[96%] max-w-full rotate-[8deg] text-sand/25 lg:h-[92%]" />
        <PaperView model={foldFigure(crane).finished} portrait style={styleOf(crane)} label="A folded paper crane with lifted wings, in front of the crease pattern it was made from" className="settle absolute inset-0 m-auto h-[88%] max-w-full [animation-delay:150ms] lg:h-[80%]" />
        <PaperView model={foldFigure(crane).portrait} portrait style={{ front: '#9c4a34', back: '#d9b59d' }} className="settle absolute right-[4%] top-[6%] w-[15%] rotate-[14deg] [animation-delay:500ms]" />
        <PaperView model={foldFigure(crane).portrait} portrait style={{ front: '#a88f63', back: '#e0d0ab' }} className="settle absolute bottom-[7%] right-[10%] w-[10%] -rotate-[12deg] [animation-delay:650ms]" />
      </div>
      <div className="relative z-10 row-start-2">
        <h1 className="text-[clamp(3.4rem,10.5vw,9.5rem)] leading-[0.95] tracking-[-0.025em]">The Art<br />of Folding</h1>
        <div className="mt-8 flex flex-wrap items-center gap-x-12 gap-y-6">
          <p className="max-w-[30ch] text-lg text-ash">Discover the beauty of paper, one fold at a time.</p>
          <Link to="/#collection" className="inline-flex min-h-13 items-center gap-4 bg-paper px-8 text-sm text-ink transition-colors duration-300 hover:bg-sand">Explore the collection <ArrowDown size={17} strokeWidth={1.4} /></Link>
        </div>
      </div>
      <p lang="ja" aria-hidden className="tategaki absolute right-0 top-8 text-lg text-ash max-lg:hidden">折り紙の書</p>
    </section>
  );
}

function Featured() {
  const f = figures[Math.floor(Date.now() / WEEK) % figures.length];
  return (
    <section aria-labelledby="featured" className="mt-28 bg-plate/85 lg:mt-40">
      <div className="wrap grid items-center gap-10 py-16 lg:grid-cols-12 lg:py-24">
        <Link to={`/figure/${f.id}`} className="group relative block aspect-square lg:col-span-7" aria-label={`Open ${f.name}`}>
          <CreasePattern figure={f} className="absolute inset-0 text-sand/20 transition-opacity duration-1000 group-hover:opacity-60" />
          <Portrait figure={f} className="absolute inset-0 m-auto w-[78%] transition-transform duration-1000 ease-fold group-hover:-translate-y-2" />
        </Link>
        <div className="lg:col-span-4 lg:col-start-9">
          <h2 id="featured" className="text-base text-sand">Figure of the week</h2>
          <p className="mt-6 font-serif text-5xl leading-tight lg:text-6xl">{f.name}</p>
          <p className="mt-2 font-serif text-xl text-ash"><span lang="ja">{f.kanji}</span> <i className="not-italic">{f.reading}</i></p>
          <p className="mt-8 max-w-[46ch] leading-relaxed text-paper/90">{f.intro}</p>
          <p className="mt-6 text-sm text-ash">{f.difficulty}, {f.minutes} minutes, {stepsOf(f)} steps</p>
          <Link to={`/figure/${f.id}`} className="link-rule mt-8 inline-block text-sand">Learn to fold no. {numberOf(f)}</Link>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const recent = useMemo(() => [...figures].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4), []);
  return (
    <>
      <title>Origami — The Art of Folding</title>
      <Hero />
      <ContinueRow className="mt-20" />
      <Featured />
      <section aria-labelledby="recent" className="wrap mt-28 lg:mt-40">
        <h2 id="recent" className="text-3xl lg:text-4xl">Recently added</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">{recent.map((f) => <FigureCard key={f.id} figure={f} />)}</div>
      </section>
      <Collection />
    </>
  );
}
