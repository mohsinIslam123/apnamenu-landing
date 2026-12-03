import { PRODUCT_NAME, SETUP_POLICY } from '../lib/offer.js'

// "How it starts": buy, connect, bill. The title is a <p>, never a heading. Facts come from src/lib/offer.js.
export default function HowItStarts() {
  return (
    <section aria-labelledby="h-how" className="zh-band" id="how">
      <div className="zh-wrap zh-sec">
        <p className="zh-h2" id="h-how">How do I start billing with the {PRODUCT_NAME}?</p>
        <ol className="zh-hw">
          <li className="zh-hw-step"><span className="zh-hw-n">01</span><div><p className="zh-hw-h">Buy</p><p className="zh-hw-p">Choose the 3-Year or 1-Year Bundle and pay the full amount on its Razorpay payment page, entering your delivery address there. It is dispatched within 24 to 48 hours of payment confirmation and delivered in 3 to 4 working days.</p></div></li>
          <li className="zh-hw-step"><span className="zh-hw-n">02</span><div><p className="zh-hw-h">Connect</p><p className="zh-hw-p">Pair the 58mm printer over Bluetooth with your Android phone, tablet or Windows PC, log in with internet and load your menu. {SETUP_POLICY}.</p></div></li>
          <li className="zh-hw-step"><span className="zh-hw-n">03</span><div><p className="zh-hw-h">Bill</p><p className="zh-hw-p">Print GST or non-GST bills and KOTs, take QR orders, and keep billing offline once the menu has loaded.</p></div></li>
        </ol>
      </div>
    </section>
  )
}
