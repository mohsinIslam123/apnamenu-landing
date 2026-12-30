// Single source of truth for the Zipla Billing Machine offer, Razorpay link and policies on zipla.in.
// Pages, components, JSON-LD (src/lib/seo.js) and legal pages import from here. Do not hardcode prices elsewhere.
//
// Verified Offer Ground Truth (December 2026):
// - Single Hero Offer: ₹4,999 all-inclusive (Under ₹12/day) — Zipla Billing Machine (58mm Bluetooth thermal receipt
//   printer) + 15 Months Zipla Billing Software (1 Year + 3 Months Extra).
// - All-included at ₹0 extra: Table QR Digital Menu, Home QR Ordering Website with Live Order Status,
//   and Kitchen Screen Sync + Inventory + 3 Separate PINs.
// - Free pan-India shipping, dispatched within 24–48 hours of payment confirmation.
// - Software renewal after the included 15 months: ₹3,999/year (or ₹9,999 for 3 years), all-inclusive
//   (Billing + Table QR + Home QR + Kitchen Screen, zero extra add-on fees).
// - Full online payment on the verified fixed-price Razorpay checkout page. No trial period on hardware.
// - Guided online setup included; optional in-person onboarding visit in Delhi NCR at ₹1,999.

export const PRODUCT_NAME = 'Zipla Billing Machine';
export const ENTERPRISE_NAME = 'ZIPLA';

// ---------- contact (public business contacts only) ----------
export const WHATSAPP_NUMBER = '917817851009';
export const WHATSAPP_DISPLAY = '078178 51009';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const CONTACT = {
  email: 'support@zipla.in',
  supportEmail: 'support@zipla.in',
  phoneDisplay: WHATSAPP_DISPLAY,
  phoneHref: `tel:+${WHATSAPP_NUMBER}`,
  region: 'Ghaziabad, Uttar Pradesh (Delhi NCR), India',
  registration: 'MSME Udyam-registered micro-enterprise',
};

/** WhatsApp chat link with a prefilled, URL-encoded message. The only wa.me builder on the site. */
export function waLink(message) {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

/** General pre-sale question or support on WhatsApp. */
export const ASK_WHATSAPP_URL = waLink(`Hi, I have a question about the ${PRODUCT_NAME}.`);

// ---------- money ----------
// Plain digit grouping (no ICU dependency). Every amount on the site is under ₹1 lakh, where Indian and Western grouping match.
const inr = (amount) => `₹${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

export const ONSITE_VISIT = { amount: 1999, text: inr(1999) };
export const RENEWAL = {
  amount: 3999,
  text: inr(3999),
  perYear: `${inr(3999)}/year`,
  threeYearAmount: 9999,
  threeYearText: inr(9999),
  perThreeYears: `${inr(9999)} for 3 years`,
};
/** "₹3,999/year or ₹9,999 for 3 years": the one way both renewal terms are written. */
export const RENEWAL_TERMS = `${RENEWAL.perYear} or ${RENEWAL.perThreeYears}`;

// ---------- policies (plain sentences, reused verbatim) ----------
export const PAYMENT_POLICY = 'Buy online: pay ₹4,999 in full on the verified Razorpay checkout page and enter your delivery address there. Dispatched within 24–48 hours of payment confirmation.';
export const PAYMENT_POLICY_SHORT = 'Free pan-India shipping · dispatched in 24–48 hours';
export const NO_HARDWARE_TRIAL = 'All-inclusive hardware bundle; no trial period.';
/** Hardware cancellation and refund rule, shown verbatim on the Refund Policy, Pricing and the product page. */
export const CANCEL_POLICY = 'Cancel before dispatch for a full refund. Once the Zipla Billing Machine has been dispatched or delivered, or its licence has been activated, there is no return and no refund, apart from the 48-hour transit-damage cover and the 1-year motherboard warranty.';
export const SETUP_POLICY = `Guided online setup included; optional Delhi NCR in-person visit at ${ONSITE_VISIT.text}`;
export const DELIVERY_POLICY = 'Free pan-India shipping, dispatched within 24–48 hours, delivered in 3 to 4 working days after dispatch.';
export const WARRANTY_POLICY = '1-year manufacturing warranty on the printer motherboard, with repair support. Physical, water and burn damage are not covered.';
export const RENEWAL_POLICY = `After the included 15 months, the billing software renews at ${RENEWAL_TERMS}, all-inclusive (Billing + Table QR + Home QR + Kitchen Screen, zero extra add-on fees).`;
/** Exact pricing note: ZIPLA is an MSME Udyam-registered micro-enterprise with final, all-inclusive prices. */
export const TAX_NOTE = 'All listed prices are final and all-inclusive. ZIPLA is an MSME Udyam-registered micro-enterprise.';

// ---------- verified Razorpay checkout ----------
export const RAZORPAY_CHECKOUT_URL = 'https://pages.razorpay.com/pl_TubnMCyPh84INx/view'; // Verified fixed ₹4,999 checkout
const RAZORPAY_URL_PATTERN = /^https:\/\/pages\.razorpay\.com\/[A-Za-z0-9_-]+\/view$/;
if (!RAZORPAY_URL_PATTERN.test(RAZORPAY_CHECKOUT_URL)) {
  throw new Error(`offer.js: RAZORPAY_CHECKOUT_URL must be a verified Razorpay Payment Page URL, got "${RAZORPAY_CHECKOUT_URL}"`);
}

// ---------- all-included value items ----------
export const INCLUDED_ITEMS = [
  { label: `${PRODUCT_NAME} (58mm Bluetooth thermal receipt printer)`, tag: 'Included' },
  { label: '15 Months Zipla Billing Software (1 Year + 3 Months Extra)', tag: 'Included' },
  { label: 'Table QR Digital Menu', tag: '₹0 extra' },
  { label: 'Home QR Ordering Website with Live Order Status', tag: '₹0 extra' },
  { label: 'Kitchen Screen Sync + Inventory + 3 Separate PINs', tag: '₹0 extra' },
];

// ---------- single hero bundle (₹4,999, 15 months = 1 year + 3 months extra) ----------
function createHeroBundle({ months, amount, badge, buyUrl }) {
  const priceText = inr(amount);
  const days = months * 30; // 15 months * 30 days = 450 days -> ₹11.11/day (Under ₹12/day)
  const softwareTerm = `${months} months (1 year + 3 months extra)`;
  const softwareShort = `${months} Months`;
  const name = `${PRODUCT_NAME} — ${softwareShort} Included`;
  return {
    id: `${months}m`,
    // GA4 bundle_id read by Layout.astro from data-bundle on Buy links (see buyAttrs).
    trackingId: `${months}m_${amount}`,
    months,
    // @deprecated — temporary compatibility field for untouched components (Chunks 2–5); prefer `months`.
    years: 1,
    amount,
    priceText,
    name,
    short: `${softwareShort} Included`,
    compact: `${priceText} · ${softwareShort}`,
    badge,
    softwareTerm,
    softwareShort,
    includes: `58mm Bluetooth thermal receipt printer + ${months} months Zipla Billing Software (1 year + 3 months extra)`,
    buyLabel: `Buy Now — ${priceText}`,
    buyCompact: `Buy ${priceText}`,
    buyAria: `Buy the ${name} for ${priceText} on Razorpay (opens in a new tab)`,
    buyUrl,
    // Spread over 15 months (450 days): ₹11.11/day, ₹333.27/month.
    perDayText: `₹${(amount / days).toFixed(2)}`,
    perMonthText: `₹${(amount / months).toFixed(2)}`,
    underPerDayText: `Under ₹${Math.ceil(amount / days)}/day`,
  };
}

/**
 * Data attributes for a Razorpay Buy link, spread onto the <a>: {...buyAttrs(b, 'hero')}.
 * Layout.astro sends one GA4 buy_now_click { bundle_id, value, currency: 'INR', cta_location } per click on these links
 * (consent-gated). cta_location names the section, not the page. Intent to buy, not a sale.
 */
export const CTA_LOCATIONS = ['hero', 'pricing', 'product_page', 'offer_card', 'machine_band', 'machine_card', 'sticky_bar', 'final_cta'];
export function buyAttrs(b, location) {
  if (!CTA_LOCATIONS.includes(location)) throw new Error(`buyAttrs: unknown cta_location "${location}"`);
  return { 'data-bundle': b.trackingId, 'data-bundle-value': String(b.amount), 'data-cta-location': location };
}

export const HERO_BUNDLE = createHeroBundle({
  months: 15,
  amount: 4999,
  badge: '1 Year + 3 Months Extra',
  buyUrl: RAZORPAY_CHECKOUT_URL,
});
export const BUNDLE_15M = HERO_BUNDLE;
export const BUNDLES = [HERO_BUNDLE];

/** Compact bundle line for tight mobile strips: "₹4,999 · 15 Months". */
export const BUNDLES_COMPACT = HERO_BUNDLE.compact;

// ---------- deprecated compatibility aliases (remove in Chunk 6) ----------
// Kept strictly mapped to the single ₹4,999 15-Month hero bundle and verified Razorpay checkout so untouched
// pages in Chunks 2–5 stay build-green and never link to retired checkout pages.
// @deprecated — remove in Chunk 6
export const RAZORPAY_3YR_URL = RAZORPAY_CHECKOUT_URL;
// @deprecated — remove in Chunk 6
export const RAZORPAY_1YR_URL = RAZORPAY_CHECKOUT_URL;
// @deprecated — remove in Chunk 6
export const BUNDLE_3Y = HERO_BUNDLE;
// @deprecated — remove in Chunk 6
export const BUNDLE_1Y = HERO_BUNDLE;
// @deprecated — remove in Chunk 6
export const THREE_YEAR_COST_1Y_ROUTE = HERO_BUNDLE.amount;
// @deprecated — remove in Chunk 6
export const THREE_YEAR_SAVING = 0;
// @deprecated — remove in Chunk 6
export const THREE_YEAR_COST_1Y_ROUTE_TEXT = HERO_BUNDLE.priceText;
// @deprecated — remove in Chunk 6
export const THREE_YEAR_SAVING_TEXT = inr(0);

// ---------- renewal plan compatibility object ----------
export const SOFTWARE_ONLY = {
  name: 'Software renewal',
  amount: RENEWAL.amount,
  priceText: RENEWAL.text,
  perYear: RENEWAL.perYear,
  threeYearAmount: RENEWAL.threeYearAmount,
  perThreeYears: RENEWAL.perThreeYears,
  terms: RENEWAL_TERMS,
  trial: NO_HARDWARE_TRIAL,
  trialCta: 'Ask on WhatsApp',
  registerUrl: ASK_WHATSAPP_URL,
  forWho: 'for renewing after the included 15 months',
};
export const TRIAL_SCOPE_NOTE = NO_HARDWARE_TRIAL;

// ---------- capability facts ----------
export const PRINTER_BUNDLED = '58mm Bluetooth thermal receipt printer';
export const PRINTER_COMPAT = '58mm Bluetooth thermal receipt printer';
export const DEVICES = 'Android phones and tablets';
export const IPHONE_NOTE = 'Bluetooth thermal printing is not supported on iPhone.';
export const DEVICE_NOTE = `The billing software runs on ${DEVICES} and prints to the included ${PRINTER_COMPAT}. ${IPHONE_NOTE}`;
export const OFFLINE_NOTE = 'After the menu has loaded with internet, bills can be created offline. UPI and Razorpay online payments need internet (the restaurant connects its own Razorpay account), and full multi-device offline sync is not included.';
export const REVIEWS_NOTE = 'After a Table QR or Customer Home QR order is completed, the customer is prompted to leave a Google Review.';
export const CAPTAIN_NOTE = 'Waiter takes the order right at the table on a phone or tablet. It reaches the counter and the kitchen screen straight away: fewer rush-hour mistakes, no running back and forth.';
export const DELIVERY_CONNECT_NOTE = 'On direct delivery orders, including Customer Home QR orders, your own delivery staff can connect directly with the customer for the address or doorstep handover, without calling the billing counter again and again for contact details.';

// ---------- composed answers reused by FAQs on several pages ----------
export const BUNDLES_SENTENCE = `${PRODUCT_NAME} is ${HERO_BUNDLE.priceText} all-inclusive (${HERO_BUNDLE.underPerDayText}): a ${PRINTER_BUNDLED} plus ${HERO_BUNDLE.softwareTerm} of Zipla Billing Software, with Table QR Digital Menu, Home QR Ordering Website, Kitchen Screen Sync, Inventory, and 3 Separate PINs included at ₹0 extra.`;
export const PRICE_ANSWER = `${BUNDLES_SENTENCE} ${RENEWAL_POLICY} ${NO_HARDWARE_TRIAL}`;
export const BUNDLE_PRICE_ANSWER = PRICE_ANSWER;
export const TRIAL_ANSWER = `${NO_HARDWARE_TRIAL} Buy online with full payment of ${HERO_BUNDLE.priceText} on the verified Razorpay checkout page, with free pan-India shipping dispatched within 24–48 hours.`;
export const DEVICE_ANSWER = `Yes. ${DEVICE_NOTE}`;
export const OFFLINE_ANSWER = OFFLINE_NOTE;
