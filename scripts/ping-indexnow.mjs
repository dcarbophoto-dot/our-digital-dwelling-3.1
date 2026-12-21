import fs from 'node:fs';
import path from 'node:path';

const HOST = 'ourdigitaldwelling.com';
const INDEXNOW_KEY = '5554459e1b7a2f3145065a8d696296e2';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
const SITEMAP_PATH = path.resolve(process.cwd(), 'public/sitemap.xml');

function readUrlsFromSitemap() {
  if (!fs.existsSync(SITEMAP_PATH)) return [`https://${HOST}/`];
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  return urls.length > 0 ? urls : [`https://${HOST}/`];
}

const cliUrls = process.argv.slice(2).filter(Boolean);
const urlList = cliUrls.length > 0 ? cliUrls : readUrlsFromSitemap();

const payload = {
  host: HOST,
  key: INDEXNOW_KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

const text = await response.text();
if (!response.ok) {
  console.error(`IndexNow ping failed: HTTP ${response.status} ${text}`);
  process.exit(1);
}

console.log(`IndexNow ping succeeded: HTTP ${response.status} for ${urlList.length} URL(s):`, urlList);
