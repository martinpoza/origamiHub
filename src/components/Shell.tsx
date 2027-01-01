import { useEffect } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { Scenery } from './Scenery';
import { findFigure } from '../figures';
import { useJournal } from '../lib/store';

const item = ({ isActive }: { isActive: boolean }) => `inline-flex min-h-11 items-center transition-colors duration-300 ${isActive ? 'text-sand' : 'text-ash hover:text-paper'}`;

export function Shell() {
  const favorites = useJournal().favorites.filter((id) => findFigure(id));
  const { hash, pathname, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, pathname, key]);
  return (
    <>
      <Scenery />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-plate-2 focus:px-4 focus:py-2">Skip to content</a>
      <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur-sm">
        <div className="wrap flex h-18 items-center justify-between gap-4">
          <Link to="/" className="flex items-baseline gap-3 font-serif text-xl" aria-label="Origami, home">
            <span lang="ja" aria-hidden className="text-shu">折</span><span className="max-[420px]:hidden">Origami</span>
          </Link>
          <nav className="flex gap-5 text-sm sm:gap-9" aria-label="Main">
            <Link to="/#collection" className={item({ isActive: false })}>Collection</Link>
            <NavLink to="/symbols" className={item}>Symbols</NavLink>
            <NavLink to="/favorites" className={item}>Favorites{favorites.length > 0 && <span className="ml-1.5 tabular-nums">{favorites.length}</span>}</NavLink>
          </nav>
        </div>
      </header>
      <main id="main" key={pathname} className="appear"><Outlet /></main>
      <footer className="wrap mt-32 flex flex-wrap items-end justify-between gap-8 border-t border-rule pb-12 pt-10 text-sm text-ash">
        <p className="max-w-md">A small library of paper figures. Your favorites and progress are kept in this browser, and nowhere else.</p>
        <p lang="ja" className="font-serif text-base tracking-[0.3em]">一枚の紙から</p>
      </footer>
      <ScrollRestoration getKey={(l) => l.pathname + l.key} />
    </>
  );
}
