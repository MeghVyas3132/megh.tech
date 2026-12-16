// Megh means cloud. One pixel map, used for the logo, the tab icon, the console and the monsoon.
export const CLOUD = [
  '........ooo........',
  '.......olllo.......',
  '......ollgglo......',
  '...ooollgggglooo...',
  '..ollogggggggollo..',
  '.ollgggggggggglglo.',
  'ollgggggggggggggglo',
  'ogdggdggdggdggdggdo',
  '.odddddddddddddddo.',
  '..ooooooooooooooo..',
];
export const INKS: Record<string, string> = { o: '#1d1c1a', g: '#dfa83a', l: '#f2cf78', d: '#bd8527' };
export const pixels = CLOUD.flatMap((row, y) => [...row].flatMap((k, x) => (k === '.' ? [] : [{ x, y, c: INKS[k] }])));
