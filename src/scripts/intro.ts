// Preloader: types "megh vyas" on a small keyboard, then the rift opens onto the page.
// Plays once per browser tab. Any key, click or tap skips it.
import { openFromInk } from './rift';

const root = document.documentElement;
const el = document.getElementById('intro');
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function play() {
  if (!el || !root.classList.contains('pre')) return;
  const letters = [...el.querySelectorAll<HTMLElement>('[data-ch]')];
  const word = el.querySelector<HTMLElement>('.in-word')!;
  let skip = false;
  let skipNow = () => {};
  const skipped = new Promise<void>((r) => { skipNow = () => { skip = true; r(); }; });
  const pause = (ms: number) => (skip ? Promise.resolve() : Promise.race([wait(ms), skipped]));
  addEventListener('keydown', skipNow);
  addEventListener('pointerdown', skipNow);

  await Promise.race([document.fonts.load('800 60px "Noto Serif Display Variable"'), wait(900)]);
  await pause(350);
  for (const l of letters) {
    const key = el.querySelector<HTMLElement>(`[data-key="${l.dataset.ch}"]`);
    key?.classList.add('down');
    await pause(50);
    l.classList.add('on');
    await pause(85);
    key?.classList.remove('down');
    // People pause a little around the space bar.
    await pause(l.dataset.ch === ' ' ? 110 : 45 + Math.random() * 60);
  }
  await pause(420);
  word.classList.add('done');
  el.classList.add('out');
  await pause(260);

  removeEventListener('keydown', skipNow);
  removeEventListener('pointerdown', skipNow);
  try { sessionStorage.setItem('intro', '1'); } catch {}
  await openFromInk(() => root.classList.remove('pre'));
}
play();
