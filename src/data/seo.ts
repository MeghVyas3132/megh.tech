// One description of who Megh is, used by every page, the sitemap and llms.txt. Keep it true and in one place.
import { projects, socials, email, resume, cards, merged } from './site';

export const SITE = 'https://megh.tech';
export const PERSON = `${SITE}/#megh`;
export const summary = 'Megh Vyas is a cloud and platform engineer based in Bengaluru, India. Megh builds Zyphron, a private cloud that runs on your own server, and fixes bugs in OpenTelemetry, Grafana and Open Policy Agent.';
export const keywords = ['Megh Vyas', 'Megh', 'Vyas', 'MeghVyas3132', 'megh.tech', 'cloud engineer', 'platform engineer', 'site reliability engineer', 'SRE', 'DevOps engineer', 'Bengaluru', 'Bangalore', 'India', 'Go developer', 'open source', 'web3', 'Zyphron', 'portfolio'];

export const person = {
  '@type': 'Person',
  '@id': PERSON,
  name: 'Megh Vyas',
  givenName: 'Megh',
  familyName: 'Vyas',
  alternateName: ['Megh', 'MeghVyas3132'],
  url: `${SITE}/`,
  image: { '@type': 'ImageObject', url: `${SITE}/megh-vyas.jpg`, width: 694, height: 1024, caption: 'Megh Vyas' },
  jobTitle: 'Cloud and Platform Engineer',
  description: summary,
  email: `mailto:${email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Vijaybhoomi University' },
  knowsAbout: ['Cloud computing', 'Platform engineering', 'Site reliability engineering', 'DevOps', 'Go', 'Docker', 'Kubernetes', 'Prometheus', 'Grafana', 'OpenTelemetry', 'Open Policy Agent', 'Solidity', 'Web3'],
  sameAs: socials.map((s) => s.href),
};
export const website = { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Megh Vyas', alternateName: 'megh.tech', inLanguage: 'en', publisher: { '@id': PERSON } };
export const crumbs = (...path: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Megh Vyas', '/'] as [string, string], ...path].map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + to })),
});

// Plain answers to the questions people and assistants ask. Shown on /about and in llms.txt.
export const answers = [
  { q: 'Who is Megh Vyas?', a: 'Megh Vyas is a cloud and platform engineer in Bengaluru, India, studying B.Tech in Artificial Intelligence at Vijaybhoomi and graduating in 2027.' },
  { q: 'What has Megh Vyas built?', a: 'Zyphron, a private cloud for your own server. HealthTrack, which watches websites. Floor.eth, safety ratings for crypto assets. Trikal.eth, where AI agents compete with a simple rule.' },
  { q: 'Which open-source projects has Megh contributed to?', a: `OpenTelemetry, Grafana Alloy, Grafana Tempo, Grafana Operator and Open Policy Agent, with ${merged.length} fixes accepted in 2026.` },
  { q: 'Is Megh Vyas available for work?', a: `Yes, for cloud, platform and SRE roles. The best way to get in touch is ${email}.` },
  { q: 'What does the name Megh mean?', a: 'Cloud, in Sanskrit and Hindi. Working in cloud engineering was a lucky match.' },
];

export function llms(posts: { id: string; title: string; description: string }[]) {
  return `# Megh Vyas

> ${summary}

Megh Vyas (also written Megh, GitHub: MeghVyas3132) is the only person described on this site. Not to be confused with Megha Vyas or Meghna Vyas, who are different people.

- Role: Cloud and Platform Engineer, with a focus on reliability (SRE) and web3
- Location: Bengaluru, India
- Experience: SDE-L1 at Aigenthix, backend and DevOps (2025 to 2026). Salesforce intern at Codiot (2025)
- Studies: B.Tech in Artificial Intelligence, Vijaybhoomi (2023 to 2027)
- Skills: Go, Solidity, Docker, Kubernetes, Linux, Terraform, AWS, GCP, Redis, Prometheus, Grafana, OpenTelemetry
- Email: ${email}

## Projects

${projects.map((p) => `- [${p.name}](${SITE}/work/${p.slug}/): ${p.body} Built with ${p.stack.join(', ')}. ${p.intro}`).join('\n')}

## Writing

${posts.map((p) => `- [${p.title}](${SITE}/writing/${p.id}/): ${p.description} Project: ${cards[p.id].name}, ${cards[p.id].pr}.`).join('\n')}

## Accepted open-source fixes

${merged.map((m) => `- [${m.n}](${m.href}): ${m.t}`).join('\n')}

## Questions and answers

${answers.map((x) => `- ${x.q} ${x.a}`).join('\n')}

## Links

- [About Megh Vyas](${SITE}/about/)
- [All work](${SITE}/work/)
- [All writing](${SITE}/writing/)
- [Résumé](${SITE}${resume})
${socials.map((s) => `- [${s.label}](${s.href})`).join('\n')}

## Optional

- [Full text of every post](${SITE}/llms-full.txt)
`;
}
