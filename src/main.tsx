import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import './index.css';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { FigurePage } from './pages/FigurePage';
import { Favorites } from './pages/Favorites';
import { Symbols } from './pages/Symbols';
import { NotFound } from './pages/NotFound';

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/figure/:id', element: <FigurePage /> },
      { path: '/favorites', element: <Favorites /> },
      { path: '/symbols', element: <Symbols /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
