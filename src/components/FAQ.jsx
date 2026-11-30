const ITEMS = [
  { q: 'How do I access my business data?', a: 'Use your Zipla login to access your business workspace.' },
  { q: 'Will my staff need training?', a: 'Message us on WhatsApp to review the relevant workflow. Guided online setup and online training are included.' },
  { q: 'Can I use Zipla Billing Machine on a mobile device?', a: 'Yes. Zipla Billing Machine can be used on supported mobile devices, with staff roles for the team workflow.' },
  { q: 'Can barcode scanning add products to inventory?', a: 'Yes. Barcode scanning can be used to add packaged products to inventory.' },
  { q: 'Which Bluetooth thermal printers does Zipla Billing Machine support?', a: 'Zipla Billing Machine supports compatible 58mm and 80mm Bluetooth thermal printers for bill and KOT printing.' },
  { q: 'Does Zipla Billing Machine calculate GST automatically?', a: 'Yes. The configured GST rate is applied when the bill is generated, and GST and non-GST invoices can be printed.' },
  { q: 'Does Zipla Billing Machine support online payments?', a: 'Yes, when the restaurant connects its own Razorpay account. Online payments require an internet connection.' },
  { q: 'Can customers order from home and track the order?', a: 'Yes. Customer QR Home Ordering lets customers enter their name, phone number and address, place an order from home, and track accepted, preparing and completed status on their phone.' },
  { q: 'Can I continue billing if the internet connection drops?', a: 'After the menu has loaded, Zipla Billing Machine can create bills without an internet connection. UPI and online payments require connectivity. Full offline sync is not included in this workflow.' },
  { q: 'How do I add my existing menu?', a: 'Use the Zipla menu-management workflow to add and review your items. Message us on WhatsApp if you want help confirming the current setup process.' },
  { q: 'How do I get support?', a: 'You can contact the Zipla team on WhatsApp for support and a product walkthrough.' },
]
function Plus() { return <svg className="zh-fplus" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> }
export default function FAQ() {
  return (
    <section className="zh-band" id="faq" aria-labelledby="faq-title">
      <div className="zh-wrap zh-sec">
        <div className="zh-faq-wrap">
          <div className="zh-faq-l">
            <span className="zh-kicker">FAQ</span>
            <h2 id="faq-title" className="zh-h2">What do food businesses ask before starting Zipla Billing Machine?</h2>
            <p className="zh-faq-intro">These answers cover Table QR Ordering, Customer QR Home Ordering, Bluetooth printing, data access, menu setup, connectivity, and product support.</p>
          </div>
          <div className="zh-faq-r">
            {ITEMS.map(i => <details className="zh-faq" key={i.q}><summary>{i.q}<Plus /></summary><div className="zh-faq-a">{i.a}</div></details>)}
            <p className="zh-faq-more"><a className="zh-faq-all" href="/faq/">View all Zipla Billing Machine FAQs <span aria-hidden="true">→</span></a></p>
          </div>
        </div>
      </div>
    </section>
  )
}
