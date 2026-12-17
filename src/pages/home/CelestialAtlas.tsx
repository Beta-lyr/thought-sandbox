import type { ExperimentMeta, ThoughtDomain } from '@/experiments/registry'

interface CelestialAtlasProps {
  domains: readonly ThoughtDomain[]
  experiments: readonly ExperimentMeta[]
  selectedSlug: string | null
  onSelect: (slug: string) => void
}

const CX = 320
const CY = 220
const OUTER_R = 166
const RIM_R = 175
const MID_R = 108
const INNER_R = 56

const SECTOR_BOUNDARIES = [-90, -30, 30, 90, 150, -150]
const TICKS = Array.from({ length: 24 }, (_, index) => index * 15 - 90)

function polarPoint(radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180
  return {
    x: CX + Math.cos(rad) * radius,
    y: CY + Math.sin(rad) * radius,
  }
}

export default function CelestialAtlas({
  domains,
  experiments,
  selectedSlug,
  onSelect,
}: CelestialAtlasProps) {
  const isEmpty = experiments.length === 0

  return (
    <svg
      viewBox="76 4 488 432"
      className="block h-auto w-full"
      role={isEmpty ? 'img' : 'group'}
      aria-label={
        isEmpty
          ? '古典观测星图空域底图，标示六大思想领域象限，当前尚无已发布作品'
          : '古典观测星图，点击星标切换查看已发布作品'
      }
    >
      {/* 外圈刻度与赤纬环 */}
      <circle
        cx={CX}
        cy={CY}
        r={RIM_R}
        fill="none"
        stroke="var(--color-rule)"
        strokeWidth="1"
      />
      <circle
        cx={CX}
        cy={CY}
        r={OUTER_R}
        fill="none"
        stroke="rgba(230, 224, 210, 0.24)"
        strokeWidth="1"
      />
      <circle
        cx={CX}
        cy={CY}
        r={MID_R}
        fill="none"
        stroke="var(--color-rule)"
        strokeWidth="1"
        strokeDasharray="3 6"
      />
      <circle
        cx={CX}
        cy={CY}
        r={INNER_R}
        fill="none"
        stroke="var(--color-rule)"
        strokeWidth="1"
      />

      {/* 24 小时赤经刻度线 */}
      {TICKS.map((deg) => {
        const isMajor = deg % 60 === 30 || deg % 60 === -30
        const inner = polarPoint(OUTER_R, deg)
        const outer = polarPoint(isMajor ? RIM_R + 5 : RIM_R, deg)
        return (
          <line
            key={deg}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke={isMajor ? 'rgba(201, 175, 127, 0.45)' : 'var(--color-rule)'}
            strokeWidth="1"
          />
        )
      })}

      {/* 六个象限的径向分隔线 */}
      {SECTOR_BOUNDARIES.map((deg) => {
        const start = polarPoint(INNER_R, deg)
        const end = polarPoint(OUTER_R, deg)
        return (
          <line
            key={deg}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke="rgba(230, 224, 210, 0.14)"
            strokeWidth="1"
          />
        )
      })}

      {/* 中心内环极淡十字轴（不贯穿领域文字） */}
      <line
        x1={CX}
        y1={CY - INNER_R}
        x2={CX}
        y2={CY + INNER_R}
        stroke="rgba(230, 224, 210, 0.08)"
        strokeWidth="1"
      />
      <line
        x1={CX - INNER_R}
        y1={CY}
        x2={CX + INNER_R}
        y2={CY}
        stroke="rgba(230, 224, 210, 0.08)"
        strokeWidth="1"
      />

      {/* 四方赤经标记 */}
      <text
        x={CX}
        y={26}
        textAnchor="middle"
        fill="var(--color-ink-muted)"
        fontSize="12"
        fontFamily="var(--font-mono)"
      >
        00h
      </text>
      <text
        x={510}
        y={CY + 4}
        textAnchor="start"
        fill="var(--color-ink-muted)"
        fontSize="12"
        fontFamily="var(--font-mono)"
      >
        06h
      </text>
      <text
        x={CX}
        y={420}
        textAnchor="middle"
        fill="var(--color-ink-muted)"
        fontSize="12"
        fontFamily="var(--font-mono)"
      >
        12h
      </text>
      <text
        x={130}
        y={CY + 4}
        textAnchor="end"
        fill="var(--color-ink-muted)"
        fontSize="12"
        fontFamily="var(--font-mono)"
      >
        18h
      </text>

      {/* 六大领域象限标签（居中置于 MID_R=108 与 OUTER_R=166 环带之间，避免压线） */}
      {domains.map((domain) => {
        const pos = polarPoint(137, domain.angleDeg)
        return (
          <g key={domain.id} aria-hidden="true">
            <text
              x={pos.x}
              y={pos.y - 4}
              textAnchor="middle"
              fill="rgba(201, 175, 127, 0.78)"
              fontSize="12"
              fontFamily="var(--font-mono)"
              style={{
                paintOrder: 'stroke',
                stroke: 'var(--color-plate)',
                strokeWidth: '4px',
                strokeLinejoin: 'round',
              }}
            >
              {domain.code}
            </text>
            <text
              x={pos.x}
              y={pos.y + 13}
              textAnchor="middle"
              fill="rgba(230, 224, 210, 0.72)"
              fontSize="13"
              fontFamily="var(--font-serif)"
              style={{
                paintOrder: 'stroke',
                stroke: 'var(--color-plate)',
                strokeWidth: '5px',
                strokeLinejoin: 'round',
              }}
            >
              {domain.name}
            </text>
          </g>
        )
      })}

      {/* 中心空域准星 */}
      <line
        x1={CX - 8}
        y1={CY}
        x2={CX + 8}
        y2={CY}
        stroke="var(--color-brass-soft)"
        strokeWidth="1"
      />
      <line
        x1={CX}
        y1={CY - 8}
        x2={CX}
        y2={CY + 8}
        stroke="var(--color-brass-soft)"
        strokeWidth="1"
      />

      {isEmpty && (
        <g aria-hidden="true">
          <text
            x={CX}
            y={CY + 28}
            textAnchor="middle"
            fill="var(--color-ink-muted)"
            fontSize="12"
            fontFamily="var(--font-serif)"
          >
            空域待测
          </text>
        </g>
      )}

      {/* 仅绘制已真实上线的作品节点 */}
      {experiments.map((experiment) => {
        const px = 90 + experiment.coord.x * 460
        const py = 50 + experiment.coord.y * 340
        const isSelected = experiment.slug === selectedSlug

        return (
          <g
            key={experiment.slug}
            role="button"
            tabIndex={0}
            aria-label={`${experiment.id} ${experiment.title}`}
            aria-pressed={isSelected}
            className="cursor-pointer outline-none"
            onClick={() => onSelect(experiment.slug)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                onSelect(experiment.slug)
              }
              if (event.key === ' ') {
                event.preventDefault()
              }
            }}
            onKeyUp={(event) => {
              if (event.key === ' ') {
                onSelect(experiment.slug)
              }
            }}
          >
            <circle
              cx={px}
              cy={py}
              r={isSelected ? 16 : 11}
              fill="none"
              stroke={isSelected ? 'var(--color-brass)' : 'var(--color-rule-strong)'}
              strokeWidth={isSelected ? '1.3' : '1'}
            />
            <circle
              cx={px}
              cy={py}
              r={experiment.status === 'published' ? 4.5 : 3.6}
              fill={experiment.status === 'published' ? 'var(--color-brass)' : 'var(--color-plate)'}
              stroke="var(--color-brass)"
              strokeWidth="1.2"
            />
            <text
              x={px}
              y={py + (isSelected ? 30 : 25)}
              textAnchor="middle"
              fill={isSelected ? 'var(--color-ink)' : 'var(--color-ink-muted)'}
              fontSize="13"
              fontFamily="var(--font-serif)"
              style={{
                paintOrder: 'stroke',
                stroke: 'var(--color-plate)',
                strokeWidth: '5px',
                strokeLinejoin: 'round',
              }}
            >
              {experiment.id} {experiment.title}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
