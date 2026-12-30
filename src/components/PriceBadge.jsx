import { HERO_BUNDLE } from '../lib/offer.js'

// Above-the-fold price strip: printer photo plus the single ₹4,999 15-Month bundle with
// its cost per day and per month (computed in src/lib/offer.js).
// The photo is the page's first image, so it is eager with fetchpriority high and fixed width/height (no layout shift).
// `alt` is page-specific. No Buy links here: each page renders its own Buy buttons right below.
export default function PriceBadge({ alt }) {
  const b = HERO_BUNDLE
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
      <ul className="zi-pb-list" aria-label="Zipla Billing Machine price">
        <li>
          <strong>{b.short} · {b.priceText}</strong>
          <span className="zi-pb-tag">{b.underPerDayText}</span>
          <span className="zi-pb-sub">{b.perDayText}/day · {b.perMonthText}/month · {b.badge}</span>
        </li>
      </ul>
    </div>
  )
}
