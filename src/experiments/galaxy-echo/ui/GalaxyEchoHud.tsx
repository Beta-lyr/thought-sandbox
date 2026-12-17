import {
  OBSERVER_PRESETS,
  formatYears,
  getEraAnchor,
  sliderToYears,
  yearsToSlider,
  type ObserverPresetId,
} from '@/experiments/galaxy-echo/model/galaxyModel'

interface GalaxyEchoHudProps {
  years: number
  playing: boolean
  activePresetId: ObserverPresetId | 'custom'
  onYearsChange: (years: number) => void
  onTogglePlaying: () => void
  onSelectPreset: (id: ObserverPresetId) => void
  onResetView: () => void
}

export default function GalaxyEchoHud({
  years,
  playing,
  activePresetId,
  onYearsChange,
  onTogglePlaying,
  onSelectPreset,
  onResetView,
}: GalaxyEchoHudProps) {
  const anchor = getEraAnchor(years)
  const sliderValue = yearsToSlider(years)
  const formattedYears = formatYears(years)

  return (
    <section
      aria-label="光速回望观测控制"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-10 flex justify-center"
    >
      <div className="pointer-events-auto w-full max-w-3xl rounded-[2px] border border-rule-strong bg-canvas/95 px-4 py-3 text-ink">
        {/* 第一行：主操作 + 年代读数 */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlaying}
              className={[
                'inline-flex min-h-8 items-center rounded-[2px] border px-3 text-xs transition-colors',
                playing
                  ? 'border-brass bg-brass text-canvas'
                  : 'border-brass text-brass hover:bg-brass hover:text-canvas',
              ].join(' ')}
            >
              {playing ? '暂停脉冲' : '播放脉冲'}
            </button>
            <button
              type="button"
              onClick={onResetView}
              className="inline-flex min-h-8 items-center rounded-[2px] border border-rule-strong px-2.5 text-xs text-ink-muted transition-colors hover:border-ink hover:text-ink"
            >
              复位视角
            </button>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-right">
            <span className="font-mono text-sm text-brass tabular-nums">
              回望 {formattedYears}
            </span>
            <span className="font-serif text-sm text-ink">
              {anchor.era}
            </span>
            <span className="hidden text-xs text-ink-muted sm:inline">
              {anchor.context}
            </span>
          </div>
        </div>

        {/* 第二行：对数回望时间滑杆 */}
        <div className="mt-3">
          <label htmlFor="galaxy-echo-lookback" className="visually-hidden">
            光速回望时间（年）
          </label>
          <input
            id="galaxy-echo-lookback"
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={sliderValue}
            aria-valuetext={`回望 ${formattedYears}，${anchor.era}`}
            onChange={(event) => {
              const nextYears = sliderToYears(Number(event.target.value))
              onYearsChange(nextYears)
            }}
            className="block h-5 w-full cursor-pointer accent-brass"
          />
          <div className="mt-0.5 flex justify-between font-mono text-xs text-ink-muted tabular-nums">
            <span>0</span>
            <span>非线性尺度</span>
            <span>100,000 年</span>
          </div>
        </div>

        {/* 第三行：观测点预设与操作提示 */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="观测点预设">
            <span className="mr-1 text-xs text-ink-muted">观测点</span>
            {OBSERVER_PRESETS.map((preset) => {
              const active = preset.id === activePresetId
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPreset(preset.id)}
                  className={[
                    'inline-flex min-h-7 items-center rounded-[2px] border px-2.5 text-xs transition-colors',
                    active
                      ? 'border-brass text-brass'
                      : 'border-rule text-ink-muted hover:border-rule-strong hover:text-ink',
                  ].join(' ')}
                >
                  {preset.label}
                </button>
              )
            })}
            {activePresetId === 'custom' && (
              <span className="px-1.5 font-mono text-xs text-brass">
                自定义位置
              </span>
            )}
          </div>

          <p className="m-0 hidden text-xs text-ink-muted md:block">
            拖动旋转 · 滚轮缩放 · 点击星盘移置观测点
          </p>
        </div>
      </div>
    </section>
  )
}
