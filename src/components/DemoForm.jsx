import { useState } from 'react'
import { WHATSAPP_NUMBER } from '../constants.js'

const TYPES = [
  'Restaurant / Dhaba',
  'Cafe',
  'Bakery',
  'Sweet Shop / Mithai',
  'QSR / Fast Food',
  'Cloud Kitchen',
  'Other',
]

// Accepts +91 / 91 / 0 prefixes; returns bare digits for the 10-digit mobile check.
function normalizeIndianPhone(raw) {
  var digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.indexOf('91') === 0) return digits.slice(2)
  if (digits.length === 11 && digits.indexOf('0') === 0) return digits.slice(1)
  return digits
}

export default function DemoForm() {
  const [form, setForm] = useState({ name: '', phone: '', type: '', city: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [waUrl, setWaUrl] = useState('')

  function set(k) {
    return function(e) {
      var val = e.target.value
      setForm(function(f) { return Object.assign({}, f, { [k]: val }) })
      setErrors(function(er) { return Object.assign({}, er, { [k]: '' }) })
    }
  }

  function validate() {
    var e = {}
    if (!form.name.trim()) e.name = 'Name required'
    if (!/^[6-9]\d{9}$/.test(normalizeIndianPhone(form.phone))) e.phone = 'Enter a valid 10-digit Indian mobile number'
    if (!form.type) e.type = 'Select business type'
    return e
  }

  function handleSubmit(event) {
    event.preventDefault()
    var e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    var name = form.name.trim()
    var phone = normalizeIndianPhone(form.phone)
    var city = form.city.trim()
    var msg = [
      'Hi, I want to know more about Zipla Billing Machine',
      '',
      'Name: ' + name,
      'Phone: ' + phone,
      'Type: ' + form.type,
    ].concat(city ? ['City: ' + city] : []).join('\n')
    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg)
    setWaUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
    if (typeof window.ziplaTrack === 'function') window.ziplaTrack('demo_submit')
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <section className="zh-ink" id="demo">
        <div className="zh-wrap zh-sec">
          <div className="zh-demo-thanks">
            <div className="zh-demo-thanks-t" aria-hidden="true">✓</div>
            <h3 className="zh-demo-thanks-t">WhatsApp Opening...</h3>
            <p>We opened WhatsApp with your details. If it did not open, <a href={waUrl || ('https://wa.me/' + WHATSAPP_NUMBER)} target="_blank" rel="noopener noreferrer">tap here</a>.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="zh-ink" id="demo" aria-labelledby="demo-title">
      <div className="zh-wrap zh-sec zh-demo-in">
        <div className="zh-demo-l">
          <span className="zh-kicker">WhatsApp</span>
          <h2 id="demo-title" className="zh-demo-h">Have a question about Zipla Billing Machine?</h2>
          <p className="zh-demo-p">Share your details and we’ll answer your questions about Zipla Billing Machine on WhatsApp.</p>
        </div>
        <form className="zh-demo-r zh-dform" onSubmit={handleSubmit} noValidate>
          <div className="zh-dform-row">
            <div className="zh-dform-f">
              <label className="zh-dform-l" htmlFor="df-name">Your Name</label>
              <input id="df-name" type="text" placeholder="Ramesh Kumar" value={form.name} onChange={set('name')} autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'df-name-error' : undefined} />
              {errors.name && <span id="df-name-error" className="zh-dform-err" role="alert">{errors.name}</span>}
            </div>
            <div className="zh-dform-f">
              <label className="zh-dform-l" htmlFor="df-phone">Phone Number</label>
              <input id="df-phone" type="tel" inputMode="tel" placeholder="9876543210" value={form.phone} onChange={set('phone')} autoComplete="tel" required aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'df-phone-error' : undefined} />
              {errors.phone && <span id="df-phone-error" className="zh-dform-err" role="alert">{errors.phone}</span>}
            </div>
          </div>
          <div className="zh-dform-f">
            <label className="zh-dform-l" htmlFor="df-type">Business Type</label>
            <select id="df-type" value={form.type} onChange={set('type')} required aria-invalid={Boolean(errors.type)} aria-describedby={errors.type ? 'df-type-error' : undefined}>
              <option value="">Select your business type...</option>
              {TYPES.map(function(t) { return <option key={t} value={t}>{t}</option> })}
            </select>
            {errors.type && <span id="df-type-error" className="zh-dform-err" role="alert">{errors.type}</span>}
          </div>
          <div className="zh-dform-f">
            <label className="zh-dform-l" htmlFor="df-city">City</label>
            <input id="df-city" type="text" placeholder="Noida" value={form.city} onChange={set('city')} autoComplete="address-level2" maxLength={60} />
          </div>
          <button type="submit" className="zh-btn zh-btn-gold zh-btn-lg zh-btn-wide">
            Talk to us on WhatsApp
          </button>
          <p className="zh-dform-small">Submitting places your name, phone number, business type and city (optional) into a WhatsApp message to Zipla's WhatsApp number. WhatsApp opens the message, and you choose whether to send it. See our <a href="/privacy-policy/">Privacy Policy</a>.</p>
          <p className="zh-dform-ok">✓ No credit card required</p>
        </form>
      </div>
    </section>
  )
}
