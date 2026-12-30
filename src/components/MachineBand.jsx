import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, INCLUDED_ITEMS, RAZORPAY_CHECKOUT_URL, WHATSAPP_URL, RENEWAL_POLICY, NO_HARDWARE_TRIAL } from '../lib/offer.js'

// Machine band, size L. Used on business pages, /zipla-billing-machine/, and /pricing/.
// No heading elements (<p> titles only). All prices, inclusions and checkout links come from src/lib/offer.js.
// Relies on machine.css classes only (business pages do not load machine-m.css).
// `seePricing` and `compareLink` stay true by default; /pricing/ and /zipla-billing-machine/ turn off self-links.
const DEFAULT_ALT = 'Zipla Billing Machine, a 58mm Bluetooth thermal receipt printer'

export default function MachineBand({ seePricing = true, compareLink = true, imgAlt = DEFAULT_ALT }) {
  return (
    <div className="zm-r">
      <div className="zm-stage">
        <div className="zm-mach">
          <div
            className="zm-paper zm-pa"
            role="img"
            aria-label="Sample bill: Paneer Masala 280.00, Butter Naan x3 150.00, Lime Soda x2 140.00, total 570.00"
          >
            <div className="zm-rcp">
              <div className="zm-rcp-h">Sample bill</div>
              <div className="zm-rcp-rule" />
              <div className="zm-rcp-row"><span className="zm-rcp-n">Paneer Masala</span><span className="zm-rcp-l" /><span className="zm-rcp-a">280.00</span></div>
              <div className="zm-rcp-row"><span className="zm-rcp-n">Butter Naan x3</span><span className="zm-rcp-l" /><span className="zm-rcp-a">150.00</span></div>
              <div className="zm-rcp-row"><span className="zm-rcp-n">Lime Soda x2</span><span className="zm-rcp-l" /><span className="zm-rcp-a">140.00</span></div>
              <div className="zm-rcp-rule" />
              <div className="zm-rcp-row zm-rcp-tot"><span className="zm-rcp-n">TOTAL</span><span className="zm-rcp-l" /><span className="zm-rcp-a">570.00</span></div>
              <div className="zm-rcp-rule" />
              <div className="zm-rcp-foot">Thank you, visit again</div>
            </div>
          </div>
          <img
            className="zm-mach-img"
            src="/images/hero-printer-billing-machine.webp"
            alt={imgAlt}
            width="760"
            height="1025"
            loading="eager"
            fetchpriority="high"
            decoding="async"
          />
        </div>
        <div className="zm-phoneh">
          <img
            src="/images/screen-dashboard.webp"
            alt="Zipla Billing Machine dashboard on an Android phone with Revenue Analytics, Counter Billing, Kitchen Screen and Customer Menu"
            width="720"
            height="1465"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>
      <div className="zm-buy">
        <span className="zm-buy-n"><span className="zm-dot" aria-hidden="true" />{PRODUCT_NAME}</span>
        <ul className="zm-bundles">
          <li className="zm-bundle">
            <div className="zm-bundle-t">
              <span className="zm-bundle-n">
                {HERO_BUNDLE.short}
                <span className="zm-bundle-tag">{HERO_BUNDLE.badge}</span>
              </span>
              <span className="zm-bundle-p">{HERO_BUNDLE.priceText}</span>
            </div>
            <p className="zm-bundle-d"><strong>{HERO_BUNDLE.underPerDayText}</strong> · Everything included in {HERO_BUNDLE.priceText} — phone se billing, no computer needed.</p>
            <ul style={{ listStyle: 'none', margin: '6px 0 2px', padding: 0, display: 'grid', gap: '4px' }}>
              {INCLUDED_ITEMS.map((item) => (
                <li key={item.label} className="zm-bundle-d" style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span>✓ {item.label}</span>
                  <strong style={{ whiteSpace: 'nowrap' }}>{item.tag}</strong>
                </li>
              ))}
              <li className="zm-bundle-d" style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span>✓ Free Pan-India Delivery (24–48h Dispatch)</span>
                <strong style={{ whiteSpace: 'nowrap' }}>Included</strong>
              </li>
            </ul>
            <a
              className="btn btn-gold zm-buy-b"
              href={RAZORPAY_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={HERO_BUNDLE.buyAria}
              {...buyAttrs(HERO_BUNDLE, 'machine_band')}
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
          </li>
        </ul>
        <p className="zm-buy-d">{RENEWAL_POLICY} 1-year hardware warranty. {NO_HARDWARE_TRIAL}</p>
        <div className="zm-buy-a">
          {compareLink && <a className="zm-buy-link" href="/zipla-billing-machine/">See full offer details</a>}
          {seePricing && <a className="zm-buy-link" href="/pricing/">See pricing</a>}
        </div>
      </div>
    </div>
  )
}
