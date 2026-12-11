export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-6 text-neutral-100">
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
          <br />
          不同的选择，以及由此产生的世界。
        </p>

        <p className="mt-16 text-xs tracking-widest text-neutral-500">
          V0.2.0 · FOUNDATION IN DEVELOPMENT
        </p>
      </div>
    </main>
  )
}
