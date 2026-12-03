import { bookAttrs, PRODUCT_NAME, BUNDLES, BOOKING_TOKEN } from '../lib/offer.js'

// Machine band, size S: a slim band above the H1. The legal and account pages use it.
// No heading and no sample bill. Both bundles in the locked order (3-Year first) with compact labels for 360 px phones.
// Every price, label and booking link comes from src/lib/offer.js. The printer photo is eager with width and height set.
export default function MachineBandS() {
  return (
    <section className="zm-band" aria-label={`${PRODUCT_NAME} offer`}>
      <div className="zb-wrap zm-band-in">
        <div className="zm-band-vis">
          <div className="zm-stage zm-stage--solo">
            <div className="zm-mach">
              <img
                className="zm-mach-img"
                src="/images/hero-printer-billing-machine.webp"
                alt="Zipla Billing Machine, a 58mm Bluetooth thermal printer"
                width="760"
                height="1025"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
        <div className="zm-band-t">
          <p className="zm-band-d"><strong>{PRODUCT_NAME}</strong> with billing software: {BUNDLES.map((b, i) => <span key={b.id}>{i > 0 && ' · '}<span className="zm-band-p">{b.compact}</span></span>)}. {BOOKING_TOKEN.text} booking token on WhatsApp.</p>
        </div>
        <div className="zm-band-act">
          {BUNDLES.map((b, i) => (
            <a key={b.id} className={i === 0 ? 'btn btn-gold zm-buy-b' : 'zm-buy-b zm-buy-b--alt'} href={b.bookUrl} target="_blank" rel="noopener noreferrer" aria-label={b.bookAria} {...bookAttrs(b, 'machine_band')}>{`Book ${b.years}-Yr`}</a>
          ))}
          <a className="zm-band-a" href="/pricing/">See pricing</a>
        </div>
      </div>
    </section>
  )
}
