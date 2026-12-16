// Plates animate only while on screen. Under reduced motion they hold one finished frame.
// On a project page, the step being read lights the matching part of the plate.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let io: IntersectionObserver | null = null;
let stepIo: IntersectionObserver | null = null;

function setup() {
  io?.disconnect();
  stepIo?.disconnect();
  const plates = [...document.querySelectorAll<HTMLElement>('[data-plate]')];
  for (const pl of plates) {
    const svg = pl.querySelector('svg');
    if (!svg) continue;
    svg.pauseAnimations();
    if (reduce.matches) svg.setCurrentTime(9.5);
  }
  if (!reduce.matches) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const svg = e.target.querySelector('svg');
        if (!svg) continue;
        if (e.isIntersecting) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    }, { threshold: 0.1 });
    plates.forEach((p) => io!.observe(p));
  }

  const steps = document.querySelector<HTMLElement>('[data-steps]');
  const plate = steps && document.getElementById(steps.dataset.steps!);
  if (!steps || !plate) return;
  const items = [...steps.querySelectorAll<HTMLElement>('[data-i]')];
  const set = (i: string | null) => {
    if (i === null) plate.removeAttribute('data-step');
    else plate.dataset.step = i;
    items.forEach((li) => li.classList.toggle('on', li.dataset.i === i));
  };
  stepIo = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) set((e.target as HTMLElement).dataset.i!);
  }, { rootMargin: '-42% 0px -42% 0px' });
  items.forEach((li) => {
    stepIo!.observe(li);
    li.addEventListener('pointerenter', () => set(li.dataset.i!));
  });
}
document.addEventListener('astro:page-load', setup);
