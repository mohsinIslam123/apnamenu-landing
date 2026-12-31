import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, RAZORPAY_CHECKOUT_URL, WHATSAPP_URL } from '../lib/offer.js'

// Compact strip after the hero on /pricing/: 1-line mobile-first hook + single ₹4,999 offer + Buy Now & WhatsApp CTAs.
// Uses zm- classes from machine-m.css so /pricing/ does not load home.css.
export default function OfferStrip() {
  return (
    <section aria-label={`${PRODUCT_NAME} quick offer`} className="zm-wrap zm-strip-wrap">
      <div className="zm-strip">
        <div className="zm-cell">
          <span className="zm-cell-l">{HERO_BUNDLE.compact} · {HERO_BUNDLE.underPerDayText}</span>
          <p className="zm-cell-v">Simple phone se billing in 10 minutes · 2–3s print · works offline</p>
        </div>
        <div className="zm-cell">
          <div className="zm-strip-act">
            <a
              className="btn btn-gold zm-buy-b"
              href={RAZORPAY_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={HERO_BUNDLE.buyAria}
              {...buyAttrs(HERO_BUNDLE, 'pricing')}
            >
              {HERO_BUNDLE.buyLabel}
            </a>
            <a
              className="zm-buy-b zm-buy-b--alt"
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
