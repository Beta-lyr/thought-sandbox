import { Link } from 'react-router'

export default function HomePage() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-2xl text-center">
        <p className="mb-6 text-xs tracking-[0.4em] text-neutral-500">
          INTERACTIVE THOUGHT LAB
        </p>

        <h1 className="text-5xl font-light tracking-tight md:text-7xl">
          思想沙盒
        </h1>

        <p className="mt-4 text-xl font-light text-neutral-400">
          Thought Sandbox
        </p>

        <div className="mx-auto my-10 h-px w-16 bg-neutral-700" />

        <p className="leading-8 text-neutral-400">
          这里没有正确答案，只有不同的初始条件、
          <br className="hidden sm:block" />
          不同的选择，以及由此产生的世界。
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            to="/lab"
            className="rounded-full bg-neutral-100 px-7 py-3 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-300"
          >
            探索思想实验
          </Link>

          <Link
            to="/about"
            className="rounded-full border border-neutral-700 px-7 py-3 text-sm text-neutral-300 transition-colors hover:border-neutral-400"
          >
            关于项目
          </Link>
        </div>
      </div>
    </section>
  )
}
