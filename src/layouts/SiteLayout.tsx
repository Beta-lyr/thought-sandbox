import { Link, NavLink, Outlet } from 'react-router'

import { SITE_META } from '@/shared/theme/site'

const navigation = [
  { to: '/', label: '星图', end: true },
  { to: '/lab', label: '目录', end: false },
  { to: '/about', label: '关于', end: false },
] as const

function ObservatoryMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="shrink-0 text-brass"
    >
      <circle
        cx="10"
        cy="10"
        r="6.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <line
        x1="10"
        y1="1"
        x2="10"
        y2="19"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
      <line
        x1="1"
        y1="10"
        x2="19"
        y2="10"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
    </svg>
  )
}

export default function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a href="#main-content" className="skip-link visually-hidden">
        跳转到正文
      </a>

      <header className="border-b border-rule bg-canvas">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
          <Link
            to="/"
            className="inline-flex min-h-8 items-center gap-2.5 text-ink no-underline transition-colors hover:text-brass"
          >
            <ObservatoryMark />
            <span className="font-serif text-base font-medium tracking-widest">
              {SITE_META.title}
            </span>
            <span className="hidden font-mono text-xs tracking-wider text-ink-muted sm:inline">
              {SITE_META.edition}
            </span>
          </Link>

          <nav aria-label="主导航" className="flex flex-wrap items-center gap-6">
            {navigation.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  [
                    'inline-flex min-h-8 items-center border-b text-sm transition-colors',
                    isActive
                      ? 'border-brass text-brass'
                      : 'border-transparent text-ink-muted hover:text-ink',
                  ].join(' ')
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <Outlet />
      </main>

      <footer className="border-t border-rule bg-canvas">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 text-xs text-ink-muted sm:px-8">
          <span>
            {SITE_META.englishTitle} · {SITE_META.title}
          </span>
          <span className="font-mono tabular-nums">
            v{SITE_META.version} · 纯前端静态归档
          </span>
        </div>
      </footer>
    </div>
  )
}
