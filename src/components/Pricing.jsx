import { bookAttrs, PRODUCT_NAME, BUNDLES, BUNDLES_SENTENCE, RENEWAL_POLICY, NO_HARDWARE_TRIAL, BOOKING_POLICY, SETUP_POLICY, SOFTWARE_ONLY, OFFLINE_NOTE, DEVICE_NOTE, ASK_WHATSAPP_URL } from '../lib/offer.js'

// Software features, grouped. The same Complete plan software comes with both hardware bundles and with the software-only plan.
const FEATURE_GROUPS = [
  {
    title: 'Billing & payments',
    features: [
      'Counter Billing',
      'GST/non-GST invoice printing with configured GST rates',
      'Payment tracking: cash, UPI and card'
    ]
  },
  {
    title: 'Ordering & kitchen',
    features: [
      'Table QR Ordering',
      'Customer QR Home Ordering',
      'Live Order Status Tracking',
      'Cashier-to-Kitchen Order Handoff',
      'Kitchen Display System (KDS)',
      'Bluetooth KOT Auto-Print',
      'WhatsApp Bill Sharing'
    ]
  },
  {
    title: 'Daily operations',
    features: [
      'Menu and Item Management',
      'Inventory with Low-Stock Alerts',
      'Staff Roles',
      'Sales Analytics and Day-Close Reports',
      '58mm/80mm Thermal Printing (Bluetooth or USB)'
    ]
  }
]

export default function Pricing() {
  return (
    <section className="zh-wrap zh-sec" id="pricing" aria-labelledby="pricing-title">
      <span className="zh-kicker">Pricing</span>
      <h2 id="pricing-title" className="zh-h2">How much does the {PRODUCT_NAME} cost?</h2>
      <p className="zh-sec-sub">
        <strong>{BUNDLES_SENTENCE}</strong> {RENEWAL_POLICY}
      </p>

      {/* Hardware bundles first, in the locked order: 3-Year, then 1-Year. */}
      <div className="zh-offers zh-offers--first">
        {BUNDLES.map((b, i) => (
          <article className="zh-ocard" key={b.id}>
            <p className="zh-ocard-k">{b.badge ? `Machine and software · ${b.badge}` : 'Machine and software'}</p>
            <p className="zh-ocard-t">{b.name}</p>
            <p className="zh-ocard-p">{b.priceText}</p>
            <p className="zh-ocard-d">{b.includes}. {RENEWAL_POLICY} {NO_HARDWARE_TRIAL}</p>
            <a className={i === 0 ? 'btn btn-gold zh-btn zh-btn-gold' : 'zh-btn zh-btn-ghost'} href={b.bookUrl} target="_blank" rel="noopener noreferrer" aria-label={b.bookAria} {...bookAttrs(b, 'pricing')}>{b.bookLabel}</a>
          </article>
        ))}
      </div>
      <p className="zh-pay">{BOOKING_POLICY} {SETUP_POLICY}. Read the <a href="/zipla-billing-machine/">Zipla Billing Machine specifications and bundle comparison</a>.</p>

      <div className="zh-cp">
        <span className="zh-kicker zh-cp-tag">SOFTWARE-ONLY PLAN</span>
        <h3 className="zh-cp-h">Complete plan, software only</h3>
        <span className="zh-kicker zh-cp-label">FOR OWNERS WHO ALREADY HAVE A 58MM OR 80MM PRINTER</span>

        <div className="zh-cp-price">
          {SOFTWARE_ONLY.priceText}<span>/year</span>
        </div>

        <p className="zh-cp-line">
          {SOFTWARE_ONLY.trial} • the same renewal price as the bundles
        </p>

        <div className="zh-bento">
          {FEATURE_GROUPS.map((group, index) => (
            <div className={index === 1 ? 'zh-tile zh-tile--dark' : 'zh-tile'} key={group.title}>
              <h4 className="zh-tile-h">{group.title}</h4>
              <ul className="zh-feat">
                {group.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="zh-pay" aria-label="Payment and connectivity conditions">
          <span>{OFFLINE_NOTE}</span>
        </div>

        <p className="zh-pay"><strong>Test the workflow on your own menu during the 14-day free trial of the software-only plan</strong></p>

        <div className="zh-cta2">
          <a
            className="zh-btn zh-btn-gold zh-btn-lg"
            href={SOFTWARE_ONLY.registerUrl}
            aria-label="Start a 14-day free trial of the software-only Complete plan"
          >
            {SOFTWARE_ONLY.trialCta}
          </a>
        </div>
      </div>

      <div className="zh-setup">
        <strong>Supported devices and printers</strong>
        <span>{DEVICE_NOTE}</span>
        <a href={ASK_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Prefer a guided setup? Ask on WhatsApp &rarr;</a>
      </div>
    </section>
  )
}
