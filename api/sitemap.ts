import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchAllArticles, SITE_URL } from './_lib/heycatch.js';
import { getActiveTopics } from './_lib/blogTopics.js';
import { BLOG_AUTHORS, resolveArticleAuthor } from './_lib/blogAuthor.js';
import { SITE_LASTMOD } from './_lib/siteMeta.js';

function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrlEntry(loc: string, lastmod?: string): string {
  const cleanMod = (lastmod || '').trim();
  if (cleanMod) {
    return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(cleanMod)}</lastmod>\n  </url>`;
  }
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n  </url>`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const { articles } = await fetchAllArticles();

  const entries: string[] = [];

  // Homepage, category pages, comparisons, and trust/policy pages with honest build-time git lastmod
  entries.push(buildUrlEntry(`${SITE_URL}/`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/virtual-staging-software`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/sky-and-lawn-retouching`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/declutter-and-item-removal`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/day-to-dusk-twilight`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/vs`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/vs/boxbrownie`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/vs/virtual-staging-ai`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/user-guide`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/about`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/mls-compliance`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/privacy`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/refund-policy`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/terms`, SITE_LASTMOD));
  entries.push(buildUrlEntry(`${SITE_URL}/contact`, SITE_LASTMOD));

  // Blog index (lastmod = newest article's updated date, or homepage lastmod if empty)
  const newestBlogMod = articles.reduce<string>((latest, a) => {
    const candidate = (a.updated || a.published || '').trim();
    if (!candidate) return latest;
    return !latest || candidate > latest ? candidate : latest;
  }, '');
  entries.push(buildUrlEntry(`${SITE_URL}/blog`, newestBlogMod || SITE_LASTMOD));

  // Active topic hub pages (only topics with at least one published article)
  const activeTopics = getActiveTopics(articles);
  for (const { topic, latestMod } of activeTopics) {
    const loc = `${SITE_URL}/blog/topic/${encodeURIComponent(topic.slug)}`;
    entries.push(buildUrlEntry(loc, latestMod || newestBlogMod || SITE_LASTMOD));
  }

  // Active author profile pages (only authors with at least one published article)
  for (const author of BLOG_AUTHORS) {
    const authored = articles.filter((a) => resolveArticleAuthor(a).slug === author.slug);
    if (authored.length === 0) continue;
    const authorMod = authored.reduce<string>((latest, a) => {
      const candidate = (a.updated || a.published || '').trim();
      if (!candidate) return latest;
      return !latest || candidate > latest ? candidate : latest;
    }, '');
    entries.push(buildUrlEntry(author.url, authorMod || newestBlogMod || SITE_LASTMOD));
  }

  // Every published article (all pages fetched via offset += 50)
  for (const article of articles) {
    if (!article.slug) continue;
    const loc = `${SITE_URL}/blog/${encodeURIComponent(article.slug)}`;
    const lastmod = (article.updated || article.published || '').trim();
    entries.push(buildUrlEntry(loc, lastmod));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=60');
  return res.status(200).send(xml);
}
