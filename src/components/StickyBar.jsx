import { buyAttrs, PRODUCT_NAME, BUNDLES } from '../lib/offer.js'

// Quick buy bar, phones only (shown below 900 px by CSS, fixed to the bottom).
// Two compact buttons, 3-Year first, each opening its own Razorpay payment page. Labels come from src/lib/offer.js
// ("Buy 3-Yr ₹11,999", "Buy 1-Yr ₹4,999"), short enough that both fit side by side on a 320 px phone.
export default function StickyBar() {
  return (
    <div className="zh-sbar" role="region" aria-label={`Buy the ${PRODUCT_NAME}`}>
      <span className="zh-sbar-lab">{PRODUCT_NAME} · buy online</span>
      <div className="zh-sbar-b">
        {BUNDLES.map((b, i) => (
          <a key={b.id} className={i === 0 ? 'btn btn-gold zh-btn zh-btn-gold' : 'zh-btn zh-btn-ghost'} href={b.buyUrl} target="_blank" rel="noopener noreferrer" aria-label={b.buyAria} {...buyAttrs(b, 'sticky_bar')}>{b.buyCompact}</a>
        ))}
      </div>
    </div>
  )
}
