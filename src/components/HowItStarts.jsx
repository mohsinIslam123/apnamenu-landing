import { HERO_BUNDLE, PRODUCT_NAME, SETUP_POLICY } from '../lib/offer.js'

// "How it starts": unbox, pair, bill. The title is a <p>, never a heading. Facts come from src/lib/offer.js.
export default function HowItStarts() {
  return (
    <section aria-labelledby="h-how" className="zh-band" id="how">
      <div className="zh-wrap zh-sec">
        <p className="zh-h2" id="h-how">
          How do I set up and start billing with the {PRODUCT_NAME}?
        </p>
        <ol className="zh-hw">
          <li className="zh-hw-step">
            <span className="zh-hw-n">01</span>
            <div>
              <p className="zh-hw-h">Unbox &amp; switch on</p>
              <p className="zh-hw-p">
                Order online for {HERO_BUNDLE.priceText} ({HERO_BUNDLE.softwareShort} included) with free pan-India
                shipping. Dispatched within 24–48 hours and delivered in 3 to 4 working days with a 1-year hardware
                warranty. Once it arrives, charge and switch on the 58mm Bluetooth printer.
              </p>
            </div>
          </li>
          <li className="zh-hw-step">
            <span className="zh-hw-n">02</span>
            <div>
              <p className="zh-hw-h">Pair &amp; load menu</p>
              <p className="zh-hw-p">
                Pair the 58mm printer over Bluetooth with your Android phone or tablet, sign in once with internet, and
                enter your menu items and prices. {SETUP_POLICY}.
              </p>
            </div>
          </li>
          <li className="zh-hw-step">
            <span className="zh-hw-n">03</span>
            <div>
              <p className="zh-hw-h">Print &amp; go live</p>
              <p className="zh-hw-p">
                Tap items, track Cash and UPI splits, and print your first 2–3s receipt — most counters are ready within
                about 10 minutes. Switch on Table QR, Home QR (0% commission), and Kitchen Screen sync anytime, and keep
                billing offline after your menu loads.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  )
}
