## CRITICAL REPO, SEO & DEPLOY SAFETY RULES (NON-NEGOTIABLE)

- NEVER run destructive git/shell commands (`rm -rf`, `git push origin main`, `git push --force`, `git push -f`, `git reset --hard`, `git clean -fd`, `git checkout -- .`, `git restore .`) without explicit written approval from the user in the current turn.
- NEVER deploy directly to production (`wrangler pages deploy`, `wrangler deploy`) without explicit user confirmation.
- NEVER delete, overwrite, or strip critical SEO/GEO/routing files (`robots.txt`, `sitemap*.xml`, `_redirects`, `_headers`, canonical tags, structured JSON-LD schema) unless explicitly instructed.
- NEVER read or modify `.env*` secrets (except `.env.example`), `.claude/settings.json`, or `.claude/hooks/*` unless explicitly instructed.
- Always start Claude Code from the repository root so project hooks stay active.

# zipla.in marketing site: rules for agents

Astro 7 static site (`output: 'static'`, `trailingSlash: 'always'`) for the Zipla Billing Machine, deployed on Cloudflare Pages.
React components are server-rendered only; the one island is `DemoForm client:visible`.

## Before every commit (mandatory)

```bash
npm run build && node scripts/verify-geo.mjs
```

Both must exit 0. `verify-geo.mjs` checks the built `dist/`: prices, FAQs, canonicals, links, WhatsApp links, JSON-LD,
banned words, stale promises, robots.txt and sitemaps. Fix the source, never the checker, unless the rule itself changed.
`node scripts/ping-indexnow.mjs` is a dry run; add `--submit` only after a production deploy is live.

## Prices and offer facts: one source

- Every price, bundle, policy sentence and WhatsApp link comes from `src/lib/offer.js`. Never hardcode ₹ amounts in pages.
- Bundles: 3-Year ₹11,999 (always shown first), 1-Year ₹4,999. Same 58mm Bluetooth printer, box and 1-year motherboard warranty.
  Only exception: the Homepage Hero shows 1-Year left (primary) and 3-Year right (secondary), and its price slip lists only the 1-Year row. Each button's label, URL and `data-bundle` come from one bundle object in `offer.js` and move together. `verify-geo.mjs` enforces this order for `data-cta-location="hero"` on `/` only.
- Software renewal and software-only plan: ₹3,999/year or ₹9,999 for 3 years (`RENEWAL_TERMS`, since 16 Dec 2026).
  ₹4,999 is only the 1-Year Bundle. There is no ₹11,999 or ₹4,999 software-only or renewal price.
- Hardware bundles are bought by direct Razorpay full-payment checkout on the website (`RAZORPAY_3YR_URL` for ₹11,999,
  `RAZORPAY_1YR_URL` for ₹4,999; two different fixed-price pages that also collect the delivery address). No free trial on hardware.
  NEVER publish a booking token, a packaging-video payment split or "book on WhatsApp" for hardware: any such arrangement is
  private and offline. WhatsApp links are for pre-sale questions and support only.
- Every Buy link spreads `buyAttrs(b, location)` (GA4 `buy_now_click`; chat links send `whatsapp_click`) and has
  `target="_blank" rel="noopener noreferrer"`. Cancellation wording is `CANCEL_POLICY`, verbatim.
- 14-day free trial (no credit card required) is for the software-only plan only. Hardware wording is `NO_HARDWARE_TRIAL`.
  The product page, sweet-shop page and blog posts carry no trial wording; `/pricing/` keeps it in its bottom sections only.
- Setup: guided online setup included; optional Delhi NCR in-person visit at ₹1,999.
- Software: Android and Windows; 58mm/80mm printers via Bluetooth or USB. Bluetooth printing is not supported on iPhone.
- Offline billing works only after the menu loads; UPI/Razorpay need internet; no full multi-device offline sync.
- Tax: ZIPLA is not GST-registered. Never claim GST is collected; never add `taxID` or `vatID`.
- Page dates: `PAGE_LASTMOD` in `src/lib/seo.js` feeds `dateModified`, visible "Last updated" lines and sitemap `<lastmod>`.
  Change a page's date only when its content changes. A page missing from the map fails the build.

## Banned visible terms

`Zipla POS`, `POS Software`, `Cloud Software`, `SaaS`, `Billing App`, `Zomato`, `Swiggy`, standalone `Demo`.
Plain "POS" only as secondary search phrasing (blog titles, "restaurant POS billing"), never as the product name.

Exception: "Zipla POS" is the Google Play name of the Android app. It may appear only on `/delete-account/` and in the
Play Store app section of `/privacy-policy/`, inside elements marked `data-playstore-app-name` (on `/delete-account/` the
Layout prop `playstoreAppName` marks the head tags). The checker strips only those nodes before scanning.

## Structured data

- Built in `src/lib/seo.js`; Layout renders one `@graph` per page through `serializeJsonLd` (escapes `<`, `>`, `&`, U+2028/9).
- Use `webPageNode`, `breadcrumbNode` and `faqNode`; FAQ JSON-LD and the visible FAQ list come from the same array.
- Never add AggregateRating, Review, testimonials, customer counts or unverified `sameAs` URLs.

## Privacy and scope

- Public contacts only: kabir@zipla.in, support@zipla.in, WhatsApp +91 7817851009, alias "Kabir",
  region Ghaziabad, Uttar Pradesh / Delhi NCR. No personal names, street addresses or personal email addresses anywhere.
- Never rename, delete or redirect existing URL slugs. Keep trailing slashes.
- Do not change GA4 or cookie-consent code, `public/_headers`, `public/_redirects`, app logic, auth or payment integrations.
- `docs/redesign/` is history. Its prices, Buy now/Razorpay links and policy wording are superseded by `src/lib/offer.js`.
- Pages must not overflow at a 360px viewport width.
