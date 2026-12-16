// Fade sections up once as they enter the viewport.

let io: IntersectionObserver | null = null;
function watch() {
  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io?.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io!.observe(el));
}
document.addEventListener('astro:page-load', watch);
