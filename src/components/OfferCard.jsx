import { buyAttrs, HERO_BUNDLE, RAZORPAY_CHECKOUT_URL, WHATSAPP_URL, RENEWAL_TERMS, NO_HARDWARE_TRIAL, PRODUCT_NAME } from '../lib/offer.js'

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.zipla.pos'

// Single centered all-inclusive offer summary card for /pricing/ and the machine landing pages.
// Every price, label and checkout URL comes from src/lib/offer.js.
export default function OfferCard() {
  return (
    <section className="zm-wrap zm-offer-sec" aria-label={`Buy the ${PRODUCT_NAME}`}>
      <div className="zm-ocards zm-ocards--single">
        <article className="zm-ocard zm-ocard--single">
          <p className="zm-ocard-k">All-inclusive offer · {HERO_BUNDLE.badge}</p>
          <p className="zm-ocard-t">{HERO_BUNDLE.name}</p>
          <p className="zm-ocard-p">{HERO_BUNDLE.priceText}</p>
          <p className="zm-ocard-d"><strong>{HERO_BUNDLE.underPerDayText}</strong> · {HERO_BUNDLE.perDayText}/day ({HERO_BUNDLE.perMonthText}/month) for {HERO_BUNDLE.softwareShort.toLowerCase()}</p>
          <p className="zm-ocard-d">58mm Bluetooth thermal receipt printer + {HERO_BUNDLE.softwareShort.toLowerCase()} Zipla Billing Software. Table QR Menu, Home QR Ordering Website, Kitchen Screen Sync, Inventory &amp; 3 Separate PINs included at ₹0 extra.</p>
          <p className="zm-ocard-d">Free Pan-India shipping · 24–48h dispatch · 1-year hardware warranty. {NO_HARDWARE_TRIAL}</p>
          <div className="zm-ocard-act">
            <a
              className="btn btn-gold zm-ocard-b"
              href={RAZORPAY_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={HERO_BUNDLE.buyAria}
              {...buyAttrs(HERO_BUNDLE, 'offer_card')}
            >
              {HERO_BUNDLE.buyLabel}
            </a>
            <a
              className="zm-ocard-b zm-buy-b--alt"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
          <p className="zm-ocard-foot">
            Optional renewal after 15 months: {RENEWAL_TERMS} (all-inclusive, zero add-on fees).
          </p>
        </article>
      </div>
      <p className="zm-ocards-note">
        Pay online on the verified Razorpay checkout page. Also available to inspect on Google Play:{' '}
        <a className="zm-ocard-lnk" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
          Zipla POS on Google Play
        </a>.
      </p>
    </section>
  )
}
