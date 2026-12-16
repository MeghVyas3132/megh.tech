export const email = 'megh.vyas@yahoo.com';

export const socials = [
  { label: 'GitHub', href: 'https://github.com/MeghVyas3132' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/meghvyas3132' },
  { label: 'X', href: 'https://x.com/MeghVyas3132' },
  { label: 'Instagram', href: 'https://instagram.com/megh.3132' },
];



export type Step = { k: string; t: string };
export type Fact = { n: string; l: string };
export type Project = {
  slug: string; name: string; tag: string; year: string; color: string; alt: string;
  body: string; stack: string[]; intro: string;
  how: Step[]; facts: Fact[]; decisions: Step[]; next?: string;
  links: { label: string; href: string }[];
};

// Facts come from each repository's README. Plates are drawn in ink with one colour each.
export const projects: Project[] = [
];




// Accordion cards, keyed by post id (file name without the number prefix).
export const cards: Record<string, { quote: string; name: string; pr: string; ini: string; merged: string }> = {
};
