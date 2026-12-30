import { OFFLINE_NOTE, DEVICE_NOTE, REVIEWS_NOTE, DELIVERY_CONNECT_NOTE } from '../lib/offer.js'

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="2" />
      <line x1="12" y1="18" x2="12" y2="18.01" strokeWidth="3" />
    </svg>
  )
}

function PrintIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  )
}

function KitchenIcon() {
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
  { icon: PhoneIcon, label: 'Phone se billing' },
  { icon: PrintIcon, label: '58mm Bluetooth thermal print' },
  { icon: QrIcon, label: 'Table QR digital menu' },
  { icon: QrIcon, label: 'Home QR ordering (0% commission)' },
  { icon: KitchenIcon, label: 'Kitchen Screen sync' },
]

const FLOOR_ITEMS = [
  {
    icon: QrIcon,
    title: 'Table QR digital menu',
    body: 'Guests scan a QR code at the table to view your menu and send orders directly to your counter and Kitchen Screen sync queue — fewer rush-hour mix-ups.',
    flow: ['Table QR', 'Counter', 'Kitchen Screen'],
  },
  {
    icon: CustomerIcon,
    title: 'Home QR ordering & own delivery',
    body: `Customers place direct home orders with 0% commission and live order status updates. ${DELIVERY_CONNECT_NOTE}`,
    flow: ['Home QR order', 'Live status', 'Doorstep delivery'],
  },
  {
    icon: StarIcon,
    title: 'Google review prompt after the order',
    body: `${REVIEWS_NOTE} That makes genuine local reviews easy for satisfied guests to share.`,
    flow: ['Order completed', 'Review prompt', 'Google review'],
  },
]

export default function QuickAnswer() {
  return (
    <section className="zh-band" id="features" aria-labelledby="features-title">
      <div className="zh-wrap zh-sec">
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
          <div>
            <span className="zh-kicker">Features</span>
            <h2 id="features-title" className="zh-h2">
              Simple phone se billing — start in 10 minutes
            </h2>
            <p className="zh-feat-p">
              Built for busy shop owners and counter teams who want straightforward mobile se billing without a computer, monitor, technical background, or long training.
            </p>
            <p className="zh-feat-p">
              Pair the 58mm Bluetooth thermal receipt printer with your Android smartphone, add your menu, and print clean receipts in 2–3 seconds (5–6 seconds for a full order).
            </p>

            <ul className="zh-chk">
              <li><span><strong>Mobile-first setup:</strong> Runs directly on your Android smartphone — no desktop or monitor needed.</span></li>
              <li><span><strong>Fast thermal receipts:</strong> 58mm Bluetooth thermal receipt printer prints bills in 2–3 seconds (5–6 seconds per full order).</span></li>
              <li><span><strong>Works offline:</strong> {OFFLINE_NOTE}</span></li>
              <li><span><strong>Cash &amp; UPI split tracking:</strong> Mark Cash, UPI, or split payments on every bill in seconds.</span></li>
              <li><span><strong>3 separate PINs:</strong> Separate access for Billing Counter, Kitchen Screen, and Owner Dashboard.</span></li>
              <li><span><strong>Inventory tracking:</strong> Keep everyday menu stock organized alongside daily billing.</span></li>
              <li><span><strong>Supported devices:</strong> {DEVICE_NOTE}</span></li>
            </ul>
          </div>

          <div className="zh-feat-card">
            <h3 className="zh-cb-h">Everyday counter and kitchen flow</h3>
            <p className="zh-cb-p">
              Every core workflow works straight from your phone and included Bluetooth printer.
            </p>

            <div className="zh-wf-wrap" style={{ overflowX: 'auto' }}>
              <table className="zh-wf">
                <thead>
                  <tr>
                    <th scope="col">Shop Need</th>
                    <th scope="col">How Zipla Billing Machine Helps</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Fast counter rush</th>
                    <td>
                      Tap items on your phone, track Cash and UPI splits, and print 58mm Bluetooth receipts in 2–3 seconds.{' '}
                      <a href="#pricing">See ₹4,999 offer &rarr;</a>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Table orders &amp; kitchen handoff</th>
                    <td>
                      Table QR digital menu sends dine-in orders straight into your counter and Kitchen Screen sync queue.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Direct home orders</th>
                    <td>
                      Home QR ordering website runs at 0% commission with live order status updates from accepted to preparing to completed.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Bakery &amp; sweet shop counters</th>
                    <td>
                      Simple counter and parcel billing tailored for{' '}
                      <a href="/bakery-billing-software/">Bakeries</a> and{' '}
                      <a href="/sweet-shop-billing/">Sweet Shops</a>.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="zh-fl">
          <h3 className="zh-cb-h">Table QR, Home QR, and Google reviews</h3>
          <p className="zh-cb-p">
            Included at ₹0 extra so you can take direct orders without commission fees.
          </p>
          <ul className="zh-fl3">
            {FLOOR_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.title} className="zh-fl3-i">
                  <Icon />
                  <h4 className="zh-fl3-h">{item.title}</h4>
                  <p className="zh-fl3-p">{item.body}</p>
                  <p className="zh-flow">
                    {item.flow.map((node, i) => (
                      <span key={node} className="zh-flow-g">
                        <span className="zh-flow-n">{node}</span>
                        {i < item.flow.length - 1 && <span className="zh-flow-a" aria-hidden="true">&rarr;</span>}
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
