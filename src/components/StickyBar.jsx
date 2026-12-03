import { bookAttrs, PRODUCT_NAME, BUNDLES, BOOKING_TOKEN } from '../lib/offer.js'

// Quick booking bar, phones only (shown below 900 px by CSS, fixed to the bottom).
// Two compact buttons, 3-Year first, each opening its own WhatsApp booking message. Labels come from src/lib/offer.js
// ("3-Yr ₹11,999", "1-Yr ₹4,999"), short enough that both fit side by side on a 320 px phone.
export default function StickyBar() {
  return (
    <div className="zh-sbar" role="region" aria-label={`Book the ${PRODUCT_NAME}`}>
      <span className="zh-sbar-lab">{PRODUCT_NAME} · book on WhatsApp · {BOOKING_TOKEN.text} token</span>
      <div className="zh-sbar-b">
        {BUNDLES.map((b, i) => (
          <a key={b.id} className={i === 0 ? 'btn btn-gold zh-btn zh-btn-gold' : 'zh-btn zh-btn-ghost'} href={b.bookUrl} target="_blank" rel="noopener noreferrer" aria-label={b.bookAria} {...bookAttrs(b, 'sticky_bar')}>{b.compact}</a>
        ))}
      </div>
    </div>
  )
}
