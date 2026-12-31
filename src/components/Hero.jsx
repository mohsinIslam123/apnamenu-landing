import { buyAttrs, PRODUCT_NAME, HERO_BUNDLE, RAZORPAY_CHECKOUT_URL, WHATSAPP_URL, RENEWAL_TERMS, NO_HARDWARE_TRIAL } from '../lib/offer.js'

function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m13.2 2-8 11h6l-.4 9 8-12h-6.1l.5-8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function KitchenIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 21h8M12 17v4M7 9h10M7 13h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

// Home hero. DOM order: text first (single H1), machine stage, single ₹4,999 offer block, product figure.
// On phones CSS grid areas draw the machine stage first.
// Every price, label and Razorpay link comes from src/lib/offer.js.
// "media" carries responsive WebP sets (srcSet + sizes) built in src/lib/heroMedia.js; the printer set matches Layout.astro LCP preload.
export default function Hero({ takeaway, media }) {
  const printer = media?.printer ?? { src: '/images/hero-printer-billing-machine.webp', width: 760, height: 1025 }
  const dashboard = media?.dashboard ?? { src: '/images/screen-dashboard.webp', width: 720, height: 1465 }
  const newOrder = media?.newOrder ?? { src: '/images/screen-new-order.webp', width: 585, height: 1188 }
  return (
    <section className="zh-hero zh-wrap" aria-labelledby="hero-title">
      <div className="zh-hero-top">
        <p className="zh-eyebrow"><span className="zh-dot" aria-hidden="true" />58mm Bluetooth Thermal Printer</p>
        <p className="zh-eyebrow zh-eyebrow--sub">Mobile billing machine for Indian food businesses</p>
        <h1 id="hero-title" className="zh-h1">Zipla Billing Machine — <span className="zh-hl">Simple Billing</span> in 10 Minutes</h1>
        <p className="zh-sub">Phone se billing made simple. No computer, no monitor, and no technical training needed — built for restaurants, cafes, QSRs, bakeries, sweet shops and dhabas.</p>
        <p className="zh-sub2">{PRODUCT_NAME} pairs a 58mm Bluetooth thermal receipt printer with {HERO_BUNDLE.softwareTerm} of Zipla Billing Software for {HERO_BUNDLE.priceText} all-inclusive ({HERO_BUNDLE.underPerDayText}).</p>
      </div>

      <div className="zh-hero-more">
        <p className="zh-takeaway"><strong>Short answer:</strong> {takeaway}</p>
      </div>

      <div className="zh-hero-r">
        <div className="zh-stage">
          <div className="zh-mach">
            <div
              className="zh-paper zh-pa"
              role="img"
              aria-label="Sample bill: Paneer Masala 280.00, Butter Naan x3 150.00, Lime Soda x2 140.00, total 570.00"
            >
              <div className="zh-rcp">
                <div className="zh-rcp-h">Sample bill</div>
                <div className="zh-rcp-rule" />
                <div className="zh-rcp-row"><span className="zh-rcp-n">Paneer Masala</span><span className="zh-rcp-l" /><span className="zh-rcp-a">280.00</span></div>
                <div className="zh-rcp-row"><span className="zh-rcp-n">Butter Naan x3</span><span className="zh-rcp-l" /><span className="zh-rcp-a">150.00</span></div>
                <div className="zh-rcp-row"><span className="zh-rcp-n">Lime Soda x2</span><span className="zh-rcp-l" /><span className="zh-rcp-a">140.00</span></div>
                <div className="zh-rcp-rule" />
                <div className="zh-rcp-row zh-rcp-tot"><span className="zh-rcp-n">TOTAL</span><span className="zh-rcp-l" /><span className="zh-rcp-a">570.00</span></div>
                <div className="zh-rcp-rule" />
                <div className="zh-rcp-foot">Thank you, visit again</div>
              </div>
            </div>
            <img
              className="zh-mach-img"
              src={printer.src}
              srcSet={printer.srcSet}
              sizes={printer.sizes}
              alt="Zipla Billing Machine, a 58mm Bluetooth thermal receipt printer"
              width={printer.width}
              height={printer.height}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
            />
          </div>
          <div className="zh-phoneh">
            <img
              src={dashboard.src}
              srcSet={dashboard.srcSet}
              sizes={dashboard.sizes}
              alt="Zipla Billing Machine dashboard on an Android phone with Revenue Analytics, Counter Billing, Kitchen Screen and Customer Menu"
              width={dashboard.width}
              height={dashboard.height}
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>

      <div className="zh-buy" id="buy">
        <div className="zh-offer">
          <div className="zh-pp-head">
            <p className="zh-pills-l">All-inclusive offer</p>
            <a className="zh-lnk zh-pp-link" href="/pricing/">See full offer</a>
          </div>
          <div className="zh-rc">
            <div className="zh-slip">
              <div className="zh-slip-t">{PRODUCT_NAME}</div>
              <div className="zh-rule" />
              <div className="zh-slip-r"><span>1 × 58mm Bluetooth printer</span><span className="zh-lead" aria-hidden="true" /><span className="zh-slip-tag">included</span></div>
              <div className="zh-slip-r"><span>{HERO_BUNDLE.softwareShort} software</span><span className="zh-lead" aria-hidden="true" /><span className="zh-slip-tag">1 yr + 3 mo extra</span></div>
              <div className="zh-rule" />
              <div className="zh-slip-tot zh-slip-tot--b">
                <span className="zh-slip-tl">{HERO_BUNDLE.short}<small className="zh-slip-sw">{HERO_BUNDLE.underPerDayText} · Table QR, Home QR &amp; Kitchen Screen</small></span>
                <span className="zh-slip-n">{HERO_BUNDLE.priceText}</span>
              </div>
              <p className="zh-slip-note">Optional renewal after 15 months: {RENEWAL_TERMS} (all-inclusive). {NO_HARDWARE_TRIAL} <a className="zh-lnk" href="/zipla-billing-machine/">View full inclusions</a></p>
            </div>
            <div className="zh-zig" aria-hidden="true" />
          </div>
          <div className="zh-cta">
            <a
              className="btn btn-gold zh-btn zh-btn-gold zh-btn-lg"
              href={RAZORPAY_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={HERO_BUNDLE.buyAria}
              {...buyAttrs(HERO_BUNDLE, 'hero')}
            >
              {HERO_BUNDLE.buyLabel}
            </a>
            <a
              className="zh-btn zh-btn-ghost zh-btn-lg"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>
          <ul className="zh-facts">
            <li><span aria-hidden="true">✓</span> Free Pan-India Shipping · 24–48h Dispatch · 1-Year Hardware Warranty</li>
          </ul>
          <ul className="zh-chips">
            <li>Android phone billing</li>
            <li>2–3s thermal print</li>
            <li>Works offline after menu load</li>
          </ul>
        </div>
      </div>

      <div className="zh-proof">
        <figure className="zh-proof-fig" aria-labelledby="hero-product-caption">
          <div className="zh-device zh-device--phone">
            <div className="zh-device-bar">
              <span className="zh-device-brand"><span aria-hidden="true" />{PRODUCT_NAME}</span>
              <span>Simple counter to kitchen flow</span>
            </div>
            <div className="zh-pf">
              <img
                src={newOrder.src}
                srcSet={newOrder.srcSet}
                sizes={newOrder.sizes}
                alt="Zipla Billing Machine New Order screen on an Android phone with menu categories, search, Veg and Non-Veg filters and Add buttons"
                width={newOrder.width}
                height={newOrder.height}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <div className="zh-callouts">
            <div className="zh-callout">
              <span className="zh-callout-icon"><BoltIcon /></span>
              <span><strong>Counter billing</strong><small>Phone se billing and quick payment marking</small></span>
            </div>
            <div className="zh-callout">
              <span className="zh-callout-icon"><KitchenIcon /></span>
              <span><strong>Kitchen handoff</strong><small>Kitchen screen sync for active orders</small></span>
            </div>
          </div>
          <figcaption id="hero-product-caption" className="zh-proof-cap">Actual {PRODUCT_NAME} order billing interface on Android.</figcaption>
        </figure>
      </div>
    </section>
  )
}
