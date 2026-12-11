import { Link } from 'react-router'

export default function AboutPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-16">
      <p className="mb-4 text-xs tracking-[0.3em] text-neutral-500">
        ABOUT THE PROJECT
      </p>

      <h1 className="text-4xl font-light tracking-tight">
        关于思想沙盒
      </h1>

      <div className="mt-8 space-y-6 leading-8 text-neutral-400">
        <p>
          思想沙盒是一个以交互式游戏、社会模拟和视觉艺术为媒介，
          探索哲学、社会学与人类行为的个人创作项目。
        </p>

        <p>
          我们希望通过不同的情境、规则与初始条件，
          让玩家亲自经历问题、观察结果，并形成自己的思考。
        </p>

        <blockquote className="border-l-2 border-neutral-600 py-2 pl-5 text-neutral-200">
          这里没有正确答案，只有不同的初始条件、
          不同的选择，以及由此产生的世界。
        </blockquote>

        <p>
          思想实验中的规则与结果不代表现实世界的必然规律。
          每一种模型都包含假设，也允许被质疑。
        </p>
      </div>

      <Link
        to="/lab"
        className="mt-10 inline-block rounded-full border border-neutral-700 px-7 py-3 text-sm text-neutral-300 transition-colors hover:border-neutral-400"
      >
        浏览思想实验
      </Link>
    </section>
  )
}
