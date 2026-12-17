import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import {
  EXPERIMENTS,
  THOUGHT_DOMAINS,
} from '@/experiments/registry'
import CelestialAtlas from '@/pages/home/CelestialAtlas'

function formatCount(count: number) {
  return String(count).padStart(2, '0')
}

export default function HomePage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    EXPERIMENTS[0]?.slug ?? null,
  )

  useEffect(() => {
    document.title = '思想沙盒 | Thought Sandbox'
  }, [])

  const selectedExperiment =
    EXPERIMENTS.find((item) => item.slug === selectedSlug) ?? null
  const selectedDomain = selectedExperiment
    ? THOUGHT_DOMAINS.find((d) => d.id === selectedExperiment.domainId)
    : null

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* 观测主画板：左侧星图，右侧说明或选中作品 */}
      <section className="grid border border-rule lg:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.85fr)]">
        <div className="border-b border-rule bg-plate p-4 sm:p-6 lg:border-r lg:border-b-0">
          <CelestialAtlas
            domains={THOUGHT_DOMAINS}
            experiments={EXPERIMENTS}
            selectedSlug={selectedSlug}
            onSelect={setSelectedSlug}
          />
        </div>

        <div className="flex flex-col justify-between bg-surface p-6 sm:p-8">
          {selectedExperiment ? (
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-rule pb-3 font-mono text-xs text-brass tabular-nums">
                <span>NO. {selectedExperiment.id}</span>
                <span>
                  RA {selectedExperiment.coord.ra} · DEC {selectedExperiment.coord.dec}
                </span>
              </div>

              <h1 className="mt-6 font-serif text-3xl font-medium tracking-wider text-ink">
                {selectedExperiment.title}
              </h1>

              <p className="mt-2 text-xs text-ink-muted">
                {selectedDomain?.name} · {selectedExperiment.medium}
              </p>

              <p className="mt-5 text-sm leading-7 text-ink">
                {selectedExperiment.question}
              </p>

              <p className="mt-5 border-l-2 border-brass pl-3 text-xs leading-6 text-ink-muted">
                {selectedExperiment.epistemicNote}
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-rule pb-3 font-mono text-xs text-brass tabular-nums">
                <span>PLATE I</span>
                <span>已收录 {formatCount(EXPERIMENTS.length)} 件</span>
              </div>

              <h1 className="mt-6 font-serif text-4xl font-medium tracking-wider text-ink">
                思想沙盒
              </h1>

              <p className="mt-3 text-sm leading-7 text-brass">
                以历史为镜，以规则为笔，以代码构建思想。
              </p>

              <p className="mt-5 text-sm leading-7 text-ink-muted">
                这里没有标准答案，只有不同的初始条件、规则与由此生长的世界。
                星图上只标注已经完成并可体验的作品；其余象限保持留白，等待后续观测。
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-rule pt-5">
            {selectedExperiment ? (
              <>
                <Link
                  to={`/lab/${selectedExperiment.slug}`}
                  className="inline-flex min-h-9 items-center rounded-[2px] border border-brass px-4 text-sm text-brass transition-colors hover:bg-brass hover:text-canvas"
                >
                  进入实验
                </Link>
                <Link
                  to="/lab"
                  className="inline-flex min-h-9 items-center border-b border-rule-strong pb-0.5 text-sm text-ink transition-colors hover:border-brass hover:text-brass"
                >
                  浏览目录
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/lab"
                  className="inline-flex min-h-9 items-center rounded-[2px] border border-brass px-4 text-sm text-brass transition-colors hover:bg-brass hover:text-canvas"
                >
                  浏览目录
                </Link>
                <Link
                  to="/about"
                  className="inline-flex min-h-9 items-center border-b border-rule-strong pb-0.5 text-sm text-ink transition-colors hover:border-brass hover:text-brass"
                >
                  关于项目
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 六大观测域坐标索引（无虚构占位作品） */}
      <section aria-labelledby="domains-heading" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <h2
            id="domains-heading"
            className="font-serif text-base font-medium tracking-wider text-ink"
          >
            观测象限
          </h2>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {formatCount(THOUGHT_DOMAINS.length)} SECTORS · 仅列已上线数量
          </span>
        </div>

        <ul
          role="list"
          className="grid list-none grid-cols-1 border-t border-l border-rule p-0 sm:grid-cols-2 lg:grid-cols-3"
        >
          {THOUGHT_DOMAINS.map((domain) => {
            const count = EXPERIMENTS.filter(
              (item) => item.domainId === domain.id,
            ).length

            return (
              <li
                key={domain.id}
                className="flex flex-col justify-between border-r border-b border-rule bg-canvas px-5 py-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-ink-muted tabular-nums">
                    <span>
                      {domain.code} · {domain.azimuthLabel}
                    </span>
                    <span className={count > 0 ? 'text-brass' : ''}>
                      {formatCount(count)} 件
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-medium text-ink">
                    {domain.name}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-ink-muted">
                    {domain.summary}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
