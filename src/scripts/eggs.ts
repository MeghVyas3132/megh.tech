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

// The logo falls apart when clicked, just as the rift takes over.
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.('.brand');
  if (!a || reduced() || e.metaKey || e.ctrlKey) return;
  a.querySelectorAll<SVGRectElement>('.puff rect').forEach((r) => {
    const x = r.x.baseVal.value - 8, y = r.y.baseVal.value - 5;
    r.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.55 }, { transform: `translate(${x * (0.8 + Math.random())}px, ${y * Math.random() + 4 + Math.random() * 7}px)`, opacity: 0 }],
      { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }).finished.then((an) => setTimeout(() => an.cancel(), 900)).catch(() => {});
  });
});

// Hello to whoever opens the dev console.
const gold = 'color:#b5832a;font:700 13px/1.15 ui-monospace,Menlo,monospace';
const text = 'color:inherit;font:15px/1.6 Georgia,serif';
const code = 'color:#a5506a;font:700 14px/1.6 ui-monospace,Menlo,monospace';
console.log(`%c
          ▄▄████▄▄
   ▄▄▄▄  ██████████
 ▄██████████████████▄▄▄
 ███████████████████████
 ███████████████████████
  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
     ╷   ╷  ╷   ╷  ╷
%cMegh (n.) cloud. Also an engineer.
%cYou opened the console, so we will get along.

%cping   %cis the server alive?
%chtop   %cwhat is running in here
%csudo   %cgo on, try it

%cType one right here, no brackets needed. Or press %c\`%c on the page for a real prompt.
There is also an old cheat code with arrows. It brings the weather.`,
  gold, text + ';font-weight:700', text, code, text, code, text, code, text, text, code, text);

const REPLY: Record<string, string> = { ping: 'Look at the page.', htop: 'Opened on the page. Press q to quit.', sudo: 'Nice try. Look at the page.' };
for (const w of WORDS) {
  if (w in window) continue;
  Object.defineProperty(window, w, { configurable: true, enumerable: false, get() { runCommand(w); return REPLY[w]; } });
}
