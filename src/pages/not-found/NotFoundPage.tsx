import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="text-center">
        <p className="text-xs tracking-[0.4em] text-neutral-500">
          PAGE NOT FOUND
        </p>

        <h1 className="mt-5 text-7xl font-light tracking-tight">
          404
        </h1>

        <p className="mt-6 leading-8 text-neutral-400">
          你来到了一个尚未被探索的地方。
        </p>

        <Link
          to="/"
          className="mt-8 inline-block rounded-full border border-neutral-700 px-7 py-3 text-sm transition-colors hover:border-neutral-400"
        >
          返回首页
        </Link>
      </div>
    </section>
  )
}
