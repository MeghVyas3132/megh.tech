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

/* ---------- Konami: the monsoon ---------- */
let raining = false;
export function monsoon() {
  if (raining) return;
  if (reduced()) { note('Monsoon mode. It is raining, gently, in your imagination.'); return; }
  raining = true;
  note('Megh means cloud. You asked for it.');
  const END = 10, P = 4;
  const clouds = Array.from({ length: Math.ceil(innerWidth / 190) + 1 }, (_, i) => ({ at: i / Math.ceil(innerWidth / 190), y: -6 + Math.random() * 60, s: 8 + Math.floor(Math.random() * 5), side: i % 2 ? 1 : -1, d: Math.random() * 0.7 }));
  const drop = (y = -20) => ({ x: Math.random() * innerWidth, y, v: 620 + Math.random() * 520, l: 8 + Math.random() * 14, c: [WINE, WINE, INK, TAN][Math.floor(Math.random() * 4)] });
  const drops: ReturnType<typeof drop>[] = [];
  const splash: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
  const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  draw((c, t, dt, w, h) => {
    const inn = ease(t / 1.8), out = ease((t - END) / 1.8), here = inn - out;
    c.fillStyle = INK; c.globalAlpha = 0.16 * here; c.fillRect(0, 0, w, h);
    // one soft flash, once
    if (t > 4 && t < 4.35) { c.fillStyle = '#fff6df'; c.globalAlpha = 0.34 * (1 - (t - 4) / 0.35); c.fillRect(0, 0, w, h); }
    c.globalAlpha = 1;
    const want = t > 1.2 && t < END - 0.5 ? Math.min(260, w / 5) : 0;
    while (drops.length < want && Math.random() < 0.85) drops.push(drop(40 + Math.random() * 50));
    const level = 22 * ease((t - 2) / 6) * (1 - out), top = (x: number) => h - level - Math.round(Math.sin(x / 60 + t * 2.4) * 1.5) * P;
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.y += d.v * dt;
      c.fillStyle = d.c;
      c.fillRect(Math.round(d.x / P) * P, Math.round(d.y / P) * P, P, d.l);
      if (d.y > top(d.x) - d.l) {
        for (let s = 0; s < 2; s++) splash.push({ x: d.x, y: top(d.x), vx: (Math.random() - 0.5) * 160, vy: -90 - Math.random() * 110, t: 0 });
        if (want) drops[i] = drop(40 + Math.random() * 50); else drops.splice(i, 1);
      }
    }
    c.fillStyle = WINE;
    for (let i = splash.length - 1; i >= 0; i--) {
      const s = splash[i];
      s.t += dt; s.vy += 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.t > 0.4) splash.splice(i, 1); else c.fillRect(Math.round(s.x / P) * P, Math.round(s.y / P) * P, P, P);
    }
    if (level > 1) { c.globalAlpha = 0.86; for (let x = 0; x < w; x += P * 3) c.fillRect(x, top(x), P * 3, h); c.globalAlpha = 1; }
    for (const k of clouds) {
      const go = ease((t - k.d) / 1.6) - ease((t - END - k.d * 0.6) / 1.6), home = k.at * w - k.s * 9;
      const x = Math.round((home + k.side * (1 - go) * (w * 0.7 + 200) + Math.sin(t * 0.7 + k.at * 9) * 10) / P) * P, y = Math.round(k.y / P) * P;
      for (const p of pixels) { c.fillStyle = p.c; c.fillRect(x + p.x * k.s, y + p.y * k.s, k.s, k.s); }
    }
    raining = t < END + 2.6;
    return raining;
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

/* ---------- sudo: denied, stamped in ink ---------- */
function denied() {
  document.querySelector('.egg-stamp')?.remove();
  const s = el('div', 'egg-stamp', 'Not in sudoers');
  s.setAttribute('aria-hidden', 'true');
  document.body.append(s);
  if (!reduced()) document.querySelector('.wrap')?.animate([0, -7, 6, -4, 3, 0].map((x) => ({ transform: `translate(${x}px, ${-x / 2}px)` })), { duration: 380, delay: 150 });
  setTimeout(() => s.classList.add('bye'), 1900);
  setTimeout(() => s.remove(), 2400);
}

/* ---------- sudo rm -rf /: everything falls, then Zyphron puts it back ---------- */
let falling = false;
async function collapse(say: (t: string, cls?: string) => void) {
  if (falling) return;
  falling = true;
  say('removing /header /skills /photos ...');
  const picked: Element[] = [];
  if (!reduced()) {
    for (const n of document.querySelectorAll('.mast > *, main :is(h1, h2, h3, p, li, dt, dd, .art, .face, .plate, .stamp, .card, .cell, pre), footer :is(h2, form, .key, p, a, .sig)')) {
      const b = n.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight || !b.width || picked.some((p) => p.contains(n))) continue;
      picked.push(n);
      if (picked.length > 220) break;
    }
    root.classList.add('egg-fall');
  }
  const anims = picked.map((n) => {
    const b = n.getBoundingClientRect();
    return n.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - 0.5) * 120}px, ${innerHeight - b.top + 80}px) rotate(${(Math.random() - 0.5) * 70}deg)` }],
      { duration: 750 + Math.random() * 350, delay: (1 - b.top / innerHeight) * 320 + Math.random() * 260, easing: 'cubic-bezier(.55,0,.9,.5)', fill: 'both' });
  });
  await wait(1900);
  say('health check failed. errors: 100%', 'bad');
  await wait(800);
  say('rolling back to the last good version ...');
  await wait(500);
  anims.forEach((a) => { a.updatePlaybackRate(-0.9); a.play(); });
  await Promise.race([Promise.all(anims.map((a) => a.finished.catch(() => {}))), wait(2600)]);
  anims.forEach((a) => a.cancel());
  root.classList.remove('egg-fall');
  say('restored. This is why I built Zyphron.', 'good');
  falling = false;
}

