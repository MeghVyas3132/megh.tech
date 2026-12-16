// The easter eggs: a terminal, ping, htop, sudo and a monsoon.
import '../styles/eggs.css';
import { navigate } from 'astro:transitions/client';
import { pixels } from '../data/cloud';
import { reduced } from './rift';

const root = document.documentElement;
const WINE = '#702f3b', TAN = '#987c59', INK = '#1d1c1a', GOLD = '#dfa83a', LIGHT = '#f2cf78';
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};
const clock = () => {
  const s = Math.floor(performance.now() / 1000);
  return [s / 3600, (s / 60) % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
};

/* ---------- one canvas for everything drawn over the page ---------- */
type Scene = (c: CanvasRenderingContext2D, t: number, dt: number, w: number, h: number) => boolean;
const scenes = new Set<Scene>();
let cv: HTMLCanvasElement | null = null;
function draw(scene: Scene) {
  scenes.add(scene);
  if (cv) return;
  cv = el('canvas', 'egg-cv');
  cv.setAttribute('aria-hidden', 'true');
  root.append(cv);
  const c = cv.getContext('2d')!;
  const began = new Map<Scene, number>();
  let last = performance.now();
  const size = () => { cv!.width = innerWidth; cv!.height = innerHeight; };
  size();
  addEventListener('resize', size);
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    c.clearRect(0, 0, cv!.width, cv!.height);
    for (const s of scenes) {
      if (!began.has(s)) began.set(s, now);
      if (!s(c, (now - began.get(s)!) / 1000, dt, cv!.width, cv!.height)) scenes.delete(s);
      c.globalAlpha = 1;
    }
    if (scenes.size) requestAnimationFrame(tick);
    else { removeEventListener('resize', size); cv!.remove(); cv = null; }
  };
  requestAnimationFrame(tick);
}

/* ---------- ping: a ring of pixels leaves the cloud ---------- */
function ripple() {
  if (reduced()) return;
  const b = document.querySelector('.brand')?.getBoundingClientRect();
  const x0 = b && b.bottom > 0 ? b.left + b.width / 2 : innerWidth / 2;
  const y0 = b && b.bottom > 0 ? b.top + b.height / 2 : 0;
  const S = 12;
  draw((c, t, _dt, w, h) => {
    const R = Math.hypot(Math.max(x0, w - x0), h), p = t / 1.5, r = R * (1 - (1 - p) ** 2);
    const n = Math.ceil((Math.PI * 2 * r) / S), seen = new Set<number>();
    c.globalAlpha = 0.75 * (1 - p) ** 1.3;
    c.fillStyle = WINE;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const gx = Math.round((x0 + Math.cos(a) * r) / S), gy = Math.round((y0 + Math.sin(a) * r) / S);
      if (gx < 0 || gy < 0 || gx * S > w || gy * S > h || seen.has(gy * 9999 + gx)) continue;
      seen.add(gy * 9999 + gx);
      c.fillRect(gx * S - S / 3, gy * S - S / 3, S * 0.66, S * 0.66);
    }
    return p < 1;
  });
}

/* ---------- gold confetti ---------- */
function confetti() {
  if (reduced()) return;
  const bits = Array.from({ length: 170 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, v = 520 + Math.random() * 760;
    return { x: innerWidth / 2, y: innerHeight, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: [6, 9, 12][Math.floor(Math.random() * 3)], c: [GOLD, GOLD, LIGHT, WINE, TAN][Math.floor(Math.random() * 5)] };
  });
  draw((c, t, dt, _w, h) => {
    for (const b of bits) {
      b.vy += 900 * dt; b.vx *= 1 - 0.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      c.fillStyle = b.c;
      c.fillRect(Math.round(b.x / 3) * 3, Math.round(b.y / 3) * 3, b.s, b.s);
    }
    return t < 4 && bits.some((b) => b.y < h + 20);
  });
}

/* ---------- a short line at the bottom of the screen ---------- */
function note(text: string) {
  document.querySelector('.egg-note')?.remove();
  const n = el('p', 'egg-note', text);
  n.setAttribute('role', 'status');
  document.body.append(n);
  setTimeout(() => n.classList.add('bye'), 4200);
  setTimeout(() => n.remove(), 4800);
}

