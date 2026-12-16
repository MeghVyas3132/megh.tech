# megh.tech

My portfolio and blog, set like a printed newspaper. Live at [megh.tech](https://megh.tech).

**Megh** *(n.)* cloud. Also an engineer.

## What is inside

- **Paper and ink.** A scanned paper tile, two typefaces and very few colours.
- **Drawings that move.** Each project has an animated SVG that shows how it really works.
- **A crossword** for skills, and **a working keyboard** for the contact form.
- **The rift.** Pages change through a pixel tear drawn on one canvas.
- **Easter eggs.** Open the console, or type `ping`, `htop` or `sudo` on any page. The old cheat code works too.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

Needs Node 22.23 or newer.

## Where things live

| Path | What |
|---|---|
| `src/data/site.ts` | Projects, experience, links |
| `src/data/seo.ts` | Who I am, for search engines and AI assistants |
| `src/content/writing` | Blog posts in Markdown |
| `src/components/plates` | The animated project drawings |
| `src/scripts` | Rift, preloader, keyboard, smooth scroll, easter eggs |

Built with [Astro](https://astro.build). The only runtime library is [Lenis](https://github.com/darkroomengineering/lenis), for smooth scrolling.

The words, photos and drawings are mine. Please do not reuse them.
