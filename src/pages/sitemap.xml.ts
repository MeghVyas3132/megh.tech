import { getCollection } from 'astro:content';
import { SITE } from '../data/seo';
import { cards, projects } from '../data/site';
export async function GET() {
  const posts = await getCollection('writing');
  const newest = posts.map((p) => cards[p.id].merged).sort().at(-1);
  const urls: { to: string; mod?: string; img?: string }[] = [
    { to: '/', img: '/megh-vyas.jpg' }, { to: '/about/', img: '/art/me-side.webp' }, { to: '/work/' }, { to: '/writing/', mod: newest },
    ...projects.map((p) => ({ to: `/work/${p.slug}/` })),
    ...posts.map((p) => ({ to: `/writing/${p.id}/`, mod: cards[p.id].merged })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map((u) => `  <url><loc>${SITE}${u.to}</loc>${u.mod ? `<lastmod>${u.mod}</lastmod>` : ''}${u.img ? `<image:image><image:loc>${SITE}${u.img}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
