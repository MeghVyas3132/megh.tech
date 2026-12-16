// Smooth scrolling for wheel and trackpad. Touch and reduced motion keep the browser's own scrolling.
import Lenis from 'lenis';
import { reduced } from './rift';

let lenis: Lenis | null = null;
const root = document.documentElement;

// Browsers drop to 30 frames a second to save battery. Smoothing feels like lag there, so leave scrolling alone.
function fullSpeed() {
  return new Promise<boolean>((done) => {
    const gaps: number[] = [];
    let last = 0;
    const tick = (now: number) => {
      if (last) gaps.push(now - last);
      last = now;
      if (gaps.length < 16) requestAnimationFrame(tick);
      else done(gaps.sort((a, b) => a - b)[8] < 24);
    };
    requestAnimationFrame(tick);
  });
}

const on = () => new Lenis({
  autoRaf: true,
  lerp: 0.14, // lower is softer, but trails further behind the hand
  wheelMultiplier: 0.75, // lower is slower
  prevent: () => root.classList.contains('pre'),
});

let turn = 0;
async function start() {
  const me = ++turn;
  lenis?.destroy();
  lenis = null;
  if (reduced()) return;
  // Keep checking: the cap comes and goes with the battery and the charger.
  while (me === turn) {
    const fast = document.hidden ? null : await fullSpeed();
    if (me !== turn) return;
    if (fast && !lenis) lenis = on();
    else if (fast === false && lenis && !lenis.isScrolling) { lenis.destroy(); lenis = null; }
    await new Promise((r) => setTimeout(r, fast === false && lenis ? 300 : 2500));
  }
}
document.addEventListener('astro:page-load', start);
// Let go before the page changes, so the new page starts at its own position.
document.addEventListener('astro:before-preparation', () => { turn++; lenis?.destroy(); lenis = null; });

// Links to a section of the current page glide there.
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.origin !== location.origin || a.pathname !== location.pathname || a.classList.contains('skip')) return;
  const to = document.getElementById(decodeURIComponent(a.hash.slice(1)));
  if (!to) return;
  e.preventDefault();
  e.stopPropagation();
  history.replaceState(history.state, '', a.hash);
  if (lenis) lenis.scrollTo(to, { offset: -12, duration: 1.4 });
  else to.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}, true);
