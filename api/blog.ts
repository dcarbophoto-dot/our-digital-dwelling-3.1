import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchAllArticles, fetchArticleBySlug } from './_lib/heycatch.js';
import {
  renderBlogIndexPage,
  renderBlogNotFoundPage,
  renderBlogPostPage,
} from './_lib/blogRenderer.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : req.query.slug;
  const slug = typeof rawSlug === 'string' ? rawSlug.trim() : '';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (!slug) {
    const { articles } = await fetchAllArticles();
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).send(renderBlogIndexPage(articles));
  }

  const result = await fetchArticleBySlug(slug);

  if (result.status === 'ok') {
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).send(renderBlogPostPage(result.article));
  }

  if (result.status === 'not_found') {
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
    return res.status(404).send(renderBlogNotFoundPage());
  }

  // Transient upstream error or revoked key: never crash, return empty blog state cleanly.
  res.setHeader('Cache-Control', 'public, s-maxage=60');
  return res.status(200).send(renderBlogIndexPage([]));
}
