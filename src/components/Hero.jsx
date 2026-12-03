import { buyAttrs, PRODUCT_NAME, BUNDLE_3Y, BUNDLE_1Y, RENEWAL, PAYMENT_POLICY, NO_HARDWARE_TRIAL, SOFTWARE_ONLY, ASK_WHATSAPP_URL } from '../lib/offer.js'

// Homepage Hero only: the 1-Year bundle is the left (primary) button and the 3-Year bundle the right one. Each button
// takes its label, Razorpay URL and GA4 attributes from its own bundle object, so the three can never drift apart.
const HERO_BUY_ORDER = [BUNDLE_1Y, BUNDLE_3Y]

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

// Same plus as src/components/FAQ.jsx (class zh-fplus: 20 px, turns 45 degrees when its <details> is open).
function Plus() {
  return (
    <svg className="zh-fplus" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
  )
}

// Home hero. DOM order: text first (H1 first), then the machine stage, then the offer block, then the product figure.
// On phones CSS grid areas draw the machine stage first. The offer block lists both hardware bundles in the locked order
// (3-Year first, 1-Year second), each bought on its own Razorpay payment page; the software-only plan and its free trial sit in a closed row below.
// Every price, label and Razorpay link comes from src/lib/offer.js.
// "media" carries the responsive WebP sets (srcSet + sizes) built once in src/lib/heroMedia.js; the printer set is the same object
// that Layout.astro uses for the LCP <link rel="preload">, so both sides always match. Without it the hero uses the original files.
export default function Hero({ takeaway, media }) {
  const printer = media?.printer ?? { src: '/images/hero-printer-billing-machine.webp', width: 760, height: 1025 }
  const dashboard = media?.dashboard ?? { src: '/images/screen-dashboard.webp', width: 720, height: 1465 }
  const newOrder = media?.newOrder ?? { src: '/images/screen-new-order.webp', width: 585, height: 1188 }
  return (
    <section className="zh-hero zh-wrap" aria-labelledby="hero-title">
      <div className="zh-hero-top">
        <p className="zh-eyebrow"><span className="zh-dot" aria-hidden="true" />Zipla Billing Machine</p>
        <p className="zh-eyebrow zh-eyebrow--sub">For Indian food businesses</p>
        <h1 id="hero-title" className="zh-h1">Restaurant <span className="zh-hl">Billing Software</span> for India</h1>
        <p className="zh-sub">Billing, GST invoices, QR ordering and KDS for Indian restaurants, cafes, QSRs, bakeries, sweet shops and dhabas.</p>
        <p className="zh-sub2">{PRODUCT_NAME} is a 58mm Bluetooth thermal printer bundled with billing software: {BUNDLE_3Y.priceText} for the 3-Year Bundle or {BUNDLE_1Y.priceText} for the 1-Year Bundle. The software is simple, fast billing for your Android phone or Windows PC.</p>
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
              aria-label="Sample GST bill: Paneer Masala 280.00, Butter Naan x3 150.00, Lime Soda x2 140.00, subtotal 570.00, GST 5 percent 28.50, total 598.50"
            >
              <div className="zh-rcp">
                <div className="zh-rcp-h">Sample bill</div>
                <div className="zh-rcp-rule" />
                <div className="zh-rcp-row"><span className="zh-rcp-n">Paneer Masala</span><span className="zh-rcp-l" /><span className="zh-rcp-a">280.00</span></div>
                <div className="zh-rcp-row"><span className="zh-rcp-n">Butter Naan x3</span><span className="zh-rcp-l" /><span className="zh-rcp-a">150.00</span></div>
                <div className="zh-rcp-row"><span className="zh-rcp-n">Lime Soda x2</span><span className="zh-rcp-l" /><span className="zh-rcp-a">140.00</span></div>
                <div className="zh-rcp-rule" />
                <div className="zh-rcp-row"><span className="zh-rcp-n">Subtotal</span><span className="zh-rcp-l" /><span className="zh-rcp-a">570.00</span></div>
                <div className="zh-rcp-row"><span className="zh-rcp-n">GST 5%</span><span className="zh-rcp-l" /><span className="zh-rcp-a">28.50</span></div>
                <div className="zh-rcp-row zh-rcp-tot"><span className="zh-rcp-n">TOTAL</span><span className="zh-rcp-l" /><span className="zh-rcp-a">598.50</span></div>
                <div className="zh-rcp-rule" />
                <div className="zh-rcp-foot">Thank you, visit again</div>
              </div>
            </div>
            <img
              className="zh-mach-img"
              src={printer.src}
              srcSet={printer.srcSet}
              sizes={printer.sizes}
              alt="Zipla Billing Machine, a 58mm Bluetooth thermal printer"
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
              alt="Zipla Billing Machine dashboard on a phone with Revenue Analytics, Counter Billing, Live Kitchen Display and Customer Menu"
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
            <p className="zh-pills-l">{PRODUCT_NAME} bundles</p>
            <a className="zh-lnk zh-pp-link" href="/pricing/">See pricing</a>
          </div>
          <div className="zh-rc">
            <div className="zh-slip">
              <div className="zh-slip-t">{PRODUCT_NAME}</div>
              <div className="zh-rule" />
              <div className="zh-slip-r"><span>1 × 58mm Bluetooth printer</span><span className="zh-lead" aria-hidden="true" /><span className="zh-slip-tag">included</span></div>
              <div className="zh-rule" />
              <div className="zh-slip-tot zh-slip-tot--b">
                <span className="zh-slip-tl">{BUNDLE_1Y.short}<small className="zh-slip-sw">{BUNDLE_1Y.softwareTerm} software{BUNDLE_1Y.badge ? ` · ${BUNDLE_1Y.badge}` : ''}</small></span>
                <span className="zh-slip-n">{BUNDLE_1Y.priceText}</span>
              </div>
              <p className="zh-slip-note">Software renewal after the included term: {RENEWAL.perYear}. {NO_HARDWARE_TRIAL} <a className="zh-lnk" href="/zipla-billing-machine/">Compare the Zipla Billing Machine bundles</a></p>
            </div>
            <div className="zh-zig" aria-hidden="true" />
          </div>
          <div className="zh-cta">
            {HERO_BUY_ORDER.map((b, i) => (
              <a key={b.id} className={i === 0 ? 'btn btn-gold zh-btn zh-btn-gold zh-btn-lg' : 'zh-btn zh-btn-ghost zh-btn-lg'} href={b.buyUrl} target="_blank" rel="noopener noreferrer" aria-label={b.buyAria} {...buyAttrs(b, 'hero')}>{b.buyLabel}</a>
            ))}
          </div>
          <p className="zh-book-note">{PAYMENT_POLICY} <a className="zh-lnk" href={ASK_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Ask a question on WhatsApp</a></p>
        </div>
        <div className="zh-other">
          <p className="zh-other-l">Already have a 58mm or 80mm thermal printer?</p>
          <details className="zh-faq">
            <summary>Software-only plan: {SOFTWARE_ONLY.perYear}<Plus /></summary>
            <div className="zh-faq-a">{SOFTWARE_ONLY.perYear}, {SOFTWARE_ONLY.forWho}. Starts with a {SOFTWARE_ONLY.trial}. <a className="zh-lnk" href={SOFTWARE_ONLY.registerUrl}>{SOFTWARE_ONLY.trialCta}</a></div>
          </details>
        </div>
        <ul className="zh-facts">
          <li><span aria-hidden="true">✓</span> Offline billing after the menu loads; online payments need internet</li>
        </ul>
        <ul className="zh-chips">
          <li>Android &amp; Windows</li>
          <li>58mm/80mm · Bluetooth or USB</li>
          <li>No Bluetooth printing on iPhone</li>
        </ul>
      </div>

      <div className="zh-proof">
        <figure className="zh-proof-fig" aria-labelledby="hero-product-caption">
          <div className="zh-device zh-device--phone">
            <div className="zh-device-bar">
              <span className="zh-device-brand"><span aria-hidden="true" />Zipla Billing Machine</span>
              <span>Built around your service workflow</span>
            </div>
            <div className="zh-pf">
              <img
                src={newOrder.src}
                srcSet={newOrder.srcSet}
                sizes={newOrder.sizes}
                alt="Zipla Billing Machine New Order screen with menu categories, search, Veg and Non-Veg filters and Add buttons"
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
              <span><strong>Counter billing</strong><small>GST invoices and payment marking</small></span>
            </div>
            <div className="zh-callout">
              <span className="zh-callout-icon"><KitchenIcon /></span>
              <span><strong>Kitchen handoff</strong><small>KDS for active order queues</small></span>
            </div>
          </div>
          <figcaption id="hero-product-caption" className="zh-proof-cap">Actual Zipla Billing Machine order billing and counter interface.</figcaption>
        </figure>
      </div>
    </section>
  )
}
