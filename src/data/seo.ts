// One description of who Megh is, used by every page, the sitemap and llms.txt. Keep it true and in one place.
import { projects, socials, email, cards, merged } from './site';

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
  knowsAbout: ['Cloud computing', 'Platform engineering', 'Site reliability engineering', 'DevOps', 'Go', 'Python', 'Docker', 'Kubernetes', 'Prometheus', 'Grafana', 'OpenTelemetry', 'Open Policy Agent', 'Solidity', 'Web3'],
  sameAs: socials.map((s) => s.href),
};
export const website = { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Megh Vyas', alternateName: 'megh.tech', inLanguage: 'en', publisher: { '@id': PERSON } };
export const crumbs = (...path: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Megh Vyas', '/'] as [string, string], ...path].map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + to })),
});


