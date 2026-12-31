import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, RAZORPAY_CHECKOUT_URL } from '../lib/offer.js'

// Machine band, size S: understated single-offer summary band used on legal and account policy pages.
// Keeps factual, neutral wording appropriate for policy and Play Store compliance pages.
export default function MachineBandS() {
  return (
    <section className="zm-band" aria-label={`${PRODUCT_NAME} summary`}>
      <div className="zb-wrap zm-band-in">
        <div className="zm-band-vis">
          <div className="zm-stage zm-stage--solo">
            <div className="zm-mach">
              <img
                className="zm-mach-img"
                src="/images/hero-printer-billing-machine.webp"
                alt="Zipla Billing Machine, a 58mm Bluetooth thermal receipt printer"
                width="760"
                height="1025"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
        <div className="zm-band-t">
          <p className="zm-band-d">
            <strong>{PRODUCT_NAME}</strong>: <span className="zm-band-p">{HERO_BUNDLE.compact}</span> ({HERO_BUNDLE.underPerDayText}). 58mm Bluetooth thermal printer with 15 months of billing software. Free pan-India shipping.
          </p>
        </div>
        <div className="zm-band-act">
          <a
            className="btn btn-gold zm-buy-b"
            href={RAZORPAY_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={HERO_BUNDLE.buyAria}
            {...buyAttrs(HERO_BUNDLE, 'machine_band')}
          >
            {HERO_BUNDLE.buyCompact}
          </a>
          <a className="zm-band-a" href="/pricing/">See pricing</a>
        </div>
      </div>
    </section>
  )
}
