import { BUNDLES } from '../lib/offer.js'

// Above-the-fold price strip for the product, pricing and sweet-shop heroes: the printer photo plus both bundles with
// their cost per day and per month (computed in src/lib/offer.js). Locked order: 3-Year first, 1-Year second.
// The photo is the page's first image, so it is eager with fetchpriority high and fixed width/height (no layout shift).
// `alt` is page-specific. No Buy links here: each page renders its own Buy buttons right below.
export default function PriceBadge({ alt }) {
  return (
    <div className="zi-pb">
      <img
        className="zi-pb-img"
        src="/images/hero-printer-billing-machine.webp"
        alt={alt}
        width="760"
        height="1025"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
      <ul className="zi-pb-list" aria-label="Zipla Billing Machine bundle prices">
        {BUNDLES.map((b) => (
          <li key={b.id}>
            <strong>{b.short} {b.priceText}</strong>
            {b.years === 1 && <span className="zi-pb-tag">Under ₹14/day</span>}
            <span className="zi-pb-sub">{b.perDayText}/day · {b.perMonthText}/month</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
