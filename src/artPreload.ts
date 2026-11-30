import { ART_PROJECTS, type ArtImage } from './data/art';

/* Gets art images into the browser cache before they're needed, so opening the gallery or a project feels instant. */

/** Variant of an art image by width: 640 px (`xs`) for thumbnails, 1280 px (`sm`) for large tiles. */
export const sized = (src: string, w: number, size: 'xs' | 'sm') =>
  w > (size === 'xs' ? 640 : 1280) ? src.replace('.webp', `-${size}.webp`) : src;
/**
 * The one version a project tile uses, picked by screen width rather than left to `srcset`,
 * so the copy fetched ahead of time is exactly the one the tile asks for.
 */
export const thumbSrc = (im: ArtImage) =>
  sized(im.src, im.w, typeof window !== 'undefined' && window.innerWidth < 700 ? 'xs' : 'sm');

const started = new Set<string>();
const queue: string[] = [];
let busy = 0;

function pump() {
  while (busy < 4 && queue.length) {
    const src = queue.shift()!;
    busy++;
    const img = new Image();
    img.decoding = 'async';
    img.onload = img.onerror = () => { busy--; pump(); };
    img.src = src;
  }
}

/** Queue images for download; `urgent` jumps the line (hover, tap). */
export function warm(srcs: string[], urgent = false) {
  const fresh = srcs.filter(s => !started.has(s));
  fresh.forEach(s => started.add(s));
  if (urgent) queue.unshift(...fresh); else queue.push(...fresh);
  pump();
}

const idle = (fn: () => void) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 300); // Safari
};

/** Just the gallery covers: cheap enough to fetch from the home page once it's idle. */
export function warmCovers() {
  idle(() => warm(ART_PROJECTS.map(p => sized(p.cover, 1280, 'xs'))));
}

/** Covers first, then the opening rows of every project, without competing with the page itself. */
export function warmGallery() {
  idle(() => {
    warm(ART_PROJECTS.map(p => sized(p.cover, 1280, 'xs')));
    idle(() => ART_PROJECTS.forEach(p => warmProject(p.slug)));
  });
}

/** The thumbnails a project opens with. */
export function warmProject(slug: string, urgent = false) {
  const p = ART_PROJECTS.find(x => x.slug === slug);
  if (p) warm(p.images.slice(0, 8).map(thumbSrc), urgent);
}
