import { Link, NavLink, Outlet } from 'react-router'

const navigation = [
  {
    to: '/',
    label: '首页',
  },
  {
    to: '/lab',
    label: '思想实验',
  },
  {
    to: '/about',
    label: '关于',
  },
]

export default function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link
            to="/"
            className="text-sm font-medium tracking-wider"
          >
            THOUGHT SANDBOX
          </Link>

          <nav
            aria-label="主导航"
            className="flex flex-wrap items-center gap-6"
          >
            {navigation.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  [
                    'text-sm transition-colors',
                    isActive
                      ? 'text-neutral-100'
                      : 'text-neutral-400 hover:text-neutral-200',
                  ].join(' ')
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 flex-col">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-neutral-500">
          <span>Thought Sandbox · 思想沙盒</span>
          <span>V0.2.0 · Foundation in development</span>
        </div>
      </footer>
    </div>
  )
}
