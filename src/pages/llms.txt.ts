import { getCollection } from 'astro:content';
import { llms } from '../data/seo';
export async function GET() {
  const posts = await getCollection('writing');
  return new Response(llms(posts.map((p) => ({ id: p.id, title: p.data.title, description: p.data.description }))), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
