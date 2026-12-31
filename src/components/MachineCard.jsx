import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, RAZORPAY_CHECKOUT_URL, ASK_WHATSAPP_URL, NO_HARDWARE_TRIAL } from '../lib/offer.js'

// Machine band, size M: a single-offer card used on FAQ, Contact, the blog index, and the guides.
// On phones the card sits above the H1, from 900 px beside it (CSS grid areas in machine-m.css).
// Preserves the imgAlt prop with a safe non-empty fallback. Every price, label, and link comes from src/lib/offer.js.
const DEFAULT_ALT = 'Zipla Billing Machine, a 58mm Bluetooth thermal receipt printer'

export default function MachineCard({ imgAlt = DEFAULT_ALT }) {
  const safeAlt = typeof imgAlt === 'string' && imgAlt.trim() ? imgAlt.trim() : DEFAULT_ALT

  return (
    <div className="zm-card-r">
      <div className="zm-card" role="group" aria-label={PRODUCT_NAME}>
        <div className="zm-card-vis">
          <div className="zm-stage zm-stage--solo">
            <div className="zm-mach">
              <img
                className="zm-mach-img"
                src="/images/hero-printer-billing-machine.webp"
                alt={safeAlt}
                width="760"
                height="1025"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
        <div className="zm-card-t">
          <p className="zm-card-d">
            <strong>{PRODUCT_NAME}</strong> · <span className="zm-card-p">{HERO_BUNDLE.compact}</span>
          </p>
          <p className="zm-card-s">
            {HERO_BUNDLE.underPerDayText} · 58mm Bluetooth printer + billing software. Free pan-India shipping. {NO_HARDWARE_TRIAL}
          </p>
        </div>
        <div className="zm-card-act">
          <a
            className="btn btn-gold zm-buy-b"
            href={RAZORPAY_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={HERO_BUNDLE.buyAria}
            {...buyAttrs(HERO_BUNDLE, 'machine_card')}
          >
            {HERO_BUNDLE.buyCompact}
          </a>
          <a
            className="zm-buy-b zm-buy-b--alt"
            href={ASK_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a className="zm-card-a" href="/zipla-billing-machine/">See full inclusions</a>
        </div>
      </div>
    </div>
  )
}
