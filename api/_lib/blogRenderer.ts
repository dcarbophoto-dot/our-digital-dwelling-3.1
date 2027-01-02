import sanitizeHtmlPkg from 'sanitize-html';
import { HeyCatchArticle, HeyCatchArticleSummary, SITE_URL } from './heycatch.js';
import {
  ActiveBlogTopic,
  BlogTopic,
  classifyArticleTopic,
  getActiveTopics,
} from './blogTopics.js';
import { BlogAuthor, resolveArticleAuthor } from './blogAuthor.js';
import {
  FOUNDER_PROFILE,
  getAbsoluteFounderPhotoUrl,
  getFounderSameAsUrls,
} from './founderProfile.js';
import { applySelfContainedCopyFixes } from './blogCopyFixes.js';

const sanitizeHtml: typeof sanitizeHtmlPkg =
  typeof sanitizeHtmlPkg === 'function'
    ? sanitizeHtmlPkg
    : ((sanitizeHtmlPkg as unknown as { default: typeof sanitizeHtmlPkg }).default ?? sanitizeHtmlPkg);

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur']);

const ORG_FOUNDER_IMAGE = getAbsoluteFounderPhotoUrl(SITE_URL);
const ORG_FOUNDER_SAME_AS = getFounderSameAsUrls();

const ORG_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Our Digital Dwelling',
  legalName: 'Our Digital Dwelling Inc.',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.svg`,
  founder: {
    '@type': 'Person',
    name: FOUNDER_PROFILE.name,
    jobTitle: FOUNDER_PROFILE.jobTitle,
    url: `${SITE_URL}${FOUNDER_PROFILE.authorPath}`,
    ...(ORG_FOUNDER_IMAGE ? { image: ORG_FOUNDER_IMAGE } : {}),
    ...(ORG_FOUNDER_SAME_AS.length > 0 ? { sameAs: ORG_FOUNDER_SAME_AS } : {}),
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'support@ourdigitaldwelling.com',
      availableLanguage: ['English'],
    },
  ],
  sameAs: [
    'https://instagram.com/ourdigitaldwelling',
    'https://facebook.com/ourdigitaldwelling',
    'https://www.youtube.com/@OurDigitalDwelling',
  ],
};

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeJsonLd(obj: Record<string, unknown>): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function sanitizeArticleHtml(rawHtml: string): string {
  return sanitizeHtml(rawHtml || '', {
    allowedTags: [
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'p',
      'br',
      'hr',
      'ul',
      'ol',
      'li',
      'table',
      'thead',
      'tbody',
      'tfoot',
      'tr',
      'th',
      'td',
      'caption',
      'blockquote',
      'pre',
      'code',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'a',
      'span',
      'div',
      'sup',
      'sub',
      'dl',
      'dt',
      'dd',
      'img',
      'figure',
      'figcaption',
    ],
    allowedAttributes: {
      h2: ['id'],
      h3: ['id'],
      h4: ['id'],
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || '';
        const isExternal = /^https?:\/\//i.test(href) && !href.startsWith(SITE_URL);
        if (isExternal) {
          return {
            tagName,
            attribs: {
              ...attribs,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
          };
        }
        return { tagName, attribs };
      },
    },
  });
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Extracts h2 headings with an `id` (excluding `id="faq"`) from already-sanitized HTML,
 * builds a Table of Contents block, and inserts it right after the Key takeaways list
 * (or at the top of the sanitized HTML if no Key takeaways section is present).
 */
export function injectTableOfContents(sanitizedHtml: string): string {
  const tocItems: Array<{ id: string; text: string }> = [];
  const h2Regex = /<h2\b[^>]*\bid=(?:"([^"]+)"|'([^']+)')[^>]*>([\s\S]*?)<\/h2>/gi;

  let match: RegExpExecArray | null;
  while ((match = h2Regex.exec(sanitizedHtml)) !== null) {
    const id = (match[1] || match[2] || '').trim();
    const text = stripTags(match[3] || '');
    if (!id || id.toLowerCase() === 'faq' || !text) continue;
    tocItems.push({ id, text });
  }

  if (tocItems.length === 0) {
    return sanitizedHtml;
  }

  const tocLinks = tocItems
    .map(
      (item) =>
        `<li><a href="#${escapeHtml(item.id)}">${item.text}</a></li>`
    )
    .join('\n      ');

  const tocHtml = `<nav class="blog-toc" aria-label="Table of contents">
    <h2>Table of contents</h2>
    <ol>
      ${tocLinks}
    </ol>
  </nav>`;

  const takeawaysRegex =
    /(<h2\b[^>]*>\s*Key takeaways\s*<\/h2>\s*(?:<ul\b[^>]*>[\s\S]*?<\/ul>|<ol\b[^>]*>[\s\S]*?<\/ol>))/i;

  if (takeawaysRegex.test(sanitizedHtml)) {
    return sanitizedHtml.replace(takeawaysRegex, `$1\n${tocHtml}`);
  }

  return `${tocHtml}\n${sanitizedHtml}`;
}

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

export function renderBreadcrumbs(items: BreadcrumbItem[]): string {
  const listItems = items
    .map((item, idx) => {
      const isLast = idx === items.length - 1;
      if (!isLast && item.href) {
        return `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.name)}</a></li>`;
      }
      return `<li aria-current="page">${escapeHtml(item.name)}</li>`;
    })
    .join('\n      ');

  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
    <ol>
      ${listItems}
    </ol>
  </nav>`;
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function renderArticleCards(
  articles: HeyCatchArticleSummary[],
  opts: { hideTopicBadge?: boolean } = {}
): string {
  if (articles.length === 0) {
    return `<p class="empty-state">No articles yet.</p>`;
  }

  return `<ul class="article-list">
      ${articles
        .map((article) => {
          const href = `/blog/${encodeURIComponent(article.slug)}`;
          const dateLabel = formatDate(article.published);
          const readLabel =
            typeof article.read_time === 'number' && article.read_time > 0
              ? `${article.read_time} min read`
              : '';
          const topic = classifyArticleTopic(article);
          const topicHref = `/blog/topic/${encodeURIComponent(topic.slug)}`;
          const topicHtml = opts.hideTopicBadge
            ? ''
            : `<a href="${topicHref}" class="topic-badge">${escapeHtml(topic.name)}</a>`;
          const metaParts = [
            topicHtml,
            dateLabel
              ? `<time datetime="${escapeHtml(article.published)}">${escapeHtml(dateLabel)}</time>`
              : '',
            readLabel ? `<span>${escapeHtml(readLabel)}</span>` : '',
          ].filter(Boolean);
          return `<li class="article-card">
        <a href="${href}" class="article-card-title">${escapeHtml(article.title)}</a>
        <div class="article-meta">
          ${metaParts.join('\n          <span class="meta-dot" aria-hidden="true">&middot;</span>\n          ')}
        </div>
      </li>`;
        })
        .join('\n      ')}
    </ul>`;
}

function renderTopicNav(activeTopics: ActiveBlogTopic[], currentTopicSlug?: string): string {
  if (activeTopics.length === 0) return '';

  const allActiveClass = !currentTopicSlug ? ' active' : '';
  const allAriaCurrent = !currentTopicSlug ? ' aria-current="page"' : '';
  const topicLinks = activeTopics
    .map(({ topic, articles }) => {
      const isActive = currentTopicSlug === topic.slug;
      const activeClass = isActive ? ' active' : '';
      const ariaCurrent = isActive ? ' aria-current="page"' : '';
      return `<a href="/blog/topic/${encodeURIComponent(topic.slug)}" class="topic-pill${activeClass}"${ariaCurrent}>${escapeHtml(topic.name)} (${articles.length})</a>`;
    })
    .join('\n      ');

  return `<nav class="topic-nav" aria-label="Topics">
      <a href="/blog" class="topic-pill${allActiveClass}"${allAriaCurrent}>All articles</a>
      ${topicLinks}
    </nav>`;
}

export interface PageShellOptions {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  authorName?: string;
  extraJsonLd?: Array<Record<string, unknown> | null> | Record<string, unknown> | null;
  bodyHtml: string;
  showBlogNavLink?: boolean;
  activeTopics?: ActiveBlogTopic[];
  activeNavSlug?: string;
}

export function renderShell(opts: PageShellOptions): string {
  const ogType = opts.ogType || 'website';
  const ogImage = opts.ogImage || `${SITE_URL}/og-image.jpg`;
  const ogImageAlt =
    opts.ogImageAlt ||
    'Our Digital Dwelling virtual staging and twilight exterior real estate photo editing';
  const extraList = Array.isArray(opts.extraJsonLd)
    ? opts.extraJsonLd
    : opts.extraJsonLd
      ? [opts.extraJsonLd]
      : [];
  const extraJsonLdScript = extraList
    .filter((obj): obj is Record<string, unknown> => Boolean(obj && Object.keys(obj).length > 0))
    .map((obj) => `\n  <script type="application/ld+json">${serializeJsonLd(obj)}</script>`)
    .join('');

  const activeTopics = opts.activeTopics || [];
  const activeNavSlug = opts.activeNavSlug || 'blog';
  const topicNavLinks = activeTopics
    .map(({ topic }) => {
      const activeClass = activeNavSlug === topic.slug ? ' active' : '';
      return `<a href="/blog/topic/${encodeURIComponent(topic.slug)}" class="nav-link${activeClass}">${escapeHtml(topic.name)}</a>`;
    })
    .join('\n        ');
  const footerTopicLinks = activeTopics
    .map(
      ({ topic }) =>
        `<a href="/blog/topic/${encodeURIComponent(topic.slug)}">${escapeHtml(topic.name)}</a>`
    )
    .join('\n        ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(opts.title)}</title>
  <meta name="description" content="${escapeHtml(opts.description)}">${opts.authorName ? `\n  <meta name="author" content="${escapeHtml(opts.authorName)}">` : ''}
  <link rel="canonical" href="${escapeHtml(opts.canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(opts.title)}">
  <meta property="og:description" content="${escapeHtml(opts.description)}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${escapeHtml(opts.canonicalUrl)}">
  <meta property="og:site_name" content="Our Digital Dwelling">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(opts.title)}">
  <meta name="twitter:description" content="${escapeHtml(opts.description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <script type="application/ld+json">${serializeJsonLd(ORG_JSON_LD)}</script>${extraJsonLdScript}
  <script type="module">
    import { analytics } from 'https://esm.sh/@heycatch/sdk@0.8.6';
    analytics.init({
      projectKey: 'hck_pk_XeLHIO_mhKgy83Be8BfL7nVCvadL7XE4',
      site: 'landing',
      requestBatching: false,
      install: {
        framework: 'web',
        agent: 'other',
      },
    });
  </script>
  <link rel="icon"
    href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='black'/%3E%3Cpath d='m7 13 9-7 9 7v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-4' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpolyline points='13 26 13 16 19 16 19 26' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('theme');
        if (saved === null ? true : saved === 'dark') {
          document.documentElement.classList.add('dark');
        }
      } catch (e) {}
    })();
  </script>
  <style>
    :root {
      --bg: #ffffff;
      --bg-subtle: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --text-muted: #475569;
      --text-soft: #64748b;
      --accent: #4f46e5;
      --accent-hover: #4338ca;
      --accent-soft: #eef2ff;
      --accent-border: #c7d2fe;
      --code-bg: #f1f5f9;
      --header-bg: rgba(255, 255, 255, 0.85);
    }

    html.dark {
      --bg: #000000;
      --bg-subtle: #0a0a0a;
      --surface: #111111;
      --border: #262626;
      --text: #fafafa;
      --text-muted: #a3a3a3;
      --text-soft: #737373;
      --accent: #4adb17;
      --accent-hover: #3cae12;
      --accent-soft: rgba(74, 219, 23, 0.1);
      --accent-border: rgba(74, 219, 23, 0.3);
      --code-bg: #171717;
      --header-bg: rgba(0, 0, 0, 0.85);
    }

    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    a { color: var(--accent); text-decoration: none; }
    a:hover { color: var(--accent-hover); }

    .site-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: var(--header-bg);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 1rem 1.5rem;
    }
    .header-inner {
      max-width: 80rem;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem 1rem;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      gap: 0.625rem;
      color: var(--text);
      font-weight: 900;
      font-size: 1.125rem;
      letter-spacing: -0.025em;
      text-transform: uppercase;
    }
    .brand:hover { color: var(--text); }
    .brand-icon {
      background: var(--accent);
      padding: 0.5rem;
      border-radius: 0.5rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .brand-accent { color: var(--accent); }
    .nav-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.25rem 0.65rem;
    }
    .nav-link {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 0.25rem 0.35rem;
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text-muted);
    }
    .nav-link:hover, .nav-link.active { color: var(--accent); }
    .theme-btn {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-muted);
      width: 2.75rem;
      height: 2.75rem;
      min-width: 44px;
      min-height: 44px;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .theme-btn:hover { color: var(--accent); border-color: var(--accent); }
    .cta-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      background: var(--accent);
      color: #ffffff;
      padding: 0.55rem 1.15rem;
      border-radius: 0.75rem;
      font-size: 0.875rem;
      font-weight: 800;
    }
    .cta-btn:hover { background: var(--accent-hover); color: #ffffff; }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem 1.25rem;
      margin-top: 1.25rem;
    }
    .secondary-link {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--accent);
    }
    .secondary-link:hover { text-decoration: underline; }
    .hero-note {
      margin: 0.85rem 0 0;
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.55;
      max-width: 44rem;
    }

    .site-main {
      flex: 1;
      width: 100%;
      max-width: 52rem;
      margin: 0 auto;
      padding: 3.5rem 1.5rem 5rem;
    }

    .blog-index-header {
      margin-bottom: 2.75rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
    }
    .blog-index-header h1 {
      margin: 0;
      font-size: clamp(2.25rem, 5vw, 3.25rem);
      font-weight: 900;
      letter-spacing: -0.04em;
      line-height: 1.1;
    }
    .topic-intro {
      margin: 0.9rem 0 0;
      color: var(--text-muted);
      font-size: 1.0625rem;
      line-height: 1.6;
      max-width: 44rem;
    }
    .breadcrumbs {
      margin-bottom: 1.5rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-soft);
    }
    .breadcrumbs ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.35rem 0;
    }
    .breadcrumbs li {
      display: inline-flex;
      align-items: center;
    }
    .breadcrumbs li + li::before {
      content: "/";
      margin: 0 0.5rem;
      opacity: 0.45;
      color: var(--text-soft);
    }
    .breadcrumbs a {
      color: var(--text-muted);
    }
    .breadcrumbs a:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .breadcrumbs li[aria-current="page"] {
      color: var(--text);
    }
    .topic-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.75rem;
    }
    .topic-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.4rem 0.85rem;
      border-radius: 9999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-muted);
      font-size: 0.8125rem;
      font-weight: 700;
      transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
    }
    .topic-pill:hover {
      border-color: var(--accent);
      color: var(--accent);
    }
    .topic-pill.active {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--accent);
    }
    .topic-badge {
      display: inline-flex;
      align-items: center;
      color: var(--accent);
      font-weight: 700;
    }
    .topic-badge:hover {
      text-decoration: underline;
    }
    .related-articles {
      margin-top: 3rem;
      padding: 1.5rem 1.75rem;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
    }
    .related-articles h2 {
      margin: 0 0 0.9rem;
      font-size: 0.8125rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-soft);
    }
    .related-articles ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .related-articles li {
      padding-top: 0.75rem;
      border-top: 1px solid var(--border);
    }
    .related-articles li:first-child {
      padding-top: 0;
      border-top: none;
    }
    .related-articles a {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--text);
      line-height: 1.4;
      display: inline-block;
    }
    .related-articles a:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .related-hub-link {
      margin: 1rem 0 0;
      padding-top: 0.9rem;
      border-top: 1px solid var(--border);
      font-size: 0.9375rem;
      font-weight: 500;
      color: var(--text-muted);
    }
    .related-hub-link a {
      font-size: inherit;
      font-weight: 700;
      color: var(--accent);
    }
    .article-topic-callout {
      margin: 2.25rem 0 0;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border);
      font-size: 0.9375rem;
      font-weight: 500;
      color: var(--text-muted);
    }
    .article-topic-callout a {
      color: var(--accent);
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .empty-state {
      color: var(--text-muted);
      font-size: 1.0625rem;
      padding: 2rem 0;
    }

    .article-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .article-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      padding: 1.5rem 1.75rem;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .article-card:hover {
      border-color: var(--accent);
      transform: translateY(-1px);
    }
    .article-card-title {
      display: block;
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: -0.025em;
      line-height: 1.3;
      color: var(--text);
      margin-bottom: 0.625rem;
    }
    .article-card-title:hover { color: var(--accent); }
    .article-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-soft);
    }
    .meta-dot { opacity: 0.45; }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 1.75rem;
    }
    .back-link:hover { color: var(--accent); }

    .post-header {
      margin-bottom: 2.25rem;
      padding-bottom: 1.75rem;
      border-bottom: 1px solid var(--border);
    }
    .post-header h1 {
      margin: 0 0 0.85rem;
      font-size: clamp(2rem, 4.5vw, 3rem);
      font-weight: 900;
      letter-spacing: -0.035em;
      line-height: 1.12;
      color: var(--text);
    }
    .byline {
      margin: 0 0 0.9rem;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-muted);
    }
    .byline a {
      color: var(--text);
      font-weight: 700;
    }
    .byline a:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .blog-hero-img {
      width: 100%;
      height: auto;
      border-radius: 1.25rem;
      margin: 0 0 2rem;
      display: block;
      border: 1px solid var(--border);
    }

    .blog-toc {
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      padding: 1.25rem 1.5rem;
      margin: 2rem 0;
    }
    .blog-toc h2 {
      margin: 0 0 0.75rem !important;
      padding: 0 !important;
      border: none !important;
      font-size: 0.8125rem !important;
      font-weight: 900 !important;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-soft);
    }
    .blog-toc ol {
      margin: 0;
      padding-left: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .blog-toc li {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-muted);
    }
    .blog-toc a {
      color: var(--text);
      text-decoration: none;
    }
    .blog-toc a:hover {
      color: var(--accent);
      text-decoration: underline;
    }

    .prose {
      font-size: 1.0625rem;
      line-height: 1.78;
      color: var(--text);
    }
    .prose h2 {
      margin: 2.75rem 0 1rem;
      font-size: 1.65rem;
      font-weight: 800;
      letter-spacing: -0.025em;
      line-height: 1.25;
      scroll-margin-top: 5.5rem;
      color: var(--text);
    }
    .prose h3 {
      margin: 2rem 0 0.75rem;
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.015em;
      line-height: 1.35;
      scroll-margin-top: 5.5rem;
      color: var(--text);
    }
    .prose h4 {
      margin: 1.5rem 0 0.5rem;
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--text);
    }
    .prose p {
      margin: 0 0 1.25rem;
      color: var(--text-muted);
    }
    .prose strong { color: var(--text); font-weight: 700; }
    .prose a {
      color: var(--accent);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .prose a:hover { color: var(--accent-hover); }
    .prose ul, .prose ol {
      margin: 0 0 1.5rem;
      padding-left: 1.5rem;
      color: var(--text-muted);
    }
    .prose li {
      margin-bottom: 0.5rem;
    }
    .prose blockquote {
      margin: 1.75rem 0;
      padding: 1rem 1.25rem;
      border-left: 4px solid var(--accent);
      background: var(--accent-soft);
      border-radius: 0 0.75rem 0.75rem 0;
      color: var(--text);
    }
    .prose blockquote p:last-child { margin-bottom: 0; }
    .prose code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.9em;
      background: var(--code-bg);
      padding: 0.15rem 0.4rem;
      border-radius: 0.375rem;
      color: var(--text);
    }
    .prose pre {
      background: var(--code-bg);
      border: 1px solid var(--border);
      border-radius: 0.875rem;
      padding: 1rem 1.25rem;
      overflow-x: auto;
      margin: 1.5rem 0;
    }
    .prose pre code { background: transparent; padding: 0; }
    .prose table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.75rem 0;
      font-size: 0.9375rem;
      display: block;
      overflow-x: auto;
    }
    .prose th, .prose td {
      border: 1px solid var(--border);
      padding: 0.75rem 1rem;
      text-align: left;
      vertical-align: top;
    }
    .prose th {
      background: var(--bg-subtle);
      color: var(--text);
      font-weight: 700;
    }
    .prose td { color: var(--text-muted); }
    .prose hr {
      border: none;
      border-top: 1px solid var(--border);
      margin: 2.5rem 0;
    }

    .not-found {
      text-align: center;
      padding: 4rem 1rem;
    }
    .not-found h1 {
      font-size: 2.5rem;
      font-weight: 900;
      letter-spacing: -0.03em;
      margin: 0 0 1rem;
    }
    .not-found p {
      color: var(--text-muted);
      margin: 0 0 2rem;
    }

    .info-card {
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      padding: 1.5rem 1.75rem;
      margin: 1.75rem 0;
    }
    .info-card h2, .info-card h3 {
      margin-top: 0;
    }
    .founder-card {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 1.25rem;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      padding: 1.75rem;
      margin: 2rem 0;
    }
    .founder-photo,
    .founder-monogram {
      width: 4.75rem;
      height: 4.75rem;
      border-radius: 1rem;
      flex-shrink: 0;
    }
    .founder-photo {
      border-radius: 9999px;
      object-fit: cover;
      border: 1px solid var(--border);
    }
    .founder-monogram {
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      font-weight: 900;
      letter-spacing: -0.02em;
    }
    .founder-details {
      flex: 1;
      min-width: 15rem;
    }
    .founder-role {
      margin: 0 0 0.35rem;
      font-size: 0.75rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
    }
    .founder-name {
      margin: 0 0 0.65rem;
      font-size: 1.5rem;
      font-weight: 900;
      letter-spacing: -0.025em;
      color: var(--text);
    }
    .founder-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.25rem;
      margin-top: 1rem;
      font-size: 0.9375rem;
      font-weight: 700;
    }
    .testimonials-section {
      margin: 2.5rem 0;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
    }
    .testimonials-eyebrow {
      margin: 0 0 0.35rem;
      font-size: 0.75rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
    }
    .testimonials-section h2 {
      margin: 0 0 0.6rem;
      font-size: 1.65rem;
      font-weight: 900;
      letter-spacing: -0.025em;
      color: var(--text);
    }
    .testimonials-intro {
      margin: 0 0 1.5rem;
      font-size: 0.975rem;
      color: var(--text-muted);
      line-height: 1.6;
      max-width: 42rem;
    }
    .testimonials-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(15.5rem, 1fr));
      gap: 1rem;
    }
    .testimonial-card {
      margin: 0;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      padding: 1.35rem 1.45rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1.15rem;
    }
    .testimonial-outcome {
      margin: 0 0 0.75rem;
      display: inline-block;
      align-self: flex-start;
      padding: 0.25rem 0.7rem;
      border-radius: 9999px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent);
      font-size: 0.75rem;
      font-weight: 800;
      line-height: 1.35;
    }
    .testimonial-quote {
      margin: 0;
      font-size: 0.975rem;
      line-height: 1.6;
      color: var(--text);
      font-weight: 500;
    }
    .testimonial-author {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-top: 0.9rem;
      border-top: 1px solid var(--border);
    }
    .testimonial-avatar,
    .testimonial-monogram {
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 0.75rem;
      flex-shrink: 0;
    }
    .testimonial-avatar {
      object-fit: cover;
      border: 1px solid var(--border);
    }
    .testimonial-avatar--landscape {
      width: 4.125rem;
    }
    .testimonial-monogram {
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.875rem;
      font-weight: 900;
    }
    .testimonial-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .testimonial-name {
      font-size: 0.9rem;
      font-weight: 800;
      color: var(--text);
      line-height: 1.3;
    }
    .testimonial-role {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
      line-height: 1.35;
    }
    .trust-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
      gap: 1rem;
      margin: 1.75rem 0;
    }
    .trust-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.25rem 1.35rem;
    }
    .trust-box h3 {
      margin: 0 0 0.45rem;
      font-size: 1rem;
      font-weight: 800;
      color: var(--text);
    }
    .trust-box p {
      margin: 0;
      font-size: 0.9375rem;
      color: var(--text-muted);
      line-height: 1.6;
    }
    .checklist {
      list-style: none;
      padding-left: 0 !important;
    }
    .checklist li {
      position: relative;
      padding-left: 1.5rem;
    }
    .checklist li::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: var(--accent);
      font-weight: 800;
    }

    .compare-table-wrap {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      margin: 1.5rem 0 2rem;
      border: 1px solid var(--border);
      border-radius: 1rem;
      background: var(--surface);
    }
    .prose .compare-table,
    .compare-table {
      display: table;
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9375rem;
      margin: 0 !important;
      overflow: visible;
    }
    .compare-table th,
    .compare-table td {
      padding: 0.85rem 1rem;
      border: none;
      border-bottom: 1px solid var(--border);
      text-align: left;
      vertical-align: top;
    }
    .compare-table thead th {
      background: var(--bg-subtle);
      color: var(--text);
      font-weight: 800;
      font-size: 0.875rem;
    }
    .compare-table tbody tr:last-child td {
      border-bottom: none;
    }
    @media (max-width: 640px) {
      .site-header {
        padding: 0.65rem 1rem;
      }
      .header-inner {
        gap: 0.35rem 0.75rem;
      }
      .brand {
        font-size: 1rem;
      }
      .nav-actions {
        width: 100%;
        gap: 0.15rem 0.5rem;
      }
      .nav-actions .cta-btn {
        margin-left: auto;
        padding: 0.5rem 0.95rem;
        font-size: 0.8125rem;
      }
      .site-main {
        padding: 1.5rem 1rem 3.5rem;
      }
      .breadcrumbs {
        margin-bottom: 0.85rem;
      }
      .blog-index-header {
        margin-bottom: 1.75rem;
        padding-bottom: 1.25rem;
      }
      .blog-index-header h1 {
        font-size: 1.75rem;
        line-height: 1.15;
      }
      .topic-intro {
        font-size: 0.975rem;
        margin-top: 0.65rem;
      }
      .hero-actions .cta-btn {
        width: 100%;
      }
      .compare-table-wrap:has(.stack-table) {
        position: relative;
        border: none;
        background: transparent;
        overflow-x: hidden;
      }
      .prose .stack-table,
      .stack-table,
      .stack-table tbody,
      .stack-table tr,
      .stack-table td {
        display: block;
        width: 100%;
      }
      .stack-table thead,
      .stack-table thead tr,
      .stack-table thead th {
        display: block;
        position: absolute;
        left: 0;
        top: 0;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .stack-table tbody {
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }
      .stack-table tr {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 0.875rem;
        padding: 0.35rem 0.9rem;
      }
      .stack-table td {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 0.75rem;
        padding: 0.55rem 0;
        border-bottom: 1px solid var(--border);
        text-align: right;
        font-size: 0.9rem;
      }
      .stack-table td:last-child {
        border-bottom: none;
      }
      .stack-table td::before {
        content: attr(data-label);
        font-size: 0.75rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--text-soft);
        text-align: left;
        flex-shrink: 0;
      }
      .stack-table td:first-child {
        font-size: 1rem;
        color: var(--text);
      }
    }
    .faq-section {
      margin: 2.5rem 0;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
    }
    .faq-list {
      display: grid;
      gap: 1rem;
      margin-top: 1.25rem;
    }
    .faq-item {
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.25rem 1.4rem;
    }
    .faq-item h3 {
      margin: 0 0 0.5rem;
      font-size: 1.05rem;
      font-weight: 800;
      color: var(--text);
    }
    .faq-item p {
      margin: 0;
      color: var(--text-muted);
      font-size: 0.95rem;
    }
    .cta-banner {
      margin: 2.5rem 0 1rem;
      padding: 2rem;
      border-radius: 1.25rem;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
    }
    .cta-banner h2 {
      margin: 0 0 0.5rem;
    }
    .cta-banner p {
      margin: 0 0 1.25rem;
      color: var(--text-muted);
    }
    .pill-links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem;
    }

    .site-footer {
      border-top: 1px solid var(--border);
      padding: 2.5rem 1.5rem;
      text-align: center;
      color: var(--text-soft);
      font-size: 0.875rem;
    }
    .footer-inner {
      max-width: 80rem;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }
    .footer-links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 1.25rem;
    }
    .footer-links a { color: var(--text-soft); font-weight: 600; }
    .footer-links a:hover { color: var(--accent); }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a href="/" class="brand">
        <span class="brand-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </span>
        <span>Our Digital <span class="brand-accent">Dwelling</span></span>
      </a>
      <nav class="nav-actions" aria-label="Main navigation">
        <a href="/" class="nav-link">Home</a>
        <a href="/virtual-staging-software#pricing" class="nav-link${activeNavSlug === 'virtual-staging-software' ? ' active' : ''}">Pricing</a>
        <a href="/vs" class="nav-link${activeNavSlug === 'vs' ? ' active' : ''}">Compare</a>
        <a href="/about" class="nav-link${activeNavSlug === 'about' ? ' active' : ''}">About</a>
        ${opts.showBlogNavLink !== false ? `<a href="/blog" class="nav-link${activeNavSlug === 'blog' ? ' active' : ''}">Blog</a>` : ''}
        ${topicNavLinks}
        <button type="button" class="theme-btn" id="theme-toggle" aria-label="Toggle dark mode" title="Toggle dark mode">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        </button>
        <a href="/" class="cta-btn">Start Free Trial</a>
      </nav>
    </div>
  </header>

  <main class="site-main">
    ${opts.bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div>&copy; ${new Date().getUTCFullYear()} Our Digital Dwelling Inc. &middot; Professional Grade Virtual Staging</div>
      <div class="footer-links">
        <a href="/">Home</a>
        <a href="/virtual-staging-software">Virtual Staging Software</a>
        <a href="/sky-and-lawn-retouching">Sky &amp; Lawn Retouching</a>
        <a href="/declutter-and-item-removal">Declutter &amp; Item Removal</a>
        <a href="/day-to-dusk-twilight">Day-to-Dusk Twilight</a>
        <a href="/vs/boxbrownie">vs. BoxBrownie</a>
        <a href="/vs/virtual-staging-ai">vs. Virtual Staging AI</a>
        <a href="/user-guide">User Guide</a>
        <a href="/about">About</a>
        <a href="/mls-compliance">MLS Compliance</a>
        <a href="/privacy">Privacy Policy</a>
        <a href="/refund-policy">Refund Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/contact">Contact Us</a>
        <a href="/blog">Blog</a>
        ${footerTopicLinks}
        <a href="https://instagram.com/ourdigitaldwelling" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="https://www.facebook.com/share/g/1WuHB7Kb3S/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer">Facebook Community</a>
        <a href="https://www.youtube.com/@OurDigitalDwelling" target="_blank" rel="noopener noreferrer">YouTube</a>
      </div>
    </div>
  </footer>

  <script>
    (function () {
      var btn = document.getElementById('theme-toggle');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var isDark = document.documentElement.classList.toggle('dark');
        try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
      });
    })();
  </script>
</body>
</html>`;
}

export function renderBlogIndexPage(articles: HeyCatchArticleSummary[]): string {
  const activeTopics = getActiveTopics(articles);
  const listHtml = renderArticleCards(articles);
  const topicNavHtml = renderTopicNav(activeTopics);
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Blog' },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Blog', url: `${SITE_URL}/blog` },
  ]);

  const bodyHtml = `
    ${breadcrumbsHtml}
    <div class="blog-index-header">
      <h1>Blog</h1>
    </div>
    ${topicNavHtml}
    ${listHtml}
  `;

  return renderShell({
    title: 'Blog - Our Digital Dwelling',
    description:
      'Real estate virtual staging and listing photography guides from Our Digital Dwelling: decluttering, interior styling, twilight conversions, and MLS tips.',
    canonicalUrl: `${SITE_URL}/blog`,
    ogType: 'website',
    extraJsonLd: [breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: articles.length > 0,
    activeTopics,
    activeNavSlug: 'blog',
  });
}

export function renderBlogTopicPage(
  topic: BlogTopic,
  topicArticles: HeyCatchArticleSummary[],
  activeTopics: ActiveBlogTopic[]
): string {
  const canonicalUrl = `${SITE_URL}/blog/topic/${encodeURIComponent(topic.slug)}`;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Blog', href: '/blog' },
    { name: topic.name },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    { name: topic.name, url: canonicalUrl },
  ]);
  const collectionJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${topic.name} - Our Digital Dwelling`,
    description: topic.description,
    url: canonicalUrl,
    hasPart: topicArticles.map((article) => ({
      '@type': 'BlogPosting',
      headline: article.title,
      url: `${SITE_URL}/blog/${encodeURIComponent(article.slug)}`,
    })),
  };

  const otherTopics = activeTopics.filter((entry) => entry.topic.slug !== topic.slug);
  const relatedTopicsHtml =
    otherTopics.length > 0
      ? `<aside class="related-articles" aria-label="Related">
      <h2>Related topics</h2>
      <ul>
        ${otherTopics
          .map(
            (entry) =>
              `<li><a href="/blog/topic/${encodeURIComponent(entry.topic.slug)}">${escapeHtml(entry.topic.name)}</a></li>`
          )
          .join('\n        ')}
      </ul>
    </aside>`
      : '';

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>${escapeHtml(topic.name)}</h1>
      <p class="topic-intro">${escapeHtml(topic.description)}</p>
    </header>
    ${renderTopicNav(activeTopics, topic.slug)}
    ${renderArticleCards(topicArticles, { hideTopicBadge: true })}
    ${relatedTopicsHtml}
  `;

  return renderShell({
    title: `${topic.name} - Blog - Our Digital Dwelling`,
    description: topic.description,
    canonicalUrl,
    ogType: 'website',
    extraJsonLd: [collectionJsonLd, breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: topic.slug,
  });
}

export function renderBlogPostPage(
  article: HeyCatchArticle,
  relatedArticles: HeyCatchArticleSummary[] = [],
  activeTopics: ActiveBlogTopic[] = []
): string {
  const canonicalUrl = `${SITE_URL}/blog/${encodeURIComponent(article.slug)}`;
  const topic = classifyArticleTopic(article);
  const topicHref = `/blog/topic/${encodeURIComponent(topic.slug)}`;
  const topicUrl = `${SITE_URL}${topicHref}`;
  const author = resolveArticleAuthor(article);

  const authorSchema: Record<string, unknown> = {
    '@type': 'Person',
    name: author.name,
    url: author.url,
    ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}),
    ...(author.sameAs && author.sameAs.length > 0 ? { sameAs: author.sameAs } : {}),
  };

  let articleJsonLd: Record<string, unknown>;
  if (
    article.jsonLd &&
    typeof article.jsonLd === 'object' &&
    !Array.isArray(article.jsonLd) &&
    Object.keys(article.jsonLd).length > 0
  ) {
    articleJsonLd = { ...article.jsonLd };
    if (!articleJsonLd.url) {
      articleJsonLd.url = canonicalUrl;
      articleJsonLd.mainEntityOfPage = canonicalUrl;
    }
    articleJsonLd.author = authorSchema;
  } else {
    articleJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.meta_description || '',
      ...(article.published ? { datePublished: article.published } : {}),
      ...(article.updated || article.published
        ? { dateModified: article.updated || article.published }
        : {}),
      url: canonicalUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: authorSchema,
      publisher: {
        '@type': 'Organization',
        name: 'Our Digital Dwelling',
        url: SITE_URL,
      },
    };
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    { name: topic.name, url: topicUrl },
    { name: article.title, url: canonicalUrl },
  ]);

  const rewrittenHtml = applySelfContainedCopyFixes(article.slug, article.content_html || '');
  const sanitized = sanitizeArticleHtml(rewrittenHtml);
  const contentWithToc = injectTableOfContents(sanitized);

  const dateLabel = formatDate(article.published);
  const readLabel =
    typeof article.read_time === 'number' && article.read_time > 0
      ? `${article.read_time} min read`
      : '';

  const lang = (article.language || '').trim();
  const baseLang = lang.toLowerCase().split('-')[0];
  const langAttr = lang && baseLang !== 'en' ? ` lang="${escapeHtml(lang)}"` : '';
  const dirAttr = baseLang && RTL_LANGS.has(baseLang) ? ' dir="rtl"' : '';

  const heroCandidate = (article.hero_image_url || article.featured_image || '').trim();
  const heroHtml = /^https?:\/\//i.test(heroCandidate)
    ? `<img src="${escapeHtml(heroCandidate)}" alt="${escapeHtml(article.title)}" class="blog-hero-img" />`
    : '';

  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Blog', href: '/blog' },
    { name: topic.name, href: topicHref },
    { name: article.title },
  ]);

  const relatedItemsHtml =
    relatedArticles.length > 0
      ? `<ul>
        ${relatedArticles
          .map(
            (rel) =>
              `<li><a href="/blog/${encodeURIComponent(rel.slug)}">${escapeHtml(rel.title)}</a></li>`
          )
          .join('\n        ')}
      </ul>`
      : '';

  const relatedHtml = `<aside class="related-articles" aria-label="Related">
      <h2>Related</h2>
      ${relatedItemsHtml}
      <p class="related-hub-link">Browse all articles in <a href="${topicHref}">${escapeHtml(topic.name)}</a>.</p>
    </aside>`;

  const bodyHtml = `
    ${breadcrumbsHtml}
    <article${langAttr}${dirAttr}>
      <header class="post-header">
        <h1>${escapeHtml(article.title)}</h1>
        <p class="byline">By <a href="${escapeHtml(author.url)}" rel="author">${escapeHtml(author.name)}</a></p>
        <div class="article-meta">
          <a href="${topicHref}" class="topic-badge">${escapeHtml(topic.name)}</a>
          ${dateLabel ? '<span class="meta-dot" aria-hidden="true">&middot;</span>' : ''}
          ${dateLabel ? `<time datetime="${escapeHtml(article.published)}">${escapeHtml(dateLabel)}</time>` : ''}
          ${dateLabel && readLabel ? '<span class="meta-dot" aria-hidden="true">&middot;</span>' : ''}
          ${readLabel ? `<span>${escapeHtml(readLabel)}</span>` : ''}
        </div>
      </header>
      ${heroHtml}
      <div class="prose">
        ${contentWithToc}
      </div>
      <p class="article-topic-callout">Explore more real estate listing photo guides in the <a href="${topicHref}">${escapeHtml(topic.name)}</a> hub on Our Digital Dwelling.</p>
    </article>
    ${relatedHtml}
  `;

  return renderShell({
    title: article.title,
    description: article.meta_description || '',
    canonicalUrl,
    ogType: 'article',
    authorName: author.name,
    extraJsonLd: [articleJsonLd, breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: topic.slug,
  });
}

export function renderBlogAuthorPage(
  author: BlogAuthor,
  authorArticles: HeyCatchArticleSummary[],
  activeTopics: ActiveBlogTopic[]
): string {
  const canonicalUrl = author.url;
  const breadcrumbsHtml = renderBreadcrumbs([
    { name: 'Home', href: '/' },
    { name: 'Blog', href: '/blog' },
    { name: author.name },
  ]);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    { name: author.name, url: canonicalUrl },
  ]);
  const profileJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonicalUrl,
    mainEntity: {
      '@type': 'Person',
      name: author.name,
      url: canonicalUrl,
      description: author.bio,
      ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}),
      ...(author.sameAs && author.sameAs.length > 0 ? { sameAs: author.sameAs } : {}),
      worksFor: {
        '@type': 'Organization',
        name: 'Our Digital Dwelling',
        url: SITE_URL,
      },
    },
  };

  const bodyHtml = `
    ${breadcrumbsHtml}
    <header class="blog-index-header">
      <h1>${escapeHtml(author.name)}</h1>
      ${author.bio ? `<p class="topic-intro">${escapeHtml(author.bio)}</p>` : ''}
    </header>
    ${renderArticleCards(authorArticles)}
  `;

  return renderShell({
    title: `${author.name} - Author - Our Digital Dwelling`,
    description: `${author.name} — articles on virtual staging, exterior photo editing, and real estate listing photography at Our Digital Dwelling.`,
    canonicalUrl,
    ogType: 'website',
    authorName: author.name,
    extraJsonLd: [profileJsonLd, breadcrumbJsonLd],
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'blog',
  });
}

export function renderBlogNotFoundPage(activeTopics: ActiveBlogTopic[] = []): string {
  const bodyHtml = `
    <div class="not-found">
      <h1>Article not found</h1>
      <p>The article you are looking for does not exist or may have been moved.</p>
      <a href="/blog" class="cta-btn">Return to Blog</a>
    </div>
  `;

  return renderShell({
    title: 'Article Not Found - Our Digital Dwelling',
    description: 'The requested blog article could not be found on Our Digital Dwelling.',
    canonicalUrl: `${SITE_URL}/blog`,
    ogType: 'website',
    bodyHtml,
    showBlogNavLink: true,
    activeTopics,
    activeNavSlug: 'blog',
  });
}
