import logo from '../assets/zipla-logo-320.webp'

// Static markup, rendered at build time with no client directive (no React on the page for this).
// The mobile menu toggle is a small inline script in src/layouts/Layout.astro, which drives the same
// .zp-nav--open class and aria-expanded/aria-label values this component used to set through React state.
// 320 px wide (2x of the 109 px box, 3x of the 91 px phone box); the full 640 px file stays at /zipla-logo.webp for the Organization schema.
export default function Header() {
  return (
    <>
      <a className="zp-skip" href="#zp-content">Skip to content</a>
      <header className="site-header zp-hdr">
        <div className="zp-wrap zp-hdr-in">
          <a className="zp-logo" href="/">
            <img
              src={logo.src}
              alt="Zipla Billing Machine"
              width={logo.width}
              height={logo.height}
              loading="eager"
              decoding="async"
            />
          </a>
          <nav
            className="zp-nav"
            id="primary-navigation"
            aria-label="Primary navigation"
          >
            <a className="zp-nav-a" href="/zipla-billing-machine/">Zipla Billing Machine</a>
            <a className="zp-nav-a" href="/#features">Features</a>
            <a className="zp-nav-a" href="/pricing/">Pricing</a>
            <a className="zp-nav-a" href="/faq/">FAQ</a>
            <a className="zp-nav-a zp-nav-demo" href="/#demo">Talk to us on WhatsApp</a>
          </nav>
          <div className="zp-hdr-act">
            <button
              className="zp-menu-btn"
              type="button"
              aria-expanded="false"
              aria-controls="primary-navigation"
              aria-label="Open navigation menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </svg>
            </button>
            <a className="zp-btn zp-btn-gold zp-hdr-cta" href="/#demo">Talk to us on WhatsApp</a>
          </div>
        </div>
      </header>
      {/* Target of the skip link. The pages' own <main> elements have no id and a stage may not edit them. */}
      <div id="zp-content" tabIndex={-1} />
    </>
  )
}
