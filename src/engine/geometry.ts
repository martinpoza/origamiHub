/** Small 2D geometry kit used by the folding engine. y points up. */
export type P = readonly [number, number];
/** Affine matrix [a b c d e f]: x' = ax + cy + e, y' = bx + dy + f */
export type M = readonly [number, number, number, number, number, number];
export type Line = readonly [P, P];

export const EPS = 1e-6;
export const ID: M = [1, 0, 0, 1, 0, 0];

export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const mid = (a: P, b: P): P => lerp(a, b, 0.5);

export const apply = (m: M, p: P): P => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
/** compose(a, b) applies b first, then a */
export const compose = (a: M, b: M): M => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
];
export const det = (m: M) => m[0] * m[3] - m[1] * m[2];
export const inverse = (m: M): M => {
  const d = det(m);
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
};
export const sameMatrix = (a: M, b: M) => a.every((v, i) => Math.abs(v - b[i]) < 1e-5);

export const rotation = (deg: number, about: P = [0, 0]): M => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [c, s, -s, c, about[0] - c * about[0] + s * about[1], about[1] - s * about[0] - c * about[1]];
};
export const translation = (x: number, y: number): M => [1, 0, 0, 1, x, y];
export const scaling = (k: number): M => [k, 0, 0, k, 0, 0];

export const reflection = ([a, b]: Line): M => {
  const [dx, dy] = sub(b, a), l2 = dx * dx + dy * dy;
  const c = (dx * dx - dy * dy) / l2, s = (2 * dx * dy) / l2;
  return [c, s, s, -c, a[0] - c * a[0] - s * a[1], a[1] - s * a[0] + c * a[1]];
};

/** signed distance from a line (positive on the left of a→b) */
export const signed = ([a, b]: Line, p: P) =>
  ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / dist(a, b);

/** the crease that brings p onto q */
export const between = (p: P, q: P): Line => {
  const m = mid(p, q), d = sub(q, p);
  return [m, [m[0] - d[1], m[1] + d[0]]];
};
/** the crease through a that bisects directions a→b and a→c */
export const bisect = (b: P, a: P, c: P): Line => {
  const u = mul(sub(b, a), 1 / dist(a, b)), v = mul(sub(c, a), 1 / dist(a, c));
  return [a, add(a, add(u, v))];
};
export const meet = (l: Line, k: Line): P => {
  const r = sub(l[1], l[0]), s = sub(k[1], k[0]), d = r[0] * s[1] - r[1] * s[0], w = sub(k[0], l[0]);
  return add(l[0], mul(r, (w[0] * s[1] - w[1] * s[0]) / d));
};

export const area = (poly: readonly P[]) => {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a[0] * b[1] - a[1] * b[0];
  }
  return s / 2;
};
export const centroid = (poly: readonly P[]): P => {
  const s = poly.reduce<P>((m, p) => add(m, p), [0, 0]);
  return mul(s, 1 / poly.length);
};

const tidy = (poly: P[]) => poly.filter((p, i) => dist(p, poly[(i + 1) % poly.length]) > EPS);

/** keeps the part of a convex polygon where sign * distance >= 0 */
export const clip = (poly: readonly P[], line: Line, sign: number): P[] => {
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = sign * signed(line, a), db = sign * signed(line, b);
    if (da >= -EPS) out.push(a);
    if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) out.push(lerp(a, b, da / (da - db)));
  }
  const t = tidy(out);
  return t.length >= 3 && Math.abs(area(t)) > 1e-5 ? t : [];
};

export const inside = (poly: readonly P[], p: P, margin = 1e-4) => {
  const s = Math.sign(area(poly));
  return poly.every((a, i) => s * signed([a, poly[(i + 1) % poly.length]], p) > margin);
};

/** intersection of two convex polygons */
export const overlap = (a: readonly P[], b: readonly P[]): P[] => {
  let out: P[] = [...a];
  const s = Math.sign(area(b));
  for (let i = 0; i < b.length && out.length; i++) out = clip(out, [b[i], b[(i + 1) % b.length]], s);
  return out;
};

/** overlapping portion of two collinear segments, if it has any length */
export const sharedSegment = (a: P, b: P, c: P, d: P): Line | null => {
  const l = dist(a, b);
  if (l < EPS || Math.abs(signed([a, b], c)) > 1e-5 || Math.abs(signed([a, b], d)) > 1e-5) return null;
  const u = mul(sub(b, a), 1 / l);
  const at = (p: P) => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
  const lo = Math.max(0, Math.min(at(c), at(d))), hi = Math.min(l, Math.max(at(c), at(d)));
  return hi - lo > 1e-4 ? [add(a, mul(u, lo)), add(a, mul(u, hi))] : null;
};

export const clipSegment = (poly: readonly P[], [a, b]: Line): Line | null => {
  let t0 = 0, t1 = 1;
  const s = Math.sign(area(poly));
  for (let i = 0; i < poly.length; i++) {
    const l: Line = [poly[i], poly[(i + 1) % poly.length]];
    const da = s * signed(l, a), db = s * signed(l, b);
    if (da < EPS && db < EPS) return null;
    if (da < 0) t0 = Math.max(t0, da / (da - db));
    else if (db < 0) t1 = Math.min(t1, da / (da - db));
  }
  return t1 - t0 > 1e-4 ? [lerp(a, b, t0), lerp(a, b, t1)] : null;
};
