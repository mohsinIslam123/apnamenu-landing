import logo from '../assets/zipla-logo-320.webp'
import { ENTERPRISE_NAME, CONTACT, ASK_WHATSAPP_URL } from '../lib/offer.js'

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.zipla.pos'

// Site footer. Business details come from src/lib/offer.js (public contacts only, no street address).
export default function Footer() {
  return (
    <footer className="zp-foot">
      <div className="zp-wrap zp-foot-in">
        <div className="zp-foot-brand">
          <a className="zp-foot-logo" href="/"><img src={logo.src} alt="Zipla Billing Machine" width={logo.width} height={logo.height} loading="lazy" decoding="async" /></a>
          <div className="zp-foot-note">&#169; 2026 {ENTERPRISE_NAME}. {CONTACT.registration}, {CONTACT.region}.</div>
          <div className="zp-foot-note"><a className="zp-flink" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> · <a className="zp-flink" href={ASK_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACT.phoneDisplay}</a></div>
        </div>
        <nav className="zp-foot-nav" aria-label="Footer">
          <div className="zp-foot-row"><a className="zp-flink" href="/zipla-billing-machine/">Zipla Billing Machine</a><a className="zp-flink" href="/restaurant-pos-software/">Restaurant Billing Software</a><a className="zp-flink" href="/cafe-pos-software/">Cafe Billing Software</a><a className="zp-flink" href="/bakery-billing-software/">Bakery Billing</a><a className="zp-flink" href="/sweet-shop-billing/">Sweet Shop Billing</a><a className="zp-flink" href="/qsr-billing-software/">QSR Billing</a><a className="zp-flink" href="/dhaba-billing-software/">Dhaba Billing</a><a className="zp-flink" href="/pricing/">Pricing</a><a className="zp-flink" href="/blog/">Blog</a><a className="zp-flink" href="/faq/">FAQ</a></div>
          <div className="zp-foot-row"><a className="zp-flink" href="/privacy-policy/">Privacy Policy</a><button type="button" id="zipla-consent-settings" className="zp-flink">Privacy settings</button><a className="zp-flink" href="/terms-and-conditions/">Terms &amp; Conditions</a><a className="zp-flink" href="/refund-policy/">Refund Policy</a><a className="zp-flink" href="/shipping-policy/">Shipping Policy</a><a className="zp-flink" href="/contact-us/">Contact Us</a><a className="zp-flink" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">Android App (Zipla POS) — Google Play</a></div>
        </nav>
      </div>
    </footer>
  )
}
