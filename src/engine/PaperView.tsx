import { useMemo } from 'react';
import { type Line, type P, apply, compose, dist, lerp, rotation, sameMatrix, sharedSegment, sub } from './geometry';
import { type Facet, type Model, bounds, faceOf, placed } from './fold';
import type { Mark, Motion } from './studio';

export interface PaperStyle { front: string; back: string; /** extra sheets may use their own colours */ sheets?: Record<number, [string, string]> }
export const DIAGRAM: PaperStyle = { front: '#cdb894', back: '#f5f0e6' };
const INK = '#3a342b', ACCENT = '#bd5334';

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const shade = (c: string, k: number) => {
  const t = k > 1 ? 255 : 0, w = Math.min(1, Math.abs(k - 1));
  return `rgb(${hex(c).map((v) => Math.round(v + (t - v) * w)).join(',')})`;
};
const n = (v: number) => Math.round(v * 1000) / 1000;
const pt = (p: P) => `${n(p[0])} ${n(-p[1])}`;
const seg = (l: readonly P[]) => `M${pt(l[0])}L${pt(l[1])}`;
const ring = (ps: readonly P[]) => `M${ps.map(pt).join('L')}Z`;

interface Painted { id: string; d: string; fill: string; hard: string; soft: string; scored: string }

/** turns facets into paths: folded edges are drawn firmly, creases lying flat only faintly */
const paint = (model: Model, style: PaperStyle, portrait: boolean): Painted[] => {
  const seen = new Map<number, Facet[]>();
  model.forEach((f) => (seen.get(f.sheet) ?? seen.set(f.sheet, []).get(f.sheet)!).push(f));
  return model.map((f, i) => {
    const pts = placed(f), side = faceOf(f);
    const [front, back] = style.sheets?.[f.sheet] ?? style.sheets?.[Math.floor(f.sheet / 100) * 100] ?? [style.front, style.back];
    let k = f.light ?? 1;
    if (f.light === undefined && portrait) {
      // flat models still catch light: tone follows grain direction and depth in the stack
      const a = Math.atan2(f.t[1], f.t[0]);
      k = 0.9 + 0.1 * Math.cos(a * 2 + 0.7) + 0.1 * ((i + 1) / model.length);
    } else if (f.light === undefined) k = 0.965 + 0.035 * ((i + 1) / model.length);
    const mates = f.face ? [] : seen.get(f.sheet)!.filter((g) => g !== f && sameMatrix(g.t, f.t));
    let hard = '', soft = '';
    f.paper.forEach((a, e) => {
      const b = f.paper[(e + 1) % f.paper.length];
      let flat = false;
      for (const g of mates) for (let j = 0; j < g.paper.length && !flat; j++) {
        const s = sharedSegment(a, b, g.paper[j], g.paper[(j + 1) % g.paper.length]);
        if (s && dist(s[0], s[1]) > dist(a, b) * 0.98) flat = true;
      }
      const d = seg([pts[e], pts[(e + 1) % pts.length]]);
      if (flat) soft += d; else hard += d;
    });
    return {
      id: f.id, d: ring(pts), fill: shade(side === 'front' ? front : back, k), hard, soft,
      scored: portrait ? '' : f.creases.map((c) => seg(c.map((p) => apply(f.t, p)))).join(''),
    };
  });
};

export interface Frame { x: number; y: number; size: number }
/** a square frame that holds all the given models */
export const frameFor = (models: Model[], marks: Mark[] = [], pad = 0.14): Frame => {
  const b = models.filter((m) => m.length).map(bounds);
  let [x0, y0, x1, y1] = [Math.min(...b.map((v) => v[0])), Math.min(...b.map((v) => v[1])), Math.max(...b.map((v) => v[2])), Math.max(...b.map((v) => v[3]))];
  for (const m of marks) if (m.kind === 'arrow') for (const p of [m.from, m.to]) {
    x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
  }
  const s = Math.max(x1 - x0, y1 - y0) * (1 + pad * 2);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, size: Math.max(s, 0.6) };
};

const Paper = ({ painted, u, portrait }: { painted: Painted[]; u: number; portrait: boolean }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    {painted.map((f) => (
      <g key={f.id}>
        {f.hard && (portrait ? [[6.5, 0.025], [4.2, 0.03], [2.2, 0.045]] : [[4, 0.05]]).map(([w, o]) => (
          <path key={w} d={f.hard} fill="none" stroke="#1a120a" strokeOpacity={o} strokeWidth={u * w} />
        ))}
        <path d={f.d} fill={f.fill} stroke={f.fill} strokeWidth={u * 0.25} />
        {f.soft && <path d={f.soft} fill="none" stroke={INK} strokeOpacity={portrait ? 0.1 : 0.22} strokeWidth={u * 0.35} />}
        {f.scored && <path d={f.scored} fill="none" stroke={INK} strokeOpacity={0.32} strokeWidth={u * 0.38} />}
        {f.hard && <path d={f.hard} fill="none" stroke={portrait ? '#20160c' : INK} strokeOpacity={portrait ? 0.3 : 0.95} strokeWidth={u * (portrait ? 0.28 : 0.62)} />}
      </g>
    ))}
  </g>
);

const unit = (v: P): P => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

const Arrow = ({ m, u, centre }: { m: Extract<Mark, { kind: 'arrow' }>; u: number; centre: P }) => {
  const full = dist(m.from, m.to), d = unit(sub(m.to, m.from));
  const perp: P = [-d[1], d[0]];
  const c0 = lerp(m.from, m.to, 0.5);
  // bow away from the middle of the model so the arrow does not hide the crease
  const out = (c0[0] - centre[0]) * perp[0] + (c0[1] - centre[1]) * perp[1];
  const bend = m.bend ?? (out >= -0.001 ? 1 : -1) * 0.28;
  const c: P = [c0[0] + perp[0] * bend * full, c0[1] + perp[1] * bend * full];
  const trim = Math.min(0.06, (u * 1.6) / full);
  const q = (t: number): P => lerp(lerp(m.from, c, t), lerp(c, m.to, t), t);
  const a = q(trim), b = q(1 - trim);
  const c2: P = [2 * q(0.5)[0] - (a[0] + b[0]) / 2, 2 * q(0.5)[1] - (a[1] + b[1]) / 2];
  const head = (tip: P, dir: P, open: boolean) => {
    const s = Math.min(u * 5.4, full * 0.28), w: P = [-dir[1], dir[0]];
    const l: P = [tip[0] - dir[0] * s + w[0] * s * 0.5, tip[1] - dir[1] * s + w[1] * s * 0.5];
    const r: P = [tip[0] - dir[0] * s - w[0] * s * 0.5, tip[1] - dir[1] * s - w[1] * s * 0.5];
    return <path d={ring([tip, l, r])} fill={open ? '#fbf7ef' : ACCENT} stroke={ACCENT} strokeWidth={u * 0.7} strokeLinejoin="round" />;
  };
  const end = unit(sub(b, c2)), start = unit(sub(a, c2));
  const path = `M${pt(a)}Q${pt(c2)} ${pt(b)}`;
  return (
    <g>
      <path d={path} fill="none" stroke="#fbf7ef" strokeOpacity={0.4} strokeWidth={u * 2.2} strokeLinecap="round" />
      <path d={path} fill="none" stroke={ACCENT} strokeWidth={u * (m.style === 'pull' ? 1.5 : 1)} strokeLinecap="round" />
      {m.style === 'both' && head(a, start, true)}
      {head(b, end, m.style === 'mountain' || m.style === 'pull')}
    </g>
  );
};

const Marks = ({ marks, u, frame }: { marks: Mark[]; u: number; frame: Frame }) => (
  <g>
    {marks.map((m, i) => {
      if (m.kind === 'valley' || m.kind === 'mountain' || m.kind === 'crease') {
        const d = unit(sub(m.line[1], m.line[0])), e = m.kind === 'crease' ? 0 : u * 2;
        const l: Line = [[m.line[0][0] - d[0] * e, m.line[0][1] - d[1] * e], [m.line[1][0] + d[0] * e, m.line[1][1] + d[1] * e]];
        const dash = m.kind === 'valley' ? `${u * 3.2} ${u * 2.1}` : m.kind === 'mountain' ? `${u * 4.2} ${u * 1.8} ${u * 0.1} ${u * 1.8}` : undefined;
        return (
          <g key={i} fill="none" strokeLinecap={m.kind === 'mountain' ? 'round' : 'butt'}>
            <path d={seg(l)} stroke="#fbf7ef" strokeOpacity={0.6} strokeWidth={u * 2} />
            <path d={seg(l)} stroke={ACCENT} strokeWidth={u * (m.kind === 'crease' ? 0.5 : 1.05)} strokeDasharray={dash} />
          </g>
        );
      }
      return null;
    })}
    {marks.map((m, i) => {
      if (m.kind === 'arrow') return <Arrow key={i} m={m} u={u} centre={[frame.x, frame.y]} />;
      if (m.kind === 'push') {
        const d = unit(m.dir), w: P = [-d[1], d[0]], s = u * 4.4;
        const o: P = [m.at[0] - d[0] * s * 0.6, m.at[1] - d[1] * s * 0.6];
        const at = (a: number, b: number): P => [o[0] + d[0] * s * a + w[0] * s * b, o[1] + d[1] * s * a + w[1] * s * b];
        return <path key={i} d={ring([at(0, 0), at(-1, 0.85), at(-0.72, 0.3), at(-1.7, 0.3), at(-1.7, -0.3), at(-0.72, -0.3), at(-1, -0.85)])} fill="#fbf7ef" stroke={ACCENT} strokeWidth={u * 0.6} strokeLinejoin="round" />;
      }
      if (m.kind === 'dot') return (
        <g key={i}>
          <circle cx={m.at[0]} cy={-m.at[1]} r={u * 1.5} fill={ACCENT} />
          {m.label && <text x={m.at[0] + u * 3} y={-m.at[1] - u * 2.4} fontSize={u * 7} fill={ACCENT} fontFamily="inherit">{m.label}</text>}
        </g>
      );
      if (m.kind === 'turn' || m.kind === 'rotate') {
        const s = u * 11, x = frame.x + frame.size / 2 - s * 1.3, y = -frame.y + frame.size / 2 - s * 1.05;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s / 10})`} fill="none" stroke={ACCENT} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
            {m.kind === 'turn'
              ? <><path d="M-9 0C-5 -1 -1 -2 -1 -5.2C-1 -8.6 -6.6 -8.6 -6.6 -5.2C-6.6 -1.4 1 0 8 0" /><path d="M5 -2.6L8.4 0L5 2.6" /></>
              : <g transform={m.deg > 0 ? 'scale(1 1)' : 'scale(-1 1)'}><path d="M6.4 -2.2A6.6 6.6 0 1 0 5.4 3.9" /><path d="M2.6 -3L6.6 -1.6L7.8 -5.6" /></g>}
          </g>
        );
      }
      return null;
    })}
  </g>
);

/** in-between frame of a fold, seen from above */
const tween = ({ from, to, deg }: Motion, t: number): Model => {
  if (deg !== undefined) return from.map((f) => ({ ...f, t: compose(rotation(deg * t), f.t) }));
  const target = new Map(to.map((f) => [f.id, f]));
  const k = (1 - Math.cos(Math.PI * t)) / 2;
  return (t < 0.5 ? from : to).map((f) => {
    const a = t < 0.5 ? f : from.find((g) => g.id === f.id) ?? f, b = target.get(f.id) ?? f;
    if (sameMatrix(a.t, b.t)) return f;
    const m = a.t.map((v, i) => v + (b.t[i] - v) * k) as unknown as Facet['t'];
    return { ...f, t: m, face: faceOf(t < 0.5 ? a : b) };
  });
};

interface Props {
  model: Model;
  marks?: Mark[];
  motion?: { motion: Motion; t: number };
  frame?: Frame;
  style?: PaperStyle;
  portrait?: boolean;
  className?: string;
  label?: string;
}

export function PaperView({ model, marks = [], motion, frame, style = DIAGRAM, portrait = false, className, label }: Props) {
  const shown = motion ? tween(motion.motion, motion.t) : model;
  const view = frame ?? frameFor([model], marks);
  const u = view.size / 170;
  const painted = useMemo(() => paint(shown, style, portrait), [shown, style, portrait]);
  return (
    <svg className={className} viewBox={`${n(view.x - view.size / 2)} ${n(-view.y - view.size / 2)} ${n(view.size)} ${n(view.size)}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Paper painted={painted} u={u} portrait={portrait} />
      {!motion && marks.length > 0 && <Marks marks={marks} u={u * 0.68} frame={view} />}
    </svg>
  );
}
