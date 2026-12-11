export default function ExperimentsPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16">
      <p className="mb-4 text-xs tracking-[0.3em] text-neutral-500">
        EXPERIMENTS
      </p>

      <h1 className="text-4xl font-light tracking-tight">
        思想实验
      </h1>

      <p className="mt-5 max-w-2xl leading-8 text-neutral-400">
        通过游戏、社会模拟与交互艺术，探索那些没有标准答案的问题。
      </p>

      <div className="mt-12 rounded-xl border border-dashed border-neutral-800 px-6 py-20 text-center">
        <p className="text-lg font-light text-neutral-300">
          尚未发布思想实验
        </p>

        <p className="mt-3 text-sm leading-7 text-neutral-500">
          第一批思想实验正在筹备中。
        </p>
      </div>
    </section>
  )
}
