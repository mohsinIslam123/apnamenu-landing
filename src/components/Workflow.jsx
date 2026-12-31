const WORKFLOWS = [
  {
    id: 'counter-billing',
    title: 'Rush-Hour Counter Billing',
    plan: 'Included',
    summary:
      'Tap menu items on your Android phone, split Cash or UPI, and print a 58mm thermal receipt in 2–3 seconds.',
    screensCaption: {
      label: 'Actual Zipla Billing Machine screen',
      text: 'Counter billing screens on an Android smartphone.',
    },
    screensLabel: 'Counter billing screens',
    screens: [
      {
        src: '/images/screen-new-order.webp',
        alt: 'Zipla Billing Machine New Order screen showing menu categories, search bar, Veg and Non-Veg filters, and quick Add buttons',
        width: 585,
        height: 1188,
        caption: 'New order',
      },
      {
        src: '/images/screen-payment.webp',
        alt: 'Zipla Billing Machine Payment screen showing order type, table or token number, discount, loyalty points, and Cash, UPI, or Card payment options',
        width: 585,
        height: 1186,
        caption: 'Payment',
      },
      {
        src: '/images/screen-order-created.webp',
        alt: 'Zipla Billing Machine Order Created confirmation screen with Print Receipt button and connected 58mm Bluetooth thermal printer status',
        width: 720,
        height: 1464,
        caption: 'Print receipt',
      },
    ],
    screenshots: [],
    steps: [
      [
        'Tap menu items',
        'Pick dishes quickly by category, search, or Veg / Non-Veg filter during peak rush.',
      ],
      [
        'Select payment mode',
        'Record Cash, UPI, or Card — including Cash and UPI split tracking — with optional token or table number.',
      ],
      [
        'Print in 2–3 seconds',
        'Print a clear 58mm Bluetooth thermal receipt right from your Android phone (5–6 seconds for a full order).',
      ],
      [
        'Keep billing offline',
        'Once your menu has loaded, continue taking counter orders and printing receipts even if the internet drops.',
      ],
    ],
  },
  {
    id: 'qr-ordering',
    title: 'Table QR, Home QR & Kitchen Screen Sync',
    plan: 'Included',
    summary:
      'Send dine-in Table QR and 0% commission Home QR orders straight to your counter and kitchen order screen.',
    screensLabel: 'Table QR and home ordering screens',
    screens: [
      {
        src: '/images/qr-table-standee.webp',
        alt: 'Printable Table QR standee inviting guests to scan and order directly from the digital menu',
        width: 706,
        height: 978,
        caption: 'Table QR',
        card: true,
      },
      {
        src: '/images/screen-customer-cart.webp',
        alt: 'Customer mobile cart showing selected food items, order total, customer name field, and Place Order button',
        width: 720,
        height: 1463,
        caption: 'Customer cart',
      },
      {
        src: '/images/screen-order-status.webp',
        alt: 'Live order status screen showing Order Placed, Accepted, Being Prepared, and Ready progress steps',
        width: 706,
        height: 1432,
        caption: 'Live order status',
      },
    ],
    screenshots: [
      {
        src: '/screenshots/ss-kds.webp',
        alt: 'Zipla Billing Machine Kitchen Screen sync view displaying Confirmed, Preparing, and Ready order queues',
        width: 1232,
        height: 860,
        caption: 'Kitchen Screen sync showing Confirmed, Preparing, and Ready order queues.',
      },
    ],
    steps: [
      [
        'Guest scans QR',
        'Dine-in guests scan the Table QR menu; home customers use your 0% commission Home QR ordering website.',
      ],
      [
        'Order hits counter',
        'Home orders include customer name, phone number, and address so your own delivery team can coordinate smoothly.',
      ],
      [
        'Syncs to kitchen screen',
        'Accepted orders move instantly to the kitchen order screen across Confirmed, Preparing, and Ready queues.',
      ],
      [
        'Status & Google review',
        'Customers follow live order status on their phone and receive a Google review prompt once the order completes.',
      ],
    ],
  },
  {
    id: 'day-close-analytics',
    title: 'Owner Day-Close & Sales Dashboard',
    plan: 'Included',
    summary:
      'Check Cash and UPI totals, voids, inventory, and top-selling items from your Owner Dashboard PIN at closing time.',
    screenshots: [
      {
        src: '/workflows/day-close-report-screen.webp',
        alt: 'Zipla Billing Machine day-close report showing completed orders, revenue, payment breakdown, voids, and expected cash in drawer',
        width: 994,
        height: 631,
        caption: 'Day-close report showing orders, revenue, Cash/UPI totals, voids, and expected drawer cash.',
      },
      {
        src: '/workflows/analytics-dashboard-screen.webp',
        alt: 'Zipla Billing Machine owner analytics dashboard showing daily revenue, order count, average order value, hourly orders, and payment split',
        width: 1100,
        height: 694,
        caption: 'Owner sales dashboard with hourly order patterns, payment split, and top-selling items.',
      },
    ],
    steps: [
      [
        'Unlock with Owner PIN',
        '3 separate PINs keep Billing Counter, Kitchen Screen, and Owner Dashboard access cleanly separated.',
      ],
      [
        'Check payment split',
        'Review exact Cash, UPI, and Card totals alongside expected cash in the drawer.',
      ],
      [
        'Audit voids & discounts',
        'Spot cancelled items and manual discounts quickly before closing the counter for the night.',
      ],
      [
        'Track stock & top sellers',
        'Use daily top-item summaries and inventory tracking to plan tomorrow’s prep and reorder list.',
      ],
    ],
  },
]

// Round 7 "Screens" row: app screens in a phone frame. Phones: swipe strip. From 640 px: grid.
// The strip is a named, focusable region so keyboard users can scroll it. The QR standee is a card, not a phone.
function Screens({ workflow }) {
  return (
    <div
      className="zh-screens"
      role="region"
      aria-label={workflow.screensLabel}
      tabIndex={0}
      style={{ '--n': workflow.screens.length }}
    >
      {workflow.screens.map((screen) => (
        <figure className={screen.card ? 'zh-scr zh-scr--card' : 'zh-scr'} key={screen.src}>
          <div className="zh-pf">
            <img
              src={screen.src}
              alt={screen.alt}
              width={screen.width}
              height={screen.height}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>{screen.caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function Workflow() {
  return (
    <section className="zh-wrap zh-sec" id="how-it-works" aria-labelledby="workflow-title">
      <div className="zh-wfl-head">
        <span className="zh-kicker">RUSH-HOUR WORKFLOW</span>
        <h2 id="workflow-title" className="zh-h2">
          Follow one order from counter to kitchen to day-close
        </h2>
        <p className="zh-sec-sub">
          See the actual Android screens and kitchen order screen used during daily service — no complicated desktop
          menus.
        </p>
      </div>

      <div className="zh-wfl-list">
        {WORKFLOWS.map((workflow, index) => (
            <details className="zh-wfl" key={workflow.id} name="workflow-accordion" open={index === 0}>
              <summary>
                <div className="zh-wfl-l">
                  <span className="zh-wfl-n">{`0${index + 1}`}</span>
                  <div className="zh-wfl-copy">
                    <strong>{workflow.title}</strong>
                    <small>{workflow.summary}</small>
                  </div>
                </div>
                <div className="zh-wfl-r">
                  <span className="zh-badge">{workflow.plan}</span>
                  <span className="zh-plus" aria-hidden="true">
                    +
                  </span>
                </div>
              </summary>

              <div className="zh-wfl-body">
                <div className="zh-wfl-vis">
                  <div className="zh-wfl-proof">
                    {workflow.screens && workflow.screensCaption && (
                      <figure className="zh-fig zh-fig--screens">
                        <figcaption>
                          <span>{workflow.screensCaption.label}</span>
                          <strong>{workflow.screensCaption.text}</strong>
                        </figcaption>
                        <Screens workflow={workflow} />
                      </figure>
                    )}
                    {workflow.screens && !workflow.screensCaption && <Screens workflow={workflow} />}
                    {workflow.screenshots.map((screenshot) => (
                      <figure className="zh-fig" key={screenshot.src}>
                        <figcaption>
                          <span>Actual Zipla Billing Machine screen</span>
                          <strong>{screenshot.caption}</strong>
                        </figcaption>
                        <img
                          src={screenshot.src}
                          alt={screenshot.alt}
                          width={screenshot.width}
                          height={screenshot.height}
                          loading="lazy"
                          decoding="async"
                        />
                      </figure>
                    ))}
                  </div>
                </div>

                <ol className="zh-steps" aria-label={`${workflow.title} sequential steps`}>
                  {workflow.steps.map(([title, body], stepIndex) => (
                    <li key={title}>
                      <span className="zh-steps-n">{stepIndex + 1}</span>
                      <div>
                        <strong>{title}</strong>
                        <p>{body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </details>
        ))}
      </div>

      <div className="zh-bridge">
        <a href="#demo">Ask about your counter setup &rarr;</a>
      </div>
    </section>
  )
}
