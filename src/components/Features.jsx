import { OFFLINE_NOTE, DEVICE_NOTE, BUNDLES_SENTENCE, RENEWAL_POLICY, SOFTWARE_ONLY, REVIEWS_NOTE, CAPTAIN_NOTE, DELIVERY_CONNECT_NOTE } from '../lib/offer.js'
function PosIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <line x1="6" y1="8" x2="10" y2="8" />
    </svg>
  )
}

function KdsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="6" y1="8" x2="10" y2="8" />
    </svg>
  )
}

function QrIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="3" height="3" />
      <rect x="18" y="18" width="3" height="3" />
    </svg>
  )
}

function HardwareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <line x1="12" y1="18" x2="12" y2="18.01" strokeWidth="3" />
    </svg>
  )
}

function CaptainIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="9" y1="12" x2="15" y2="12" />
      <line x1="9" y1="16" x2="12" y2="16" />
    </svg>
  )
}

function CustomerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

const CAPABILITIES = [
  { icon: PosIcon, label: 'Counter checkout + GST' },
  { icon: KdsIcon, label: 'Kitchen order queue' },
  { icon: QrIcon, label: 'Table QR Ordering' },
  { icon: QrIcon, label: 'Customer QR Home Ordering' },
  { icon: HardwareIcon, label: '58mm/80mm printing via Bluetooth or USB' }
]

// Captain App, own-delivery contact and the Google review prompt. Static, no hydration. Sentences come from offer.js (same as the FAQs).
const FLOOR_ITEMS = [
  {
    icon: CaptainIcon,
    title: 'Captain App for table orders',
    body: CAPTAIN_NOTE,
    flow: ['Table order', 'Counter', 'Kitchen KOT'],
  },
  {
    icon: CustomerIcon,
    title: 'Own delivery staff can reach the customer',
    body: DELIVERY_CONNECT_NOTE,
    flow: ['Direct or Home QR order', 'Own delivery staff', 'Customer'],
  },
  {
    icon: StarIcon,
    title: 'Google review prompt after the order',
    body: `${REVIEWS_NOTE} That makes genuine local Google reviews easy to collect.`,
    flow: ['Table QR or Home QR', 'Order completed', 'Google review'],
  },
]

export default function QuickAnswer() {
  return (
    <section className="zh-band" id="features" aria-labelledby="features-title">
      <div className="zh-wrap zh-sec">
        {/* TOP CAPABILITIES STRIP */}
        <ul className="zh-caps">
          {CAPABILITIES.map((c) => {
            const Icon = c.icon
            return (
              <li key={c.label} className="zh-cap">
                <Icon />
                <span>{c.label}</span>
              </li>
            )
          })}
        </ul>

        <div className="zh-feat2">
          {/* LEFT COLUMN: FEATURE SUMMARY & TRUST POINTS */}
          <div>
            <span className="zh-kicker">FEATURES</span>
            <h2 id="features-title" className="zh-h2">
              What does each Zipla Billing Machine workflow help you run?
            </h2>
            <p className="zh-feat-p">
              Choose the workflow that matches your outlet: counter checkout, table service, customer home ordering, kitchen handoff, or weight- and piece-based billing.
            </p>
            <p className="zh-feat-p">
              The Complete plan also supports mobile billing, barcode scanning for packaged inventory, automatic GST calculation and online payments through the restaurant's own Razorpay account when internet is available.
            </p>

            <ul className="zh-chk">
              <li><span><strong>Offline billing:</strong> {OFFLINE_NOTE}</span></li>
              <li><span><strong>Supported setup:</strong> {DEVICE_NOTE}</span></li>
              <li><span><strong>Mobile billing:</strong> Use Zipla Billing Machine on Android phones and tablets with staff roles</span></li>
              <li><span><strong>Barcode inventory:</strong> Scan packaged products to add them to inventory</span></li>
              <li><span><strong>Automatic GST:</strong> The configured GST rate is applied when the bill is generated</span></li>
              <li><span><strong>Online payments:</strong> Connect your own Razorpay account; internet is required</span></li>
              <li><span><strong>Bill sharing:</strong> Share bills with customers on WhatsApp when a digital copy is needed</span></li>
              <li><span><strong>Pricing:</strong> {BUNDLES_SENTENCE} {RENEWAL_POLICY} The software-only plan is {SOFTWARE_ONLY.perYear} with a {SOFTWARE_ONLY.trial}. See the <a href="/zipla-billing-machine/">Zipla Billing Machine bundles</a>.</span></li>
            </ul>
          </div>

          {/* RIGHT COLUMN: WORKFLOW COMPARISON TABLE */}
          <div className="zh-feat-card">
            <h3 className="zh-cb-h">Which workflow fits your current service?</h3>
            <p className="zh-cb-p">
              Choose a plan around the operational handoff your team needs to manage.
            </p>

            <div className="zh-wf-wrap" style={{ overflowX: 'auto' }}>
            <table className="zh-wf">
              <thead>
                <tr>
                  <th scope="col">Operational Need</th>
                  <th scope="col">Relevant Zipla Billing Machine Workflow</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Counter rush: bill, payment marking and GST invoice in one checkout</th>
                  <td>
                    The <strong>Complete plan</strong> covers counter billing, GST invoices and payment-mode tracking.{' '}
                    <a href="#pricing">See plan pricing &rarr;</a>
                  </td>
                </tr>
                <tr>
                  <th scope="row">Table orders that need a clear kitchen handoff</th>
                  <td>
                    It also covers Kitchen Display System (KDS), table QR ordering, Bluetooth KOT auto-print, sales analytics and day-close reports.
                  </td>
                </tr>
                <tr>
                  <th scope="row">Home orders that customers should track on their phone</th>
                  <td>
                    Customer QR ordering lets a customer enter their name, phone number and address, receive order-status updates, and follow the cashier-to-kitchen handoff from accepted to preparing to completed.
                  </td>
                </tr>
                <tr>
                  <th scope="row">Weight-, piece- or fixed-price items at the same counter</th>
                  <td>
                    Use dedicated workflows for{' '}
                    <a href="/bakery-billing-software/">Bakery</a> or{' '}
                    <a href="/sweet-shop-billing/">Sweet Shop</a>{' '}
                    for items sold by weight, piece, or fixed box price.
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>
        </div>

        {/* TABLE SERVICE, OWN DELIVERY, GOOGLE REVIEWS */}
        <div className="zh-fl">
          <h3 className="zh-cb-h">Table service, own delivery and Google reviews</h3>
          <p className="zh-cb-p">
            For outlets that serve at the table, deliver with their own staff, or want Google reviews to be easier to collect.
          </p>
          <ul className="zh-fl3">
            {FLOOR_ITEMS.map((item) => {
              const Icon = item.icon
              const flow = item.flow || []
              return (
                <li key={item.title} className="zh-fl3-i">
                  <Icon />
                  <h4 className="zh-fl3-h">{item.title}</h4>
                  <p className="zh-fl3-p">{item.body}</p>
                  <p className="zh-flow">
                    {flow.map((node, i) => (
                      <span key={node} className="zh-flow-g">
                        <span className="zh-flow-n">{node}</span>
                        {i < flow.length - 1 && <span className="zh-flow-a" aria-hidden="true">&rarr;</span>}
                      </span>
                    ))}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
