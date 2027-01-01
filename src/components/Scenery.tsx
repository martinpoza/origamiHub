import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * The world behind the page: a flock of paper cranes over ranges of folded hills, with a paper sun low in the sky.
 * The pointer moves the eye; scrolling travels forward through the flock and down into the valley.
 */
type V3 = [number, number, number];
type RGB = [number, number, number];

const INK: RGB = [16, 15, 14], PAPER: RGB = [236, 229, 216], SAND: RGB = [200, 173, 127], SHU: RGB = [194, 96, 63];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, alpha = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** repeatable random numbers, so the scene is the same on every visit */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const LIGHT: V3 = (() => { const v: V3 = [-0.45, 0.75, 0.5], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();

/** a folded crane as triangles; `flap` lifts the wings */
const crane = (flap: number): [V3, V3, V3][] => {
  const y = Math.sin(flap) * 1.15, x = Math.cos(flap) * 1.25, elbow = 0.5;
  const top: V3 = [0, 0.3, 0], front: V3 = [0, 0.02, 0.5], back: V3 = [0, 0.02, -0.5], keel: V3 = [0, -0.3, 0];
  const out: [V3, V3, V3][] = [];
  for (const s of [-1, 1]) {
    const mid: V3 = [s * x * elbow, 0.1 + y * elbow * 1.15, 0.36], low: V3 = [s * x * elbow, 0.1 + y * elbow * 1.15, -0.32], tip: V3 = [s * x, 0.1 + y * 0.92, -0.12];
    out.push([front, keel, top], [top, keel, back], [front, mid, low], [front, low, back], [mid, tip, low]);
  }
  const nape: V3 = [0, 0.62, 1.02], beak: V3 = [0, 0.46, 1.32], tail: V3 = [0, 0.72, -1.12];
  for (const s of [-1, 1]) out.push([[0, 0.02, 0.38], [s * 0.09, 0, 0.5], nape], [[0, 0.02, -0.38], [s * 0.09, 0, -0.5], tail], [nape, [s * 0.05, 0.54, 1.02], beak]);
  return out;
};

interface Bird { x: number; y: number; z: number; size: number; phase: number; speed: number; heading: number; tone: RGB }
const DEEP = 46;
const flock = (() => {
  const r = dice(11);
  return Array.from({ length: 34 }, (_, i): Bird => {
    const side = i % 2 ? 1 : -1;
    return {
      x: side * (0.9 + r() * 9), y: -2.6 + r() * 7.5, z: (i + r()) * (DEEP / 34), size: 0.5 + r() * 0.35, phase: r() * 6.28, speed: 0.55 + r() * 0.5,
      heading: -0.9 + r() * 0.7, tone: i % 9 === 4 ? SHU : i % 4 === 1 ? SAND : PAPER,
    };
  });
})();

/** ranges of hills, far to near: the ridge as height at even distances */
const ranges = Array.from({ length: 5 }, (_, k) => {
  const r = dice(70 + k * 13), n = 15 + k * 2;
  return { ridge: Array.from({ length: n }, (_, i) => (i % 2 ? 0.55 + r() * 0.45 : r() * 0.35)), foot: Array.from({ length: n }, () => r() - 0.5) };
});

function paint(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, eye: { x: number; y: number }, travel: number, calm: number) {
  // deeper in the page the light is lower and the horizon higher
  const down = 1 - Math.exp(-travel * 0.45), unit = Math.max(h, w * 0.62), horizon = h * (0.8 - 0.26 * down) + eye.y * h * 0.025;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, css(INK)); sky.addColorStop(0.6, css(mix(INK, [44, 33, 26], 0.7))); sky.addColorStop(1, css(mix([62, 41, 29], [38, 30, 25], down)));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  // the sun: a pleated disc
  const sx = w * 0.7 - eye.x * w * 0.012, sy = horizon - unit * (0.2 - 0.17 * down), sr = unit * 0.17, pleats = 48;
  const glow = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 4);
  glow.addColorStop(0, css(SHU, 0.2)); glow.addColorStop(1, css(SHU, 0));
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < pleats; i++) {
    const a = (i / pleats) * 6.2832 + time * 0.012 + travel * 0.12, b = a + 6.2832 / pleats + 0.004;
    ctx.fillStyle = css(mix(INK, SHU, (i % 2 ? 0.5 : 0.66) + 0.05 * Math.cos(a + 2)));
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr); ctx.lineTo(sx + Math.cos(b) * sr, sy + Math.sin(b) * sr); ctx.fill();
  }

  // folded hills: every slope is one flat facet
  ranges.forEach(({ ridge, foot }, k) => {
    const near = (k + 1) / ranges.length, n = ridge.length - 1, wide = Math.max(w, 900) * (1.25 + near * 0.5);
    const left = (w - wide) / 2 - eye.x * w * 0.05 * near ** 2, base = horizon + unit * (0.02 + 0.3 * near ** 2.2) - unit * 0.16 * near * down, tall = unit * (0.13 + 0.1 * near);
    const at = (i: number): [number, number] => [left + (wide * i) / n, base - ridge[i] * tall];
    const tone = mix([66, 49, 38], INK, near * 0.86);
    for (let i = 0; i < n; i++) {
      const a = at(i), b = at(i + 1), rising = b[1] < a[1], fold = a[0] + (b[0] - a[0]) * (0.5 + foot[i] * 0.5);
      const face = (c: RGB, ...p: [number, number][]) => { ctx.fillStyle = css(c); ctx.beginPath(); p.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.fill(); };
      face(mix(tone, rising ? INK : SAND, rising ? 0.14 : 0.07), a, [b[0] + 0.7, b[1]], [b[0] + 0.7, h + 2], [a[0], h + 2]);
      face(mix(tone, rising ? SAND : INK, rising ? 0.05 : 0.16), rising ? b : a, [fold, h + 2], [rising ? b[0] + 0.7 : a[0], h + 2]);
    }
  });

  // the flock, far to near
  const focal = unit * 0.95, cx = w / 2, cy = h * 0.44;
  const seen = flock.map((b) => ({ b, z: ((((b.z - travel * 5.5 - time * 0.22) % DEEP) + DEEP) % DEEP) + 1.6 })).sort((p, q) => q.z - p.z);
  for (const { b, z } of seen) {
    const shown = clamp((DEEP - z) / 14) * clamp((z - 1.8) / 3.2);
    if (shown < 0.02) continue;
    const drift = Math.sin(time * 0.13 * b.speed + b.phase), yaw = b.heading + drift * 0.16, roll = drift * 0.14, pitch = -0.28 + Math.sin(b.phase * 3) * 0.14;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cr = Math.cos(roll), sr2 = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const bx = b.x + drift * 0.5 - eye.x * 0.75, by = b.y + Math.sin(time * 0.4 * b.speed + b.phase) * 0.14 + eye.y * 0.45;
    if (Math.abs(bx * focal) / z > w * 0.5 + (focal * 1.4) / z) continue;
    const turn = ([x, y, v]: V3): V3 => {
      const x1 = x * cr - y * sr2, y1 = x * sr2 + y * cr, y2 = y1 * cp - v * sp, z2 = y1 * sp + v * cp;
      return [(x1 * cyw + z2 * syw) * b.size, y2 * b.size, (-x1 * syw + z2 * cyw) * b.size];
    };
    const faces = crane(0.38 + Math.sin(time * 1.05 * b.speed + b.phase) * 0.34).map((t) => t.map(turn) as [V3, V3, V3]).sort((p, q) => (q[0][2] + q[1][2] + q[2][2]) - (p[0][2] + p[1][2] + p[2][2]));
    const haze = clamp(0.2 + (z / DEEP) * 0.95), strength = shown;
    ctx.globalAlpha = clamp(shown * 2);
    for (const f of faces) {
      const u = f[1].map((v, i) => v - f[0][i]), v = f[2].map((q, i) => q - f[0][i]);
      let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const lit = 0.3 + 0.7 * Math.abs(nx * LIGHT[0] + ny * LIGHT[1] - nz * LIGHT[2]);
      const c = css(mix(mix(INK, b.tone, lit * 0.8 * strength), [46, 35, 28], haze * 0.72));
      ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (const p of f) { const d = focal / (p[2] + z); ctx.lineTo(cx + (p[0] + bx) * d, cy - (p[1] + by) * d); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // a veil behind words, so that small type always reads
  const veil = Math.max(calm, clamp((travel - 0.3) / 0.6));
  if (veil > 0.01) { ctx.fillStyle = css(INK, 0.56 * veil); ctx.fillRect(0, 0, w, h); }
}

export function Scenery() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { pathname } = useLocation();
  // the front page shows the scene in full; pages for reading keep it quieter
  const wanted = useRef(0);
  wanted.current = pathname === '/' ? 0 : 1;

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    // for anyone who asks for less motion the flock only drifts, slowly
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const eye = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
    let w = 0, h = 0, frame = 0, last = 0, clock = 20, travel = scrollY / innerHeight, calm = wanted.current;
    const size = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth; h = innerHeight;
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    };
    const draw = (now: number) => {
      frame = 0;
      if (document.hidden) return;
      const gap = now - last;
      if (gap < 30) { frame = requestAnimationFrame(draw); return; } // about 30 pictures a second is plenty
      const dt = Math.min(gap, 100) / 1000, ease = 1 - Math.exp(-dt * 3.2), goal = scrollY / innerHeight;
      last = now;
      clock += dt * (still.matches ? 0.6 : 1);
      eye.x += (aim.x - eye.x) * ease; eye.y += (aim.y - eye.y) * ease;
      travel += (goal - travel) * (1 - Math.exp(-dt * 5)); calm += (wanted.current - calm) * ease;
      paint(ctx, w, h, clock, eye, travel, calm);
      frame = requestAnimationFrame(draw);
    };
    const wake = () => { if (!frame && !document.hidden) { last = performance.now() - 40; frame = requestAnimationFrame(draw); } };
    const point = (e: PointerEvent) => { if (e.pointerType !== 'touch') { aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1; } };
    size();
    paint(ctx, w, h, clock, eye, travel, calm);
    addEventListener('resize', size);
    addEventListener('pointermove', point, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', size);
      removeEventListener('pointermove', point);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
