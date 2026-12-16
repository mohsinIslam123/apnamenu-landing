#!/usr/bin/env node
// Post-build verification of the static output in dist/. Zero dependencies, no network calls.
// Usage: npm run build && node scripts/verify-geo.mjs   (exits 1 on any failure)
//
// Checks: static content and FAQs, metadata parity, internal links, Razorpay Buy links and chat links, JSON-LD,
// banned words and privacy, stale promises, robots.txt and sitemaps.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const SITE = 'https://zipla.in';
const ORG_ID = `${SITE}/#organization`;
const WA_PREFIX = 'https://wa.me/917817851009?text=';
const RELEASE_DATE = '2026-12-04';
// Renewal and software-only price change (₹3,999/year or ₹9,999 for 3 years): pages whose prices changed carry this date.
const RENEWAL_PRICE_DATE = '2026-12-16';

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
  // The Homepage Hero is the one exception (1-Year first); on / the order is checked on the page with the Hero removed,
  // and the Hero's own order and entry-price copy are asserted separately below and in the checkout section.
  const mainHtml = html.slice(html.indexOf('<main'));
  const orderHtml = p === '/' ? mainHtml.replace(/<section\b[^>]*\bzh-hero\b[\s\S]*?<\/section>/, '') : mainHtml;
  if (p === '/' && orderHtml === mainHtml) fail('content', '/ has no Hero section (.zh-hero)');
  const body = visibleText(orderHtml);
  if (body.indexOf('11,999') > body.indexOf('4,999')) fail('content', `${p}: ₹4,999 appears before ₹11,999 (3-Year must come first)`);
  if (p === '/') {
    // Entry price: the Hero intro paragraph, the Hero "Short answer", the WebPage abstract and the meta description lead
    // with ₹4,999 and do not state ₹11,999. The Short answer and the abstract are the same 45 to 60 word text.
    const intro = (mainHtml.match(/<p\b[^>]*\bzh-sub2\b[^>]*>([\s\S]*?)<\/p>/) || [])[1];
    const metaDesc = attr(tagsOf(html, 'meta').find((t) => /\sname="description"/i.test(t)) || '', 'content') || '';
    for (const [where, value] of [['Hero intro paragraph', intro ? visibleText(intro) : ''], ['meta description', metaDesc]]) {
      if (!value.includes('₹4,999') || value.includes('11,999')) fail('content', `/ ${where} must show ₹4,999 and not ₹11,999: "${value}"`);
    }
    const shortRaw = (mainHtml.match(/<p\b[^>]*\bzh-takeaway\b[^>]*>([\s\S]*?)<\/p>/) || [])[1];
    const shortAnswer = shortRaw ? visibleText(shortRaw).replace(/^Short answer:\s*/i, '') : '';
    const homeNode = graphNodes(html).find((n) => typeOf(n) === 'WebPage' && n.url === 'https://zipla.in/');
    const abstract = homeNode && typeof homeNode.abstract === 'string' ? homeNode.abstract : '';
    for (const [where, value] of [['Hero "Short answer"', shortAnswer], ['WebPage abstract', abstract]]) {
      const words = wordCount(value);
      if (words < 45 || words > 60) fail('content', `/ ${where} has ${words} words (45 to 60 required): "${value}"`);
      if (!value.includes('₹4,999') || value.includes('11,999')) fail('content', `/ ${where} must show ₹4,999 and not ₹11,999: "${value}"`);
    }
    if (shortAnswer !== abstract) fail('content', `/ Hero "Short answer" and WebPage abstract differ: "${shortAnswer}" vs "${abstract}"`);
  }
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

// ---------- 4. Razorpay checkout and WhatsApp integrity ----------
// Hardware bundles are bought on one fixed-price Razorpay payment page each. The expected URLs are written out here on
// purpose: the checker is an independent oracle for src/lib/offer.js, so a wrong or swapped link cannot pass by agreeing with itself.
const CHECKOUT = {
  '3yr_11999': { years: 3, price: '11,999', value: '11999', url: 'https://pages.razorpay.com/pl_U7hrZEeHFbaLhd/view' },
  '1yr_4999': { years: 1, price: '4,999', value: '4999', url: 'https://rzp.io/rzp/ygTqBnl' },
};
const CTA_LOCATIONS = new Set(['hero', 'pricing', 'product_page', 'offer_card', 'machine_band', 'machine_card', 'sticky_bar', 'final_cta']);
const isCheckoutHref = (href) => /^https?:\/\/(rzp\.io|pages\.razorpay\.com|razorpay\.me)\//i.test(href) || /checkout\.razorpay\.com/i.test(href);
const hasNoopener = (tag) => /rel="[^"]*\bnoopener\b[^"]*\bnoreferrer\b|rel="[^"]*\bnoreferrer\b[^"]*\bnoopener\b/.test(tag);
const linkText = (html, tag) => {
  const i = html.indexOf(tag);
  const end = html.indexOf('</a>', i);
  return i === -1 || end === -1 ? '' : decodeEntities(html.slice(i + tag.length, end).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
};
const checkoutSeen = { '3yr_11999': 0, '1yr_4999': 0 };
const checkoutUrls = { '3yr_11999': new Set(), '1yr_4999': new Set() };
for (const [p, html] of pages) {
  const order = [];
  const heroOrder = []; // Homepage Hero Buy links only; every other Buy link goes in `order`
  for (const tag of tagsOf(html, 'a')) {
    const href = attr(tag, 'href') || '';
    const bundleId = attr(tag, 'data-bundle');
    check();
    if (isCheckoutHref(href)) {
      const want = CHECKOUT[bundleId];
      if (!want) { fail('checkout', `${p} Razorpay link without a valid data-bundle (${bundleId}): ${href}`); continue; }
      checkoutSeen[bundleId] += 1;
      checkoutUrls[bundleId].add(href);
      if (p === '/' && attr(tag, 'data-cta-location') === 'hero') heroOrder.push(bundleId); else order.push(bundleId);
      if (href !== want.url) fail('checkout', `${p} ${bundleId} Buy link points to ${href}, expected ${want.url}`);
      if (!/^https:\/\//.test(href)) fail('checkout', `${p} Buy link is not https: ${href}`);
      if (attr(tag, 'target') !== '_blank' || !hasNoopener(tag)) fail('checkout', `${p} ${bundleId} Buy link needs target="_blank" rel="noopener noreferrer"`);
      if (attr(tag, 'data-bundle-value') !== want.value) fail('tracking', `${p} ${bundleId} Buy link has data-bundle-value="${attr(tag, 'data-bundle-value')}", expected "${want.value}"`);
      if (!CTA_LOCATIONS.has(attr(tag, 'data-cta-location') || '')) fail('tracking', `${p} ${bundleId} Buy link has data-cta-location="${attr(tag, 'data-cta-location')}"`);
      const text = linkText(html, tag);
      const other = Object.values(CHECKOUT).find((c) => c !== want);
      if (!/^Buy\b/.test(text)) fail('checkout', `${p} ${bundleId} Buy link text must start with "Buy": "${text}"`);
      if (text.includes(`₹${other.price}`)) fail('checkout', `${p} ${bundleId} Buy link shows the other bundle's price: "${text}"`);
      if (/₹/.test(text) && !text.includes(`₹${want.price}`)) fail('checkout', `${p} ${bundleId} Buy link shows the wrong price: "${text}"`);
    } else if (bundleId !== null) {
      fail('tracking', `${p} data-bundle on a link that is not a Razorpay Buy link: ${href}`);
    }
    // Chat links are for pre-sale questions and support only: never a purchase, never tracked as a bundle.
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com\/send|web\.whatsapp\.com\/send)/i.test(href)) {
      if (!href.startsWith(WA_PREFIX)) { fail('whatsapp', `${p} WhatsApp link does not start with ${WA_PREFIX}: ${href}`); continue; }
      const raw = href.slice(WA_PREFIX.length);
      let message = '';
      try {
        message = decodeURIComponent(raw);
        if (encodeURIComponent(message) !== raw) fail('whatsapp', `${p} WhatsApp text is not encodeURIComponent output: ${href}`);
      } catch { fail('whatsapp', `${p} WhatsApp text has invalid percent-encoding: ${href}`); continue; }
      if (!/^Hi, I have a question about the Zipla Billing Machine\.$/.test(message)) fail('whatsapp', `${p} WhatsApp link must be the pre-sale question link, got: ${message}`);
      if (/target="_blank"/.test(tag) && !hasNoopener(tag)) fail('whatsapp', `${p} new-tab WhatsApp link lacks rel="noopener noreferrer"`);
    }
  }
  // 3-Year before 1-Year wherever both appear, and both on the pages that sell.
  // The one exception is the Homepage Hero (data-cta-location="hero" on /): exactly 1-Year left, 3-Year right.
  check();
  const first3 = order.indexOf('3yr_11999'); const first1 = order.indexOf('1yr_4999');
  if (first3 !== -1 && first1 !== -1 && first1 < first3) fail('checkout', `${p} lists the 1-Year Buy link before the 3-Year one`);
  const seen3 = first3 !== -1 || heroOrder.includes('3yr_11999'); const seen1 = first1 !== -1 || heroOrder.includes('1yr_4999');
  if (['/', '/pricing/', '/zipla-billing-machine/'].includes(p) && (!seen3 || !seen1)) fail('checkout', `${p} must have a Buy link for both bundles`);
  if (p === '/' && heroOrder.join(',') !== '1yr_4999,3yr_11999') fail('checkout', `/ Hero must have exactly two Buy links, 1-Year (left) then 3-Year (right); found: ${heroOrder.join(', ') || 'none'}`);
  // Click tracking script (inline in every page): buy_now_click for Buy links, whatsapp_click for chat links, nothing from the old flow.
  check();
  if (!html.includes("'buy_now_click'") || !html.includes("'whatsapp_click'") || /bundle_booking_click/.test(html)) fail('tracking', `${p} click tracking must send buy_now_click and whatsapp_click and no bundle_booking_click`);
}
check();
if (!checkoutSeen['3yr_11999'] || !checkoutSeen['1yr_4999']) fail('checkout', `Buy links missing: ${JSON.stringify(checkoutSeen)}`);
check();
for (const id of Object.keys(CHECKOUT)) if (checkoutUrls[id].size !== 1) fail('checkout', `${id} must use exactly one Razorpay URL, found ${[...checkoutUrls[id]].join(', ') || 'none'}`);
if ([...checkoutUrls['3yr_11999']][0] === [...checkoutUrls['1yr_4999']][0]) fail('checkout', 'the 3-Year and 1-Year Buy links use the same Razorpay URL');
// Razorpay checkout hosts may only appear as those two URLs: in markup, scripts, JSON-LD, anywhere in the build.
for (const file of files.filter((f) => /\.(html|js|css|xml|txt|json)$/.test(f))) {
  check();
  const content = readFileSync(file, 'utf8');
  const allowed = new Set(Object.values(CHECKOUT).map((c) => c.url));
  for (const m of content.matchAll(/https?:\/\/(?:rzp\.io|pages\.razorpay\.com|razorpay\.me)\/[^"'`\s<>)\\,;]*/gi)) {
    if (!allowed.has(m[0])) fail('checkout', `${file} contains a Razorpay checkout URL that is not one of the two bundle pages: ${m[0]}`);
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
    const swPrices = offers.map((o) => String(o.price)).sort();
    if (JSON.stringify(swPrices) !== JSON.stringify(['3999', '9999']) || offers.some((o) => o.priceCurrency !== 'INR')) fail('json-ld', `${p} SoftwareApplication must have exactly a 3999 and a 9999 INR offer, got ${swPrices}`);
  }
}
// Page-specific structured-data requirements.
{
  check();
  const cafe = graphNodes(pages.get('/cafe-pos-software/') || '');
  const faq = cafe.find((n) => typeOf(n) === 'FAQPage');
  const page = cafe.find((n) => typeOf(n) === 'WebPage');
  if (!faq || faq['@id'] !== `${SITE}/cafe-pos-software/#faq`) fail('json-ld', '/cafe-pos-software/ FAQPage.@id must be https://zipla.in/cafe-pos-software/#faq');
  if (!page || page.dateModified !== RENEWAL_PRICE_DATE) fail('json-ld', `/cafe-pos-software/ WebPage.dateModified must be ${RENEWAL_PRICE_DATE}`);

  check();
  const productHtml = pages.get('/zipla-billing-machine/') || '';
  const productPage = graphNodes(productHtml).find((n) => /WebPage/.test(typeOf(n)));
  if (!productPage || productPage.dateModified !== RENEWAL_PRICE_DATE) fail('json-ld', `/zipla-billing-machine/ WebPage.dateModified must be ${RENEWAL_PRICE_DATE}`);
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
  [/₹\s?2,999\b/, 'an old ₹2,999 price'],
  // ₹4,999 is the 1-Year Bundle only; the renewal and the software-only plan are ₹3,999/year or ₹9,999 for 3 years.
  [/₹\s?4,999\s?(\/\s?year|a year|per year)|(renew|software[- ]only)(?:(?!₹)[^.]){0,60}₹\s?4,999/i, '₹4,999 as a renewal or software-only price'],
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
  if (!/Razorpay payment page/i.test(shipping) || !/enter your delivery address/i.test(shipping)) fail('stale', '/shipping-policy/ must say the delivery address is entered on the Razorpay payment page');
  if (!/dispatched within 24 to 48 hours of payment confirmation/i.test(shipping)) fail('stale', '/shipping-policy/ lacks "dispatched within 24 to 48 hours of payment confirmation"');
  if (!/₹11,999/.test(shipping) || !/₹4,999/.test(shipping) || !/Shipping is free/i.test(shipping)) fail('stale', '/shipping-policy/ must state free shipping for both the ₹11,999 and ₹4,999 bundles');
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
  // One cancellation rule for hardware, word for word, wherever it is stated. No second wording of "no refund" anywhere.
  const CANCEL = 'Cancel before dispatch for a full refund. Once the Zipla Billing Machine has been dispatched or delivered, or its licence has been activated, there is no return and no refund, apart from the 48-hour transit-damage cover and the 1-year motherboard warranty.';
  for (const p of ['/refund-policy/', '/pricing/', '/zipla-billing-machine/', '/terms-and-conditions/']) {
    check();
    if (!visibleText(pages.get(p) || '').includes(CANCEL)) fail('cancel-policy', `${p} lacks the exact hardware cancellation rule`);
  }
  for (const [p, html] of pages) {
    check();
    const text = visibleText(html);
    const mentions = (text.match(/no return and no refund/gi) || []).length;
    const exact = text.split(CANCEL).length - 1;
    if (mentions !== exact) fail('cancel-policy', `${p} states the no-refund-after-dispatch rule in other words (${mentions} mentions, ${exact} exact)`);
    if (/\bRTO\b|two-way shipping|refundable if cancelled/i.test(text)) fail('cancel-policy', `${p} still has the old refund/RTO wording`);
  }
  check();
  const terms2 = visibleText(pages.get('/terms-and-conditions/') || '');
  for (const need of ['₹11,999', '₹4,999', '₹3,999/year', '₹9,999 for 3 years', '₹1,999', '14-day free trial']) if (!terms2.includes(need)) fail('stale', `/terms-and-conditions/ lacks "${need}"`);
}
{
  // The private payment arrangement must never reach the public site: markup, metadata, JSON-LD, scripts, assets.
  const LEAKS = [/booking\s+token/i, /\b1,000\s*token/i, /\b500\s*token/i, /packaging\s+video/i, /PASTE_11999_RAZORPAY_URL/];
  for (const [p, html] of pages) {
    check();
    for (const re of LEAKS) { const m = html.match(re); if (m) fail('private-terms', `${p} contains "${m[0]}"`); }
    // "book ... on WhatsApp": checked per sentence of the visible text and, bounded by tags, in raw markup (aria-labels, meta, JSON-LD).
    for (const sentence of visibleText(html, { sentenceBreaks: true }).split('. ')) {
      if (/book\s+.*on\s+whatsapp/i.test(sentence)) fail('private-terms', `${p} sells hardware on WhatsApp: "${sentence.slice(0, 120)}"`);
    }
    const raw = html.match(/\bbook(?:ing|ed)?\b[^<>]{0,80}?\bon\s+whatsapp/i);
    if (raw) fail('private-terms', `${p} markup says "${raw[0]}"`);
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
