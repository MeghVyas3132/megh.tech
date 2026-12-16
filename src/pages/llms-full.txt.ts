import { getCollection } from 'astro:content';
import { llms, SITE } from '../data/seo';
import { projects } from '../data/site';
export async function GET() {
  const posts = await getCollection('writing');
  const work = projects.map((p) => `# ${p.name}\n\nSource: ${SITE}/work/${p.slug}/\n\n${p.intro}\n\n${[...p.how, ...p.decisions].map((s) => `- ${s.k}: ${s.t}`).join('\n')}${p.next ? `\n\n${p.next}` : ''}`);
  const text = posts.map((p) => `# ${p.data.title}\n\nBy Megh Vyas. Source: ${SITE}/writing/${p.id}/\n\n${p.body?.trim()}`);
  const head = llms(posts.map((p) => ({ id: p.id, title: p.data.title, description: p.data.description })));
  return new Response([head, ...work, ...text].join('\n\n---\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
