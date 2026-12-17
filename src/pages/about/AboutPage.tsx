import { useEffect } from 'react'
import { Link } from 'react-router'

const principles = [
  {
    code: '01',
    title: '先体验，后思考',
    body: '通过交互、模拟与程序化视觉让问题变得可感知，而不是直接灌输结论或讲义。',
  },
  {
    code: '02',
    title: '不设标准答案',
    body: '不替观察者做道德或哲学裁决；不同初始条件与规则选择，会产生值得比较的结果。',
  },
  {
    code: '03',
    title: '区分事实与假设',
    body: '每个作品都应坦诚标注哪些来自历史材料或经典理论，哪些属于虚构演绎与简化模拟。',
  },
  {
    code: '04',
    title: '规则驱动涌现',
    body: '尽量让结果从局部规则与个体交互中生长出来，而不是靠预设分支脚本拼接结局。',
  },
] as const

export default function AboutPage() {
  useEffect(() => {
    document.title = '关于 | 思想沙盒'
  }, [])

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex items-center justify-between gap-4 border-b border-rule pb-3 font-mono text-xs text-brass">
        <span>ABOUT</span>
        <span>OBSERVATORY NOTE</span>
      </div>

      <h1 className="mt-6 font-serif text-3xl font-medium tracking-wider text-ink sm:text-4xl">
        关于思想沙盒
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-8 text-ink-muted">
        <p>
          思想沙盒是一个以交互式小游戏、动态模拟与程序化视觉为媒介，
          探索历史、哲学、社会学与文明演化的个人长期创作项目。
        </p>

        <blockquote className="border-l-2 border-brass bg-surface px-5 py-4 font-serif text-base leading-8 text-ink">
          以历史为镜，以规则为笔，以代码构建思想。
          这里没有标准答案，只有不同的初始条件、不同的选择，以及由此产生的世界。
        </blockquote>

        <p>
          网站采用纯前端静态架构构建与部署，不依赖后端服务器、在线数据库或外部付费 API。
          外壳保持安静克制的古典星图观测台风格；进入具体作品后，则将画面与媒介完全交给该作品本身。
        </p>
      </div>

      <section aria-labelledby="principles-heading" className="mt-10 border-t border-rule pt-8">
        <h2
          id="principles-heading"
          className="font-serif text-xl font-medium tracking-wider text-ink"
        >
          创作原则
        </h2>

        <dl className="mt-6 divide-y divide-rule border-y border-rule">
          {principles.map((item) => (
            <div
              key={item.code}
              className="grid gap-2 py-4 sm:grid-cols-[200px_1fr] sm:items-baseline sm:gap-6"
            >
              <dt className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-brass tabular-nums">
                  {item.code}
                </span>
                <span className="font-serif text-base text-ink">
                  {item.title}
                </span>
              </dt>
              <dd className="m-0 text-sm leading-7 text-ink-muted">
                {item.body}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-5">
        <Link
          to="/lab"
          className="inline-flex min-h-9 items-center rounded-[2px] border border-brass px-4 text-sm text-brass transition-colors hover:bg-brass hover:text-canvas"
        >
          浏览目录
        </Link>
        <Link
          to="/"
          className="inline-flex min-h-9 items-center border-b border-rule-strong pb-0.5 text-sm text-ink transition-colors hover:border-brass hover:text-brass"
        >
          返回星图
        </Link>
      </div>
    </article>
  )
}
