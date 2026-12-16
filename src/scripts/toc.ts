// Marks the section being read in a story's contents list.
let io: IntersectionObserver | null = null;
document.addEventListener('astro:page-load', () => {
  io?.disconnect();
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')];
  if (!links.length) return;
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!).filter(Boolean);
  const mark = () => {
    let k = -1;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.35) k = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === k));
  };
  io = new IntersectionObserver(mark, { rootMargin: '99999px 0px -65% 0px' });
  heads.forEach((h) => io!.observe(h));
  mark();
});
