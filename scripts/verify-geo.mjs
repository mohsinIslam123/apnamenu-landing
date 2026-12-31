#!/usr/bin/env node
// Post-build verification of the static output in dist/. Zero dependencies, no network calls.
// Usage: npm run build && node scripts/verify-geo.mjs   (exits 1 on any failure)
//
// Modernized for Path A Ground Truth (2026-12-31):
// - Single hero bundle: ₹4,999 all-inclusive (Under ₹12/day) = 58mm Bluetooth thermal printer + 15 Months software.
// - Single verified Razorpay checkout: https://pages.razorpay.com/pl_TubnMCyPh84INx/view (data-bundle="15m_4999").
// - Organization: support@zipla.in, Muradnagar, 201206, +91-7817851009, Play Store URL in sameAs.
// - Product (8 commercial pages): single Offer price "4999", priceValidUntil >= "2027-01-01".
// - SoftwareApplication (8 commercial pages): operatingSystem "Android", Play Store downloadUrl/installUrl, price "4999".
// - Read-only Play Store compliance pages (/privacy-policy/, /delete-account/) isolated via READONLY_LEGACY_ALLOWLIST.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const PUBLIC = 'public';
const SITE = 'https://zipla.in';
const ORG_ID = `${SITE}/#organization`;
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.zipla.pos';
const WA_PREFIX = 'https://wa.me/917817851009?text=';
const DEC31_OVERHAUL_DATE = '2026-12-31';
const READONLY_POLICY_DATE = '2026-12-02';
const MIN_PRICE_VALID_UNTIL = '2027-01-01';

const HARDWARE_PAGES = [
  '/bluetooth-mini-billing-machine/',
  '/small-shop-billing-machine/',
  '/restaurant-billing-machine/',
  '/bakery-billing-machine/',
  '/coffee-shop-billing-machine/',
];
const COMMERCIAL_PAGES = ['/', '/zipla-billing-machine/', '/pricing/', ...HARDWARE_PAGES];
const SWEET_BILL_POST = '/blog/sweet-shop-bill-format-receipt-sample/';
const BLOG_POS_ALLOWLIST = new Set([
  '/blog/',
  '/blog/restaurant-pos-software-checklist/',
  '/blog/restaurant-pos-software-price-india/',
  '/blog/restaurant-dhaba-gst-invoice-guide-2026/',
  '/blog/restaurant-pos-vs-billing-software/',
]);
const BLOG_ARTICLES = new Set([
  '/blog/restaurant-pos-software-checklist/',
  '/blog/restaurant-pos-software-price-india/',
  '/blog/restaurant-dhaba-gst-invoice-guide-2026/',
  '/blog/restaurant-pos-vs-billing-software/',
  SWEET_BILL_POST,
]);
const UPDATED_POLICY_PAGES = new Set(['/refund-policy/', '/shipping-policy/', '/terms-and-conditions/']);
// Read-only Play Store compliance pages (strictly unmodified in the Dec 31 overhaul).
const READONLY_POLICY_PAGES = new Set(['/privacy-policy/', '/delete-account/']);
// Legacy kabir@zipla.in and external link rel exceptions exist ONLY on untouched /privacy-policy/.
const READONLY_LEGACY_ALLOWLIST = new Set(['/privacy-policy/']);

const failures = [];
const fail = (checkName, message) => failures.push(`[${checkName}] ${message}`);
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
const nonBlogNonReadonly = contentPages.filter((p) => !BLOG_POS_ALLOWLIST.has(p) && p !== SWEET_BILL_POST && !READONLY_POLICY_PAGES.has(p));
const commercialAndSupport = contentPages.filter((p) => !UPDATED_POLICY_PAGES.has(p) && !READONLY_POLICY_PAGES.has(p) && !BLOG_POS_ALLOWLIST.has(p) && p !== SWEET_BILL_POST);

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

/** Strips verified Play Store app-name strings before checking for stray "POS". */
function stripAllowedPlayStorePhrases(text) {
  return text
    .replace(/Android App \(Zipla POS\)\s*—\s*Google Play/gi, ' ')
    .replace(/Zipla POS on Google Play/gi, ' ')
    .replace(/official Android app \(Zipla POS\)/gi, ' ')
    .replace(/official Zipla POS app/gi, ' ')
    .replace(/in\.zipla\.pos/gi, ' ');
}

/** Visible text: scripts, styles, comments and Play Store nodes removed, then tags removed. */
function visibleText(html, { sentenceBreaks = false, stripPlayStoreText = false } = {}) {
  let h = removePlaystoreNodes(removeScriptsStylesComments(html));
  if (sentenceBreaks) h = h.replace(/<\/(p|li|td|th|tr|h[1-6]|div|section|dt|dd|summary|caption|figcaption|title)>/gi, '. ');
  const out = decodeEntities(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  return stripPlayStoreText ? stripAllowedPlayStorePhrases(out).replace(/\s+/g, ' ').trim() : out;
}

const tagsOf = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;
const titleOf = (html) => decodeEntities(((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '')).trim();
const h1Of = (html) => visibleText((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
const sectionOf = (html, from, to) => {
  const i = html.indexOf(from);
  const j = html.indexOf(to, i);
  return i === -1 ? '' : html.slice(i, j === -1 ? undefined : j);
};

function elementById(html, id) {
  const m = html.match(new RegExp(`<([a-zA-Z0-9]+)\\b[^>]*\\sid="${id}"[^>]*>`));
  if (!m) return null;
  const close = html.indexOf(`</${m[1]}>`, m.index);
  return close === -1 ? null : html.slice(m.index, close + m[1].length + 3);
}

function idsInHtml(html) {
  const ids = new Set();
  for (const m of html.matchAll(/\sid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    ids.add(decodeEntities(m[1] ?? m[2] ?? ''));
  }
  return ids;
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
    } catch { /* reported by JSON-LD check */ }
  }
  return nodes;
}
const typeOf = (node) => [].concat(node['@type'] || []).join(',');

// ---------- 1. static content, summaries and FAQs ----------
const KEY_PAGES = [...COMMERCIAL_PAGES, '/cafe-pos-software/'];
for (const p of KEY_PAGES) {
  check();
  const html = pages.get(p);
  if (!html) { fail('content', `${p} is missing from dist`); continue; }
  const text = visibleText(html);
  for (const needle of ['Zipla Billing Machine', '4,999', '15', 'Under ₹12/day']) {
    if (!text.includes(needle)) fail('content', `${p} visible text lacks "${needle}"`);
  }
  if (text.includes('11,999')) fail('content', `${p} visible text still contains retired price "11,999"`);
  if (p === '/') {
    const mainHtml = sectionOf(html, '<main', '</main>');
    if (!/class="[^"]*\bzh-hero\b/.test(mainHtml)) fail('content', '/ has no Hero section (.zh-hero)');
    const intro = (mainHtml.match(/<p\b[^>]*\bzh-sub2\b[^>]*>([\s\S]*?)<\/p>/) || [])[1];
    const metaDesc = attr(tagsOf(html, 'meta').find((t) => /\sname="description"/i.test(t)) || '', 'content') || '';
    for (const [where, value] of [['Hero intro paragraph', intro ? visibleText(intro) : ''], ['meta description', metaDesc]]) {
      if (!value.includes('₹4,999') || value.includes('11,999')) fail('content', `/ ${where} must show ₹4,999 and not ₹11,999: "${value}"`);
    }
    const shortRaw = (mainHtml.match(/<p\b[^>]*\bzh-takeaway\b[^>]*>([\s\S]*?)<\/p>/) || [])[1];
    const shortAnswer = shortRaw ? visibleText(shortRaw).replace(/^Short answer:\s*/i, '') : '';
    const homeNode = graphNodes(html).find((n) => typeOf(n) === 'WebPage' && n.url === `${SITE}/`);
    const abstract = homeNode && typeof homeNode.abstract === 'string' ? homeNode.abstract : '';
    for (const [where, value] of [['Hero "Short answer"', shortAnswer], ['WebPage abstract', abstract]]) {
      const words = wordCount(value);
      if (words < 45 || words > 65) fail('content', `/ ${where} has ${words} words (45 to 65 required): "${value}"`);
      if (!value.includes('₹4,999') || !value.includes('15 months') || value.includes('11,999')) fail('content', `/ ${where} must show ₹4,999, 15 months, and not ₹11,999: "${value}"`);
    }
    if (shortAnswer !== abstract) fail('content', `/ Hero "Short answer" and WebPage abstract differ`);
  }
}

for (const [p, id] of [['/zipla-billing-machine/', 'zbm-summary'], ['/cafe-pos-software/', 'cafe-summary'], ['/pricing/', 'pricing-summary']]) {
  check();
  const el = pages.get(p) && elementById(pages.get(p), id);
  if (!el) { fail('content', `${p} has no #${id}`); continue; }
  const words = wordCount(visibleText(el));
  if (words < 45 || words > 65) fail('content', `${p} #${id} has ${words} words (45 to 65 required)`);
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
  const text = visibleText(html);
  for (const node of graphNodes(html).filter((n) => typeOf(n) === 'FAQPage')) {
    for (const q of node.mainEntity || []) {
      check();
      if (!text.includes(q.name)) fail('faq', `${p}: FAQPage question not visible: "${q.name}"`);
      const ans = String((q.acceptedAnswer && q.acceptedAnswer.text) || '').trim();
      if (!ans) fail('faq', `${p}: FAQPage answer empty for "${q.name}"`);
      if (/<[a-z/][^>]*>/i.test(ans)) fail('faq', `${p}: FAQPage answer contains raw HTML for "${q.name}"`);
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

  check();
  const ogUrl = tagsOf(html, 'meta').find((t) => /\sproperty="og:url"/i.test(t));
  if (!ogUrl || attr(ogUrl, 'content') !== canonical) fail('metadata', `${p} og:url does not match the canonical`);
  for (const need of ['og:title', 'og:description', 'og:image', 'og:url']) {
    if (!tagsOf(html, 'meta').some((t) => new RegExp(`\\sproperty="${need}"`, 'i').test(t))) fail('metadata', `${p} lacks <meta property="${need}">`);
  }
  const ogImage = tagsOf(html, 'meta').find((t) => /\sproperty="og:image"/i.test(t));
  const ogImageUrl = ogImage ? attr(ogImage, 'content') || '' : '';
  if (ogImageUrl.startsWith(`${SITE}/`)) {
    const imgFile = join(PUBLIC, ogImageUrl.slice(SITE.length + 1));
    if (!existsSync(imgFile)) fail('metadata', `${p} og:image file missing in public/: ${ogImageUrl}`);
  }
  if (!tagsOf(html, 'meta').some((t) => /\sname="twitter:card"/i.test(t))) fail('metadata', `${p} lacks <meta name="twitter:card">`);

  check();
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => decodeEntities(m[1]).trim());
  if (titles.length !== 1 || !titles[0]) fail('metadata', `${p} needs exactly one non-empty <title>`);
  else {
    if (seenTitles.has(titles[0])) fail('metadata', `${p} duplicates the title of ${seenTitles.get(titles[0])}`);
    else seenTitles.set(titles[0], p);
    if (titles[0].length > 60) fail('metadata', `${p} title exceeds 60 chars (${titles[0].length}): "${titles[0]}"`);
  }

  check();
  const descTag = tagsOf(html, 'meta').filter((t) => /\sname="description"/i.test(t));
  const desc = descTag.length === 1 ? (attr(descTag[0], 'content') || '').trim() : '';
  if (!desc) fail('metadata', `${p} needs exactly one non-empty meta description`);
  else {
    if (seenDescriptions.has(desc)) fail('metadata', `${p} duplicates the description of ${seenDescriptions.get(desc)}`);
    else seenDescriptions.set(desc, p);
    if (desc.length < 120 || desc.length > 160) fail('metadata', `${p} meta description length ${desc.length} outside 120–160`);
    else if (!READONLY_POLICY_PAGES.has(p) && (desc.length < 125 || desc.length > 155)) fail('metadata', `${p} updated meta description length ${desc.length} outside 125–155`);
  }

  check();
  if (tagsOf(html, 'h1').length !== 1) fail('metadata', `${p} must have exactly one <h1>, found ${tagsOf(html, 'h1').length}`);

  for (const t of tagsOf(html, 'meta').filter((m) => /\sname="(robots|googlebot|bingbot)"/i.test(m))) {
    if (/noindex|nosnippet|\bnone\b/i.test(attr(t, 'content') || '')) fail('metadata', `${p} has a blocking robots meta: ${t}`);
  }
}
if (pages.has('/404.html')) {
  check();
  const h404 = pages.get('/404.html');
  const robots404 = tagsOf(h404, 'meta').filter((m) => /\sname="robots"/i.test(m)).map((m) => attr(m, 'content') || '').join(' ');
  if (!/noindex/i.test(robots404)) fail('metadata', '/404.html must have robots noindex');
  if (tagsOf(h404, 'link').some((t) => /\srel="canonical"/i.test(t))) fail('metadata', '/404.html must NOT have a canonical link');
}

// ---------- 3. internal link integrity, fragments, external rel & in-degree ----------
const pageIds = new Map([...pages.entries()].map(([p, html]) => [p, idsInHtml(html)]));
const incomingLinks = new Map(contentPages.map((p) => [p, new Set()]));
function resolveInDist(pathname) {
  let clean = decodeURIComponent(pathname);
  if (clean.endsWith('/')) clean += 'index.html';
  return existsSync(join(DIST, clean)) && statSync(join(DIST, clean)).isFile();
}
const SOCIAL_DOMAINS = ['facebook.com', 'instagram.com', 'youtube.com', 'x.com', 'twitter.com'];
const hasNoopenerNoreferrer = (tag) => /rel="[^"]*\bnoopener\b[^"]*\bnoreferrer\b|rel="[^"]*\bnoreferrer\b[^"]*\bnoopener\b/i.test(tag);

for (const [p, html] of pages) {
  for (const tag of tagsOf(html, 'a')) {
    const href = attr(tag, 'href');
    if (!href || /^(mailto|tel|javascript):/i.test(href)) continue;
    check();
    if (href.startsWith('#')) {
      if (href.length > 1 && !pageIds.get(p).has(href.slice(1))) fail('links', `${p} has broken fragment ${href}`);
      continue;
    }
    if (/^https?:\/\//i.test(href) && !href.startsWith(`${SITE}/`) && href !== SITE) {
      if (!READONLY_LEGACY_ALLOWLIST.has(p) && !hasNoopenerNoreferrer(tag)) {
        fail('links', `${p} external link lacks rel="noopener noreferrer": ${href}`);
      }
      if (SOCIAL_DOMAINS.some((d) => href.toLowerCase().includes(d))) {
        fail('social', `${p} contains visible social profile follow link: ${href}`);
      }
      continue;
    }
    let pathname = null;
    let frag = '';
    if (href.startsWith(`${SITE}/`) || href === SITE) {
      const u = new URL(href);
      pathname = u.pathname;
      frag = u.hash ? u.hash.slice(1) : '';
    } else if (href.startsWith('/') && !href.startsWith('//')) {
      const [base, hash = ''] = href.split('#');
      pathname = base.split('?')[0];
      frag = hash;
    }
    if (pathname === null) continue;
    if (!resolveInDist(pathname || '/')) fail('links', `${p} links to ${href}, which is not in dist`);
    else if (!pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname)) fail('links', `${p} links to ${href} without the trailing slash`);
    else if (frag && pageIds.has(pathname) && !pageIds.get(pathname).has(frag)) fail('links', `${p} has broken cross-page fragment ${href}`);
    if (!isNotFound(p) && incomingLinks.has(pathname) && pathname !== p && !/rel="[^"]*\bnofollow\b/i.test(tag)) {
      incomingLinks.get(pathname).add(p);
    }
  }
}
for (const p of contentPages) {
  check();
  if (incomingLinks.get(p).size <= 1) fail('links', `${p} has only ${incomingLinks.get(p).size} unique incoming internal link(s) (minimum 2 required)`);
}

// ---------- 4. Razorpay checkout and WhatsApp integrity ----------
// Independent oracle for src/lib/offer.js: single ₹4,999 15-Month hero bundle on the verified Razorpay page.
const CHECKOUT = {
  '15m_4999': { months: 15, price: '4,999', value: '4999', url: 'https://pages.razorpay.com/pl_TubnMCyPh84INx/view' },
};
const CTA_LOCATIONS = new Set(['hero', 'pricing', 'product_page', 'offer_card', 'machine_band', 'machine_card', 'sticky_bar', 'final_cta']);
const isCheckoutHref = (href) => /^https?:\/\/(rzp\.io|pages\.razorpay\.com|razorpay\.me)\//i.test(href) || /checkout\.razorpay\.com/i.test(href);
const linkText = (html, tag) => {
  const i = html.indexOf(tag);
  const end = html.indexOf('</a>', i);
  return i === -1 || end === -1 ? '' : decodeEntities(html.slice(i + tag.length, end).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
};
let checkoutSeen = 0;
let whatsappSeen = 0;
for (const [p, html] of pages) {
  let pageBuyCount = 0;
  let heroBuyCount = 0;
  for (const tag of tagsOf(html, 'a')) {
    const href = attr(tag, 'href') || '';
    const bundleId = attr(tag, 'data-bundle');
    check();
    if (isCheckoutHref(href)) {
      const want = CHECKOUT[bundleId];
      if (!want) { fail('checkout', `${p} Razorpay link without valid data-bundle="${bundleId}": ${href}`); continue; }
      checkoutSeen += 1;
      pageBuyCount += 1;
      if (attr(tag, 'data-cta-location') === 'hero') heroBuyCount += 1;
      if (href !== want.url) fail('checkout', `${p} Buy link points to ${href}, expected ${want.url}`);
      if (attr(tag, 'target') !== '_blank' || !hasNoopenerNoreferrer(tag)) fail('checkout', `${p} Buy link needs target="_blank" rel="noopener noreferrer"`);
      if (attr(tag, 'data-bundle-value') !== want.value) fail('tracking', `${p} Buy link has data-bundle-value="${attr(tag, 'data-bundle-value')}", expected "${want.value}"`);
      if (!CTA_LOCATIONS.has(attr(tag, 'data-cta-location') || '')) fail('tracking', `${p} Buy link has invalid data-cta-location="${attr(tag, 'data-cta-location')}"`);
      const text = linkText(html, tag);
      if (!/^Buy\b/.test(text)) fail('checkout', `${p} Buy link text must start with "Buy": "${text}"`);
      if (/₹/.test(text) && !text.includes(`₹${want.price}`)) fail('checkout', `${p} Buy link shows wrong price: "${text}"`);
    } else if (bundleId !== null) {
      fail('tracking', `${p} data-bundle on non-Razorpay link: ${href}`);
    }
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com\/send|web\.whatsapp\.com\/send)/i.test(href)) {
      whatsappSeen += 1;
      if (!href.startsWith(WA_PREFIX)) { fail('whatsapp', `${p} WhatsApp link must start with ${WA_PREFIX}: ${href}`); continue; }
      const raw = href.slice(WA_PREFIX.length);
      try {
        const message = decodeURIComponent(raw);
        if (!message.trim()) fail('whatsapp', `${p} WhatsApp message is empty: ${href}`);
        if (encodeURIComponent(message) !== raw) fail('whatsapp', `${p} WhatsApp text is not encodeURIComponent output: ${href}`);
      } catch { fail('whatsapp', `${p} WhatsApp text has invalid percent-encoding: ${href}`); }
      if (attr(tag, 'target') !== '_blank' || !hasNoopenerNoreferrer(tag)) fail('whatsapp', `${p} WhatsApp link needs target="_blank" rel="noopener noreferrer"`);
    }
  }
  check();
  if (COMMERCIAL_PAGES.includes(p) && pageBuyCount < 1) fail('checkout', `${p} must have at least one ₹4,999 Buy link`);
  if (HARDWARE_PAGES.includes(p) && heroBuyCount < 1) fail('checkout', `${p} hero must have a 15m_4999 Buy link`);
  check();
  if (!html.includes("'buy_now_click'") || !html.includes("'whatsapp_click'") || /bundle_booking_click/.test(html)) {
    fail('tracking', `${p} click tracking must send buy_now_click and whatsapp_click and no bundle_booking_click`);
  }
}
check();
if (checkoutSeen < 1 || whatsappSeen < 1) fail('checkout', `missing links (buy=${checkoutSeen}, wa=${whatsappSeen})`);

// Zero retired checkout IDs or rzp.io anywhere in dist/.
const ALLOWED_CHECKOUT = new Set(Object.values(CHECKOUT).map((c) => c.url));
for (const file of files.filter((f) => /\.(html|js|css|xml|txt|json)$/.test(f))) {
  check();
  const content = readFileSync(file, 'utf8');
  if (/pl_U7hrZEeHFbaLhd/i.test(content)) fail('checkout', `${file} still references retired pl_U7hrZEeHFbaLhd`);
  if (/rzp\.io/i.test(content)) fail('checkout', `${file} still references retired rzp.io`);
  for (const m of content.matchAll(/https?:\/\/(?:rzp\.io|pages\.razorpay\.com|razorpay\.me)\/[^"'`\s<>)\\,;]*/gi)) {
    if (!ALLOWED_CHECKOUT.has(m[0])) fail('checkout', `${file} contains unauthorized Razorpay URL: ${m[0]}`);
  }
}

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
let orgCount = 0;
let productCount = 0;
let softwareCount = 0;
let articleCount = 0;
for (const [p, html] of pages) {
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
    orgCount += 1;
    if (org['@id'] !== ORG_ID || org.name !== 'ZIPLA') fail('json-ld', `${p} Organization id/name wrong`);
    const alt = [].concat(org.alternateName || []);
    if (!alt.includes('Zipla Billing Machine') || !alt.includes('Zipla POS')) fail('json-ld', `${p} Organization.alternateName must list Zipla Billing Machine and Zipla POS`);
    if (org.email !== 'support@zipla.in' || org.telephone !== '+91-7817851009' || org.areaServed !== 'IN') fail('json-ld', `${p} Organization email/telephone/areaServed wrong`);
    if (!org.address || org.address.addressLocality !== 'Muradnagar' || org.address.postalCode !== '201206' || org.address.streetAddress) {
      fail('json-ld', `${p} Organization address must be Muradnagar / 201206 without streetAddress`);
    }
    if (![].concat(org.sameAs || []).includes(PLAY_STORE_URL)) fail('json-ld', `${p} Organization.sameAs missing Play Store URL`);
  }

  const product = nodes.find((n) => typeOf(n) === 'Product');
  if (product) {
    productCount += 1;
    if (Array.isArray(product.offers)) fail('json-ld', `${p} Product.offers must be a single Offer object, not an array`);
    const o = product.offers || {};
    if (String(o.price) !== '4999' || o.priceCurrency !== 'INR' || o.availability !== 'https://schema.org/InStock') fail('json-ld', `${p} Product offer must be INR 4999 InStock`);
    if (!o.priceValidUntil || String(o.priceValidUntil) < MIN_PRICE_VALID_UNTIL) fail('json-ld', `${p} Product.offers.priceValidUntil "${o.priceValidUntil}" must be >= ${MIN_PRICE_VALID_UNTIL}`);
    if (o.itemCondition !== 'https://schema.org/NewCondition') fail('json-ld', `${p} Product offer needs NewCondition`);
    if (o.hasMerchantReturnPolicy) fail('json-ld', `${p} Product offer has unverified hasMerchantReturnPolicy`);
    if (!product.brand || product.brand['@id'] !== ORG_ID) fail('json-ld', `${p} Product.brand must reference ${ORG_ID}`);
    if (product.url !== `${SITE}/zipla-billing-machine/`) fail('json-ld', `${p} Product.url must be the product page`);
  }
  const software = nodes.find((n) => typeOf(n) === 'SoftwareApplication');
  if (software) {
    softwareCount += 1;
    if (software.operatingSystem !== 'Android') fail('json-ld', `${p} SoftwareApplication.operatingSystem must be "Android", got "${software.operatingSystem}"`);
    if (software.downloadUrl !== PLAY_STORE_URL || software.installUrl !== PLAY_STORE_URL) fail('json-ld', `${p} SoftwareApplication downloadUrl/installUrl must match Play Store URL`);
    const o = software.offers || {};
    if (String(o.price) !== '4999' || o.priceCurrency !== 'INR') fail('json-ld', `${p} SoftwareApplication offer must be INR 4999`);
  }
  if (nodes.some((n) => typeOf(n) === 'Article')) articleCount += 1;

  if (!isNotFound(p)) {
    check();
    const wp = nodes.find((n) => /(?:Web|Contact|Collection)Page/.test(typeOf(n)));
    const expectedDate = READONLY_POLICY_PAGES.has(p) ? READONLY_POLICY_DATE : DEC31_OVERHAUL_DATE;
    if (!wp || wp.dateModified !== expectedDate) fail('json-ld', `${p} WebPage.dateModified is ${wp ? wp.dateModified : 'missing'}, expected ${expectedDate}`);
  }
}
check();
if (orgCount !== 28) fail('json-ld', `expected Organization=28, got ${orgCount}`);
if (productCount !== 8) fail('json-ld', `expected Product=8, got ${productCount}`);
if (softwareCount !== 8) fail('json-ld', `expected SoftwareApplication=8, got ${softwareCount}`);
if (articleCount !== 5) fail('json-ld', `expected Article=5, got ${articleCount}`);
for (const cp of COMMERCIAL_PAGES) {
  const nodes = graphNodes(pages.get(cp) || '');
  if (!nodes.some((n) => typeOf(n) === 'Product')) fail('json-ld', `${cp} missing Product node`);
  if (!nodes.some((n) => typeOf(n) === 'SoftwareApplication')) fail('json-ld', `${cp} missing SoftwareApplication node`);
}
if (!/Last updated:\s*December 2026/.test(visibleText(pages.get('/zipla-billing-machine/') || ''))) {
  fail('content', '/zipla-billing-machine/ must show "Last updated: December 2026"');
}

// ---------- 6. retired prices, banned words, punctuation & privacy ----------
const GLOBAL_RETIRED = [
  [/11,?999/, 'retired price 11,999'],
  [/\b[13]-[Yy]ear\s+[Bb]undle\b/, 'retired 1-Year/3-Year Bundle'],
  [/Under\s*₹\s*14|14\s*\/\s*day/i, 'retired Under ₹14/day'],
  [/₹\s*1,?999/, 'retired ₹1,999 setup visit'],
  [/4,?999\s*\/\s*(?:year|yr|a year|per year)/i, 'retired ₹4,999/year'],
  [/9,?998/, 'retired ₹9,998'],
  [/2,?999/, 'retired ₹2,999'],
  [/50%\s*OFF/i, 'retired 50% OFF'],
  [/gmail\.com/i, 'private gmail.com address'],
];
const STRICT_BANNED_COPY = [
  /\bZipla POS Software\b/i,
  /\bZipla Cloud\b/i,
  /\bZipla SaaS\b/i,
  /\bZipla Billing App\b/i,
  /\bCloud Software\b/i,
  /\bSaaS\b/i,
  /\bBilling App\b/i,
  /\bZomato\b/i,
  /\bSwiggy\b/i,
  /\bDemo\b/i,
];
const COMMERCIAL_POLICY_BANNED = [
  [/\bfree trial\b/i, '"free trial"'],
  [/\b14-day\b/i, '"14-day"'],
  [/\b15-day\b/i, '"15-day"'],
  [/\b12\s+months\b/i, '"12 months"'],
  [/\bWindows\b/i, '"Windows"'],
  [/\b80mm\b/i, '"80mm"'],
  [/\bUSB\b/i, '"USB"'],
  [/\bCancel Alert\b/i, '"Cancel Alert"'],
  [/\bCaptain App\b/i, '"Captain App"'],
  [/\bWhatsApp bill\b/i, '"WhatsApp bill"'],
  [/\bbarcode\b/i, '"barcode"'],
  [/\bstaff roles\b/i, '"staff roles"'],
  [/\bRecipe Management\b/i, '"Recipe Management"'],
  [/\bauto-cutter\b/i, '"auto-cutter"'],
  [/\bSalon\b/i, '"Salon"'],
  [/\bBarber\b/i, '"Barber"'],
  [/\bParlor\b/i, '"Parlor"'],
  [/(?:₹|Rs\.?)\s*1,?500\b|1500\s+printer/i, 'retired ₹1,500 printer'],
  [/\bGST\b/, '"GST"'],
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const ASSET_NAME = /\.(png|jpe?g|webp|avif|gif|svg|ico|js|css|woff2?)$/i;
const strayEmails = (content, pagePath = '') => {
  const allowed = READONLY_LEGACY_ALLOWLIST.has(pagePath) ? new Set(['support@zipla.in', 'kabir@zipla.in']) : new Set(['support@zipla.in']);
  return [...new Set((content.match(EMAIL) || []).map((e) => e.toLowerCase()))].filter((e) => !allowed.has(e) && !ASSET_NAME.test(e));
};

for (const [p, html] of pages) {
  check();
  for (const e of strayEmails(html, p)) fail('privacy', `${p} contains unauthorized email: ${e}`);
  if (!READONLY_LEGACY_ALLOWLIST.has(p) && /kabir@zipla\.in/i.test(html)) fail('privacy', `${p} still contains legacy kabir@zipla.in`);
  const cleaned = removePlaystoreNodes(removeScriptsStylesComments(html));
  const vis = visibleText(html);
  const visNoPlay = visibleText(html, { stripPlayStoreText: true });
  const mainHtml = sectionOf(html, '<main', '</main>');
  const footHtml = sectionOf(html, '<footer', '</footer>');
  const visMainFoot = visibleText(`${mainHtml} ${footHtml}`);
  if (/(?<!\.)\.\.(?!\.)/.test(visMainFoot)) fail('punctuation', `${p} contains double-period ".." in visible <main>/<footer>`);
  if (/\bundefined\b|\bNaN\b|\[object Object\]/.test(vis)) fail('content', `${p} contains undefined/NaN/[object Object]`);

  for (const [re, label] of GLOBAL_RETIRED) {
    if (re.test(vis) || (label.includes('gmail') && re.test(html))) fail('retired', `${p} contains ${label}`);
  }
  const alts = tagsOf(cleaned, 'img').map((t) => attr(t, 'alt') || '');
  const metas = tagsOf(cleaned, 'meta')
    .filter((t) => /\s(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/i.test(t))
    .map((t) => attr(t, 'content') || '');
  for (const re of STRICT_BANNED_COPY) {
    for (const [where, value] of [['text', visNoPlay], ...alts.map((a) => ['img alt', a]), ...metas.map((m) => ['meta', m])]) {
      const m = value.match(re);
      if (m) fail('banned-words', `${p} ${where} contains "${m[0]}"`);
    }
  }
  if (!BLOG_POS_ALLOWLIST.has(p) && !READONLY_POLICY_PAGES.has(p)) {
    for (const [where, value] of [['text', visNoPlay], ...alts.map((a) => ['img alt', a]), ...metas.map((m) => ['meta', m])]) {
      if (/\bPOS\b/.test(value)) fail('banned-words', `${p} ${where} contains stray "POS" outside Play Store carve-out`);
    }
  }
  if (commercialAndSupport.includes(p) || UPDATED_POLICY_PAGES.has(p)) {
    for (const [re, label] of COMMERCIAL_POLICY_BANNED) {
      if (re.test(vis)) fail('banned-words', `${p} contains ${label}`);
    }
  }
  if (commercialAndSupport.includes(p) && /\bmotherboard\b/i.test(vis)) {
    fail('warranty', `${p} commercial page must not contain "motherboard" (belongs in policy pages only)`);
  }
}
for (const file of files.filter((f) => /(\.(js|css|xml|txt|json|webmanifest)|[\\/]_headers|[\\/]_redirects)$/.test(f))) {
  check();
  for (const e of strayEmails(readFileSync(file, 'utf8'))) fail('privacy', `${file} contains unauthorized email: ${e}`);
}

// ---------- 7. stale promises, policy parity, private leaks & anti-cannibalization ----------
const CANCEL = 'Cancel before dispatch for a full refund. Once the Zipla Billing Machine has been dispatched or delivered, or its licence has been activated, there is no return and no refund, apart from the 48-hour transit-damage cover and the 1-year motherboard warranty.';
const CANCEL_COMMERCIAL_RE = /[Cc]ancel before dispatch for a full refund\. Once the Zipla Billing Machine has been dispatched(?:, | or )delivered, or its licence has been activated, there is no return and no refund, apart from (?:the )?48-hour transit-damage cover(?: \(uncut unboxing video required\))? and the 1-year hardware warranty\./g;
for (const p of ['/refund-policy/', '/terms-and-conditions/']) {
  check();
  if (!visibleText(pages.get(p) || '').includes(CANCEL)) fail('cancel-policy', `${p} lacks the exact legal CANCEL_POLICY wording`);
}
for (const p of ['/pricing/', '/zipla-billing-machine/']) {
  check();
  if (!CANCEL_COMMERCIAL_RE.test(visibleText(pages.get(p) || ''))) fail('cancel-policy', `${p} lacks the exact commercial hardware cancellation wording`);
  CANCEL_COMMERCIAL_RE.lastIndex = 0;
}
for (const [p, html] of pages) {
  check();
  const text = visibleText(html);
  const mentions = (text.match(/no return and no refund/gi) || []).length;
  const exactLegal = text.split(CANCEL).length - 1;
  const exactCommercial = (text.match(CANCEL_COMMERCIAL_RE) || []).length;
  CANCEL_COMMERCIAL_RE.lastIndex = 0;
  const expectedExact = UPDATED_POLICY_PAGES.has(p) ? exactLegal : exactCommercial;
  if (mentions !== expectedExact) fail('cancel-policy', `${p} states no-refund-after-dispatch rule in unexpected wording (${mentions} vs ${expectedExact})`);
  if (/\bRTO\b|two-way shipping|refundable if cancelled/i.test(text)) fail('cancel-policy', `${p} still has old refund/RTO wording`);
}
{
  check();
  const refund = visibleText(pages.get('/refund-policy/') || '', { sentenceBreaks: true });
  if (/(damage|damaged|defect)[^.]{0,120}\b7 days\b|\b7 days\b[^.]{0,60}\bof delivery/i.test(refund)) fail('policy', '/refund-policy/ still has a 7-day damage/defect window');
  if (!/48 hours of delivery[^.]{0,40}uncut unboxing video/i.test(refund)) fail('policy', '/refund-policy/ lacks the 48-hour uncut unboxing video rule');
  check();
  const shipping = visibleText(pages.get('/shipping-policy/') || '', { sentenceBreaks: true });
  if (!/Razorpay/i.test(shipping) || !/delivery address/i.test(shipping)) fail('policy', '/shipping-policy/ must mention delivery address on Razorpay');
  if (!/dispatched within 24 (?:to|–) 48 working hours/i.test(shipping) && !/24–48 working hours/i.test(shipping)) fail('policy', '/shipping-policy/ lacks 24–48 working hours dispatch');
  if (!/₹4,999/.test(shipping) || !/free/i.test(shipping)) fail('policy', '/shipping-policy/ must state free shipping for ₹4,999');
  if (!/48 hours of delivery[^.]{0,40}uncut unboxing video/i.test(shipping)) fail('policy', '/shipping-policy/ lacks the 48-hour uncut unboxing video rule');
  check();
  const terms = visibleText(pages.get('/terms-and-conditions/') || '').replace(/\s+([.,;:])/g, '$1');
  if (!terms.includes('All listed prices are final and all-inclusive. ZIPLA is an MSME Udyam-registered micro-enterprise.')) fail('policy', '/terms-and-conditions/ lacks exact tax clause');
  if (!terms.includes('December 31, 2026')) fail('policy', '/terms-and-conditions/ lacks December 31, 2026 date');
  for (const need of ['₹4,999', '₹3,999/year', '₹9,999 for 3 years']) if (!terms.includes(need)) fail('policy', `/terms-and-conditions/ lacks "${need}"`);
}
{
  const LEAKS = [/booking\s+token/i, /\b1,000\s*token/i, /\b500\s*token/i, /packaging\s+video/i, /PASTE_11999_RAZORPAY_URL/];
  for (const [p, html] of pages) {
    check();
    for (const re of LEAKS) { const m = html.match(re); if (m) fail('private-terms', `${p} contains "${m[0]}"`); }
    for (const sentence of visibleText(html, { sentenceBreaks: true }).split('. ')) {
      if (/book\s+.*on\s+whatsapp/i.test(sentence)) fail('private-terms', `${p} sells hardware on WhatsApp: "${sentence.slice(0, 120)}"`);
    }
  }
  for (const file of files.filter((f) => /\.(js|css|xml|txt|json)$/.test(f))) {
    check();
    const content = readFileSync(file, 'utf8');
    for (const re of LEAKS) { const m = content.match(re); if (m) fail('private-terms', `${file} contains "${m[0]}"`); }
  }
}
for (const p of ['/cafe-pos-software/', '/restaurant-pos-software/', '/bakery-billing-software/', '/sweet-shop-billing/', '/qsr-billing-software/', '/dhaba-billing-software/']) {
  check();
  if (!/full multi-device offline sync is not included/i.test(visibleText(pages.get(p) || ''))) fail('stale', `${p} lacks "Full multi-device offline sync is not included"`);
  if (!(pages.get(p) || '').includes('href="/zipla-billing-machine/"')) fail('links', `${p} does not link to /zipla-billing-machine/`);
}

// ---------- 7b. hardware landing pages, anti-cannibalization & sweet shop bill post ----------
{
  const heroAlts = new Map();
  for (const p of HARDWARE_PAGES) {
    const html = pages.get(p);
    check();
    if (!html) { fail('hardware-pages', `${p} is missing from dist`); continue; }
    const mainHtml = sectionOf(html, '<main', '</main>');
    const badge = tagsOf(html, 'img').find((t) => /\bzi-pb-img\b/.test(t));
    if (!badge) fail('hardware-pages', `${p} has no price-badge photo (.zi-pb-img)`);
    else {
      const alt = attr(badge, 'alt') || '';
      if (!alt || !attr(badge, 'width') || !attr(badge, 'height') || attr(badge, 'loading') !== 'eager' || attr(badge, 'fetchpriority') !== 'high') {
        fail('hardware-pages', `${p} hero photo needs alt, width, height, loading="eager" and fetchpriority="high"`);
      }
      if (heroAlts.has(alt)) fail('hardware-pages', `${p} hero photo alt duplicates ${heroAlts.get(alt)}`); else heroAlts.set(alt, p);
    }
    if (!visibleText(html).includes('Under ₹12/day')) fail('hardware-pages', `${p} does not show "Under ₹12/day"`);
    if (html.indexOf('zb-hero-top') === -1 || !/class="[^"]*\bzb-hero--textfirst\b/.test(html)) fail('hardware-pages', `${p} must use zb-hero--textfirst hero`);
    const faqNodes = graphNodes(html).filter((n) => typeOf(n) === 'FAQPage');
    const faqCount = faqNodes[0] ? (faqNodes[0].mainEntity || []).length : 0;
    const detailCount = (mainHtml.match(/<details\b/gi) || []).length;
    if (faqNodes.length !== 1 || faqCount < 5 || faqCount !== detailCount) {
      fail('hardware-pages', `${p} needs 1 FAQPage with >=5 questions matching <details> 1-to-1 (found ${faqCount} vs ${detailCount})`);
    }
    if (!mainHtml.includes('data-shared-offer')) fail('hardware-pages', `${p} lacks data-shared-offer wrapper`);
    for (const need of ['/zipla-billing-machine/', '/pricing/', ...HARDWARE_PAGES.filter((hp) => hp !== p)]) {
      if (!mainHtml.includes(`href="${need}"`)) fail('links', `${p} <main> does not link to ${need}`);
    }
  }
  for (const [soft, hard] of [
    ['/restaurant-pos-software/', '/restaurant-billing-machine/'],
    ['/bakery-billing-software/', '/bakery-billing-machine/'],
    ['/cafe-pos-software/', '/coffee-shop-billing-machine/'],
  ]) {
    check();
    const sHtml = pages.get(soft) || '';
    const hHtml = pages.get(hard) || '';
    for (const [where, value] of [['Title', titleOf(sHtml)], ['H1', h1Of(sHtml)]]) {
      if (/billing machine/i.test(value)) fail('cannibalization', `${soft} ${where} says "Billing Machine": "${value}"`);
      if (!/billing software/i.test(value)) fail('cannibalization', `${soft} ${where} must target "Billing Software": "${value}"`);
    }
    for (const [where, value] of [['Title', titleOf(hHtml)], ['H1', h1Of(hHtml)]]) {
      if (!/billing machine/i.test(value)) fail('cannibalization', `${hard} ${where} must target "Billing Machine": "${value}"`);
    }
    if (!sHtml.includes(`href="${hard}"`)) fail('links', `${soft} does not link to ${hard}`);
  }
  check();
  {
    const qsr = pages.get('/qsr-billing-software/') || '';
    const sec = (qsr.match(/<section\b[^>]*aria-labelledby="qsr-machine-title"[\s\S]*?<\/section>/) || [''])[0];
    if (!/<h2\b[^>]*>Android Food Counter Billing Machine Setup<\/h2>/.test(sec)) fail('content', '/qsr-billing-software/ lacks hardware H2 section');
    if (!/2–3 seconds/.test(sec) || !/5–6 seconds/.test(sec)) fail('content', '/qsr-billing-software/ hardware section lacks print/order speeds');
  }
  check();
  {
    const post = pages.get(SWEET_BILL_POST) || '';
    if (!post) fail('blog', `${SWEET_BILL_POST} missing from dist`);
    if (!(pages.get('/blog/') || '').includes(`href="${SWEET_BILL_POST}"`)) fail('links', `/blog/ does not list ${SWEET_BILL_POST}`);
    if (!(pages.get('/sweet-shop-billing/') || '').includes(`href="${SWEET_BILL_POST}"`)) fail('links', `/sweet-shop-billing/ does not link to ${SWEET_BILL_POST}`);
    const types = graphNodes(post).map(typeOf);
    for (const need of ['Article', 'FAQPage', 'BreadcrumbList', 'WebPage']) if (!types.includes(need)) fail('blog', `${SWEET_BILL_POST} lacks ${need}`);
    if (!/class="zi-receipt"/.test(post)) fail('blog', `${SWEET_BILL_POST} lacks .zi-receipt`);
    if (!/property="og:type" content="article"/.test(post)) fail('blog', `${SWEET_BILL_POST} og:type must be article`);
  }
}

// ---------- 8. robots.txt, sitemaps & IndexNow ----------
{
  check();
  const robots = existsSync(join(DIST, 'robots.txt')) ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
  if (!robots) fail('robots', 'dist/robots.txt is missing');
  const groups = robots.split(/\n\s*\n/).map((g) => g.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean));
  for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'Googlebot', 'Bingbot', 'Applebot']) {
    const group = groups.find((g) => g.some((l) => l.toLowerCase() === `user-agent: ${bot.toLowerCase()}`));
    if (!group || !group.some((l) => /^allow:\s*\/$/i.test(l)) || group.some((l) => /^disallow:\s*\/\s*$/i.test(l))) {
      fail('robots', `robots.txt missing Allow: / for ${bot}`);
    }
  }
  if (!/^Sitemap:\s*https:\/\/zipla\.in\/sitemap-index\.xml\s*$/m.test(robots)) fail('robots', 'robots.txt must point to sitemap-index.xml');

  check();
  const indexPath = join(DIST, 'sitemap-index.xml');
  const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  const lastmods = new Map();
  if (!existsSync(indexPath)) fail('sitemap', 'dist/sitemap-index.xml is missing');
  else {
    for (const child of locs(readFileSync(indexPath, 'utf8'))) {
      const file = join(DIST, new URL(child).pathname);
      if (!existsSync(file)) { fail('sitemap', `child sitemap missing: ${child}`); continue; }
      for (const m of readFileSync(file, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
        const loc = (m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1];
        const lm = (m[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1];
        if (loc) lastmods.set(loc, lm);
      }
    }
    for (const p of contentPages) {
      check();
      const url = `${SITE}${p}`;
      const want = READONLY_POLICY_PAGES.has(p) ? READONLY_POLICY_DATE : DEC31_OVERHAUL_DATE;
      if (!lastmods.has(url)) fail('sitemap', `${p} missing from sitemap`);
      else if (!(lastmods.get(url) || '').startsWith(want)) fail('sitemap', `${p} lastmod is ${lastmods.get(url)}, expected ${want}`);
    }
    for (const loc of lastmods.keys()) {
      check();
      const path = new URL(loc).pathname;
      if (!pages.has(path) || isNotFound(path)) fail('sitemap', `${loc} is not a valid content page`);
    }
  }

  check();
  const keyFiles = readdirSync(DIST).filter((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (keyFiles.length !== 1) fail('indexnow', `expected 1 IndexNow key file, found ${keyFiles.length}`);
  else if (readFileSync(join(DIST, keyFiles[0]), 'utf8') !== keyFiles[0].slice(0, -4)) fail('indexnow', 'IndexNow key content mismatch');
}

// ---------- report ----------
if (failures.length) {
  console.error(`verify-geo: FAILED. ${failures.length} problem(s) in ${checksRun} checks across ${pages.size} HTML files:`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`verify-geo: PASSED. ${checksRun} checks across ${pages.size} HTML files (${contentPages.length} content pages), no failures.`);
