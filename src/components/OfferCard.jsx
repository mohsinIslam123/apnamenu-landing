import { bookAttrs, BUNDLES, RENEWAL_POLICY, BOOKING_POLICY, NO_HARDWARE_TRIAL, PRODUCT_NAME } from '../lib/offer.js'

// The offer cards of the Pricing page: one <article> per hardware bundle, 3-Year first, 1-Year second (locked order).
// Each card books on WhatsApp with its own prefilled message. Every word, price and link comes from src/lib/offer.js.
export default function OfferCard() {
  return (
    <section className="zm-wrap zm-offer-sec" aria-label={`Book the ${PRODUCT_NAME}`}>
      <div className="zm-ocards">
        {BUNDLES.map((b, i) => (
          <article className="zm-ocard" key={b.id}>
            <p className="zm-ocard-k">{b.badge ? `Machine and software · ${b.badge}` : 'Machine and software'}</p>
            <p className="zm-ocard-t">{b.name}</p>
            <p className="zm-ocard-p">{b.priceText}</p>
            <p className="zm-ocard-d">{b.includes}. {RENEWAL_POLICY} {NO_HARDWARE_TRIAL}</p>
            <a className={i === 0 ? 'btn btn-gold zm-ocard-b' : 'zm-ocard-b zm-buy-b--alt'} href={b.bookUrl} target="_blank" rel="noopener noreferrer" aria-label={b.bookAria} {...bookAttrs(b, 'offer_card')}>{b.bookLabel}</a>
          </article>
        ))}
      </div>
      <p className="zm-ocards-note">{BOOKING_POLICY}</p>
    </section>
  )
}
