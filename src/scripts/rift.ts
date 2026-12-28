// Pixel rift page transition. One canvas, no libraries.
// Cover: ink pixels grow outwards from a jagged seam. Reveal: the seam opens first and the page shows through.
const S = 18; // cell size in CSS px
const COVER = 1300;
const REVEAL = 1800;
const GROW = 0.38; // share of the run each pixel takes to grow or shrink
const INK = '#1d1c1a';

type Cell = { x: number; y: number; t: number };
let cv: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let cells: Cell[] = [];
let covered = false;
let runId = 0;

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (x: number) => x * x * (3 - 2 * x);
const inOut = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;

function build() {
  cv = document.getElementById('rift') as HTMLCanvasElement | null;
  if (!cv) return false;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = innerWidth, h = innerHeight;
  cv.width = Math.ceil(w * dpr);
  cv.height = Math.ceil(h * dpr);
  ctx = cv.getContext('2d');
  if (!ctx) return false;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = Math.ceil(w / S), rows = Math.ceil(h / S);
  // jagged seam: a random walk down the middle of the screen
  let sx = cols / 2;
  const seam: number[] = [];
  for (let r = 0; r < rows; r++) { sx += (Math.random() - 0.5) * 2.2; seam.push(sx); }
  const far = Math.max(cols / 2 + 6, 1);
  cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = Math.abs(c - seam[r]) / far;
      cells.push({ x: c * S, y: r * S, t: Math.min(1, d * 0.84 + Math.random() * 0.16) });
    }
  }
  return true;
}

// size(local) maps a pixel's own 0..1 progress to how much of its cell is inked.
function run(ms: number, size: (local: number) => number) {
  const id = ++runId;
  const c = ctx!;
  return new Promise<void>((done) => {
    const t0 = performance.now();
    const tick = (now: number) => {
      if (id !== runId) return done();
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      const front = inOut(p) * (1 + GROW);
      c.clearRect(0, 0, innerWidth, innerHeight);
      c.fillStyle = INK;
      for (const k of cells) {
        const s = size(smooth(Math.min(1, Math.max(0, (front - k.t) / GROW)))) * S;
        if (s < 0.4) continue;
        const o = (S - s) / 2;
        c.fillRect(k.x + o, k.y + o, s, s);
      }
      if (p < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
}

function cover() {
  if (!build()) return Promise.resolve();
  covered = true;
  return run(COVER, (l) => l);
}

function reveal(ms = REVEAL) {
  if (!covered || !ctx) return Promise.resolve();
  covered = false;
  const done = run(ms, (l) => 1 - l);
  const id = runId;
  // Give the full-screen canvas back when it is not in use.
  return done.then(() => { if (id === runId && cv) cv.width = cv.height = 0; });
}

// Used by the preloader, which is already solid ink: fill the canvas, then tear it open.
export function openFromInk(onFilled: () => void) {
  if (!build() || !ctx) { onFilled(); return Promise.resolve(); }
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  covered = true;
  onFilled();
  return reveal(900);
}

document.addEventListener('astro:before-preparation', (ev: any) => {
  if (reduced()) return;
  const load = ev.loader;
  ev.loader = async () => { await Promise.all([cover(), load()]); };
});
document.addEventListener('astro:after-swap', () => { document.documentElement.classList.add('js'); reveal(); });
