import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchAllArticles, fetchArticleBySlug } from './_lib/heycatch.js';
import { getActiveTopics, selectRelatedArticles } from './_lib/blogTopics.js';
import { getAuthorBySlug, resolveArticleAuthor } from './_lib/blogAuthor.js';
import {
  renderBlogAuthorPage,
  renderBlogIndexPage,
  renderBlogNotFoundPage,
  renderBlogPostPage,
  renderBlogTopicPage,
} from './_lib/blogRenderer.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const rawAuthor = Array.isArray(req.query.author) ? req.query.author[0] : req.query.author;
  const authorSlug = typeof rawAuthor === 'string' ? rawAuthor.trim().toLowerCase() : '';

  const rawTopic = Array.isArray(req.query.topic) ? req.query.topic[0] : req.query.topic;
  const topicSlug = typeof rawTopic === 'string' ? rawTopic.trim().toLowerCase() : '';

  const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : req.query.slug;
  const slug = typeof rawSlug === 'string' ? rawSlug.trim() : '';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (authorSlug) {
    const author = getAuthorBySlug(authorSlug);
    const { articles } = await fetchAllArticles();
    const activeTopics = getActiveTopics(articles);
    if (!author) {
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
      return res.status(404).send(renderBlogNotFoundPage(activeTopics));
    }
    const authorArticles = articles.filter((a) => resolveArticleAuthor(a).slug === author.slug);
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).send(renderBlogAuthorPage(author, authorArticles, activeTopics));
  }

  if (topicSlug) {
    const { articles } = await fetchAllArticles();
    const activeTopics = getActiveTopics(articles);
    const matched = activeTopics.find((entry) => entry.topic.slug === topicSlug);
    if (!matched) {
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
      return res.status(404).send(renderBlogNotFoundPage(activeTopics));
    }
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).send(renderBlogTopicPage(matched.topic, matched.articles, activeTopics));
  }

  if (!slug) {
    const { articles } = await fetchAllArticles();
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).send(renderBlogIndexPage(articles));
  }

  const [result, listResult] = await Promise.all([
    fetchArticleBySlug(slug),
    fetchAllArticles(),
  ]);
  const activeTopics = getActiveTopics(listResult.articles);

  if (result.status === 'ok') {
    const relatedArticles = selectRelatedArticles(result.article, listResult.articles, 5);
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).send(renderBlogPostPage(result.article, relatedArticles, activeTopics));
  }

  if (result.status === 'not_found') {
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
    return res.status(404).send(renderBlogNotFoundPage(activeTopics));
  }

  // Transient upstream error or revoked key: never crash, return empty blog state cleanly.
  res.setHeader('Cache-Control', 'public, s-maxage=60');
  return res.status(200).send(renderBlogIndexPage(listResult.articles));
}
