// Small watcher for the hidden things. The fun itself is only downloaded when someone finds it.
import { reduced } from './rift';

const root = document.documentElement;
const load = () => import('./eggs-fun');
export const runCommand = (line: string) => load().then((m) => m.command(line));
// What counts as a command when typed into the footer message box.
export const isCommand = (t: string) => /^(sudo(\s.+)?|ping(\s\S+)?|htop|help|ls|whoami|uptime|monsoon)$/i.test(t);

const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');
const WORDS = ['sudo', 'ping', 'htop'];
let k = 0, typed = '';

addEventListener('keydown', (e) => {
  if (root.classList.contains('pre') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

  k = key === KONAMI[k] ? k + 1 : key === 'ArrowUp' ? (k === 2 ? 2 : 1) : 0;
  if (k > 8) { e.preventDefault(); e.stopImmediatePropagation(); }
  if (k === KONAMI.length) { k = 0; typed = ''; load().then((m) => m.monsoon()); return; }

  const t = e.target as HTMLElement;
  if (t.closest?.('input, textarea, [contenteditable]')) { typed = ''; return; }
  if (key === '`') { e.preventDefault(); load().then((m) => m.openTerminal()); return; }
  if (!/^[a-z]$/.test(key)) { if (key.length === 1 || key === 'Enter') typed = ''; return; }
  typed = (typed + key).slice(-4);
  if (WORDS.includes(typed)) { e.preventDefault(); e.stopImmediatePropagation(); const w = typed; typed = ''; runCommand(w); }
}, true);


