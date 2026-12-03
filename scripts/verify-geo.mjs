#!/usr/bin/env node
// Post-build verification of the static output in dist/. Zero dependencies, no network calls.
// Usage: npm run build && node scripts/verify-geo.mjs   (exits 1 on any failure)
//
// Checks: static content and FAQs, metadata parity, internal links, WhatsApp/checkout links, JSON-LD,
// banned words and privacy, stale promises, robots.txt and sitemaps.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const SITE = 'https://zipla.in';
const ORG_ID = `${SITE}/#organization`;
const WA_PREFIX = 'https://wa.me/917817851009?text=';
const RELEASE_DATE = '2026-12-04';

const failures = [];
const fail = (check, message) => failures.push(`[${check}] ${message}`);
let checksRun = 0;
const check = () => { checksRun += 1; };

if (!existsSync(DIST)) {
  console.error('verify-geo: dist/ not found. Run npm run build first.');
  process.exit(1);
}

// ---------- read the build ----------
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(DIST);
const pages = new Map(); // url path -> html
for (const file of files.filter((f) => f.endsWith('.html'))) {
  const rel = relative(DIST, file).split(sep).join('/');
  const urlPath = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel}`;
  pages.set(urlPath, readFileSync(file, 'utf8'));
}
const isNotFound = (p) => p === '/404.html' || p === '/404/';
const contentPages = [...pages.keys()].filter((p) => !isNotFound(p));

// ---------- HTML helpers ----------
const VOID = new Set(['meta', 'link', 'img', 'br', 'hr', 'input', 'source', 'area', 'base', 'col', 'embed', 'track', 'wbr']);

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? '') : null;
}

const removeScriptsStylesComments = (html) => html
  .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ');

/** Removes ONLY elements carrying data-playstore-app-name (with their whole content). */
function removePlaystoreNodes(html) {
  const open = /<([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*\sdata-playstore-app-name(?:\s*=\s*(?:"[^"]*"|'[^']*'))?[^>]*>/;
  let out = html;
  for (let guard = 0; guard < 500; guard += 1) {
    const m = out.match(open);
    if (!m) break;
    const tagName = m[1].toLowerCase();
    const start = m.index;
    const afterOpen = start + m[0].length;
    if (VOID.has(tagName) || m[0].endsWith('/>')) {
      out = out.slice(0, start) + ' ' + out.slice(afterOpen);
      continue;
    }
    const re = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
    re.lastIndex = afterOpen;
    let depth = 1;
    let end = -1;
    for (let t = re.exec(out); t; t = re.exec(out)) {
      if (t[0].startsWith('</')) depth -= 1;
      else if (!t[0].endsWith('/>')) depth += 1;
      if (depth === 0) { end = t.index + t[0].length; break; }
    }
    if (end === -1) { fail('banned-words', `unclosed <${tagName} data-playstore-app-name>`); break; }
    out = out.slice(0, start) + ' ' + out.slice(end);
  }
  return out;
}

/** Visible text: scripts, styles, comments and Play Store nodes removed, then tags (and their attributes) removed. */
function visibleText(html, { sentenceBreaks = false } = {}) {
  let h = removePlaystoreNodes(removeScriptsStylesComments(html));
  if (sentenceBreaks) h = h.replace(/<\/(p|li|td|th|tr|h[1-6]|div|section|dt|dd|summary|caption|figcaption|title)>/gi, '. ');
  return decodeEntities(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

const tagsOf = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;

function elementById(html, id) {
  const m = html.match(new RegExp(`<([a-zA-Z0-9]+)\\b[^>]*\\sid="${id}"[^>]*>`));
  if (!m) return null;
  const close = html.indexOf(`</${m[1]}>`, m.index);
  return close === -1 ? null : html.slice(m.index, close + m[1].length + 3);
}

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
}

function graphNodes(html) {
  const nodes = [];
  for (const raw of jsonLdBlocks(html)) {
    try {
      const data = JSON.parse(raw);
      const list = Array.isArray(data) ? data : data['@graph'] ? data['@graph'] : [data];
      nodes.push(...list);
    } catch { /* reported by the JSON-LD check */ }
  }
  return nodes;
}
const typeOf = (node) => [].concat(node['@type'] || []).join(',');

// ---------- 1. static content, summaries and FAQs ----------
const KEY_PAGES = ['/', '/zipla-billing-machine/', '/pricing/', '/cafe-pos-software/'];
for (const p of KEY_PAGES) {
  check();
  const html = pages.get(p);
  if (!html) { fail('content', `${p} is missing from dist`); continue; }
  const text = visibleText(html);
  for (const needle of ['Zipla Billing Machine', '11,999', '4,999']) {
    if (!text.includes(needle)) fail('content', `${p} visible text lacks "${needle}"`);
  }
  // Locked order: the 3-Year price appears before the 1-Year price in the page body.
  const body = visibleText(html.slice(html.indexOf('<main')));
  if (body.indexOf('11,999') > body.indexOf('4,999')) fail('content', `${p}: ₹4,999 appears before ₹11,999 (3-Year must come first)`);
}

for (const [p, id] of [['/zipla-billing-machine/', 'zbm-summary'], ['/cafe-pos-software/', 'cafe-summary']]) {
  check();
  const el = pages.get(p) && elementById(pages.get(p), id);
  if (!el) { fail('content', `${p} has no #${id}`); continue; }
  const words = wordCount(visibleText(el));
  if (words < 45 || words > 60) fail('content', `${p} #${id} has ${words} words (45 to 60 required)`);
}

for (const p of contentPages) {
  const html = pages.get(p);
  const details = [...html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)].map((m) => m[1]);
  for (const d of details) {
    check();
    const summary = d.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    const q = summary ? visibleText(summary[1]) : '';
    const answer = visibleText(d.replace(/<summary\b[\s\S]*?<\/summary>/i, ''));
    if (!q) fail('faq', `${p}: a <details> has no visible question`);
    if (!answer) fail('faq', `${p}: "${q}" has an empty visible answer`);
  }
  // Every FAQPage question in JSON-LD is also visible on the page (1-to-1 markup).
  const text = visibleText(html);
  for (const node of graphNodes(html).filter((n) => typeOf(n) === 'FAQPage')) {
    for (const q of node.mainEntity || []) {
      check();
      if (!text.includes(q.name)) fail('faq', `${p}: FAQPage question not visible: "${q.name}"`);
      if (!q.acceptedAnswer || !String(q.acceptedAnswer.text || '').trim()) fail('faq', `${p}: FAQPage answer empty for "${q.name}"`);
    }
  }
}

// ---------- 2. metadata parity ----------
const seenTitles = new Map();
const seenDescriptions = new Map();
for (const p of contentPages) {
  check();
  const html = pages.get(p);
  const expected = `${SITE}${p}`;
  const canonicals = tagsOf(html, 'link').filter((t) => /\srel="canonical"/i.test(t));
  if (canonicals.length !== 1) fail('metadata', `${p} has ${canonicals.length} canonical links`);
  const canonical = canonicals[0] ? attr(canonicals[0], 'href') : null;
  if (canonical !== expected) fail('metadata', `${p} canonical is ${canonical}, expected ${expected}`);
  if (canonical && !/^https:\/\/zipla\.in\/(?:[^?#]*\/)?$/.test(canonical)) fail('metadata', `${p} canonical is not a trailing-slash zipla.in URL`);
  const ogUrl = tagsOf(html, 'meta').find((t) => /\sproperty="og:url"/i.test(t));
  if (!ogUrl || attr(ogUrl, 'content') !== canonical) fail('metadata', `${p} og:url does not match the canonical`);

  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => decodeEntities(m[1]).trim());
  if (titles.length !== 1 || !titles[0]) fail('metadata', `${p} needs exactly one non-empty <title>`);
  else if (seenTitles.has(titles[0])) fail('metadata', `${p} duplicates the title of ${seenTitles.get(titles[0])}`);
  else seenTitles.set(titles[0], p);

  const descTag = tagsOf(html, 'meta').filter((t) => /\sname="description"/i.test(t));
  const desc = descTag.length === 1 ? (attr(descTag[0], 'content') || '').trim() : '';
  if (!desc) fail('metadata', `${p} needs exactly one non-empty meta description`);
  else if (seenDescriptions.has(desc)) fail('metadata', `${p} duplicates the description of ${seenDescriptions.get(desc)}`);
  else seenDescriptions.set(desc, p);

  for (const t of tagsOf(html, 'meta').filter((m) => /\sname="(robots|googlebot|bingbot)"/i.test(m))) {
    if (/noindex|nosnippet|\bnone\b/i.test(attr(t, 'content') || '')) fail('metadata', `${p} has a blocking robots meta: ${t}`);
  }
}

// ---------- 3. internal link integrity ----------
function resolveInDist(pathname) {
  let clean = decodeURIComponent(pathname);
  if (clean.endsWith('/')) clean += 'index.html';
  return existsSync(join(DIST, clean)) && statSync(join(DIST, clean)).isFile();
}
for (const [p, html] of pages) {
  for (const tag of tagsOf(html, 'a')) {
    const href = attr(tag, 'href');
    if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) continue;
    let pathname = null;
    if (href.startsWith(`${SITE}/`) || href === SITE) pathname = new URL(href).pathname;
    else if (href.startsWith('/') && !href.startsWith('//')) pathname = href.split(/[?#]/)[0];
    if (pathname === null) continue;
    check();
    if (!resolveInDist(pathname || '/')) fail('links', `${p} links to ${href}, which is not in dist`);
    else if (!pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname)) fail('links', `${p} links to ${href} without the trailing slash`);
  }
}

// ---------- 4. WhatsApp and checkout integrity ----------
const bundleLinksSeen = { '3-Year': 0, '1-Year': 0 };
// GA4 tracking attributes on booking links (bookAttrs in src/lib/offer.js); Layout.astro turns them into bundle_booking_click.
const BUNDLE_TRACKING = { 3: { id: '3yr_11999', value: '11999' }, 1: { id: '1yr_4999', value: '4999' } };
const CTA_LOCATIONS = new Set(['hero', 'pricing', 'product_page', 'offer_card', 'machine_band', 'machine_card', 'sticky_bar', 'final_cta']);
for (const [p, html] of pages) {
  for (const tag of tagsOf(html, 'a')) {
    const href = attr(tag, 'href') || '';
    if (/rzp\.io|razorpay\.me|pages\.razorpay\.com|checkout\.razorpay/i.test(href)) fail('whatsapp', `${p} still links to a Razorpay checkout: ${href}`);
    const isWhatsApp = /^https?:\/\/(wa\.me|api\.whatsapp\.com\/send|web\.whatsapp\.com\/send)/i.test(href);
    if (!isWhatsApp && attr(tag, 'data-bundle') !== null) fail('tracking', `${p} data-bundle on a link that is not a WhatsApp booking link: ${href}`);
    if (!isWhatsApp) continue;
    check();
    if (!href.startsWith(WA_PREFIX)) { fail('whatsapp', `${p} WhatsApp link does not start with ${WA_PREFIX}: ${href}`); continue; }
    const raw = href.slice(WA_PREFIX.length);
    let message = '';
    try {
      message = decodeURIComponent(raw);
      if (encodeURIComponent(message) !== raw) fail('whatsapp', `${p} WhatsApp text is not encodeURIComponent output: ${href}`);
    } catch { fail('whatsapp', `${p} WhatsApp text has invalid percent-encoding: ${href}`); continue; }
    if (!message.trim()) fail('whatsapp', `${p} WhatsApp link has an empty message`);
    if (/target="_blank"/.test(tag) && !/rel="[^"]*noopener[^"]*noreferrer|rel="[^"]*noreferrer[^"]*noopener/.test(tag)) fail('whatsapp', `${p} new-tab WhatsApp link lacks rel="noopener noreferrer"`);
    const bundle = message.match(/book the (3|1)-Year Zipla Billing Machine Bundle \(₹([\d,]+)\)/i);
    if (bundle) {
      const expectedPrice = bundle[1] === '3' ? '11,999' : '4,999';
      bundleLinksSeen[`${bundle[1]}-Year`] += 1;
      if (bundle[2] !== expectedPrice) fail('whatsapp', `${p} ${bundle[1]}-Year booking message has price ₹${bundle[2]}, expected ₹${expectedPrice}`);
      if (!message.includes('₹1,000') || !/live packaging video/i.test(message)) fail('whatsapp', `${p} booking message lacks the ₹1,000 token or the live packaging video`);
      check();
      const want = BUNDLE_TRACKING[bundle[1]];
      if (attr(tag, 'data-bundle') !== want.id) fail('tracking', `${p} ${bundle[1]}-Year booking link has data-bundle="${attr(tag, 'data-bundle')}", expected "${want.id}"`);
      if (attr(tag, 'data-bundle-value') !== want.value) fail('tracking', `${p} ${bundle[1]}-Year booking link has data-bundle-value="${attr(tag, 'data-bundle-value')}", expected "${want.value}"`);
      if (!CTA_LOCATIONS.has(attr(tag, 'data-cta-location') || '')) fail('tracking', `${p} ${bundle[1]}-Year booking link has data-cta-location="${attr(tag, 'data-cta-location')}"`);
    } else if (attr(tag, 'data-bundle') !== null) {
      fail('tracking', `${p} non-booking WhatsApp link carries data-bundle (it would send bundle_booking_click): ${message}`);
    }
  }
  check();
  if (/rzp\.io/i.test(html)) fail('whatsapp', `${p} still contains "rzp.io" (links and scripts both count)`);
  check();
  if (!html.includes("'bundle_booking_click'") || /buy_now_click/.test(html)) fail('tracking', `${p} click tracking must send bundle_booking_click and no buy_now_click`);
}
for (const file of files.filter((f) => /\.(js|css|xml|txt|json)$/.test(f))) {
  check();
  if (/rzp\.io/i.test(readFileSync(file, 'utf8'))) fail('whatsapp', `${file} contains "rzp.io"`);
}
check();
if (!bundleLinksSeen['3-Year'] || !bundleLinksSeen['1-Year']) fail('whatsapp', `booking links missing: ${JSON.stringify(bundleLinksSeen)}`);

// ---------- 5. JSON-LD ----------
const FORBIDDEN_TYPES = new Set(['AggregateRating', 'Review']);
const FORBIDDEN_KEYS = new Set(['aggregateRating', 'review', 'reviews', 'taxID', 'vatID']);
function walkJson(value, visit, path = '') {
  if (Array.isArray(value)) value.forEach((v, i) => walkJson(v, visit, `${path}[${i}]`));
  else if (value && typeof value === 'object') {
    visit(value, path);
    for (const [k, v] of Object.entries(value)) walkJson(v, visit, `${path}.${k}`);
  }
}
for (const p of contentPages) {
  const html = pages.get(p);
  const blocks = jsonLdBlocks(html);
  check();
  if (blocks.length === 0) { fail('json-ld', `${p} has no JSON-LD`); continue; }
  const nodes = [];
  for (const raw of blocks) {
    if (/[<>]/.test(raw)) fail('json-ld', `${p} JSON-LD contains an unescaped < or >`);
    try {
      const data = JSON.parse(raw);
      nodes.push(...(data['@graph'] || [data]));
      walkJson(data, (obj, path) => {
        for (const t of [].concat(obj['@type'] || [])) if (FORBIDDEN_TYPES.has(t)) fail('json-ld', `${p} has forbidden @type ${t} at ${path}`);
        for (const k of Object.keys(obj)) if (FORBIDDEN_KEYS.has(k)) fail('json-ld', `${p} has forbidden property ${k} at ${path}`);
      });
    } catch (e) { fail('json-ld', `${p} JSON-LD does not parse: ${e.message}`); }
  }
  const types = nodes.map(typeOf);
  const dupTypes = types.filter((t, i) => types.indexOf(t) !== i);
  if (dupTypes.length) fail('json-ld', `${p} has duplicate @type nodes: ${[...new Set(dupTypes)].join(', ')}`);
  const ids = nodes.map((n) => n['@id']).filter(Boolean);
  const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupIds.length) fail('json-ld', `${p} has duplicate @id values: ${[...new Set(dupIds)].join(', ')}`);
  const idSet = new Set(ids);
  walkJson(nodes, (obj) => {
    const keys = Object.keys(obj);
    if (keys.length === 1 && keys[0] === '@id' && !idSet.has(obj['@id'])) fail('json-ld', `${p} references ${obj['@id']}, which is not in its graph`);
  });

  const org = nodes.find((n) => typeOf(n) === 'Organization');
  if (!org) fail('json-ld', `${p} has no Organization node`);
  else {
    if (org['@id'] !== ORG_ID || org.name !== 'ZIPLA') fail('json-ld', `${p} Organization id/name wrong`);
    const alt = [].concat(org.alternateName || []);
    if (!alt.includes('Zipla Billing Machine') || !alt.includes('Zipla POS')) fail('json-ld', `${p} Organization.alternateName must list Zipla Billing Machine and Zipla POS`);
    if (org.email !== 'kabir@zipla.in' || org.areaServed !== 'IN') fail('json-ld', `${p} Organization email/areaServed wrong`);
    if (org.address && (org.address.streetAddress || org.address.postalCode)) fail('json-ld', `${p} Organization address must stay city/region/country only`);
  }

  const product = nodes.find((n) => typeOf(n) === 'Product');
  if (product) {
    const offers = [].concat(product.offers || []);
    const prices = offers.map((o) => String(o.price)).sort();
    if (JSON.stringify(prices) !== JSON.stringify(['11999', '4999'])) fail('json-ld', `${p} Product offers must be exactly 11999 and 4999, got ${prices}`);
    for (const o of offers) {
      if (o.priceCurrency !== 'INR' || o.availability !== 'https://schema.org/InStock') fail('json-ld', `${p} Product offer ${o.price} needs INR and InStock`);
      if (o.hasMerchantReturnPolicy) fail('json-ld', `${p} Product offer has an unverified hasMerchantReturnPolicy`);
    }
    if (!product.brand || product.brand['@id'] !== ORG_ID) fail('json-ld', `${p} Product.brand must reference ${ORG_ID}`);
    if (product.url !== `${SITE}/zipla-billing-machine/`) fail('json-ld', `${p} Product.url must be the product page`);
  }
  const software = nodes.find((n) => typeOf(n) === 'SoftwareApplication');
  if (software) {
    const offers = [].concat(software.offers || []);
    if (software.operatingSystem !== 'Android, Windows') fail('json-ld', `${p} SoftwareApplication.operatingSystem must be "Android, Windows"`);
    if (offers.length !== 1 || String(offers[0].price) !== '4999' || offers[0].priceCurrency !== 'INR') fail('json-ld', `${p} SoftwareApplication must have one 4999 INR offer`);
  }
}
// Page-specific structured-data requirements.
{
  check();
  const cafe = graphNodes(pages.get('/cafe-pos-software/') || '');
  const faq = cafe.find((n) => typeOf(n) === 'FAQPage');
  const page = cafe.find((n) => typeOf(n) === 'WebPage');
  if (!faq || faq['@id'] !== `${SITE}/cafe-pos-software/#faq`) fail('json-ld', '/cafe-pos-software/ FAQPage.@id must be https://zipla.in/cafe-pos-software/#faq');
  if (!page || page.dateModified !== RELEASE_DATE) fail('json-ld', `/cafe-pos-software/ WebPage.dateModified must be ${RELEASE_DATE}`);

  check();
  const productHtml = pages.get('/zipla-billing-machine/') || '';
  const productPage = graphNodes(productHtml).find((n) => /WebPage/.test(typeOf(n)));
  if (!productPage || productPage.dateModified !== RELEASE_DATE) fail('json-ld', `/zipla-billing-machine/ WebPage.dateModified must be ${RELEASE_DATE}`);
  if (!/Last updated:\s*December 2026/.test(visibleText(productHtml))) fail('content', '/zipla-billing-machine/ must show "Last updated: December 2026"');
  if (!graphNodes(productHtml).some((n) => typeOf(n) === 'Product')) fail('json-ld', '/zipla-billing-machine/ must include the Product node');
}

// ---------- 6. banned words and privacy ----------
const BANNED = [/\bZipla POS\b/i, /\bPOS Software\b/i, /\bCloud Software\b/i, /\bSaaS\b/i, /\bBilling App\b/i, /\bZomato\b/i, /\bSwiggy\b/i, /\bDemo\b/i];
// Privacy is an allowlist: the two public contacts are the only email addresses allowed anywhere in the build, so no
// private address ever has to be written down here. Asset names such as logo@2x.png are not addresses.
const ALLOWED_EMAILS = new Set(['kabir@zipla.in', 'support@zipla.in']);
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const ASSET_NAME = /\.(png|jpe?g|webp|avif|gif|svg|ico|js|css|woff2?)$/i;
const strayEmails = (content) => [...new Set((content.match(EMAIL) || []).map((e) => e.toLowerCase()))]
  .filter((e) => !ALLOWED_EMAILS.has(e) && !ASSET_NAME.test(e));
for (const [p, html] of pages) {
  check();
  for (const e of strayEmails(html)) fail('privacy', `${p} contains an email address that is not a public contact: ${e}`);
  const cleaned = removePlaystoreNodes(removeScriptsStylesComments(html));
  const text = visibleText(html);
  const alts = tagsOf(cleaned, 'img').map((t) => attr(t, 'alt') || '');
  const metas = tagsOf(cleaned, 'meta')
    .filter((t) => /\s(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/i.test(t))
    .map((t) => attr(t, 'content') || '');
  for (const re of BANNED) {
    for (const [where, value] of [['text', text], ...alts.map((a) => ['img alt', a]), ...metas.map((m) => ['meta', m])]) {
      const m = value.match(re);
      if (m) {
        const i = value.search(re);
        fail('banned-words', `${p} ${where} contains "${m[0]}": …${value.slice(Math.max(0, i - 50), i + 50)}…`);
      }
    }
  }
}
for (const file of files.filter((f) => /(\.(js|css|xml|txt|json|webmanifest)|[\\/]_headers|[\\/]_redirects)$/.test(f))) {
  check();
  for (const e of strayEmails(readFileSync(file, 'utf8'))) fail('privacy', `${file} contains an email address that is not a public contact: ${e}`);
}

// ---------- 7. stale promises ----------
const STALE = [
  [/on the roadmap/i, '"on the roadmap"'],
  [/inclusive of applicable taxes/i, '"inclusive of applicable taxes"'],
  [/₹\s?4,999 includes everything/i, '"₹4,999 includes everything"'],
  [/(on-?site|in-person|setup)[^.]{0,60}₹\s?0\b/i, 'setup at ₹0'],
  [/₹\s?0\b[^.]{0,40}(on-?site|setup)/i, 'setup at ₹0'],
  // Within one sentence and with no other ₹ amount in between, so a list of both bundles plus the ₹4,999 plan does not match.
  [/software[- ]only(?:(?!₹)[^.]){0,80}₹\s?11,999|₹\s?11,999(?:(?!₹)[^.]){0,80}(software[- ]only|renew|prepaid)/i, '₹11,999 as software-only or renewal'],
  [/3-year prepaid/i, 'a 3-year prepaid software term'],
  [/₹\s?(3,999|2,999)\b/, 'an old ₹3,999/₹2,999 price'],
  [/full offline sync is not included in this workflow/i, 'old offline-sync wording'],
];
for (const p of contentPages) {
  const text = visibleText(pages.get(p), { sentenceBreaks: true });
  for (const [re, label] of STALE) {
    check();
    const i = text.search(re);
    if (i !== -1) fail('stale', `${p} contains ${label}: …${text.slice(Math.max(0, i - 60), i + 80)}…`);
  }
  // ₹1,999 may only describe the optional Delhi NCR in-person visit.
  for (const m of text.matchAll(/₹\s?1,999/g)) {
    check();
    const around = text.slice(Math.max(0, m.index - 120), m.index + 60);
    if (!/visit|in-person|onboarding/i.test(around)) fail('stale', `${p} uses ₹1,999 outside the optional visit: …${around}…`);
  }
}
{
  check();
  const refund = visibleText(pages.get('/refund-policy/') || '', { sentenceBreaks: true });
  if (/(damage|damaged|defect)[^.]{0,120}\b7 days\b|\b7 days\b[^.]{0,60}\bof delivery/i.test(refund)) fail('stale', '/refund-policy/ still has a 7-day damage/defect window');
  if (!/48 hours of delivery[^.]{0,40}uncut unboxing video/i.test(refund)) fail('stale', '/refund-policy/ lacks the 48-hour uncut unboxing video rule');
  check();
  const shipping = visibleText(pages.get('/shipping-policy/') || '', { sentenceBreaks: true });
  if (/Razorpay payment page/i.test(shipping)) fail('stale', '/shipping-policy/ still mentions the Razorpay payment page');
  if (!/₹1,000 booking token/.test(shipping) || !/live video/i.test(shipping)) fail('stale', '/shipping-policy/ lacks the ₹1,000 token and live packaging video');
  if (!/48 hours of delivery[^.]{0,40}uncut unboxing video/i.test(shipping)) fail('stale', '/shipping-policy/ lacks the 48-hour uncut unboxing video rule');
  check();
  const terms = visibleText(pages.get('/terms-and-conditions/') || '');
  const TAX = 'All listed prices are final. ZIPLA is an MSME Udyam-registered micro-enterprise and is currently not GST-registered; no GST is charged on invoices.';
  if (!terms.includes(TAX)) fail('stale', '/terms-and-conditions/ lacks the exact tax clause');
  check();
  const NOTICE = "Last updated & effective for new orders: December 4, 2026. Existing subscribers receive 15 days' prior email notice for material changes per Section 12.";
  // visibleText turns tags into spaces ("2026</time>." reads "2026 ."), so drop whitespace before punctuation first.
  if (!terms.replace(/\s+([.,;:])/g, '$1').includes(NOTICE)) fail('stale', '/terms-and-conditions/ lacks the exact effective-date notice');
  if (/Effective:\s*August 13, 2026/.test(terms)) fail('stale', '/terms-and-conditions/ still shows "Effective: August 13, 2026"');
}
{
  // The token refund rule, word for word, on every page that states the booking terms; no other wording anywhere.
  const TOKEN_RULE = 'The ₹1,000 booking token is 100% refundable if cancelled before dispatch confirmation on the live packaging video. Once dispatched, cancellation or refusal on delivery is subject to actual two-way shipping/RTO deductions.';
  for (const p of ['/shipping-policy/', '/refund-policy/', '/pricing/', '/zipla-billing-machine/']) {
    check();
    if (!visibleText(pages.get(p) || '').includes(TOKEN_RULE)) fail('token-refund', `${p} lacks the exact booking-token refund rule`);
  }
  for (const [p, html] of pages) {
    check();
    const text = visibleText(html);
    const variants = (text.match(/booking token is/gi) || []).length;
    const exact = text.split(TOKEN_RULE).length - 1;
    if (variants !== exact) fail('token-refund', `${p} states the booking-token refund rule in other words (${variants} mentions, ${exact} exact)`);
  }
  for (const [p, html] of pages) {
    check();
    if (/no (?:return and no )?refund[^.]{0,40}after the hardware is dispatched/i.test(visibleText(html))) fail('token-refund', `${p} says there is no refund after dispatch, which contradicts the token rule`);
  }
}
for (const p of ['/cafe-pos-software/', '/restaurant-pos-software/', '/bakery-billing-software/', '/sweet-shop-billing/', '/qsr-billing-software/', '/dhaba-billing-software/']) {
  check();
  if (!/full multi-device offline sync is not included/i.test(visibleText(pages.get(p) || ''))) fail('stale', `${p} lacks "Full multi-device offline sync is not included"`);
  if (!(pages.get(p) || '').includes('href="/zipla-billing-machine/"')) fail('links', `${p} does not link to /zipla-billing-machine/`);
}
for (const p of ['/', '/pricing/', '/faq/']) {
  check();
  if (!(pages.get(p) || '').includes('href="/zipla-billing-machine/"')) fail('links', `${p} does not link to /zipla-billing-machine/`);
}

// ---------- 8. robots.txt and sitemaps ----------
{
  check();
  const robotsPath = join(DIST, 'robots.txt');
  const robots = existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8') : '';
  if (!robots) fail('robots', 'dist/robots.txt is missing');
  const groups = robots.split(/\n\s*\n/).map((g) => g.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean));
  const BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'Googlebot', 'Bingbot', 'Applebot'];
  for (const bot of BOTS) {
    const group = groups.find((g) => g.some((l) => l.toLowerCase() === `user-agent: ${bot.toLowerCase()}`));
    if (!group) fail('robots', `robots.txt has no group for ${bot}`);
    else {
      if (!group.some((l) => /^allow:\s*\/$/i.test(l))) fail('robots', `robots.txt does not Allow: / for ${bot}`);
      if (group.some((l) => /^disallow:\s*\/\s*$/i.test(l))) fail('robots', `robots.txt disallows ${bot}`);
    }
  }
  if (!/^Sitemap:\s*https:\/\/zipla\.in\/sitemap-index\.xml\s*$/m.test(robots)) fail('robots', 'robots.txt must point to https://zipla.in/sitemap-index.xml');

  check();
  const indexPath = join(DIST, 'sitemap-index.xml');
  const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  const lastmods = new Map();
  if (!existsSync(indexPath)) fail('sitemap', 'dist/sitemap-index.xml is missing');
  else {
    const children = locs(readFileSync(indexPath, 'utf8'));
    if (!children.length) fail('sitemap', 'sitemap-index.xml lists no child sitemaps');
    for (const child of children) {
      if (!child.startsWith(`${SITE}/`)) { fail('sitemap', `child sitemap outside the site: ${child}`); continue; }
      const file = join(DIST, new URL(child).pathname);
      if (!existsSync(file)) { fail('sitemap', `child sitemap ${child} is not in dist`); continue; }
      for (const m of readFileSync(file, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
        const loc = (m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1];
        const lastmod = (m[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1];
        if (loc) lastmods.set(loc, lastmod);
      }
    }
    const validIso = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.test(v) && !Number.isNaN(Date.parse(v));
    for (const p of ['/zipla-billing-machine/', '/cafe-pos-software/']) {
      const url = `${SITE}${p}`;
      if (!lastmods.has(url)) fail('sitemap', `${url} is not in the sitemaps`);
      else if (!validIso(lastmods.get(url))) fail('sitemap', `${url} has no valid ISO lastmod (${lastmods.get(url)})`);
    }
    check();
    const termsLastmod = lastmods.get(`${SITE}/terms-and-conditions/`) || '';
    if (!termsLastmod.startsWith('2026-12-04')) fail('sitemap', `/terms-and-conditions/ lastmod is ${termsLastmod}, expected 2026-12-04`);
    for (const [loc, lastmod] of lastmods) {
      check();
      if (!validIso(lastmod)) fail('sitemap', `${loc} has no valid ISO lastmod`);
      if (!pages.has(new URL(loc).pathname)) fail('sitemap', `${loc} is in the sitemap but not in dist`);
    }
    for (const p of contentPages) {
      check();
      if (!lastmods.has(`${SITE}${p}`)) fail('sitemap', `${p} is built but missing from the sitemaps`);
    }
  }

  check();
  const keyFiles = readdirSync(DIST).filter((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (keyFiles.length !== 1) fail('indexnow', `expected one IndexNow key file in dist, found ${keyFiles.length}`);
  else if (readFileSync(join(DIST, keyFiles[0]), 'utf8') !== keyFiles[0].slice(0, -4)) fail('indexnow', 'IndexNow key file content must equal the key');
}

// ---------- report ----------
if (failures.length) {
  console.error(`verify-geo: FAILED. ${failures.length} problem(s) in ${checksRun} checks across ${pages.size} HTML files:`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`verify-geo: PASSED. ${checksRun} checks across ${pages.size} HTML files (${contentPages.length} content pages), no failures.`);
