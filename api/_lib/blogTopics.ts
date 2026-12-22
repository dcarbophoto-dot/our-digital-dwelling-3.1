import type { HeyCatchArticleSummary } from './heycatch.js';

export interface BlogTopic {
  slug: string;
  name: string;
  description: string;
  phrases: string[];
  terms: string[];
}

export interface ActiveBlogTopic {
  topic: BlogTopic;
  articles: HeyCatchArticleSummary[];
  latestMod: string;
}

export const BLOG_TOPICS: readonly BlogTopic[] = [
  {
    slug: 'exterior-photo-editing',
    name: 'Exterior & Photo Editing',
    description:
      'Exterior curb appeal and real estate photo editing guides from Our Digital Dwelling: sky replacement, lawn and entryway prep, twilight conversions, and MLS-ready exterior photography.',
    phrases: [
      'curb appeal',
      'sky replacement',
      'front door',
      'entry lighting',
      'day to dusk',
      'daytime to twilight',
      'season change',
      'green grass',
      'blue sky',
      'manual mask',
    ],
    terms: [
      'curb',
      'exterior',
      'sky',
      'lawn',
      'grass',
      'twilight',
      'dusk',
      'photoshop',
      'lightroom',
      'mask',
      'masking',
      'roofline',
      'landscaping',
      'walkway',
      'driveway',
      'yard',
      'entryway',
      'porch',
      'sunny',
      'cloudy',
      'season',
      'snow',
    ],
  },
  {
    slug: 'virtual-staging',
    name: 'Virtual Staging & Interiors',
    description:
      'Virtual staging and interior styling guides from Our Digital Dwelling: decluttering rooms, removing items, choosing furniture styles, and preparing vacant listings.',
    phrases: [
      'virtual staging',
      'empty room',
      'item removal',
      'wall art',
      'living room',
      'dining room',
      'staging prop',
      'interior design',
      'furniture style',
      'color change',
    ],
    terms: [
      'staging',
      'staged',
      'declutter',
      'decluttering',
      'vacant',
      'interior',
      'furniture',
      'room',
      'rooms',
      'kitchen',
      'bedroom',
      'bathroom',
      'counter',
      'shelves',
      'fireplace',
      'rug',
      'decor',
      'paint',
    ],
  },
  {
    slug: 'mls-listing-tips',
    name: 'MLS & Listing Tips',
    description:
      'Listing photography and MLS compliance guides from Our Digital Dwelling: photo disclosure rules, Realtor workflows, pricing, and listing marketing fundamentals.',
    phrases: [
      'mls compliance',
      'photo disclosure',
      'real estate photography',
      'listing photography',
      'virtual staging disclosure',
      'real estate marketing',
    ],
    terms: [
      'mls',
      'compliance',
      'disclosure',
      'realtor',
      'realtors',
      'broker',
      'brokerage',
      'agent',
      'agents',
      'commission',
      'pricing',
      'camera',
      'lens',
      'hdr',
      'photographer',
      'photography',
    ],
  },
];

// Optional hand-kept slug -> topic slug overrides for pinning specific articles.
const TOPIC_OVERRIDES: Record<string, string> = {};

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'that',
  'with',
  'this',
  'from',
  'your',
  'into',
  'when',
  'what',
  'how',
  'why',
  'who',
  'where',
  'which',
  'are',
  'was',
  'were',
  'will',
  'can',
  'you',
  'its',
  'not',
  'but',
  'all',
  'any',
  'our',
  'out',
  'has',
  'have',
  'had',
  'more',
  'most',
  'than',
  'then',
  'them',
  'they',
  'their',
  'about',
  'first',
  'best',
  'make',
  'turn',
  'get',
  'gets',
  'here',
  'instead',
  'tool',
  'guide',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

function normalizeKeywords(keywords?: string[]): Set<string> {
  const out = new Set<string>();
  if (!Array.isArray(keywords)) return out;
  for (const kw of keywords) {
    const clean = String(kw || '').trim().toLowerCase();
    if (clean) out.add(clean);
  }
  return out;
}

export function getTopicBySlug(slug: string): BlogTopic | undefined {
  const clean = slug.trim().toLowerCase();
  return BLOG_TOPICS.find((t) => t.slug === clean);
}

export function classifyArticleTopic(article: HeyCatchArticleSummary): BlogTopic {
  const overrideSlug = TOPIC_OVERRIDES[article.slug];
  if (overrideSlug) {
    const pinned = getTopicBySlug(overrideSlug);
    if (pinned) return pinned;
  }

  const primaryText = [
    article.title || '',
    (article.slug || '').replace(/-/g, ' '),
    ...(Array.isArray(article.keywords) ? article.keywords : []),
  ]
    .join(' ')
    .toLowerCase();

  const secondaryText = (article.meta_description || '').toLowerCase();
  const primaryTokens = new Set(tokenize(primaryText));
  const secondaryTokens = new Set(tokenize(secondaryText));

  let bestTopic = BLOG_TOPICS[BLOG_TOPICS.length - 1];
  let bestScore = -1;

  for (const topic of BLOG_TOPICS) {
    let score = 0;
    for (const phrase of topic.phrases) {
      if (primaryText.includes(phrase)) score += 5;
      else if (secondaryText.includes(phrase)) score += 3;
    }
    for (const term of topic.terms) {
      if (primaryTokens.has(term)) score += 2;
      else if (secondaryTokens.has(term)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  return bestTopic;
}

export function getActiveTopics(articles: HeyCatchArticleSummary[]): ActiveBlogTopic[] {
  const grouped = new Map<string, HeyCatchArticleSummary[]>();
  for (const article of articles) {
    if (!article.slug) continue;
    const topic = classifyArticleTopic(article);
    const list = grouped.get(topic.slug);
    if (list) {
      list.push(article);
    } else {
      grouped.set(topic.slug, [article]);
    }
  }

  const active: ActiveBlogTopic[] = [];
  for (const topic of BLOG_TOPICS) {
    const list = grouped.get(topic.slug);
    if (!list || list.length === 0) continue;
    const latestMod = list.reduce<string>((latest, a) => {
      const candidate = (a.updated || a.published || '').trim();
      if (!candidate) return latest;
      return !latest || candidate > latest ? candidate : latest;
    }, '');
    active.push({ topic, articles: list, latestMod });
  }
  return active;
}

/**
 * Deterministically selects up to `maxCount` (default 5) related articles for a given piece,
 * ranked by shared topic cluster, exact shared keywords/tags, and shared topical terms.
 * Never selects at random.
 */
export function selectRelatedArticles(
  current: HeyCatchArticleSummary,
  allArticles: HeyCatchArticleSummary[],
  maxCount = 5
): HeyCatchArticleSummary[] {
  const currentTopic = classifyArticleTopic(current);
  const currentKeywords = normalizeKeywords(current.keywords);
  const currentTokens = new Set(
    tokenize(
      [
        current.title || '',
        current.meta_description || '',
        ...(Array.isArray(current.keywords) ? current.keywords : []),
      ].join(' ')
    )
  );

  const seen = new Set<string>();
  const scored: Array<{ article: HeyCatchArticleSummary; score: number }> = [];

  for (const candidate of allArticles) {
    if (!candidate.slug || candidate.slug === current.slug || seen.has(candidate.slug)) {
      continue;
    }
    seen.add(candidate.slug);

    let score = 0;

    // 1. Same topic cluster
    if (classifyArticleTopic(candidate).slug === currentTopic.slug) {
      score += 10;
    }

    // 2. Exact shared keywords / tags
    const candidateKeywords = normalizeKeywords(candidate.keywords);
    for (const kw of candidateKeywords) {
      if (currentKeywords.has(kw)) {
        score += 4;
      }
    }

    // 3. Shared topical tokens across keywords, title, and description
    const candidateTokens = new Set(
      tokenize(
        [
          candidate.title || '',
          candidate.meta_description || '',
          ...(Array.isArray(candidate.keywords) ? candidate.keywords : []),
        ].join(' ')
      )
    );
    for (const token of candidateTokens) {
      if (currentTokens.has(token)) {
        score += 1;
      }
    }

    scored.push({ article: candidate, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const dateA = (a.article.published || '').trim();
    const dateB = (b.article.published || '').trim();
    if (dateB !== dateA) return dateB.localeCompare(dateA);
    return a.article.slug.localeCompare(b.article.slug);
  });

  return scored.slice(0, maxCount).map((entry) => entry.article);
}
