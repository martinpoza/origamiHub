/** Lifts a flat-folded model into 3D for the "finished" portraits: flaps swing on their creases, then a camera looks at it. */
import { type Line, type P, area, centroid, overlap } from './geometry';
import { type Facet, type Grab, type Model, faceOf, placed, split } from './fold';

type V = [number, number, number];
export interface Hinge { line: Line; toward: P; grab: Grab[] | 'all'; deg: number }
export interface View { yaw?: number; pitch?: number; roll?: number }

const rotateAbout = (p: V, a: P, b: P, deg: number): V => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: V = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, 0];
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const q: V = [p[0] - a[0], p[1] - a[1], p[2]], d = q[0] * u[0] + q[1] * u[1];
  const x: V = [u[1] * q[2], -u[0] * q[2], u[0] * q[1] - u[1] * q[0]];
  return [
    a[0] + q[0] * c + x[0] * s + u[0] * d * (1 - c),
    a[1] + q[1] * c + x[1] * s + u[1] * d * (1 - c),
    q[2] * c + x[2] * s,
  ];
};
const turn = (p: V, { yaw = 0, pitch = 0, roll = 0 }: View): V => {
  const r = Math.PI / 180;
  let [x, y, z] = p;
  [x, z] = [x * Math.cos(yaw * r) + z * Math.sin(yaw * r), -x * Math.sin(yaw * r) + z * Math.cos(yaw * r)];
  [y, z] = [y * Math.cos(pitch * r) - z * Math.sin(pitch * r), y * Math.sin(pitch * r) + z * Math.cos(pitch * r)];
  [x, y] = [x * Math.cos(roll * r) - y * Math.sin(roll * r), x * Math.sin(roll * r) + y * Math.cos(roll * r)];
  return [x, y, z];
};
const normal = (v: V[]): V => {
  const n: V = [0, 0, 0];
  v.forEach((a, i) => {
    const b = v[(i + 1) % v.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  const l = Math.hypot(...n) || 1;
  return [n[0] / l, n[1] / l, n[2] / l];
};

export interface Solid { points: V[]; face: 'front' | 'back'; sheet: number }

/** projects 3D polygons to paintable facets, far to near */
export const project = (solids: Solid[], view: View): Facet[] => {
  const items = solids.map((s) => {
    const v = s.points.map((p) => turn(p, view));
    const n = normal(v);
    const toward = n[2] >= 0;
    const m: V = toward ? n : [-n[0], -n[1], -n[2]];
    const light = Math.max(0, m[0] * -0.42 + m[1] * 0.55 + m[2] * 0.72);
    return { s, v, n, flat: v.map((p) => [p[0], p[1]] as P), light: 0.68 + 0.37 * light, toward };
  }).filter((i) => Math.abs(area(i.flat)) > 1e-4);
  const depth = (i: (typeof items)[number], p: P) => i.v[0][2] - ((p[0] - i.v[0][0]) * i.n[0] + (p[1] - i.v[0][1]) * i.n[1]) / i.n[2];
  const behind: Set<number>[] = items.map(() => new Set());
  for (let a = 0; a < items.length; a++)
    for (let b = a + 1; b < items.length; b++) {
      const o = overlap(items[a].flat, items[b].flat);
      if (!o.length || Math.abs(area(o)) < 2e-4) continue;
      const c = centroid(o);
      if (depth(items[a], c) < depth(items[b], c)) behind[b].add(a); else behind[a].add(b);
    }
  const done = new Set<number>(), busy = new Set<number>(), out: number[] = [];
  const visit = (i: number) => {
    if (done.has(i) || busy.has(i)) return;
    busy.add(i);
    behind[i].forEach(visit);
    busy.delete(i); done.add(i); out.push(i);
  };
  const mean = (i: number) => items[i].v.reduce((s, p) => s + p[2], 0) / items[i].v.length;
  items.map((_, i) => i).sort((a, b) => mean(a) - mean(b)).forEach(visit);
  return out.map((i, k) => ({
    id: `p${k}`, sheet: items[i].s.sheet, paper: items[i].flat, t: [1, 0, 0, 1, 0, 0], creases: [],
    face: items[i].toward ? items[i].s.face : items[i].s.face === 'front' ? 'back' : 'front', light: items[i].light,
  }));
};

export const pose = (model: Model, hinges: Hinge[], view: View): Facet[] => {
  let cur: Model = model;
  const spins = new Map<string, Hinge[]>();
  for (const h of hinges) {
    const cut = split(cur, h.line, h.toward, h.grab);
    const parent = new Map<string, string>();
    // new ids created by the cut inherit the swings of the facet they came from
    for (const f of cut.before) if (!cur.some((g) => g.id === f.id)) {
      const from = cur.find((g) => g.sheet === f.sheet && Math.abs(area(overlap(g.paper, f.paper))) > 1e-5);
      if (from) parent.set(f.id, from.id);
    }
    for (const [id, from] of parent) spins.set(id, [...(spins.get(from) ?? [])]);
    for (const id of cut.moving) spins.set(id, [...(spins.get(id) ?? []), h]);
    cur = cut.before;
  }
  const gap = 0.001;
  return project(cur.map((f, i) => {
    const pts = placed(f);
    const z = (i - cur.length / 2) * gap;
    let v = pts.map((p): V => [p[0], p[1], z]);
    for (const h of [...(spins.get(f.id) ?? [])].reverse()) v = v.map((p) => rotateAbout(p, h.line[0], h.line[1], h.deg));
    if (area(pts) < 0) v.reverse();
    return { points: v, face: faceOf(f), sheet: f.sheet };
  }), view);
};
