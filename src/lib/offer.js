// Single source of truth for every price, bundle, Razorpay link and offer policy on zipla.in.
// Pages, components, JSON-LD (src/lib/seo.js) and the legal pages import from here. Do not hardcode a price anywhere else:
// scripts/verify-geo.mjs fails the build output if the published facts drift.
//
// Locked facts (December 2026):
// - Hardware bundles: 3-Year Bundle ₹11,999 (shown first) and 1-Year Bundle ₹4,999 (shown second). Same 58mm Bluetooth
//   thermal printer, box contents and 1-year motherboard warranty; only the included software period differs.
// - Software renewal after the included term, and the software-only plan: ₹3,999/year or ₹9,999 for 3 years
//   (changed 16 December 2026 from ₹4,999/year).
// - Hardware bundles are bought on the website with full payment on a Razorpay payment page (one fixed-price page per bundle).
//   Any other payment arrangement is private and offline: never publish it on the website. No free trial on hardware.
// - Software-only plan (for owners with a compatible printer): 14-day free trial, no credit card required.
// - Guided online setup included; optional in-person onboarding visit in Delhi NCR at ₹1,999.

export const PRODUCT_NAME = 'Zipla Billing Machine';
export const ENTERPRISE_NAME = 'ZIPLA';

// ---------- contact (public business contacts only) ----------
export const WHATSAPP_NUMBER = '917817851009';
export const WHATSAPP_DISPLAY = '+91 7817851009';
export const CONTACT = {
  email: 'kabir@zipla.in',
  supportEmail: 'support@zipla.in',
  phoneDisplay: WHATSAPP_DISPLAY,
  phoneHref: 'tel:+917817851009',
  alias: 'Kabir',
  region: 'Ghaziabad, Uttar Pradesh (Delhi NCR), India',
  registration: 'MSME Udyam-registered micro-enterprise',
};

/** WhatsApp chat link with a prefilled, URL-encoded message. The only wa.me builder on the site. */
export function waLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** General pre-sale question or support on WhatsApp. Never the way to buy a hardware bundle. */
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
export const PAYMENT_POLICY = 'Buy online: pay the full amount on a Razorpay payment page and enter your delivery address there. We dispatch within 24 to 48 hours of payment confirmation.';
export const PAYMENT_POLICY_SHORT = 'Full payment on Razorpay, dispatched in 24 to 48 hours';
export const NO_HARDWARE_TRIAL = 'Hardware bundles have no trial period.';
/** Hardware cancellation and refund rule, shown verbatim on the Refund Policy, Pricing and the product page. */
export const CANCEL_POLICY = 'Cancel before dispatch for a full refund. Once the Zipla Billing Machine has been dispatched or delivered, or its licence has been activated, there is no return and no refund, apart from the 48-hour transit-damage cover and the 1-year motherboard warranty.';
export const SETUP_POLICY = `Guided online setup included; optional Delhi NCR in-person visit at ${ONSITE_VISIT.text}`;
export const DELIVERY_POLICY = 'Free delivery across India, 3 to 4 working days after dispatch.';
export const WARRANTY_POLICY = '1-year manufacturing warranty on the printer motherboard, with repair support. Physical, water and burn damage are not covered.';
export const RENEWAL_POLICY = `After the included term, the billing software renews at ${RENEWAL_TERMS}.`;
/** Exact tax wording, also used verbatim in the Terms and Conditions. ZIPLA is not GST-registered: never add taxID/vatID. */
export const TAX_NOTE = 'All listed prices are final. ZIPLA is an MSME Udyam-registered micro-enterprise and is currently not GST-registered; no GST is charged on invoices.';

// ---------- Razorpay payment pages (one fixed-price page per bundle) ----------
// Each page is a fixed-amount Razorpay Payment Page that collects name, email, phone and the delivery address with pincode.
// Never reuse one page for both bundles: the price is set on the page itself, so a wrong link charges the wrong amount.
export const RAZORPAY_3YR_URL = 'https://pages.razorpay.com/pl_U7hrZEeHFbaLhd/view'; // 3-Year Bundle, fixed ₹11,999
export const RAZORPAY_1YR_URL = 'https://rzp.io/rzp/ygTqBnl'; // 1-Year Bundle, fixed ₹4,999
const RAZORPAY_URL = /^https:\/\/(rzp\.io|pages\.razorpay\.com)\/\S+$/;
for (const [name, url] of [['RAZORPAY_3YR_URL', RAZORPAY_3YR_URL], ['RAZORPAY_1YR_URL', RAZORPAY_1YR_URL]]) {
  if (!RAZORPAY_URL.test(url) || /PASTE|\[|\]/.test(url)) throw new Error(`offer.js: ${name} must be a real https Razorpay URL (rzp.io or pages.razorpay.com), got "${url}"`);
}
if (RAZORPAY_3YR_URL === RAZORPAY_1YR_URL) throw new Error('offer.js: RAZORPAY_3YR_URL and RAZORPAY_1YR_URL must be different pages');

// ---------- the two hardware bundles. Order is locked: 3-Year first, 1-Year second. ----------
function bundle({ years, amount, softwareTerm, softwareShort, badge, buyUrl }) {
  const priceText = inr(amount);
  const name = `${years}-Year ${PRODUCT_NAME} Bundle`;
  return {
    id: `${years}y`,
    // GA4 bundle_id, e.g. "3yr_11999". Layout.astro reads it from data-bundle on the Buy links (see buyAttrs).
    trackingId: `${years}yr_${amount}`,
    years,
    amount,
    priceText,
    name,
    short: `${years}-Year Bundle`,
    compact: `${years}-Yr ${priceText}`,
    badge,
    softwareTerm,
    softwareShort,
    includes: `58mm Bluetooth thermal printer + ${softwareTerm} of billing software`,
    buyLabel: `Buy ${years}-Year Bundle — ${priceText}`,
    buyCompact: `Buy ${years}-Yr ${priceText}`,
    buyAria: `Buy the ${name} for ${priceText} on a Razorpay payment page (opens in a new tab)`,
    buyUrl,
    // Cost spread over the included software term, rounded to paise: 1-Year ₹13.70/day, ₹416.58/month; 3-Year ₹10.96/day, ₹333.31/month.
    perDayText: `₹${(amount / (365 * years)).toFixed(2)}`,
    perMonthText: `₹${(amount / (12 * years)).toFixed(2)}`,
    // "under ₹14/day": the next whole rupee above the daily cost.
    underPerDayText: `under ₹${Math.ceil(amount / (365 * years))}/day`,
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

export const BUNDLE_3Y = bundle({ years: 3, amount: 11999, softwareTerm: '3 years', softwareShort: '3 years', badge: 'Best value', buyUrl: RAZORPAY_3YR_URL });
export const BUNDLE_1Y = bundle({ years: 1, amount: 4999, softwareTerm: '12 months', softwareShort: '12 months', badge: null, buyUrl: RAZORPAY_1YR_URL });
export const BUNDLES = [BUNDLE_3Y, BUNDLE_1Y];

// Derived, for the cost comparison: 1-Year Bundle plus two yearly renewals versus the 3-Year Bundle.
export const THREE_YEAR_COST_1Y_ROUTE = BUNDLE_1Y.amount + 2 * RENEWAL.amount; // 12,997
export const THREE_YEAR_SAVING = THREE_YEAR_COST_1Y_ROUTE - BUNDLE_3Y.amount; // 998
export const THREE_YEAR_COST_1Y_ROUTE_TEXT = inr(THREE_YEAR_COST_1Y_ROUTE);
export const THREE_YEAR_SAVING_TEXT = inr(THREE_YEAR_SAVING);

/** Compact dual-bundle line for tight mobile strips: "3-Yr ₹11,999 · 1-Yr ₹4,999". */
export const BUNDLES_COMPACT = BUNDLES.map((b) => b.compact).join(' · ');

// ---------- software-only plan ----------
export const SOFTWARE_ONLY = {
  name: 'Software-only plan',
  amount: RENEWAL.amount,
  priceText: RENEWAL.text,
  perYear: RENEWAL.perYear,
  threeYearAmount: RENEWAL.threeYearAmount,
  perThreeYears: RENEWAL.perThreeYears,
  terms: RENEWAL_TERMS,
  trial: '14-day free trial (no credit card required)',
  trialCta: 'Start 14-Day Free Trial (No Credit Card Required)',
  registerUrl: 'https://app.zipla.in/register',
  forWho: 'for owners who already have a compatible 58mm or 80mm thermal printer',
};
export const TRIAL_SCOPE_NOTE = `The 14-day free trial (no credit card required) is for the ${SOFTWARE_ONLY.terms} software-only plan, ${SOFTWARE_ONLY.forWho}. ${NO_HARDWARE_TRIAL}`;

// ---------- capability facts (bundled printer and software compatibility are kept apart on purpose) ----------
export const PRINTER_BUNDLED = '58mm Bluetooth thermal printer';
export const PRINTER_COMPAT = '58mm and 80mm thermal printers via Bluetooth or USB';
export const DEVICES = 'Android phones and tablets, and Windows PCs and laptops';
export const IPHONE_NOTE = 'Bluetooth thermal printing is not supported on iPhone.';
export const DEVICE_NOTE = `The billing software runs on ${DEVICES}, and prints to ${PRINTER_COMPAT}. ${IPHONE_NOTE}`;
export const OFFLINE_NOTE = 'After the menu has loaded with internet, bills can be created offline. UPI and Razorpay online payments need internet (the restaurant connects its own Razorpay account), and full multi-device offline sync is not included.';
export const REVIEWS_NOTE = 'After a Table QR or Customer Home QR order is completed, the customer is prompted to leave a Google Review.';
export const CAPTAIN_NOTE = 'Waiter takes the order right at the table on a phone or tablet. It reaches the counter and the kitchen KOT straight away: fewer rush-hour mistakes, no running back and forth.';
export const DELIVERY_CONNECT_NOTE = 'On direct delivery orders, including Customer Home QR orders, your own delivery boy can connect directly with the customer for the address or doorstep handover, without calling the billing counter again and again for contact details.';

// ---------- composed answers reused by FAQs on several pages ----------
export const BUNDLES_SENTENCE = `${PRODUCT_NAME} comes in two bundles: the 3-Year Bundle at ${BUNDLE_3Y.priceText} and the 1-Year Bundle at ${BUNDLE_1Y.priceText}. Both include the same ${PRINTER_BUNDLED}, with 3 years or 12 months of billing software.`;
export const PRICE_ANSWER = `${BUNDLES_SENTENCE} ${RENEWAL_POLICY} ${NO_HARDWARE_TRIAL} If you already own a compatible printer, the software-only plan costs ${SOFTWARE_ONLY.terms} and starts with a ${SOFTWARE_ONLY.trial}.`;
/** Price answer without the software-only trial, for pages that keep trial wording off the page. */
export const BUNDLE_PRICE_ANSWER = `${BUNDLES_SENTENCE} ${RENEWAL_POLICY} ${NO_HARDWARE_TRIAL} Already own a compatible printer? The software-only plan costs ${SOFTWARE_ONLY.terms}.`;
export const TRIAL_ANSWER = `Only the software-only plan has a free trial: 14 days, no credit card required, ${SOFTWARE_ONLY.forWho}. ${NO_HARDWARE_TRIAL} You buy a bundle online with full payment on Razorpay.`;
export const DEVICE_ANSWER = `Yes. ${DEVICE_NOTE}`;
export const OFFLINE_ANSWER = OFFLINE_NOTE;
