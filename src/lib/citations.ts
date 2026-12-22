import type { CollectionEntry } from 'astro:content';

export type Ref = CollectionEntry<'references'>['data'];
export type Format = { key: string; text: string };

const joinAuthors = (a: string[], last: string) =>
  a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} ${last} ${a[a.length - 1]}`;

export const apa = (r: Ref) =>
  `${joinAuthors(r.authors, '&')} (${r.year}). ${r.title}. ${r.venue}.${r.link ? ` ${r.link}` : ''}`;

export const harvard = (r: Ref) =>
  `${joinAuthors(r.authors, 'and')} ${r.year}, '${r.title}', ${r.venue}.${r.link ? ` Available at: ${r.link}` : ''}`;

/** All citation formats available for a publication, in the given order of preference. */
export function citationFormats(r: Ref, order = ['BibTeX', 'EndNote', 'Harvard', 'APA']): Format[] {
  const all: Record<string, string | undefined> = {
    BibTeX: r.bibtex?.trim(),
    EndNote: r.endnote?.trim(),
    Harvard: harvard(r),
    APA: apa(r),
  };
  return order.filter((k) => all[k]).map((k) => ({ key: k, text: all[k]! }));
}
