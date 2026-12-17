import {
  CHARACTERS,
  CHARACTER_MAP,
  CHRONICLE_EVENTS,
  LOCATION_MAP,
  type CharacterId,
} from '@/experiments/mortal-journey-map/model/chronicleData'
import {
  EVENT_STOPS,
  getCurrentEventIndex,
  getEventProgress,
  getInterpolatedAge,
} from '@/experiments/mortal-journey-map/model/timelineEngine'

interface ChronicleHudProps {
  progress: number
  playing: boolean
  speed: 1 | 2
  followTarget: CharacterId | 'overview' | 'free'
  visibleCharacters: ReadonlySet<CharacterId>
  panelOpen: boolean
  onTogglePanel: () => void
  onProgressChange: (progress: number) => void
  onTogglePlaying: () => void
  onToggleSpeed: () => void
  onChangeFollow: (target: CharacterId | 'overview') => void
  onToggleCharacterVisible: (id: CharacterId) => void
}

const REALM_MARKS = [
  { label: '炼气', eventIndex: 0 },
  { label: '筑基', eventIndex: 8 },
  { label: '结丹', eventIndex: 14 },
] as const

export default function ChronicleHud({
  progress,
  playing,
  speed,
  followTarget,
  visibleCharacters,
  panelOpen,
  onTogglePanel,
  onProgressChange,
  onTogglePlaying,
  onToggleSpeed,
  onChangeFollow,
  onToggleCharacterVisible,
}: ChronicleHudProps) {
  const activeIndex = getCurrentEventIndex(progress)
  const event = CHRONICLE_EVENTS[activeIndex]
  const location = LOCATION_MAP.get(event.locationId)
  const age = Math.round(getInterpolatedAge(progress))
  const atEnd = progress >= 0.999

  return (
    <>
      {/* 右上角：古卷风格「此刻纪事」与人物轨迹面板 */}
      <div className="pointer-events-none fixed top-16 right-3 z-10 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={onTogglePanel}
          aria-expanded={panelOpen}
          className="pointer-events-auto inline-flex min-h-8 items-center rounded-[2px] border border-[#b9ab90] bg-[#f6f0e3]/95 px-3 font-serif text-xs text-[#24211c] transition-colors hover:border-[#8f3224] hover:text-[#8f3224]"
        >
          {panelOpen ? '收起纪事' : `纪事 · ${event.title}`}
        </button>

        {panelOpen && (
          <aside
            aria-label="当前纪事与人物轨迹"
            className="pointer-events-auto max-h-[calc(100vh-14.5rem)] w-[min(312px,calc(100vw-1.5rem))] overflow-y-auto rounded-[2px] border border-[#b9ab90] bg-[#f6f0e3]/95 p-3.5 text-[#24211c] [color-scheme:light]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#d4c9b2] pb-1.5 text-xs">
              <span className="font-mono text-[#8f3224] tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {CHRONICLE_EVENTS.length} · 约 {age} 岁
              </span>
              <span className="font-serif text-[#5e5447]">
                {event.realmDetail}
              </span>
            </div>

            <h2 className="mt-2.5 font-serif text-lg font-semibold tracking-wide text-[#1f1b16]">
              {event.title}
            </h2>

            <p className="mt-0.5 text-xs text-[#695e4f]">
              {event.region === 'tiannan' ? '天南 · 越国' : '乱星海'} ·{' '}
              {location?.name ?? event.locationId}
              {location?.subtitle ? `（${location.subtitle}）` : ''}
            </p>

            <p className="mt-2 text-xs leading-6 text-[#342e26]">
              {event.summary}
            </p>

            {event.departures && event.departures.length > 0 && (
              <div className="mt-2.5 border-l-2 border-[#8f3224] bg-[#ece3d1] px-2.5 py-1.5 text-xs leading-5 text-[#4c4236]">
                {event.departures.map((id) => {
                  const char = CHARACTER_MAP.get(id)
                  if (!char) return null
                  return (
                    <p key={id} className="m-0">
                      <span className="font-semibold text-[#8f3224]">
                        {char.name}
                      </span>
                      ：{char.epilogue}
                    </p>
                  )
                })}
              </div>
            )}

            {/* 人物轨迹图例：支持显隐切换与点击跟随视角 */}
            <div className="mt-3 border-t border-[#d4c9b2] pt-2.5">
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#695e4f]">
                <span>人物轨迹</span>
                <span>点名切换跟随</span>
              </div>

              <ul role="list" className="m-0 list-none space-y-1 p-0">
                {CHARACTERS.map((char) => {
                  const isVisible = visibleCharacters.has(char.id)
                  const isFollowed = followTarget === char.id
                  const isPresent = event.characters.includes(char.id)

                  return (
                    <li
                      key={char.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onChangeFollow(char.id)}
                        aria-pressed={isFollowed}
                        className={[
                          'flex min-h-6 flex-1 items-center gap-2 rounded-[2px] border px-2 text-left transition-colors',
                          isFollowed
                            ? 'border-[#8f3224] bg-[#ede4d1] text-[#1f1b16]'
                            : 'border-transparent text-[#3d362c] hover:border-[#cfc3ab] hover:bg-[#eee7d8]',
                        ].join(' ')}
                      >
                        <span
                          aria-hidden="true"
                          className="inline-block w-4 shrink-0"
                          style={{
                            borderTop: `2px ${char.dashed ? 'dashed' : 'solid'} ${char.color}`,
                            opacity: isVisible ? 1 : 0.3,
                          }}
                        />
                        <span className="font-serif text-xs">{char.name}</span>
                        {isPresent && (
                          <span className="text-xs text-[#8f3224]">在场</span>
                        )}
                      </button>

                      {!char.isPrimary && (
                        <button
                          type="button"
                          onClick={() => onToggleCharacterVisible(char.id)}
                          aria-pressed={isVisible}
                          aria-label={`${isVisible ? '隐藏' : '显示'}${char.name}轨迹`}
                          className={[
                            'inline-flex min-h-6 items-center rounded-[2px] border px-2 text-xs transition-colors',
                            isVisible
                              ? 'border-[#b9ab90] text-[#3d362c]'
                              : 'border-[#d4c9b2] text-[#8a7f6d]',
                          ].join(' ')}
                        >
                          {isVisible ? '显' : '隐'}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>

            <p className="mt-2.5 border-t border-[#d4c9b2] pt-2 text-xs leading-5 text-[#6f6454]">
              非官方示意舆图 · 依据公开设定近似整理
            </p>
          </aside>
        )}
      </div>

      {/* 底部：古卷时间轴与镜头控制条 */}
      <section
        aria-label="凡人修仙传前期时间轴"
        className="pointer-events-none fixed inset-x-3 bottom-3 z-10 flex justify-center"
      >
        <div className="pointer-events-auto w-full max-w-4xl rounded-[2px] border border-[#b9ab90] bg-[#f6f0e3]/95 px-4 py-3 text-[#24211c]">
          {/* 第一行：播放、倍速、跟随视角与当前岁数 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePlaying}
                className={[
                  'inline-flex min-h-8 items-center rounded-[2px] border px-3 text-xs transition-colors',
                  playing
                    ? 'border-[#8f3224] bg-[#8f3224] text-[#f6f0e3]'
                    : 'border-[#8f3224] text-[#8f3224] hover:bg-[#8f3224] hover:text-[#f6f0e3]',
                ].join(' ')}
              >
                {playing ? '暂停' : atEnd ? '重播' : '播放'}
              </button>

              <button
                type="button"
                onClick={onToggleSpeed}
                className="inline-flex min-h-8 items-center rounded-[2px] border border-[#b9ab90] px-2.5 font-mono text-xs text-[#433b31] transition-colors hover:border-[#8f3224] hover:text-[#8f3224]"
              >
                {speed}×
              </button>

              <button
                type="button"
                aria-pressed={followTarget === 'hanli'}
                onClick={() => onChangeFollow('hanli')}
                className={[
                  'inline-flex min-h-8 items-center rounded-[2px] border px-2.5 text-xs transition-colors',
                  followTarget === 'hanli'
                    ? 'border-[#8f3224] text-[#8f3224]'
                    : 'border-[#c8bca3] text-[#4e4539] hover:border-[#8f3224]',
                ].join(' ')}
              >
                跟随韩立
              </button>

              <button
                type="button"
                aria-pressed={followTarget === 'overview'}
                onClick={() => onChangeFollow('overview')}
                className={[
                  'inline-flex min-h-8 items-center rounded-[2px] border px-2.5 text-xs transition-colors',
                  followTarget === 'overview'
                    ? 'border-[#8f3224] text-[#8f3224]'
                    : 'border-[#c8bca3] text-[#4e4539] hover:border-[#8f3224]',
                ].join(' ')}
              >
                全览舆图
              </button>
            </div>

            <div className="flex items-baseline gap-2.5 text-xs">
              <span className="font-mono text-sm font-medium text-[#8f3224] tabular-nums">
                约 {age} 岁
              </span>
              <span className="font-serif text-sm text-[#24211c]">
                {event.realm} · {event.title}
              </span>
            </div>
          </div>

          {/* 第二行：境界标注 + 事件刻度 + 时间轴滑杆 */}
          <div className="mt-3">
            <div className="relative mb-1 hidden h-4 sm:block" aria-hidden="true">
              {REALM_MARKS.map((mark) => {
                const left = `${getEventProgress(mark.eventIndex) * 100}%`
                return (
                  <span
                    key={mark.label}
                    style={{ left }}
                    className="absolute -translate-x-1/2 font-serif text-xs text-[#695e4f]"
                  >
                    {mark.label}
                  </span>
                )
              })}
            </div>

            <div className="relative flex items-center">
              <label htmlFor="mortal-timeline-slider" className="visually-hidden">
                凡人修仙传时间轴进度
              </label>
              <input
                id="mortal-timeline-slider"
                type="range"
                min={0}
                max={1}
                step={0.001}
                value={progress}
                aria-valuetext={`约 ${age} 岁，${event.realmDetail}，${event.title}`}
                onChange={(e) => onProgressChange(Number(e.target.value))}
                className="block h-5 w-full cursor-pointer accent-[#8f3224]"
              />
            </div>

            {/* 可点击的关键节点圆点 */}
            <div className="relative mt-1 hidden h-4 sm:block" role="group" aria-label="关键事件节点">
              {CHRONICLE_EVENTS.map((ev, idx) => {
                const left = `${EVENT_STOPS[idx] * 100}%`
                const isActive = idx === activeIndex
                return (
                  <button
                    key={ev.id}
                    type="button"
                    aria-label={`跳至约 ${ev.age} 岁：${ev.title}`}
                    title={`约 ${ev.age} 岁 · ${ev.title}`}
                    onClick={() => onProgressChange(EVENT_STOPS[idx])}
                    style={{ left }}
                    className={[
                      'absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors',
                      isActive
                        ? 'scale-125 border-[#8f3224] bg-[#8f3224]'
                        : ev.encounter
                          ? 'border-[#8f3224] bg-[#f6f0e3] hover:bg-[#8f3224]/30'
                          : 'border-[#9e9078] bg-[#f6f0e3] hover:border-[#8f3224]',
                    ].join(' ')}
                  />
                )
              })}
            </div>

            <div className="mt-1 flex items-center justify-between text-xs text-[#6e6353]">
              <span className="font-mono tabular-nums">10 岁 · 七玄门</span>
              <span className="hidden md:inline">
                拖拽平移 · 滚轮缩放 · 点击地图人物印记切换跟随
              </span>
              <span className="font-mono tabular-nums">199 岁 · 鬼雾海眼</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
