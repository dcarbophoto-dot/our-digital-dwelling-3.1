import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://ourdigitaldwelling.com';
const SITEMAP_PATH = path.resolve(process.cwd(), 'public/sitemap.xml');

// Each indexable route and the source files whose edits change its published content.
const ROUTES = [
  {
    path: '/',
    sources: ['index.html', 'App.tsx'],
  },
];

function parseExistingLastmod(xmlPath) {
  const map = new Map();
  if (!fs.existsSync(xmlPath)) return map;
  const xml = fs.readFileSync(xmlPath, 'utf8');
  const urlBlocks = xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g);
  for (const match of urlBlocks) {
    map.set(match[1].trim(), match[2].trim());
  }
  return map;
}

function getHonestLastmod(sources, existingLastmod) {
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cI', '--', ...sources],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (out) {
      return new Date(out).toISOString().replace(/\.\d{3}Z$/, 'Z');
    }
  } catch {
    // Fall through if git history is unavailable.
  }

  if (existingLastmod) {
    return existingLastmod;
  }

  let latestMs = 0;
  for (const src of sources) {
    const full = path.resolve(process.cwd(), src);
    if (fs.existsSync(full)) {
      const mtime = fs.statSync(full).mtimeMs;
      if (mtime > latestMs) latestMs = mtime;
    }
  }
  return new Date(latestMs || Date.now()).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

const existing = parseExistingLastmod(SITEMAP_PATH);
const entries = ROUTES.map((route) => {
  const loc = `${SITE_URL}${route.path}`;
  const lastmod = getHonestLastmod(route.sources, existing.get(loc));
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

fs.mkdirSync(path.dirname(SITEMAP_PATH), { recursive: true });
fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
console.log(`Generated ${SITEMAP_PATH} (${ROUTES.length} URL${ROUTES.length === 1 ? '' : 's'})`);
