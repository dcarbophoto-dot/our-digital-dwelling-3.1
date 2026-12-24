import { HeyCatchArticleSummary, SITE_URL } from './heycatch.js';

export interface BlogAuthor {
  slug: string;
  name: string;
  url: string;
  bio: string;
  jobTitle?: string;
  sameAs?: string[];
}

export const DEFAULT_BLOG_AUTHOR: BlogAuthor = {
  slug: 'dennis-m-carbo',
  name: 'Dennis M. Carbo',
  url: `${SITE_URL}/author/dennis-m-carbo`,
  jobTitle: 'Founder',
  bio: 'Founder of Our Digital Dwelling Inc. Builds practical virtual staging and real estate photo editing tools for agents and writes guides on listing photography and MLS compliance.',
  // Optional: fill in personal profile URLs (e.g. LinkedIn, Instagram, YouTube) in sameAs when ready.
};

export const BLOG_AUTHORS: readonly BlogAuthor[] = [DEFAULT_BLOG_AUTHOR];

const GENERIC_AUTHOR_NAMES = new Set([
  'the team',
  'team',
  'admin',
  'staff',
  'editorial',
  'editorial team',
  'our digital dwelling',
  'our digital dwelling team',
]);

function slugifyAuthorName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAuthorBySlug(slug: string): BlogAuthor | undefined {
  const clean = slug.trim().toLowerCase();
  return BLOG_AUTHORS.find((author) => author.slug === clean);
}

export function resolveArticleAuthor(
  article: HeyCatchArticleSummary & { author?: string; author_name?: string }
): BlogAuthor {
  const rawName = (article.author_name || article.author || '').trim();
  if (rawName && !GENERIC_AUTHOR_NAMES.has(rawName.toLowerCase())) {
    const slug = slugifyAuthorName(rawName);
    const known = getAuthorBySlug(slug);
    if (known) return known;
  }
  return DEFAULT_BLOG_AUTHOR;
}
