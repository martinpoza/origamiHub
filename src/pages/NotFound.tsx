import { Link } from 'react-router-dom';

export const NotFound = () => (
  <div className="wrap flex min-h-[60vh] flex-col justify-center">
    <title>Not found — Origami</title>
    <h1 className="text-5xl">This page was never folded.</h1>
    <p className="mt-5 text-ash">The address does not match any figure in the library. <Link to="/#collection" className="link-rule text-sand">Return to the collection</Link></p>
  </div>
);
