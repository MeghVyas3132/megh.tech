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

