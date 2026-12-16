import { buyAttrs, PRODUCT_NAME, BUNDLES, PAYMENT_POLICY_SHORT, NO_HARDWARE_TRIAL, RENEWAL, DELIVERY_POLICY } from '../lib/offer.js'

// Machine band, size L. The business pages, the product page and Pricing use it.
// It has no heading: the titles are <p> elements. Prices, labels and Razorpay links come from src/lib/offer.js only.
// The two bundles are listed in the locked order: 3-Year first, 1-Year second. Each links to its own fixed-price Razorpay payment page.
// The sample bill is real text inside an element with role="img" and an aria-label (decoration with a text equivalent).
// The printer photo is the first large picture of the page: eager, fetchpriority high, width and height set.
// `seePricing` and `compareLink` are true by default; /pricing/ and /zipla-billing-machine/ turn off the link to themselves.
// Pages may pass a page-specific photo alt; the default describes the product.
const DEFAULT_ALT = 'Zipla Billing Machine, a 58mm Bluetooth thermal printer'

export default function MachineBand({ seePricing = true, compareLink = true, imgAlt = DEFAULT_ALT }) {
  return (
    <div className="zm-r">
      <div className="zm-stage">
        <div className="zm-mach">
          <div
            className="zm-paper zm-pa"
            role="img"
            aria-label="Sample GST bill: Paneer Masala 280.00, Butter Naan x3 150.00, Lime Soda x2 140.00, subtotal 570.00, GST 5 percent 28.50, total 598.50"
          >
            <div className="zm-rcp">
              <div className="zm-rcp-h">Sample bill</div>
              <div className="zm-rcp-rule" />
              <div className="zm-rcp-row"><span className="zm-rcp-n">Paneer Masala</span><span className="zm-rcp-l" /><span className="zm-rcp-a">280.00</span></div>
              <div className="zm-rcp-row"><span className="zm-rcp-n">Butter Naan x3</span><span className="zm-rcp-l" /><span className="zm-rcp-a">150.00</span></div>
              <div className="zm-rcp-row"><span className="zm-rcp-n">Lime Soda x2</span><span className="zm-rcp-l" /><span className="zm-rcp-a">140.00</span></div>
              <div className="zm-rcp-rule" />
              <div className="zm-rcp-row"><span className="zm-rcp-n">Subtotal</span><span className="zm-rcp-l" /><span className="zm-rcp-a">570.00</span></div>
              <div className="zm-rcp-row"><span className="zm-rcp-n">GST 5%</span><span className="zm-rcp-l" /><span className="zm-rcp-a">28.50</span></div>
              <div className="zm-rcp-row zm-rcp-tot"><span className="zm-rcp-n">TOTAL</span><span className="zm-rcp-l" /><span className="zm-rcp-a">598.50</span></div>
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
            alt="Zipla Billing Machine dashboard on a phone with Revenue Analytics, Counter Billing, Live Kitchen Display and Customer Menu"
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
          {BUNDLES.map((b, i) => (
            <li className="zm-bundle" key={b.id}>
              <div className="zm-bundle-t">
                <span className="zm-bundle-n">{b.short}{b.badge && <span className="zm-bundle-tag">{b.badge}</span>}</span>
                <span className="zm-bundle-p">{b.priceText}</span>
              </div>
              <p className="zm-bundle-d">{b.includes}</p>
              <a className={i === 0 ? 'btn btn-gold zm-buy-b' : 'zm-buy-b zm-buy-b--alt'} href={b.buyUrl} target="_blank" rel="noopener noreferrer" aria-label={b.buyAria} {...buyAttrs(b, 'machine_band')}>{b.buyLabel}</a>
            </li>
          ))}
        </ul>
        <p className="zm-buy-d">{PAYMENT_POLICY_SHORT}. {NO_HARDWARE_TRIAL} Software renewal after the included term: {RENEWAL.perYear}. {DELIVERY_POLICY}</p>
        <div className="zm-buy-a">
          {compareLink && <a className="zm-buy-link" href="/zipla-billing-machine/">Compare Zipla Billing Machine bundles</a>}
          {seePricing && <a className="zm-buy-link" href="/pricing/">See pricing</a>}
        </div>
      </div>
    </div>
  )
}
