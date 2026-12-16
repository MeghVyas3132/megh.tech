// Writes the crossword in when it scrolls into view; a clue lights its word and a word lights its clue.
function setup() {
  const cw = document.querySelector<HTMLElement>('[data-cw]');
  if (!cw) return;
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { cw.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 }).observe(cw);
  const cells = [...cw.querySelectorAll<HTMLElement>('[data-in]')];
  const clues = [...cw.querySelectorAll<HTMLElement>('[data-w]')];
  const box = cw.querySelector('.clues')!;
  const pick = (ids: string[]) => {
    cells.forEach((c) => c.classList.toggle('hi', c.dataset.in!.split(' ').some((i) => ids.includes(i))));
    clues.forEach((c) => c.classList.toggle('hi', ids.includes(c.dataset.w!)));
    box.classList.toggle('pick', ids.length > 0);
  };
  cw.addEventListener('pointerover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-w],[data-in]');
    pick(t ? (t.dataset.w ?? t.dataset.in!.split(' ')[0]).split(' ') : []);
  });
  cw.addEventListener('pointerleave', () => pick([]));
}
document.addEventListener('astro:page-load', setup);
