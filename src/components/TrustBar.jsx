export default function TrustBar() {
  const items = [
    {
      label: 'Android smartphone billing',
      path: (
        <>
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <line x1="12" y1="18" x2="12" y2="18.01" />
        </>
      ),
    },
    {
      label: '58mm Bluetooth printer included',
      path: (
        <>
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </>
      ),
    },
    {
      label: 'Works offline after menu load',
      path: <path d="m13 2-8 11h6l-.5 9L19 11h-6l.5-9Z" />,
    },
    {
      label: 'Free shipping · 1-year warranty',
      path: (
        <>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </>
      ),
    },
  ]

  return (
    <div className="zh-trust zh-wrap">
      <ul className="zh-trust-grid">
        {items.map((item) => (
          <li className="zh-trust-item" key={item.label}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {item.path}
            </svg>
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
