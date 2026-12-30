import {
  buyAttrs,
  PRODUCT_NAME,
  HERO_BUNDLE,
  RAZORPAY_CHECKOUT_URL,
  WHATSAPP_URL,
  RENEWAL_TERMS,
  NO_HARDWARE_TRIAL,
  PAYMENT_POLICY,
  SETUP_POLICY,
  DEVICE_NOTE,
} from '../lib/offer.js'

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.zipla.pos'

// Complements Hero.jsx and MachineStrip.jsx by detailing the full all-inclusive value stack
// and transparent renewal terms inside a single balanced pricing card.
const ALL_INCLUDED_STACK = [
  { label: `${PRODUCT_NAME} (58mm Bluetooth thermal receipt printer — yours to keep)`, tag: 'Included' },
  { label: '15 Months Zipla Billing Software (works offline after menu load)', tag: '1 Yr + 3 Mo' },
  { label: 'Table QR Digital Menu', tag: '₹0 extra' },
  { label: 'Home QR Ordering Website (0% commission + live order status)', tag: '₹0 extra' },
  { label: 'Kitchen Screen Sync + Inventory + 3 Separate PINs', tag: '₹0 extra' },
  { label: 'Free Pan-India Shipping (24–48h dispatch) + 1-year hardware warranty', tag: 'Included' },
]

export default function Pricing() {
  return (
    <section className="zh-wrap zh-sec" id="pricing" aria-labelledby="pricing-title">
      <span className="zh-kicker">Pricing</span>
      <h2 id="pricing-title" className="zh-h2">One simple price — everything included</h2>
      <p className="zh-sec-sub">
        Pay once for the printer and {HERO_BUNDLE.softwareTerm} of Zipla Billing Software, with zero separate add-on fees for QR ordering or kitchen sync.
      </p>

      <div className="zh-offers zh-offers--first zh-offers--single">
        <article className="zh-ocard zh-ocard--single">
          <p className="zh-ocard-k">All-included in {HERO_BUNDLE.priceText} · {HERO_BUNDLE.badge}</p>
          <h3 className="zh-ocard-t">{HERO_BUNDLE.name}</h3>
          <p className="zh-ocard-p">{HERO_BUNDLE.priceText}</p>
          <p className="zh-ocard-d">
            <strong>{HERO_BUNDLE.underPerDayText}</strong> ({HERO_BUNDLE.perDayText}/day · {HERO_BUNDLE.perMonthText}/month across {HERO_BUNDLE.softwareShort.toLowerCase()})
          </p>

          <ul className="zh-ocard-list" aria-label={`Everything included in ${HERO_BUNDLE.priceText}`}>
            {ALL_INCLUDED_STACK.map((item) => (
              <li key={item.label} className="zh-ocard-li">
                <span className="zh-ocard-lbl">{item.label}</span>
                <span className="zh-ocard-tag">{item.tag}</span>
              </li>
            ))}
          </ul>

          <div className="zh-ocard-act">
            <a
              className="btn btn-gold zh-btn zh-btn-gold zh-btn-lg"
              href={RAZORPAY_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={HERO_BUNDLE.buyAria}
              {...buyAttrs(HERO_BUNDLE, 'pricing')}
            >
              {HERO_BUNDLE.buyLabel}
            </a>
            <a
              className="zh-btn zh-btn-ghost zh-btn-lg"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>

          <p className="zh-ocard-foot">
            Optional renewal after 15 months: {RENEWAL_TERMS} (all-inclusive: Billing + Table QR + Home QR + Kitchen Screen, zero add-on fees). Your printer always stays yours.
          </p>
        </article>
      </div>

      <p className="zh-pay zh-pay--center">
        {PAYMENT_POLICY} {SETUP_POLICY}. {NO_HARDWARE_TRIAL} Read{' '}
        <a href="/zipla-billing-machine/">machine specs</a>,{' '}
        <a href="/pricing/">full pricing</a>, or our{' '}
        <a href="/refund-policy/">refund policy</a>.
      </p>

      <div className="zh-setup zh-setup--center">
        <strong>Supported devices &amp; official Android app</strong>
        <span>{DEVICE_NOTE}</span>
        <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
          Zipla POS on Google Play &rarr;
        </a>
      </div>
    </section>
  )
}
