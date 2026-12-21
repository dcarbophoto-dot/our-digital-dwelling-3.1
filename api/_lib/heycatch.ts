export const HEYCATCH_API_BASE = (
  process.env.HEYCATCH_API_BASE || 'https://api.heycatch.ai/v1'
).replace(/\/+$/, '');

// Publishable, read-only HeyCatch blog key (safe in client/server code; overridable via env var)
export const HEYCATCH_API_KEY =
  process.env.HEYCATCH_API_KEY || 'hck_lv_063757a657fc3acdb7a063a6';

export const SITE_URL = 'https://ourdigitaldwelling.com';

export interface HeyCatchArticleSummary {
  id: string;
  slug: string;
  title: string;
  meta_description: string;
  published: string;
  updated: string;
  read_time: number;
  keywords?: string[];
  featured_image?: string;
  language?: string;
  published_at?: string;
  updated_at?: string;
  hero_image_url?: string;
}

export interface HeyCatchArticle extends HeyCatchArticleSummary {
  content_html: string;
  jsonLd?: Record<string, unknown> | null;
  content_markdown?: string;
}

export interface ArticleListResult {
  articles: HeyCatchArticleSummary[];
  total: number;
  errorStatus?: number;
}

export type SingleArticleResult =
  | { status: 'ok'; article: HeyCatchArticle }
  | { status: 'not_found' }
  | { status: 'error'; errorStatus?: number };

const CACHE_TTL_MS = 120_000; // 2 minutes (within HeyCatch's 60–300s guideline)
const FETCH_TIMEOUT_MS = 8_000;
const MAX_RETRY_AFTER_MS = 4_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

let listCache: CacheEntry<ArticleListResult> | null = null;
const articleCache = new Map<string, CacheEntry<HeyCatchArticle>>();

async function fetchWithRetryOnce(url: string): Promise<Response> {
  const doFetch = () =>
    fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

  let res = await doFetch();
  if (res.status === 429) {
    const retryAfterSec = Number.parseInt(res.headers.get('retry-after') || '1', 10);
    const waitMs = Math.min(
      Math.max(Number.isFinite(retryAfterSec) ? retryAfterSec * 1000 : 1000, 500),
      MAX_RETRY_AFTER_MS
    );
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    res = await doFetch();
  }
  return res;
}

/**
 * Fetches EVERY published article from HeyCatch by paginating with limit=50 until total is reached.
 * Never throws: returns last-good cached data on error, or an empty list.
 */
export async function fetchAllArticles(): Promise<ArticleListResult> {
  const now = Date.now();
  if (listCache && listCache.expiresAt > now) {
    return listCache.value;
  }

  try {
    const all: HeyCatchArticleSummary[] = [];
    let offset = 0;
    const limit = 50;
    let total = 0;

    while (true) {
      const url = `${HEYCATCH_API_BASE}/articles?key=${encodeURIComponent(
        HEYCATCH_API_KEY
      )}&limit=${limit}&offset=${offset}`;

      const res = await fetchWithRetryOnce(url);
      if (!res.ok) {
        if (listCache) return listCache.value;
        return { articles: [], total: 0, errorStatus: res.status };
      }

      const data = (await res.json()) as {
        articles?: HeyCatchArticleSummary[];
        total?: number;
      };
      const batch = Array.isArray(data.articles) ? data.articles : [];
      total = typeof data.total === 'number' ? data.total : all.length + batch.length;
      all.push(...batch);

      if (batch.length < limit || all.length >= total) {
        break;
      }
      offset += limit;
    }

    const result: ArticleListResult = { articles: all, total };
    listCache = { value: result, expiresAt: now + CACHE_TTL_MS };
    return result;
  } catch {
    if (listCache) return listCache.value;
    return { articles: [], total: 0 };
  }
}

/**
 * Fetches a single article by slug from HeyCatch.
 * Never throws: distinguishes 404 from transient errors and uses last-good cache on errors.
 */
export async function fetchArticleBySlug(slug: string): Promise<SingleArticleResult> {
  const cleanSlug = slug.trim();
  if (!cleanSlug) return { status: 'not_found' };

  const now = Date.now();
  const cached = articleCache.get(cleanSlug);
  if (cached && cached.expiresAt > now) {
    return { status: 'ok', article: cached.value };
  }

  try {
    const url = `${HEYCATCH_API_BASE}/articles/${encodeURIComponent(
      cleanSlug
    )}?key=${encodeURIComponent(HEYCATCH_API_KEY)}`;

    const res = await fetchWithRetryOnce(url);
    if (res.status === 404) {
      return { status: 'not_found' };
    }
    if (!res.ok) {
      if (cached) return { status: 'ok', article: cached.value };
      return { status: 'error', errorStatus: res.status };
    }

    const data = (await res.json()) as { article?: HeyCatchArticle };
    if (!data.article) {
      return { status: 'not_found' };
    }

    articleCache.set(cleanSlug, { value: data.article, expiresAt: now + CACHE_TTL_MS });
    return { status: 'ok', article: data.article };
  } catch {
    if (cached) return { status: 'ok', article: cached.value };
    return { status: 'error' };
  }
}
