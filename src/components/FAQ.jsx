import {
  PRODUCT_NAME,
  HERO_BUNDLE,
  RENEWAL_TERMS,
  NO_HARDWARE_TRIAL,
  PRICE_ANSWER,
  DEVICE_NOTE,
  OFFLINE_NOTE,
  DELIVERY_POLICY,
  SETUP_POLICY,
  REVIEWS_NOTE,
  CONTACT,
  WHATSAPP_URL,
} from '../lib/offer.js'

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.zipla.pos'

// Home FAQ. HOME_FAQS feeds both the visible <details> list and the FAQPage JSON-LD in src/pages/index.astro (1-to-1).
// Keep every `answer` strictly pure plain text (zero HTML tags) for clean JSON-LD output.
// Optional `link` objects are rendered only in JSX below the plain-text answer.
export const HOME_FAQS = [
  {
    question: `How easy is it to set up the ${PRODUCT_NAME}? Do I need a computer or long training?`,
    answer: `It runs directly on your Android smartphone and takes about 10 minutes to start billing. No computer, monitor, or technical background is needed. ${SETUP_POLICY}.`,
  },
  {
    question: `What is included in the ${HERO_BUNDLE.priceText} all-inclusive price?`,
    answer: `${PRICE_ANSWER} ${DELIVERY_POLICY}`,
  },
  {
    question: 'How do I download the official Android app on Google Play?',
    answer: `Download the official Zipla POS app from the Google Play Store on your Android phone or tablet (package ID: in.zipla.pos). ${DEVICE_NOTE}`,
    link: {
      label: 'Open Zipla POS on Google Play',
      href: PLAY_STORE_URL,
      external: true,
    },
  },
  {
    question: 'What happens after the included 15 months? Is renewal compulsory?',
    answer: `Renewal is optional. After the included 15 months, all-inclusive software renewal is ${RENEWAL_TERMS}, covering Billing, Table QR, Home QR, and Kitchen Screen with zero separate add-on fees. Your 58mm Bluetooth thermal receipt printer always stays yours.`,
  },
  {
    question: 'Is there a trial period or refund policy?',
    answer: `${NO_HARDWARE_TRIAL} You can cancel before dispatch for a full refund. Once the ${PRODUCT_NAME} has been dispatched, delivered, or its licence has been activated, there is no return and no refund, apart from 48-hour transit-damage cover and the 1-year hardware warranty.`,
    link: {
      label: 'Read the refund policy',
      href: '/refund-policy/',
      external: false,
    },
  },
  {
    question: `Which phones and printers work with ${PRODUCT_NAME}?`,
    answer: DEVICE_NOTE,
  },
  {
    question: 'Can I keep billing if the internet connection drops?',
    answer: OFFLINE_NOTE,
  },
  {
    question: 'How fast does the 58mm Bluetooth thermal printer print a bill?',
    answer: 'It prints a standard receipt in 2–3 seconds and a full order in 5–6 seconds directly from your Android smartphone over Bluetooth.',
  },
  {
    question: 'Can customers order from a table or from home without commission?',
    answer: `Yes. Table QR Digital Menu and Home QR Ordering Website are included at ₹0 extra with 0% commission and live order status updates from accepted to preparing to completed. ${REVIEWS_NOTE}`,
  },
  {
    question: 'How are Cash, UPI, inventory, and kitchen orders handled?',
    answer: 'Cash and UPI split tracking, inventory tracking, and Kitchen Screen sync are built in, with 3 separate PINs for Billing Counter, Kitchen Screen, and Owner Dashboard.',
  },
  {
    question: 'What are delivery time and warranty terms?',
    answer: `${DELIVERY_POLICY} It includes a 1-year hardware warranty covering manufacturing defects (physical, water, and burn damage are not covered).`,
  },
  {
    question: 'How do I get support?',
    answer: `Reach the Zipla team on WhatsApp at ${CONTACT.phoneDisplay} or email ${CONTACT.supportEmail} for setup help and product questions.`,
    link: {
      label: 'Message Zipla on WhatsApp',
      href: WHATSAPP_URL,
      external: true,
    },
  },
]

function Plus() {
  return (
    <svg className="zh-fplus" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

export default function FAQ() {
  return (
    <section className="zh-band" id="faq" aria-labelledby="faq-title">
      <div className="zh-wrap zh-sec">
        <div className="zh-faq-wrap">
          <div className="zh-faq-l">
            <span className="zh-kicker">FAQ</span>
            <h2 id="faq-title" className="zh-h2">Common questions before buying the {PRODUCT_NAME}</h2>
            <p className="zh-faq-intro">
              Straight answers on the ₹4,999 15-month bundle, 10-minute phone setup, included QR ordering, offline billing, renewal terms, and support.
            </p>
          </div>
          <div className="zh-faq-r">
            {HOME_FAQS.map((item) => (
              <details className="zh-faq" key={item.question}>
                <summary>
                  {item.question}
                  <Plus />
                </summary>
                <div className="zh-faq-a">
                  {item.answer}
                  {item.link && (
                    <span className="zh-faq-link-wrap">
                      {' '}
                      <a
                        className="zh-faq-link"
                        href={item.link.href}
                        {...(item.link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {item.link.label} <span aria-hidden="true">&rarr;</span>
                      </a>
                    </span>
                  )}
                </div>
              </details>
            ))}
            <p className="zh-faq-more">
              <a className="zh-faq-all" href="/faq/">
                View all Zipla Billing Machine FAQs <span aria-hidden="true">&rarr;</span>
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
