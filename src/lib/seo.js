// Shared SEO helpers: JSON-LD serialization, the site-wide entity nodes and the one page-date map.
// Layout.astro renders one @graph per page from these nodes; astro.config.mjs reads PAGE_LASTMOD for the sitemap.
import {
  PRODUCT_NAME, ENTERPRISE_NAME, CONTACT, HERO_BUNDLE, PRINTER_BUNDLED,
  PAYMENT_POLICY, RENEWAL_POLICY,
} from './offer.js';

export const SITE = 'https://zipla.in';
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const PRODUCT_ID = `${SITE}/#product`;
export const SOFTWARE_ID = `${SITE}/#software`;
export const PRODUCT_URL = `${SITE}/zipla-billing-machine/`;
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.zipla.pos';

/** Release date of the December 2026 pricing alignment. Only pages whose content changed in that release carry it. */
export const RELEASE_DATE = '2026-12-04';
/** Renewal and software-only price change to ₹3,999/year or ₹9,999 for 3 years, plus the Sprint 1 to 3 page upgrades. */
export const RENEWAL_PRICE_DATE = '2026-12-16';

/** Release date of the December 31, 2026 Path A ₹4,999 15-Month offer and SEO overhaul. */
export const DEC31_OVERHAUL_DATE = '2026-12-31';

/**
 * Last significant content change per public page, keyed by pathname with a trailing slash.
 * Used for WebPage.dateModified, visible "Last updated" lines and the sitemap <lastmod>.
 * Pages whose only change was a shared banner or footer link keep their previous date. A page missing here fails the
 * build (the sitemap serializer in astro.config.mjs throws), so every new page needs an entry.
 */
export const PAGE_LASTMOD = {
  '/': DEC31_OVERHAUL_DATE,
  '/zipla-billing-machine/': DEC31_OVERHAUL_DATE,
  '/pricing/': DEC31_OVERHAUL_DATE,
  '/faq/': DEC31_OVERHAUL_DATE,
  '/cafe-pos-software/': DEC31_OVERHAUL_DATE,
  '/restaurant-pos-software/': DEC31_OVERHAUL_DATE,
  '/bluetooth-mini-billing-machine/': DEC31_OVERHAUL_DATE,
  '/small-shop-billing-machine/': DEC31_OVERHAUL_DATE,
  '/restaurant-billing-machine/': DEC31_OVERHAUL_DATE,
  '/bakery-billing-machine/': DEC31_OVERHAUL_DATE,
  '/coffee-shop-billing-machine/': DEC31_OVERHAUL_DATE,
  '/bakery-billing-software/': DEC31_OVERHAUL_DATE,
  '/sweet-shop-billing/': DEC31_OVERHAUL_DATE,
  '/qsr-billing-software/': DEC31_OVERHAUL_DATE,
  '/dhaba-billing-software/': DEC31_OVERHAUL_DATE,
  '/blog/': DEC31_OVERHAUL_DATE,
  '/blog/restaurant-pos-software-checklist/': DEC31_OVERHAUL_DATE,
  '/blog/restaurant-pos-software-price-india/': DEC31_OVERHAUL_DATE,
  '/blog/restaurant-dhaba-gst-invoice-guide-2026/': DEC31_OVERHAUL_DATE,
  '/blog/restaurant-pos-vs-billing-software/': DEC31_OVERHAUL_DATE,
  '/blog/sweet-shop-bill-format-receipt-sample/': DEC31_OVERHAUL_DATE,
  '/contact-us/': DEC31_OVERHAUL_DATE,
  '/shipping-policy/': DEC31_OVERHAUL_DATE,
  '/refund-policy/': DEC31_OVERHAUL_DATE,
  '/terms-and-conditions/': DEC31_OVERHAUL_DATE,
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
  alternateName: [PRODUCT_NAME, 'Zipla POS'],
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/zipla-logo.webp`, width: 640, height: 211 },
  description: `${ENTERPRISE_NAME} is an ${CONTACT.registration} in Muradnagar, Uttar Pradesh, India. It sells the ${PRODUCT_NAME}, a ${PRINTER_BUNDLED} bundled with 15 months of Zipla Billing Software for Indian food businesses.`,
  email: CONTACT.email,
  telephone: '+91-7817851009',
  areaServed: 'IN',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Muradnagar',
    addressRegion: 'Uttar Pradesh',
    postalCode: '201206',
    addressCountry: 'IN',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    telephone: '+91-7817851009',
    email: CONTACT.email,
    areaServed: 'IN',
    availableLanguage: ['English', 'Hindi'],
  },
  sameAs: [
    PLAY_STORE_URL,
    'https://www.youtube.com/@ziplapos',
    'https://www.instagram.com/poszipla/',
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
  alternateName: ['Zipla POS', 'Zipla Billing Software'],
  url: PRODUCT_URL,
  sku: 'ZIPLA-BM-58MM',
  image: `${SITE}/images/hero-printer-billing-machine.webp`,
  description: `${PRODUCT_NAME}: a ${PRINTER_BUNDLED} with 15 Months Zipla Billing Software (1 Year + 3 Months Extra), ${HERO_BUNDLE.underPerDayText}. Includes Android smartphone billing, offline billing after menu load, Cash and UPI split payments, Table QR and Home QR ordering with Kitchen Screen sync and live order status, inventory, and 3 separate PINs.`,
  category: 'Bluetooth thermal billing printer with billing software',
  brand: { '@id': ORG_ID },
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'Bundled printer', value: `${PRINTER_BUNDLED} (no ink or cartridge required)` },
    { '@type': 'PropertyValue', name: 'Battery backup', value: '6 to 8 hours' },
    { '@type': 'PropertyValue', name: 'Included in the box', value: '58mm Bluetooth thermal receipt printer, charging cable/charger, 2 sample thermal paper rolls' },
    { '@type': 'PropertyValue', name: 'Billing software included', value: '15 Months Zipla Billing Software (1 Year + 3 Months Extra)' },
    { '@type': 'PropertyValue', name: 'Device compatibility', value: 'Android smartphones and tablets; Bluetooth thermal printing is not supported on iPhone' },
    { '@type': 'PropertyValue', name: 'Warranty', value: '1-year manufacturing warranty' },
  ],
  offers: {
    '@type': 'Offer',
    name: HERO_BUNDLE.name,
    sku: 'ZIPLA-BM-15M',
    description: `${HERO_BUNDLE.includes}. ${PAYMENT_POLICY}`,
    url: PRODUCT_URL,
    price: String(HERO_BUNDLE.amount),
    priceCurrency: 'INR',
    priceValidUntil: '2027-12-31',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    areaServed: 'IN',
    seller: { '@id': ORG_ID },
    // From the Shipping Policy (offer.js PAYMENT_POLICY and DELIVERY_POLICY): free delivery across India, dispatched
    // within 24 to 48 working hours of payment confirmation, delivered 3 to 4 working days after dispatch.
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
  },
};

export const softwareNode = {
  '@type': 'SoftwareApplication',
  '@id': SOFTWARE_ID,
  name: 'Zipla POS',
  alternateName: 'Zipla Billing Software',
  url: `${SITE}/pricing/`,
  downloadUrl: PLAY_STORE_URL,
  installUrl: PLAY_STORE_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Android',
  description: 'Zipla Billing Software for Indian food businesses: Android smartphone billing, offline billing after menu load, Cash and UPI split payments, Table QR digital menu, Home QR ordering website with live order status, Kitchen Screen sync, inventory tracking, 3 separate PINs, and 58mm Bluetooth thermal receipt printing.',
  featureList: [
    'Android smartphone and tablet billing',
    '58mm Bluetooth thermal receipt printing',
    'Offline billing after the menu loads',
    'Cash and UPI split payments',
    'Table QR Digital Menu',
    'Home QR Ordering Website with Live Order Status',
    'Kitchen Screen sync',
    'Inventory tracking with low-stock alerts',
    '3 separate PINs for owner and staff access',
    'Sales analytics and day-close reports',
    'Google Review prompt after completed QR orders',
  ],
  author: { '@id': ORG_ID },
  offers: {
    '@type': 'Offer',
    name: HERO_BUNDLE.name,
    url: `${SITE}/pricing/`,
    price: String(HERO_BUNDLE.amount),
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    description: `15 months of Zipla Billing Software (1 year + 3 months extra) is included with the ${HERO_BUNDLE.priceText} ${PRODUCT_NAME} hardware bundle. ${RENEWAL_POLICY}`,
    seller: { '@id': ORG_ID },
  },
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
