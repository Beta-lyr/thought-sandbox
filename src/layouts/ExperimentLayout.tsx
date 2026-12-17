import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link, Outlet } from 'react-router'

import {
  THOUGHT_DOMAINS,
  type ExperimentMeta,
} from '@/experiments/registry'

interface ErrorBoundaryProps {
  title: string
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class ExperimentErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-1 items-center justify-center bg-canvas px-5 py-20">
          <div className="w-full max-w-md border border-rule bg-surface p-7">
            <p className="font-mono text-xs text-brass">LOAD ERROR</p>
            <h1 className="mt-4 font-serif text-2xl font-medium text-ink">
              未能加载「{this.props.title}」
            </h1>
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              当前实验模块加载或运行出现异常，可能是资源未完成下载或浏览器环境不支持相关渲染特性。
            </p>
            <div className="mt-6 flex flex-wrap gap-4 border-t border-rule pt-4">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-9 items-center rounded-[2px] border border-brass px-4 text-sm text-brass transition-colors hover:bg-brass hover:text-canvas"
              >
                重新加载
              </button>
              <Link
                to="/lab"
                className="inline-flex min-h-9 items-center border-b border-rule-strong pb-0.5 text-sm text-ink transition-colors hover:border-brass hover:text-brass"
              >
                返回目录
              </Link>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

interface ExperimentChromeProps {
  experiment: ExperimentMeta
}

function ExperimentChrome({ experiment }: ExperimentChromeProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const drawerButtonRef = useRef<HTMLButtonElement>(null)

  const domain = THOUGHT_DOMAINS.find((item) => item.id === experiment.domainId)

  useEffect(() => {
    if (!drawerOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
        drawerButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [drawerOpen])

  if (collapsed) {
    return (
      <div className="pointer-events-none fixed top-3 left-3 z-20">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="pointer-events-auto inline-flex min-h-8 items-center rounded-[2px] border border-rule-strong bg-canvas/95 px-3 font-mono text-xs text-ink transition-colors hover:border-brass hover:text-brass"
        >
          展开顶栏 · NO. {experiment.id}
        </button>
      </div>
    )
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[2px] border border-rule-strong bg-canvas/95 px-3.5 py-2 text-xs">
          <Link
            to="/"
            className="inline-flex min-h-6 items-center text-ink-muted transition-colors hover:text-brass"
          >
            ← 星图
          </Link>
          <span aria-hidden="true" className="text-rule-strong">
            /
          </span>
          <Link
            to="/lab"
            className="inline-flex min-h-6 items-center text-ink-muted transition-colors hover:text-brass"
          >
            目录
          </Link>
          <span aria-hidden="true" className="h-3.5 w-px bg-rule" />
          <span className="font-mono text-brass tabular-nums">
            NO. {experiment.id}
          </span>
          <span className="font-serif text-sm text-ink">
            {experiment.title}
          </span>
          {experiment.status === 'demo' && (
            <span className="border border-brass px-1.5 py-0.5 font-mono text-xs leading-none text-brass">
              Demo
            </span>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 rounded-[2px] border border-rule-strong bg-canvas/95 px-2.5 py-1.5 text-xs">
          <button
            ref={drawerButtonRef}
            type="button"
            aria-expanded={drawerOpen}
            aria-controls="experiment-notes-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className={[
              'inline-flex min-h-7 items-center rounded-[2px] border px-2.5 transition-colors',
              drawerOpen
                ? 'border-brass bg-brass text-canvas'
                : 'border-rule-strong text-ink hover:border-brass hover:text-brass',
            ].join(' ')}
          >
            说明与假设
          </button>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false)
              setCollapsed(true)
            }}
            className="inline-flex min-h-7 items-center rounded-[2px] border border-transparent px-2 text-ink-muted transition-colors hover:border-rule hover:text-ink"
          >
            收起
          </button>
        </div>
      </header>

      {drawerOpen && (
        <aside
          id="experiment-notes-drawer"
          aria-label="实验说明与假设"
          className="fixed top-16 right-3 z-20 max-h-[calc(100vh-5rem)] w-[min(340px,calc(100%-1.5rem))] overflow-y-auto rounded-[2px] border border-brass bg-canvas/95 p-5 text-sm text-ink"
        >
          <div className="flex items-center justify-between gap-3 border-b border-rule pb-2.5 font-mono text-xs text-brass tabular-nums">
            <span>NO. {experiment.id}</span>
            <span>{domain?.name ?? experiment.domainId}</span>
          </div>

          <h2 className="mt-4 font-serif text-lg font-medium text-ink">
            {experiment.title}
          </h2>

          <p className="mt-3 text-sm leading-7 text-ink">
            {experiment.question}
          </p>

          <p className="mt-4 border-l-2 border-brass pl-3 text-xs leading-6 text-ink-muted">
            {experiment.epistemicNote}
          </p>

          <dl className="mt-4 space-y-2 border-t border-rule pt-3 text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">媒介</dt>
              <dd className="m-0 font-mono text-ink">{experiment.medium}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">星图坐标</dt>
              <dd className="m-0 font-mono text-ink tabular-nums">
                RA {experiment.coord.ra} · DEC {experiment.coord.dec}
              </dd>
            </div>
          </dl>
        </aside>
      )}
    </>
  )
}

interface ExperimentLayoutProps {
  experiment: ExperimentMeta
}

export default function ExperimentLayout({
  experiment,
}: ExperimentLayoutProps) {
  useEffect(() => {
    document.title = `${experiment.title} | 思想沙盒`
  }, [experiment.title])

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-plate text-ink">
      <a href="#experiment-content" className="skip-link visually-hidden">
        跳转到实验画布
      </a>

      <ExperimentChrome key={experiment.slug} experiment={experiment} />

      <main
        id="experiment-content"
        tabIndex={-1}
        className="flex flex-1 flex-col outline-none"
      >
        <ExperimentErrorBoundary key={experiment.slug} title={experiment.title}>
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="flex flex-1 items-center justify-center bg-plate px-5 py-20 font-mono text-xs text-ink-muted"
              >
                正在载入观测模块 · NO. {experiment.id}
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </ExperimentErrorBoundary>
      </main>
    </div>
  )
}
