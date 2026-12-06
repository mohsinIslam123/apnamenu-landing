import { PRODUCT_NAME, PRICE_ANSWER, TRIAL_ANSWER, DEVICE_NOTE, OFFLINE_NOTE, SETUP_POLICY, PRINTER_COMPAT, IPHONE_NOTE, REVIEWS_NOTE, CAPTAIN_NOTE } from '../lib/offer.js'

// Home FAQ. HOME_FAQS feeds both the visible <details> list and the FAQPage JSON-LD in src/pages/index.astro (1-to-1).
// Answers are always in the HTML; <details> only collapses them visually.
export const HOME_FAQS = [
  { question: `How much does the ${PRODUCT_NAME} cost?`, answer: PRICE_ANSWER },
  { question: 'Is there a free trial?', answer: TRIAL_ANSWER },
  { question: 'How do I access my business data?', answer: 'Use your Zipla login to access your business workspace.' },
  { question: 'Will my staff need training?', answer: `${SETUP_POLICY}. Message us on WhatsApp to review the relevant workflow.` },
  { question: `Can I use ${PRODUCT_NAME} on a mobile device or a PC?`, answer: `Yes. ${DEVICE_NOTE} Staff roles are available for the team workflow.` },
  { question: 'Can barcode scanning add products to inventory?', answer: 'Yes. Barcode scanning can be used to add packaged products to inventory.' },
  { question: `Which thermal printers does ${PRODUCT_NAME} support?`, answer: `The bundles include a 58mm Bluetooth thermal printer. The software also prints bills and KOTs on ${PRINTER_COMPAT}, including compatible printers you already own. ${IPHONE_NOTE}` },
  { question: `Does ${PRODUCT_NAME} calculate GST automatically?`, answer: 'Yes. The restaurant\'s configured GST rate is applied when the bill is generated, and GST and non-GST bills can be printed.' },
  { question: `Does ${PRODUCT_NAME} support online payments?`, answer: 'Yes, when the restaurant connects its own Razorpay account. Online payments require an internet connection.' },
  { question: 'Can customers order from home and track the order?', answer: `Yes. Customer QR Home Ordering lets customers enter their name, phone number and address, place an order from home, and track accepted, preparing and completed status on their phone. ${REVIEWS_NOTE}` },
  { question: 'Can waiters take orders at the table?', answer: `Yes, with the Captain App. ${CAPTAIN_NOTE}` },
  { question: 'How do customers leave a Google review from Table QR or Home QR?', answer: `${REVIEWS_NOTE} This works for dine-in Table QR orders and direct Customer Home QR orders.` },
  { question: 'Can I continue billing if the internet connection drops?', answer: OFFLINE_NOTE },
  { question: 'How do I add my existing menu?', answer: 'Use the Zipla menu-management workflow to add and review your items. Message us on WhatsApp if you want help confirming the current setup process.' },
  { question: 'How do I get support?', answer: 'You can contact the Zipla team on WhatsApp for support and a product walkthrough.' },
]

function Plus() { return <svg className="zh-fplus" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
export default function FAQ() {
  return (
    <section className="zh-band" id="faq" aria-labelledby="faq-title">
      <div className="zh-wrap zh-sec">
        <div className="zh-faq-wrap">
          <div className="zh-faq-l">
            <span className="zh-kicker">FAQ</span>
            <h2 id="faq-title" className="zh-h2">What do food businesses ask before buying the {PRODUCT_NAME}?</h2>
            <p className="zh-faq-intro">These answers cover the two bundles, the free trial, devices and printers, Table QR Ordering, Customer QR Home Ordering, connectivity and support.</p>
          </div>
          <div className="zh-faq-r">
            {HOME_FAQS.map(i => <details className="zh-faq" key={i.question}><summary>{i.question}<Plus /></summary><div className="zh-faq-a">{i.answer}</div></details>)}
            <p className="zh-faq-more"><a className="zh-faq-all" href="/faq/">View all Zipla Billing Machine FAQs <span aria-hidden="true">→</span></a></p>
          </div>
        </div>
      </div>
    </section>
  )
}
