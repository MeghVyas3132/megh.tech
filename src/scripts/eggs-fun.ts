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

/* ---------- htop ---------- */
export function htop() {
  document.querySelector('.egg-htop')?.remove();
  const back = document.activeElement as HTMLElement | null;
  const box = el('div', 'egg-htop');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'htop, a joke process list');
  box.tabIndex = -1;
  box.dataset.lenisPrevent = '';
  const meters = el('div', 'h-meters'), info = el('div', 'h-info'), head = el('div', 'h-head'), table = el('div', 'h-rows'), msg = el('p', 'h-msg', 'Arrow keys to move, k to kill, q to quit.'), keys = el('div', 'h-keys');
  msg.setAttribute('role', 'status');
  const procs = [
    { u: 'megh', c: 38, m: 12.4, t: 'zyphron --canary 25%', die: 'Killed. The old version took over, nobody noticed.' },
    { u: 'megh', c: 21, m: 8.1, t: 'reading other people\'s code', die: 'It restarted itself.' },
    { u: 'visitor', c: 17, m: 4.2, t: 'looking for easter eggs', die: 'That one is you. I would rather you stayed.' },
    { u: 'megh', c: 11, m: 30.7, t: 'chrome --tabs 87', die: 'Freed 30% of memory. Finally.' },
    { u: 'root', c: 7, m: 6.3, t: 'prometheus --watch everything', die: 'Operation not permitted. Somebody has to watch.' },
    { u: 'megh', c: 4, m: 1.9, t: 'coffee --refill', die: 'Are you sure? Too late.' },
    { u: 'megh', c: 2, m: 0.8, t: 'opa fmt (behaving now)', die: 'Killed. It only wanted to tidy up.' },
    { u: 'megh', c: 1, m: 0.4, t: 'trikal --wait-for-price', die: 'The rule says wait.' },
    { u: 'nobody', c: 0, m: 0.1, t: 'sleep 8h', die: 'This was not really running anyway.' },
  ].map((p, i) => ({ ...p, pid: [2502, 2005, 404, 8080, 1, 418, 9716, 267, 503][i], now: p.c, dead: false }));
  let sel = 0, last = performance.now(), frames = 0, fps = 60, raf = 0;
  const bars = ['1', '2', '3', '4'].map((n) => ({ n, v: 20 + Math.random() * 40 }));
  const cells = (p: (typeof procs)[number]) => [String(p.pid), p.u, p.now.toFixed(1), p.m.toFixed(1), p.t];

  ['PID', 'USER', 'CPU%', 'MEM%', 'Command'].forEach((h) => head.append(el('span', '', h)));
  const rows = procs.map((p, i) => {
    const r = el('button', 'h-row');
    r.type = 'button'; r.tabIndex = -1;
    cells(p).forEach((t) => r.append(el('span', '', t)));
    r.addEventListener('click', () => { sel = i; paint(); box.focus(); });
    table.append(r);
    return r;
  });
  const bar = (label: string, v: number, right: string) => {
    const d = el('div', 'h-bar'), full = Math.round((Math.min(100, v) / 100) * 28);
    d.append(el('b', '', label), '[', el('i', 'a', '|'.repeat(Math.min(full, 16))), el('i', 'b', '|'.repeat(Math.max(0, full - 16))), el('i', 'c', '·'.repeat(28 - full)), el('span', '', right), ']');
    return d;
  };
  function paint() {
    const mem = (performance as any).memory as { usedJSHeapSize: number; jsHeapSizeLimit: number } | undefined;
    const used = mem ? mem.usedJSHeapSize / 1048576 : 0;
    meters.replaceChildren(...bars.map((b) => bar(b.n, b.v, `${b.v.toFixed(1)}%`.padStart(6))), bar('Mem', mem ? 8 + used / 3 : 24, mem ? `${used.toFixed(0)}M`.padStart(6) : '  fine'));
    const line = (a: string, b: string) => { const p = el('p'); p.append(a + ' ', el('b', '', b)); return p; };
    info.replaceChildren(
      line('Things on this page:', String(document.querySelectorAll('*').length)),
      line('Frames per second:', String(fps)),
      line('You have been here:', clock()),
      line('Servers on fire:', '0'));
    rows.forEach((r, i) => {
      r.classList.toggle('sel', i === sel);
      r.classList.toggle('dead', procs[i].dead);
      cells(procs[i]).forEach((t, j) => { if (r.children[j].textContent !== t) r.children[j].textContent = t; });
    });
  }
  const beat = setInterval(() => {
    bars.forEach((b) => { b.v = Math.min(96, Math.max(4, b.v + (Math.random() - 0.5) * 26)); });
    procs.forEach((p) => { p.now = p.dead ? 0 : Math.max(0, p.c + (Math.random() - 0.5) * p.c * 0.4); });
    paint();
  }, 1000);
  const count = (now: number) => { frames++; if (now - last > 1000) { fps = Math.round((frames * 1000) / (now - last)); frames = 0; last = now; } raf = requestAnimationFrame(count); };
  raf = requestAnimationFrame(count);
  const kill = () => {
    const p = procs[sel];
    msg.textContent = p.dead ? 'It is already gone. Let it go.' : `kill ${p.pid}: ${p.die}`;
    if (!['visitor', 'root'].includes(p.u) && p.pid !== 2005) { p.dead = true; p.now = 0; }
    paint();
  };
  const quit = () => { clearInterval(beat); cancelAnimationFrame(raf); document.removeEventListener('astro:before-swap', quit); removeEventListener('keydown', onKey, true); box.blur(); box.classList.add('bye'); setTimeout(() => box.remove(), 260); back?.focus?.({ preventScroll: true }); };
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (['q', 'Q', 'Escape', 'F10'].includes(k)) quit();
    else if (k === 'ArrowDown' || k === 'j') { sel = (sel + 1) % procs.length; paint(); }
    else if (k === 'ArrowUp') { sel = (sel - 1 + procs.length) % procs.length; paint(); }
    else if (k === 'k' || k === 'F9') kill();
    else if (k !== 'Tab' && !(k === 'Enter' || k === ' ')) { e.stopPropagation(); return; }
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  ([['k', 'Kill', kill], ['q', 'Quit', quit]] as const).forEach(([a, b, f]) => { const x = el('button'); x.type = 'button'; x.append(el('b', '', a), b); x.addEventListener('click', () => f()); keys.append(x); });
  const top = el('div', 'h-top');
  top.append(meters, info);
  box.append(top, head, table, msg, keys);
  paint();
  document.body.append(box);
  addEventListener('keydown', onKey, true);
  document.addEventListener('astro:before-swap', quit);
  box.focus();
}

/* ---------- the terminal ---------- */
const PAGES: Record<string, string> = { zyphron: '/work/zyphron/', healthtrack: '/work/healthtrack/', floor: '/work/floor/', trikal: '/work/trikal/', work: '/work/', writing: '/writing/', about: '/about/', home: '/' };
const NAMES = ['help', 'ping', 'htop', 'sudo', 'ls', 'open', 'whoami', 'uptime', 'monsoon', 'clear', 'exit'];
const past: string[] = [];
let term: { box: HTMLElement; out: HTMLElement; input: HTMLInputElement; close: () => void } | null = null;
let queue: Promise<void> = Promise.resolve(); // commands wait their turn, none are dropped

export function openTerminal() {
  if (term) { term.input.focus(); return term; }
  const back = document.activeElement as HTMLElement | null;
  const box = el('div', 'egg-term'), bar = el('div', 't-bar'), out = el('div', 't-out'), form = el('form', 't-in'), label = el('label', '', 'visitor@megh:~$'), input = el('input'), x = el('button', '', 'close');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Terminal');
  out.setAttribute('role', 'log');
  out.dataset.lenisPrevent = '';
  x.type = 'button';
  input.id = 'egg-cmd'; label.htmlFor = 'egg-cmd';
  Object.assign(input, { type: 'text', autocomplete: 'off', spellcheck: false, autocapitalize: 'off', maxLength: 120 });
  bar.append(el('span', '', 'megh, a small terminal'), x);
  form.append(label, input);
  box.append(bar, out, form);
  let at = past.length;
  const close = () => { input.blur(); input.disabled = true; box.classList.add('bye'); setTimeout(() => box.remove(), 260); term = null; document.removeEventListener('astro:before-swap', close); back?.focus?.({ preventScroll: true }); };
  x.addEventListener('click', close);
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; at = past.length + 1; command(v); });
  box.addEventListener('click', () => { if (!getSelection()?.toString()) input.focus(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.min(past.length, Math.max(0, Math.min(at, past.length) + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[at] ?? '';
    } else if (e.key === 'Tab' && input.value) {
      const [a, b] = input.value.split(' ');
      const hit = b === undefined ? NAMES.find((n) => n.startsWith(a)) : a === 'open' ? Object.keys(PAGES).find((n) => n.startsWith(b)) : undefined;
      if (hit) { e.preventDefault(); input.value = b === undefined ? hit + ' ' : `${a} ${hit}`; }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) { e.preventDefault(); out.replaceChildren(); }
  });
  document.body.append(box);
  document.addEventListener('astro:before-swap', close);
  term = { box, out, input, close };
  input.focus({ preventScroll: true });
  say('Type help to see what works. Not everything is listed.', 'dim');
  return term;
}
function say(text: string, cls = '') {
  if (!term) return;
  term.out.append(el('p', cls, text));
  term.out.scrollTop = term.out.scrollHeight;
}

export async function command(raw: string) {
  const line = raw.trim().replace(/\s+/g, ' ');
  const [cmd = '', ...rest] = line.toLowerCase().split(' '), arg = rest.join(' ');
  if (cmd === 'htop' || cmd === 'top') { if (term) { say('visitor@megh:~$ ' + line, 'cmd'); past.push(line); } htop(); return; }
  openTerminal();
  say('visitor@megh:~$ ' + line, 'cmd');
  if (!line) return;
  past.push(line);
  const mine = term;
  queue = queue.then(() => (term === mine ? exec(cmd, arg, line) : undefined)).catch(() => {});
  await queue;
}

async function exec(cmd: string, arg: string, line: string) {
  switch (cmd) {
    case 'help':
      say('ping      is the server alive?');
      say('htop      what is running in here');
      say('sudo      go on, try it');
      say('ls        what I have built');
      say('open      open zyphron, open writing ...');
      say('whoami    a hard question');
      say('uptime    how long you have been here');
      say('exit      close this');
      say('Tab finishes a word. Up brings back the last one.', 'dim');
      return;
    case 'ping': {
      const host = arg || 'megh';
      if (!/^(megh(\.tech)?|localhost)$/.test(host)) { say(`ping: ${host}: I only answer for megh.`); return; }
      say(`PING ${host}: 56 bytes of data.`);
      const times: number[] = [];
      const mine = term;
      for (let i = 1; i <= 4; i++) {
        if (term !== mine) return;
        ripple();
        const t0 = performance.now();
        let ok = true;
        try { await fetch(`/favicon.svg?ping=${i}-${Math.round(t0)}`, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(3000) }); } catch { ok = false; }
        const ms = performance.now() - t0;
        if (ok) { times.push(ms); say(`64 bytes from ${host}: seq=${i} time=${ms.toFixed(1)} ms`); } else say(`seq=${i} no answer. Is your internet on?`, 'bad');
        await wait(780);
      }
      say(`4 sent, ${times.length} received, ${Math.round((1 - times.length / 4) * 100)}% lost.${times.length ? ` Average ${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)} ms.` : ''}`, times.length ? 'good' : 'bad');
      if (times.length) say('Those are real numbers, by the way.', 'dim');
      return;
    }
    case 'sudo':
      if (!arg) { denied(); say('visitor is not in the sudoers file. This incident will be reported.', 'bad'); say('Maybe ask for something specific? sudo hire megh, for example.', 'dim'); return; }
      if (/^(hire|get|call|email)( megh)?$/.test(arg)) { confetti(); say('Permission granted. Best decision of the day.', 'good'); say('Taking you to the contact form ...', 'dim'); await wait(reduced() ? 900 : 2300); go('/#contact'); return; }
      if (/^rm\b/.test(arg)) { await collapse(say); return; }
      if (/^make me a sandwich$/.test(arg)) { say('Okay.'); return; }
      if (/^htop$/.test(arg)) { htop(); return; }
      if (/^(reboot|shutdown)/.test(arg)) { say('And lose all this uptime? No.'); return; }
      denied(); say(`sudo: ${arg}: not for visitors. This incident will be reported.`, 'bad');
      return;
    case 'rm': say('rm: permission denied. People usually add sudo at this point.', 'bad'); return;
    case 'make': say(arg === 'me a sandwich' ? 'What? Make it yourself.' : 'make: nothing to be done.'); return;
    case 'ls': say('zyphron  healthtrack  floor  trikal  writing  about'); say('Use open and a name.', 'dim'); return;
    case 'open': case 'cd': {
      const to = PAGES[arg.replace(/\.eth$|\/$/g, '')] ?? (arg ? '' : '/');
      if (!to) { say(`${cmd}: ${arg}: nothing here by that name. Try ls.`, 'bad'); return; }
      say('Opening ...', 'dim'); await wait(350); go(to); return;
    }
    case 'whoami': say('visitor. But you found a terminal on a portfolio, so probably an engineer.'); return;
    case 'uptime': say(`You have been here ${clock()}. Load average: one coffee.`); return;
    case 'monsoon': case 'weather': say('Look up.'); monsoon(); return;
    case 'clear': term?.out.replaceChildren(); return;
    case 'exit': case 'quit': case 'logout': say('Bye.'); await wait(300); term?.close(); return;
    case 'vim': case 'vi': case 'nano': case 'emacs': say('You are in vim now. Just kidding, you can leave.'); return;
    case ':q': case ':q!': case ':wq': say('You were never in vim. But well done.'); return;
    case 'git': say(arg === 'blame' ? 'It was the formatter. I fixed it.' : 'Everything is committed. I hope.'); return;
    case 'kubectl': say('No resources found. Zyphron does not need them.'); return;
    case 'coffee': say("418: I'm a teapot.", 'bad'); return;
    case 'hi': case 'hello': case 'hey': say('Hello! You can also type to me on the big keyboard at the bottom of the home page.'); return;
    default: say(`${line.split(' ')[0]}: command not found. Try help.`, 'bad');
  }
}
function go(to: string) {
  const [path, hash] = to.split('#');
  term?.close();
  if (hash && location.pathname === path) document.getElementById(hash)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  else navigate(to);
}
