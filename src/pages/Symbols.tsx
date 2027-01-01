import { Link } from 'react-router-dom';
import { Legend } from '../components/Legend';

export const Symbols = () => (
  <div className="wrap pt-12 lg:pt-20">
    <title>Reading the diagrams — Origami</title>
    <h1 className="text-5xl lg:text-7xl">Reading the diagrams</h1>
    <p className="mt-6 max-w-[58ch] text-lg text-ash">Folding has a written language, shared by books in every country since the 1950s. Eight signs are enough for everything in this library.</p>
    <p className="mt-4 max-w-[58ch] text-sand"><span className="[@media(hover:none)]:hidden">Rest your pointer on an example to see the paper move. Slide it left or right to look from the other side.</span><span className="hidden [@media(hover:none)]:inline">Tap an example to see the paper move.</span></p>
    <div className="mt-16"><Legend /></div>
    <div className="mt-20 grid gap-x-16 gap-y-8 border-t border-rule pt-10 md:grid-cols-2">
      <p className="max-w-[52ch]">The pale side of the paper is its plain back; the sand-coloured side is the patterned front. Whatever is drawn in red is the fold you are about to make.</p>
      <p className="max-w-[52ch]">If a step is unclear, press <em className="not-italic text-sand">Watch the fold</em> beneath the diagram. New to folding? Begin with the <Link className="link-rule text-sand" to="/figure/origami-heart">heart</Link> or the <Link className="link-rule text-sand" to="/figure/traditional-cup">cup</Link>.</p>
    </div>
  </div>
);
