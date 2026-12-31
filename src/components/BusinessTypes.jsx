const BUSINESSES = [
  {
    id: 'restaurant',
    number: '01',
    name: 'Restaurants',
    title: 'Restaurant Billing Setup',
    summary:
      'Handle dine-in tables and takeaway counters from one Android phone, with Table QR menus and Kitchen Screen sync.',
    href: '/restaurant-pos-software/',
    highlight: 'Dine-In & Kitchen Screen',
  },
  {
    id: 'cafe',
    number: '02',
    name: 'Cafes',
    title: 'Cafe & Coffee Shop Billing',
    summary:
      'Speed up morning beverage queues with quick-tap add-ons, Cash and UPI split tracking, and instant 58mm receipts.',
    href: '/cafe-pos-software/',
    highlight: 'Fast Counter Queue',
  },
  {
    id: 'bakery',
    number: '03',
    name: 'Bakeries',
    title: 'Cake Shop & Bakery Billing',
    summary:
      'Bill pastries, breads, puffs, and custom cake boxes with clear item categories and direct Home QR ordering.',
    href: '/bakery-billing-software/',
    highlight: 'Piece & Box Counter',
  },
  {
    id: 'sweet-shop',
    number: '04',
    name: 'Sweet Shops',
    title: 'Mithai & Sweet Shop Billing',
    summary:
      'Keep festival rush counters moving with pre-priced mithai packs, snacks, Cash/UPI split logs, and 2–3s receipt printing.',
    href: '/sweet-shop-billing/',
    highlight: 'Festival Rush Ready',
  },
  {
    id: 'qsr',
    number: '05',
    name: 'QSRs',
    title: 'QSR & Fast-Food Billing',
    summary:
      'Clear peak snack lines in seconds — tap combos, print a 58mm token slip, and send orders to the Kitchen Screen.',
    href: '/qsr-billing-software/',
    highlight: 'Token & Kitchen Sync',
  },
  {
    id: 'dhaba',
    number: '06',
    name: 'Dhabas',
    title: 'Dhaba Billing',
    summary:
      'Simple phone-first billing built for busy highway and local counters — works offline after menu load with no computer needed.',
    href: '/dhaba-billing-software/',
    highlight: 'Offline-Ready Android',
  },
]

export default function BusinessTypes() {
  return (
    <section className="zh-band" aria-labelledby="business-types-title">
      <div className="zh-wrap zh-sec">
        <span className="zh-kicker">FOOD BUSINESS TYPES</span>
        <h2 id="business-types-title" className="zh-h2">
          Built for every Indian food counter
        </h2>
        <p className="zh-sec-sub">
          Pick your outlet type to see how the Android phone and 58mm Bluetooth printer fit your daily counter rush.
        </p>

        <div className="zh-orows">
          {BUSINESSES.map((business) => (
            <a
              className="zh-row-link"
              href={business.href}
              key={business.id}
              aria-label={`Explore ${business.title}`}
            >
              <p className="zh-row-tag">
                <span aria-hidden="true">{business.number}</span>
                <span>For {business.name}</span>
              </p>
              <h3 className="zh-row-h3">
                <span>{business.title}</span>
              </h3>
              <p className="zh-row-p">{business.summary}</p>
              <div className="zh-row-foot">
                <span className="zh-row-badge">{business.highlight}</span>
                <span className="zh-row-go">
                  <span>Explore</span>
                  <span className="zh-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </div>
            </a>
          ))}
        </div>
        <p className="zh-sec-sub">
          Looking specifically for the hardware? Explore our{' '}
          <a className="zh-lnk" href="/bluetooth-mini-billing-machine/">
            Bluetooth mini billing machine
          </a>
          ,{' '}
          <a className="zh-lnk" href="/small-shop-billing-machine/">
            small shop billing machine
          </a>
          ,{' '}
          <a className="zh-lnk" href="/restaurant-billing-machine/">
            restaurant billing machine
          </a>
          ,{' '}
          <a className="zh-lnk" href="/bakery-billing-machine/">
            bakery billing machine
          </a>
          , or{' '}
          <a className="zh-lnk" href="/coffee-shop-billing-machine/">
            coffee shop billing machine
          </a>
          .
        </p>
      </div>
    </section>
  )
}
