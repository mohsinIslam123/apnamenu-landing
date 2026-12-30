import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, ASK_WHATSAPP_URL } from '../lib/offer.js'

// Quick buy bar, phones only (shown below 900 px by CSS, fixed to the bottom).
// Primary button opens the verified ₹4,999 (15 Months) Razorpay checkout page; secondary button opens WhatsApp.
// Labels come from src/lib/offer.js ("Buy ₹4,999" and "WhatsApp"), short enough to fit side by side on a 320 px phone.
export default function StickyBar() {
  const b = HERO_BUNDLE
  return (
    <div className="zh-sbar" role="region" aria-label={`Buy the ${PRODUCT_NAME}`}>
      <span className="zh-sbar-lab">{PRODUCT_NAME} · {b.softwareShort} · {b.underPerDayText}</span>
      <div className="zh-sbar-b">
        <a className="btn btn-gold zh-btn zh-btn-gold" href={b.buyUrl} target="_blank" rel="noopener noreferrer" aria-label={b.buyAria} {...buyAttrs(b, 'sticky_bar')}>{b.buyCompact}</a>
        <a className="zh-btn zh-btn-ghost" href={ASK_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label={`Ask a question about ${PRODUCT_NAME} on WhatsApp (opens in a new tab)`}>WhatsApp</a>
      </div>
    </div>
  )
}
