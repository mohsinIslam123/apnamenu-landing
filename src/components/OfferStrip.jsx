import { BUNDLE_3Y, BUNDLE_1Y, PRODUCT_NAME, BOOKING_POLICY_SHORT, DELIVERY_POLICY } from '../lib/offer.js'

// Strip after the hero of the Pricing page: what you get, how to book, warranty, delivery. Facts come from src/lib/offer.js.
// Home has its own copy (MachineStrip.jsx, classes zh-). This one uses the zm- classes of machine-m.css, so Pricing does not load home.css.
export default function OfferStrip() {
  return (
    <section aria-label={`${PRODUCT_NAME} details`} className="zm-wrap zm-strip-wrap">
      <div className="zm-strip">
        <div className="zm-cell"><span className="zm-cell-l">What you get</span><p className="zm-cell-v">A 58mm Bluetooth thermal printer with {BUNDLE_3Y.softwareTerm} ({BUNDLE_3Y.priceText}) or {BUNDLE_1Y.softwareTerm} ({BUNDLE_1Y.priceText}) of billing software</p></div>
        <div className="zm-cell"><span className="zm-cell-l">How to book</span><p className="zm-cell-v">On WhatsApp: {BOOKING_POLICY_SHORT}. No free trial on hardware.</p></div>
        <div className="zm-cell"><span className="zm-cell-l">Warranty</span><p className="zm-cell-v">1 year on the motherboard, both bundles. Repair support. No cover for physical damage. Terms are in the <a className="zm-lnk" href="/refund-policy/">Refund Policy</a>.</p></div>
        <div className="zm-cell"><span className="zm-cell-l">Delivery</span><p className="zm-cell-v">{DELIVERY_POLICY}</p></div>
      </div>
    </section>
  )
}
