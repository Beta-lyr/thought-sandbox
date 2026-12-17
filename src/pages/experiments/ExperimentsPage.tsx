import { useEffect } from 'react'
import { Link } from 'react-router'

import {
  EXPERIMENTS,
  THOUGHT_DOMAINS,
} from '@/experiments/registry'

export default function ExperimentsPage() {
  useEffect(() => {
    document.title = '目录 | 思想沙盒'
  }, [])

  const domainMap = new Map(
    THOUGHT_DOMAINS.map((domain) => [domain.id, domain.name]),
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
        <div>
          <p className="font-mono text-xs tracking-wider text-brass">
            INDEX · 观测目录
          </p>
          <h1 className="mt-3 font-serif text-3xl font-medium tracking-wider text-ink sm:text-4xl">
            思想实验
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-muted">
            这里只收录真实已完成并可体验的思想实验，不展示尚未动工的占位条目。
            每件作品都会标明其规则媒介与认知边界，区分史实、理论、虚构与模拟假设。
          </p>
        </div>

        <span className="font-mono text-xs text-ink-muted tabular-nums">
          已收录 {String(EXPERIMENTS.length).padStart(2, '0')} 件
        </span>
      </div>

      <div className="mt-8 overflow-x-auto border border-rule bg-plate">
        <table className="w-full min-w-[700px] border-collapse text-left">
          <caption className="visually-hidden">
            思想沙盒已发布与可体验实验目录
          </caption>
          <thead>
            <tr className="border-b border-rule-strong font-mono text-xs text-ink-muted">
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
                编号
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
                作品
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
                领域
              </th>
              <th scope="col" className="min-w-[240px] px-4 py-3 font-normal">
                核心追问
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
                媒介
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
                状态
              </th>
            </tr>
          </thead>
          <tbody>
            {EXPERIMENTS.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center">
                  <p className="font-serif text-lg text-ink">
                    尚无已录入的观测记录
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink-muted">
                    当前处于设计规范与基础外壳阶段。首个可体验作品完成后，
                    它将与星图上的坐标同步出现在这份目录中。
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-5">
                    <Link
                      to="/"
                      className="inline-flex min-h-9 items-center rounded-[2px] border border-brass px-4 text-sm text-brass transition-colors hover:bg-brass hover:text-canvas"
                    >
                      返回星图
                    </Link>
                    <Link
                      to="/about"
                      className="inline-flex min-h-9 items-center border-b border-rule-strong pb-0.5 text-sm text-ink transition-colors hover:border-brass hover:text-brass"
                    >
                      阅读项目说明
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              EXPERIMENTS.map((experiment) => (
                <tr
                  key={experiment.slug}
                  className="border-b border-rule transition-colors last:border-b-0 hover:bg-surface"
                >
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-brass tabular-nums">
                    {experiment.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-serif text-base text-ink">
                    <Link
                      to={`/lab/${experiment.slug}`}
                      className="inline-flex items-center gap-1.5 border-b border-brass/50 pb-0.5 text-ink transition-colors hover:border-brass hover:text-brass"
                    >
                      <span>{experiment.title}</span>
                      <span aria-hidden="true" className="text-xs text-brass">
                        →
                      </span>
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
                    {domainMap.get(experiment.domainId) ?? experiment.domainId}
                  </td>
                  <td className="min-w-[240px] px-4 py-4 text-sm text-ink-muted">
                    {experiment.question}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-ink-muted">
                    {experiment.medium}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-brass">
                    {experiment.status === 'demo' ? 'Demo' : '已发布'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
