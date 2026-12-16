// Shared SEO helpers: JSON-LD serialization, the site-wide entity nodes and the one page-date map.
// Layout.astro renders one @graph per page from these nodes; astro.config.mjs reads PAGE_LASTMOD for the sitemap.
import {
  PRODUCT_NAME, ENTERPRISE_NAME, CONTACT, BUNDLES, SOFTWARE_ONLY, PRINTER_BUNDLED, PRINTER_COMPAT,
  WARRANTY_POLICY, PAYMENT_POLICY, RENEWAL_POLICY, RENEWAL_TERMS,
} from './offer.js';

export const SITE = 'https://zipla.in';
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const PRODUCT_ID = `${SITE}/#product`;
export const SOFTWARE_ID = `${SITE}/#software`;
export const PRODUCT_URL = `${SITE}/zipla-billing-machine/`;

/** Release date of the December 2026 pricing alignment. Only pages whose content changed in that release carry it. */
export const RELEASE_DATE = '2026-12-04';
/** Renewal and software-only price change to ₹3,999/year or ₹9,999 for 3 years, plus the Sprint 1 to 3 page upgrades. */
export const RENEWAL_PRICE_DATE = '2026-12-16';

/**
 * Last significant content change per public page, keyed by pathname with a trailing slash.
 * Used for WebPage.dateModified, visible "Last updated" lines and the sitemap <lastmod>.
 * Pages whose only change was a shared banner or footer link keep their previous date. A page missing here fails the
 * build (the sitemap serializer in astro.config.mjs throws), so every new page needs an entry.
 */
export const PAGE_LASTMOD = {
  '/': RENEWAL_PRICE_DATE,
  '/zipla-billing-machine/': RENEWAL_PRICE_DATE,
  '/pricing/': RENEWAL_PRICE_DATE,
  '/faq/': RENEWAL_PRICE_DATE,
  '/cafe-pos-software/': RENEWAL_PRICE_DATE,
  '/restaurant-pos-software/': RENEWAL_PRICE_DATE,
  '/bluetooth-mini-billing-machine/': RENEWAL_PRICE_DATE,
  '/small-shop-billing-machine/': RENEWAL_PRICE_DATE,
  '/restaurant-billing-machine/': RENEWAL_PRICE_DATE,
  '/bakery-billing-machine/': RENEWAL_PRICE_DATE,
  '/coffee-shop-billing-machine/': RENEWAL_PRICE_DATE,
  '/bakery-billing-software/': RENEWAL_PRICE_DATE,
  '/sweet-shop-billing/': RENEWAL_PRICE_DATE,
  '/qsr-billing-software/': RENEWAL_PRICE_DATE,
  '/dhaba-billing-software/': RENEWAL_PRICE_DATE,
  '/blog/': RENEWAL_PRICE_DATE,
  '/blog/restaurant-pos-software-checklist/': RENEWAL_PRICE_DATE,
  '/blog/restaurant-pos-software-price-india/': RENEWAL_PRICE_DATE,
  '/blog/restaurant-dhaba-gst-invoice-guide-2026/': RENEWAL_PRICE_DATE,
  '/blog/restaurant-pos-vs-billing-software/': RENEWAL_PRICE_DATE,
  '/blog/sweet-shop-bill-format-receipt-sample/': RENEWAL_PRICE_DATE,
  '/contact-us/': '2026-09-22',
  '/shipping-policy/': RELEASE_DATE,
  '/refund-policy/': RENEWAL_PRICE_DATE,
  '/terms-and-conditions/': RELEASE_DATE,
  '/privacy-policy/': '2026-12-02',
  '/delete-account/': '2026-12-02',
};

/** Normalize a URL or pathname to the PAGE_LASTMOD key form: leading and trailing slash, no query or hash. */
export function normalizePath(urlOrPath) {
  const pathname = /^https?:\/\//.test(urlOrPath) ? new URL(urlOrPath).pathname : String(urlOrPath).split(/[?#]/)[0];
  const withLead = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

export function pageDate(urlOrPath) {
  return PAGE_LASTMOD[normalizePath(urlOrPath)];
}

/** "2026-12-04" -> "4 December 2026" (fixed English month names, no locale dependency). */
export function formatDate(iso) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

/** "2026-12-04" -> "December 4, 2026" (the Terms notice uses this order). */
export function formatDateMDY(iso) {
  const [day, month, year] = formatDate(iso).split(' ');
  return `${month} ${day}, ${year}`;
}

/** "2026-12-04" -> "December 2026". */
export function formatMonth(iso) {
  return formatDate(iso).replace(/^\d+ /, '');
}

/** Deep copy without null, undefined or empty-string values, so an optional field never ships as "key": null. */
export function pruneEmpty(value) {
  if (Array.isArray(value)) return value.map(pruneEmpty).filter((v) => v !== null && v !== undefined && v !== '');
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .map(([k, v]) => [k, pruneEmpty(v)])
        .filter(([, v]) => v !== null && v !== undefined && v !== ''),
    );
  }
  return value;
}

/** Keeps the first node for each @id, so a page graph can never ship the same entity twice. */
export function dedupeGraph(nodes) {
  const seen = new Set();
  return nodes.filter((node) => {
    const id = node && node['@id'];
    if (!id) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

/**
 * JSON for a <script type="application/ld+json"> body. Drops null/undefined/empty values, then escapes the characters
 * that could end the script element or break JavaScript parsers (<, >, &, U+2028, U+2029). The output is still valid JSON.
 */
export function serializeJsonLd(data) {
  return JSON.stringify(pruneEmpty(data))
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// ---------- site-wide nodes ----------
export const organizationNode = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: ENTERPRISE_NAME,
  // "Zipla POS" is the Play Store name of the Android app; it lives only here and on the Play Store compliance pages.
  alternateName: [PRODUCT_NAME, 'Zipla POS'],
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/zipla-logo.webp`, width: 640, height: 211 },
  description: `${ENTERPRISE_NAME} is an ${CONTACT.registration} in ${CONTACT.region}. It sells the ${PRODUCT_NAME}, a ${PRINTER_BUNDLED} bundled with billing software for Indian food businesses.`,
  email: CONTACT.email,
  telephone: CONTACT.phoneDisplay,
  areaServed: 'IN',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Ghaziabad',
    addressRegion: 'Uttar Pradesh',
    addressCountry: 'IN',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: CONTACT.email,
    telephone: CONTACT.phoneDisplay,
    areaServed: 'IN',
  },
  sameAs: [
    'https://www.youtube.com/@ziplapos',
    'https://www.instagram.com/poszipla/',
    'https://x.com/ziplapos',
    // TODO: add the Google Play Store listing, LinkedIn, IndiaMART, G2 and SoftwareSuggest profile URLs once each is verified.
  ],
};

export const websiteNode = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: PRODUCT_NAME,
  url: `${SITE}/`,
  publisher: { '@id': ORG_ID },
};

export const productNode = {
  '@type': 'Product',
  '@id': PRODUCT_ID,
  name: PRODUCT_NAME,
  url: PRODUCT_URL,
  sku: 'ZIPLA-BM-58MM',
  image: `${SITE}/images/hero-printer-billing-machine.webp`,
  description: `${PRODUCT_NAME}: a ${PRINTER_BUNDLED} bundled with billing software for Indian restaurants, cafes, bakeries, sweet shops, QSRs and dhabas. The 3-Year Bundle includes 3 years of software and the 1-Year Bundle includes 12 months. ${RENEWAL_POLICY} The software works on Android and Windows with ${PRINTER_COMPAT}.`,
  category: 'Bluetooth thermal billing printer with billing software',
  brand: { '@id': ORG_ID },
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'Bundled printer', value: `${PRINTER_BUNDLED} (no ink or cartridge required)` },
    { '@type': 'PropertyValue', name: 'Battery backup', value: '6 to 8 hours' },
    { '@type': 'PropertyValue', name: 'Included in the box', value: '58mm Bluetooth thermal printer, charging cable/charger, 2 sample thermal paper rolls (same for both bundles)' },
    { '@type': 'PropertyValue', name: 'Billing software included', value: '3 years (3-Year Bundle) or 12 months (1-Year Bundle)' },
    { '@type': 'PropertyValue', name: 'Software printer compatibility', value: `${PRINTER_COMPAT} on Android and Windows; Bluetooth printing is not supported on iPhone` },
    { '@type': 'PropertyValue', name: 'Warranty', value: WARRANTY_POLICY },
  ],
  offers: BUNDLES.map((b) => ({
    '@type': 'Offer',
    name: b.name,
    sku: `ZIPLA-BM-${b.years}Y`,
    description: `${b.includes}. ${PAYMENT_POLICY}`,
    url: PRODUCT_URL,
    price: String(b.amount),
    priceCurrency: 'INR',
    priceValidUntil: '2027-12-31',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    areaServed: 'IN',
    seller: { '@id': ORG_ID },
    // From the Shipping Policy (offer.js PAYMENT_POLICY and DELIVERY_POLICY): free delivery across India, dispatched
    // within 24 to 48 hours of payment confirmation, delivered 3 to 4 working days after dispatch.
    // No hasMerchantReturnPolicy: hardware has no return after dispatch, and the owner chose not to mark that up.
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'INR' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 4, unitCode: 'DAY' },
      },
    },
  })),
};

export const softwareNode = {
  '@type': 'SoftwareApplication',
  '@id': SOFTWARE_ID,
  name: `${PRODUCT_NAME} billing software`,
  url: `${SITE}/pricing/`,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Android, Windows',
  description: 'Billing and ordering software for Indian food businesses: counter billing, configured GST and non-GST bills, Table QR Ordering, Customer QR Home Ordering, Kitchen Display System, sales reports, and offline billing after the menu loads.',
  featureList: [
    'Counter billing and invoice generation',
    'Mobile billing on Android phones and tablets',
    'Billing on Windows PCs and laptops',
    'Staff roles',
    'Barcode scanning to add packaged products to inventory',
    'GST calculation using the restaurant\'s configured rates',
    'Offline billing after the menu loads',
    'Online payments through the restaurant\'s own Razorpay account when online',
    'Table QR Ordering',
    'Customer QR Home Ordering',
    'Captain App: waiters take table orders on a phone or tablet, sent to the counter and kitchen KOT',
    'Own delivery staff can connect directly with the customer on direct delivery orders, including Customer Home QR orders',
    'Google review prompt after a Table QR or Customer Home QR order is completed',
    'Kitchen Display System and cashier-to-kitchen handoff',
    'Sales analytics and day-close reports',
    'WhatsApp bill sharing',
    `Thermal printing on ${PRINTER_COMPAT}`,
  ],
  author: { '@id': ORG_ID },
  offers: [
    { years: 1, amount: SOFTWARE_ONLY.amount },
    { years: 3, amount: SOFTWARE_ONLY.threeYearAmount },
  ].map(({ years, amount }) => ({
    '@type': 'Offer',
    name: `${SOFTWARE_ONLY.name}, ${years} ${years === 1 ? 'year' : 'years'}`,
    description: `Billing software without the printer, ${RENEWAL_TERMS}, ${SOFTWARE_ONLY.forWho}. Starts with a ${SOFTWARE_ONLY.trial}. Also the renewal price after a bundle's included term.`,
    url: `${SITE}/pricing/`,
    price: String(amount),
    priceCurrency: 'INR',
    seller: { '@id': ORG_ID },
  })),
};

// ---------- per-page node builders ----------
/** WebPage (or a subtype such as ContactPage) for a page, with its canonical URL and its PAGE_LASTMOD date. */
export function webPageNode({ path, name, description, type = 'WebPage', about = { '@id': ORG_ID }, extra = {} }) {
  const url = `${SITE}${normalizePath(path)}`;
  const node = {
    '@type': type,
    '@id': url,
    url,
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    about,
    inLanguage: 'en-IN',
    ...extra,
  };
  const modified = pageDate(path);
  if (modified) node.dateModified = modified;
  if (normalizePath(path) !== '/') node.breadcrumb = { '@id': `${url}#breadcrumb` };
  return node;
}

/** BreadcrumbList: Home, then the given [name, path] pairs. */
export function breadcrumbNode(path, trail) {
  const url = `${SITE}${normalizePath(path)}`;
  const items = [['Home', '/'], ...trail];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${normalizePath(p)}` })),
  };
}

/** FAQPage built from the same { question, answer } array the page renders, so markup and visible FAQs stay 1-to-1. */
export function faqNode(path, faqs) {
  const url = `${SITE}${normalizePath(path)}`;
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}
