/**
 * Prefix a site-internal path ("/about", "/images/x.png") with the configured base path,
 * so the site works both at a domain root and under a subpath (e.g. GitHub Pages project sites).
 * External URLs, anchors and mailto/tel links are returned unchanged.
 */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path: string) => (path.startsWith('/') && !path.startsWith('//') ? base + path : path);

/** The current path with the base path removed, for active-link highlighting. */
export const stripBase = (path: string) => (base && path.startsWith(base) ? path.slice(base.length) : path) || '/';
