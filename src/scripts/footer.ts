// Footer keyboard: types a hello by itself, then hands over to the visitor.
import { isCommand, runCommand } from './eggs';
import { reduced } from './rift';

const HELLOS = ['hi megh', 'i have a role for you', 'can you look at my server', 'lets build something'];
let off = () => {};

function setup() {
  off();
  const foot = document.querySelector<HTMLElement>('[data-foot]');
  if (!foot) return;
  const form = foot.querySelector('form')!;
  const input = foot.querySelector('input')!;
  const board = foot.querySelector<HTMLElement>('.board')!;
  const keys = new Map([...board.querySelectorAll<HTMLElement>('[data-key]')].map((k) => [k.dataset.key!, k]));
  const hint = input.placeholder;
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let seen = false, used = false, demo = 0;

  const press = (k: string, ms = 130) => {
    const el = keys.get(k);
    if (!el) return;
    el.classList.add('down');
    setTimeout(() => el.classList.remove('down'), ms);
  };
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const takeOver = () => { if (!used) { used = true; demo++; input.placeholder = hint; } };

  async function play() {
    const id = ++demo;
    const live = () => id === demo && seen && !used;
    await wait(1500);
    foot!.classList.add('ready');
    for (let n = 0; live(); n = (n + 1) % HELLOS.length) {
      const t = HELLOS[n];
      for (let i = 1; i <= t.length && live(); i++) {
        press(t[i - 1]);
        input.placeholder = t.slice(0, i);
        await wait(t[i - 1] === ' ' ? 190 : 100 + Math.random() * 70);
      }
      await wait(1700);
      for (let i = t.length - 1; i > 0 && live(); i--) { press('back', 40); input.placeholder = t.slice(0, i); await wait(34); }
      if (live()) { input.placeholder = ' '; await wait(350); }
    }
  }

  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (!seen) { demo++; return; }
    foot.classList.add('up');
    if (reduced()) foot.classList.add('ready'); else if (!used) play();
  }, { threshold: 0.4 });
  io.observe(board);

  // Typing anywhere while the keyboard is on screen goes into the message.
  addEventListener('keydown', (e) => {
    if (!seen || e.metaKey || e.ctrlKey || e.altKey) return;
    const a = document.activeElement;
    if (a !== input) {
      if ((a && a !== document.body) || !/^[a-z0-9]$/i.test(e.key)) return;
      input.focus({ preventScroll: true });
    }
    takeOver();
    press(e.key === 'Backspace' ? 'back' : e.key.toLowerCase());
  }, on);
  input.addEventListener('focus', takeOver, on);

  board.addEventListener('pointerdown', (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>('[data-key]')?.dataset.key;
    if (!k) return;
    e.preventDefault();
    takeOver();
    press(k);
    if (k === 'enter') form.requestSubmit();
    else if (k === 'back') input.value = input.value.slice(0, -1);
    else if (input.value.length < 300) input.value += k;
  }, on);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    if (isCommand(text)) { input.value = ''; input.blur(); runCommand(text); return; }
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent('Hello from megh.tech')}&body=${encodeURIComponent(text)}`;
  }, on);

  // Keys rise a little around the pointer.
  if (!reduced()) {
    let raf = 0;
    board.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const spots = [...keys.values()].map((k) => { const b = k.getBoundingClientRect(); return [k, b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY] as const; });
        for (const [k, x, y] of spots) k.style.setProperty('--h', Math.max(0, 1 - Math.hypot(x, y) / 190).toFixed(2));
      });
    }, on);
    board.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); keys.forEach((k) => k.style.setProperty('--h', '0')); }, on);
  }
  off = () => { seen = false; demo++; io.disconnect(); stop.abort(); };
}
document.addEventListener('astro:page-load', setup);
document.addEventListener('astro:before-swap', () => off());
