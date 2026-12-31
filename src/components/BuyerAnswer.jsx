import { HERO_BUNDLE, PRODUCT_NAME, RENEWAL_TERMS } from '../lib/offer.js'

const DECISIONS = [
  {
    need: 'Fast counter billing & Cash / UPI splits',
    answer: (
      <>
        Tap items on your Android phone, record Cash or UPI split payments, and print a 58mm Bluetooth receipt in 2–3
        seconds. Works offline after your menu loads. <a href="/pricing/">See full offer</a>.
      </>
    ),
  },
  {
    need: 'Table service & kitchen coordination',
    answer: (
      <>
        Guests scan a <strong>Table QR digital menu</strong> and orders go straight to your counter and{' '}
        <strong>Kitchen Screen sync</strong> queue — keeping chefs and counter staff aligned during rush hours.
      </>
    ),
  },
  {
    need: 'Direct home orders (0% commission)',
    answer: (
      <>
        Share your <strong>Home QR ordering website</strong> so regular customers place direct orders with live order
        status updates, followed by a Google review prompt once the order completes.
      </>
    ),
  },
  {
    need: 'Piece-rate, box & combo counter menus',
    answer: (
      <>
        Organise cakes, pastries, mithai boxes, chai, snacks, and thalis into quick-tap categories for{' '}
        <a href="/bakery-billing-software/">bakery counters</a> or{' '}
        <a href="/sweet-shop-billing/">sweet shops</a> — protected by 3 separate PINs for counter, kitchen, and owner.
      </>
    ),
  },
]

export default function BuyerAnswer() {
  return (
    <section className="zh-wrap zh-sec" aria-labelledby="buyer-answer-title">
      <span className="zh-kicker">Quick answer</span>
      <h2 id="buyer-answer-title" className="zh-h2">
        Match your daily counter to the right billing setup
      </h2>
      <p className="zh-lead-p">
        Use one Android phone and the included 58mm Bluetooth printer to run counter checkout, kitchen handoff, Table
        QR, and direct Home QR ordering — no computer, no add-on tiers, and {HERO_BUNDLE.priceText} all-inclusive (
        {HERO_BUNDLE.underPerDayText}) for {HERO_BUNDLE.softwareShort}.
      </p>
      <div className="zh-cb" aria-label={`Who ${PRODUCT_NAME} is for and what is included`}>
        <div>
          <h3 className="zh-cb-h">Who this is for</h3>
          <p className="zh-cb-p">
            Indian restaurant, cafe, QSR, bakery, cake shop, sweet-shop, and dhaba owners who want fast counter billing
            on an Android phone with zero long training.
          </p>
        </div>
        <div>
          <h3 className="zh-cb-h">What comes included</h3>
          <p className="zh-cb-p">
            58mm Bluetooth printer, {HERO_BUNDLE.softwareShort} software (1 Year + 3 Months Extra), Table QR, Home QR,
            Kitchen Screen sync, inventory tracking, 3 separate PINs, free pan-India shipping, and a 1-year hardware
            warranty. Optional renewal: {RENEWAL_TERMS}.
          </p>
        </div>
      </div>
      <h3 className="zh-cb-h zh-cb-wide">How each service need works on day one</h3>
      <p className="zh-cb-p">
        Every feature below is included at ₹0 extra inside the single {HERO_BUNDLE.priceText} package — no add-on plans
        to pick.
      </p>
      <div className="zh-wf-wrap" style={{ overflowX: 'auto' }}>
        <table className="zh-wf">
          <thead>
            <tr>
              <th scope="col">Counter need</th>
              <th scope="col">How {PRODUCT_NAME} handles it</th>
            </tr>
          </thead>
          <tbody>
            {DECISIONS.map((decision) => (
              <tr key={decision.need}>
                <th scope="row">{decision.need}</th>
                <td>{decision.answer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
