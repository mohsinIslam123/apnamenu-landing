import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, RAZORPAY_CHECKOUT_URL, WHATSAPP_URL } from '../lib/offer.js'

// Compact strip under the Home hero: 1-line mobile-first hook + single ₹4,999 offer + Buy Now & WhatsApp CTAs.
export default function MachineStrip() {
  return (
    <section aria-label={`${PRODUCT_NAME} quick offer`} className="zh-wrap zh-strip-wrap">
      <div className="zh-strip">
        <div className="zh-cell">
          <span className="zh-cell-l">{HERO_BUNDLE.compact} · {HERO_BUNDLE.underPerDayText}</span>
          <p className="zh-cell-v">Simple phone se billing in 10 minutes · 2–3s print · works offline</p>
        </div>
        <div className="zh-cell">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <a
              className="btn btn-gold zh-btn zh-btn-gold"
              href={RAZORPAY_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={HERO_BUNDLE.buyAria}
              {...buyAttrs(HERO_BUNDLE, 'hero')}
            >
              {HERO_BUNDLE.buyLabel}
            </a>
            <a
              className="zh-btn zh-btn-ghost"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
