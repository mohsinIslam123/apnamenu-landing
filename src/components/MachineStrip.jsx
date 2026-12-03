import { BUNDLE_3Y, BUNDLE_1Y, PRODUCT_NAME, BOOKING_POLICY_SHORT, DELIVERY_POLICY } from '../lib/offer.js'

// Strip under the Home hero: what you get, how to book, warranty, delivery. Facts come from src/lib/offer.js.
export default function MachineStrip() {
  return (
    <section aria-label={`${PRODUCT_NAME} details`} className="zh-wrap zh-strip-wrap">
      <div className="zh-strip">
        <div className="zh-cell"><span className="zh-cell-l">What you get</span><p className="zh-cell-v">A 58mm Bluetooth thermal printer with {BUNDLE_3Y.softwareTerm} ({BUNDLE_3Y.priceText}) or {BUNDLE_1Y.softwareTerm} ({BUNDLE_1Y.priceText}) of billing software</p></div>
        <div className="zh-cell"><span className="zh-cell-l">How to book</span><p className="zh-cell-v">On WhatsApp: {BOOKING_POLICY_SHORT}. No free trial on hardware.</p></div>
        <div className="zh-cell"><span className="zh-cell-l">Warranty</span><p className="zh-cell-v">1 year on the motherboard, both bundles. Repair support. No cover for physical damage. Terms are in the <a className="zh-lnk" href="/refund-policy/">Refund Policy</a>.</p></div>
        <div className="zh-cell"><span className="zh-cell-l">Delivery</span><p className="zh-cell-v">{DELIVERY_POLICY}</p></div>
      </div>
    </section>
  )
}
