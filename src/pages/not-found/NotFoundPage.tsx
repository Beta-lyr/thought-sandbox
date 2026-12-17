import { useEffect } from 'react'
import { Link } from 'react-router'

export default function NotFoundPage() {
  useEffect(() => {
    document.title = '未找到坐标 | 思想沙盒'
  }, [])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-5 py-16 sm:px-8">
      <div className="w-full max-w-md border border-rule bg-surface p-8">
        <div className="flex items-center justify-between gap-3 border-b border-rule pb-3 font-mono text-xs text-brass">
          <span>OUT OF BOUNDS</span>
          <span className="tabular-nums">HTTP 404</span>
        </div>

        <h1 className="mt-6 font-serif text-5xl font-medium tracking-wider text-ink tabular-nums">
          404
        </h1>

        <p className="mt-4 text-sm leading-7 text-ink-muted">
          该坐标尚未录入星图，或路径已发生变化。
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-rule pt-5">
          <Link
            to="/"
            className="inline-flex min-h-9 items-center rounded-[2px] border border-brass px-4 text-sm text-brass transition-colors hover:bg-brass hover:text-canvas"
          >
            返回星图
          </Link>
          <Link
            to="/lab"
            className="inline-flex min-h-9 items-center border-b border-rule-strong pb-0.5 text-sm text-ink transition-colors hover:border-brass hover:text-brass"
          >
            浏览目录
          </Link>
        </div>
      </div>
    </div>
  )
}
