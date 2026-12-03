#!/usr/bin/env node
// IndexNow submission for zipla.in. Zero dependencies. Run after `npm run build`.
//
//   node scripts/ping-indexnow.mjs            dry run (default): validates and prints the payload, no network call
//   node scripts/ping-indexnow.mjs --submit   sends the payload to https://api.indexnow.org/indexnow
//
// The key lives in public/<key>.txt (file content = key, no newline) and is served at https://zipla.in/<key>.txt.
// URLs come from dist/sitemap-index.xml and every child sitemap it lists, so the list always matches the build.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://zipla.in';
const HOST = 'zipla.in';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;
const submit = process.argv.includes('--submit');

function die(message) {
  console.error(`ping-indexnow: ${message}`);
  process.exit(1);
}

// ---------- key ----------
const keyFiles = readdirSync('public').filter((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) die(`expected exactly one 32-character hex key file in public/, found ${keyFiles.length}`);
const key = keyFiles[0].slice(0, -4);
if (!KEY_PATTERN.test(key)) die(`key "${key}" does not match ${KEY_PATTERN}`);
const keyContent = readFileSync(join('public', keyFiles[0]), 'utf8');
if (keyContent !== key) die(`public/${keyFiles[0]} must contain exactly the key (no spaces or newline)`);
const builtKeyFile = join('dist', `${key}.txt`);
if (!existsSync(builtKeyFile)) die(`${builtKeyFile} is missing: run npm run build first`);
if (readFileSync(builtKeyFile, 'utf8') !== key) die(`${builtKeyFile} does not match the key`);

// ---------- URLs from the built sitemaps ----------
const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
const indexPath = join('dist', 'sitemap-index.xml');
if (!existsSync(indexPath)) die(`${indexPath} is missing: run npm run build first`);

const childSitemaps = locs(readFileSync(indexPath, 'utf8'));
if (childSitemaps.length === 0) die('sitemap-index.xml lists no child sitemaps');

const urlList = [];
for (const sitemapUrl of childSitemaps) {
  if (!sitemapUrl.startsWith(`${SITE}/`)) die(`child sitemap outside ${SITE}: ${sitemapUrl}`);
  const file = join('dist', new URL(sitemapUrl).pathname);
  if (!existsSync(file)) die(`child sitemap ${sitemapUrl} is not in dist (${file})`);
  urlList.push(...locs(readFileSync(file, 'utf8')));
}
if (urlList.length === 0) die('the sitemaps list no URLs');
const outside = urlList.filter((u) => !u.startsWith(`${SITE}/`));
if (outside.length) die(`URLs outside ${SITE}/: ${outside.join(', ')}`);
if (new Set(urlList).size !== urlList.length) die('duplicate URLs in the sitemaps');

const payload = { host: HOST, key, keyLocation: `${SITE}/${key}.txt`, urlList };

if (!submit) {
  console.log(`ping-indexnow: DRY RUN (no network call). ${urlList.length} URLs from ${childSitemaps.length} child sitemap(s).`);
  console.log(`ping-indexnow: would POST to ${ENDPOINT}:`);
  console.log(JSON.stringify(payload, null, 2));
  console.log('ping-indexnow: run with --submit after the deploy is live to send it.');
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`ping-indexnow: ${ENDPOINT} answered HTTP ${response.status} for ${urlList.length} URLs.`);
// 200 OK and 202 Accepted are success; 403 means the key file is not reachable yet, 422 means a URL/host mismatch.
if (response.status !== 200 && response.status !== 202) process.exit(1);
