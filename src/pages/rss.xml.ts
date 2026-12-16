import { getCollection } from 'astro:content';
import { SITE } from '../data/seo';
import { cards } from '../data/site';
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export async function GET() {
  const posts = (await getCollection('writing')).sort((a, b) => cards[b.id].merged.localeCompare(cards[a.id].merged));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Megh Vyas, writing</title><link>${SITE}/writing/</link><description>Short stories about bugs fixed in open-source tools.</description><language>en</language><atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.map((p) => `<item><title>${esc(p.data.title)}</title><link>${SITE}/writing/${p.id}/</link><guid>${SITE}/writing/${p.id}/</guid><pubDate>${new Date(cards[p.id].merged).toUTCString()}</pubDate><description>${esc(p.data.description)}</description></item>`).join('\n')}\n</channel></rss>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
