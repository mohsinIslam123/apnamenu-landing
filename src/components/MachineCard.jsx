import { bookAttrs, PRODUCT_NAME, BUNDLES, BOOKING_TOKEN, NO_HARDWARE_TRIAL } from '../lib/offer.js'

// Machine band, size M: a card. FAQ, Contact, the blog index and the guides use it.
// On a phone the card is drawn above the H1, from 900 px beside it (CSS grid areas in machine-m.css).
// No heading and no sample bill. Both bundles in the locked order (3-Year first) with compact labels, so 360 px phones never overflow.
// Every price, label and booking link comes from src/lib/offer.js. The printer photo is eager with width and height set.
export default function MachineCard() {
  return (
    <div className="zm-card-r">
      <div className="zm-card" role="group" aria-label={PRODUCT_NAME}>
        <div className="zm-card-vis">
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
        <div className="zm-card-t">
          <p className="zm-card-d"><strong>{PRODUCT_NAME}</strong> with billing software: {BUNDLES.map((b, i) => <span key={b.id}>{i > 0 && ' · '}<span className="zm-card-p">{b.compact}</span></span>)}</p>
          <p className="zm-card-s">{BOOKING_TOKEN.text} booking token on WhatsApp. {NO_HARDWARE_TRIAL}</p>
        </div>
        <div className="zm-card-act">
          {BUNDLES.map((b, i) => (
            <a key={b.id} className={i === 0 ? 'btn btn-gold zm-buy-b' : 'zm-buy-b zm-buy-b--alt'} href={b.bookUrl} target="_blank" rel="noopener noreferrer" aria-label={b.bookAria} {...bookAttrs(b, 'machine_card')}>{`Book ${b.years}-Yr`}</a>
          ))}
          <a className="zm-card-a" href="/zipla-billing-machine/">Compare bundles</a>
        </div>
      </div>
    </div>
  )
}
