import {
  CHARACTERS,
  CHARACTER_TRACKS,
  CHRONICLE_EVENTS,
  LOCATION_MAP,
  MAP_HEIGHT,
  MAP_WIDTH,
  type CharacterId,
  type ChronicleEvent,
} from '@/experiments/mortal-journey-map/model/chronicleData'

/**
 * 构建非线性时间轴进度表 [0, 1]，让 10–34 岁密集剧情徐徐展开，
 * 而数十年的闭关跨度以沉稳节奏平滑掠过。
 */
function buildProgressTable() {
  const weights: number[] = []
  for (let i = 1; i < CHRONICLE_EVENTS.length; i++) {
    const prev = CHRONICLE_EVENTS[i - 1]
    const curr = CHRONICLE_EVENTS[i]
    const delta = Math.max(0.5, curr.age - prev.age)
    const baseWeight = 0.8 + Math.log1p(delta) * 0.42
    // 跨海远遁给予更从容的镜头呼吸时间
    weights.push(curr.voyageFromPrev ? baseWeight * 1.6 : baseWeight)
  }

  const total = weights.reduce((sum, w) => sum + w, 0)
  const stops: number[] = [0]
  let acc = 0
  for (const w of weights) {
    acc += w
    stops.push(acc / total)
  }
  return stops
}

export const EVENT_STOPS = buildProgressTable()
const EVENT_STOP_BY_ID = new Map(
  CHRONICLE_EVENTS.map((event, index) => [event.id, EVENT_STOPS[index]]),
)

export function getEventProgress(index: number): number {
  const clamped = Math.max(0, Math.min(CHRONICLE_EVENTS.length - 1, index))
  return EVENT_STOPS[clamped]
}

export function getCurrentEventIndex(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress))
  let active = 0
  for (let i = 0; i < EVENT_STOPS.length; i++) {
    if (clamped >= EVENT_STOPS[i] - 0.0005) {
      active = i
    }
  }
  return active
}

export function getInterpolatedAge(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress))
  if (clamped <= 0) return CHRONICLE_EVENTS[0].age
  if (clamped >= 1) return CHRONICLE_EVENTS[CHRONICLE_EVENTS.length - 1].age

  for (let i = 0; i < EVENT_STOPS.length - 1; i++) {
    const start = EVENT_STOPS[i]
    const end = EVENT_STOPS[i + 1]
    if (clamped >= start && clamped <= end) {
      const local = (clamped - start) / Math.max(1e-6, end - start)
      const a = CHRONICLE_EVENTS[i].age
      const b = CHRONICLE_EVENTS[i + 1].age
      return a + (b - a) * local
    }
  }
  return CHRONICLE_EVENTS[CHRONICLE_EVENTS.length - 1].age
}

export type CharacterStateStatus = 'hidden' | 'active' | 'departed'

export interface TrackPoint {
  x: number
  y: number
}

export interface CharacterSnapshot {
  id: CharacterId
  status: CharacterStateStatus
  x: number
  y: number
  /** 已走过的折线采样点，用于绘制水墨渐进轨迹 */
  trail: TrackPoint[]
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

/** 根据两点生成温和弧线（跨海传送时拉出更高的弧线表现“万里远遁”） */
export function sampleCurvePoint(
  a: TrackPoint,
  b: TrackPoint,
  t: number,
  isVoyage: boolean,
): TrackPoint {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy)
  if (dist < 1) {
    return { x: a.x, y: a.y }
  }

  const nx = -dy / dist
  const ny = dx / dist
  const arcSign = a.x < b.x ? -1 : 1
  const arch = isVoyage ? Math.min(180, dist * 0.28) : Math.min(48, dist * 0.14)
  const cx = (a.x + b.x) * 0.5 + nx * arch * arcSign
  const cy = (a.y + b.y) * 0.5 + ny * arch * arcSign

  const inv = 1 - t
  return {
    x: inv * inv * a.x + 2 * inv * t * cx + t * t * b.x,
    y: inv * inv * a.y + 2 * inv * t * cy + t * t * b.y,
  }
}

export function getCharacterSnapshot(
  id: CharacterId,
  progress: number,
): CharacterSnapshot {
  const nodes = CHARACTER_TRACKS[id]
  if (!nodes || nodes.length === 0) {
    return { id, status: 'hidden', x: 0, y: 0, trail: [] }
  }

  const mapped = nodes.map((node) => {
    const event = CHRONICLE_EVENTS.find((ev) => ev.id === node.eventId)
    return {
      ...node,
      u: EVENT_STOP_BY_ID.get(node.eventId) ?? 0,
      isVoyage: Boolean(event?.voyageFromPrev),
    }
  })

  if (progress < mapped[0].u - 0.0005) {
    return { id, status: 'hidden', x: mapped[0].x, y: mapped[0].y, trail: [] }
  }

  const trail: TrackPoint[] = [{ x: mapped[0].x, y: mapped[0].y }]
  let currentX = mapped[0].x
  let currentY = mapped[0].y
  let status: CharacterStateStatus = 'active'

  const last = mapped[mapped.length - 1]
  for (let i = 0; i < mapped.length - 1; i++) {
    const a = mapped[i]
    const b = mapped[i + 1]
    if (progress <= a.u) break

    const span = Math.max(1e-6, b.u - a.u)
    const rawT = Math.min(1, Math.max(0, (progress - a.u) / span))
    const easedT = easeInOut(rawT)
    const steps = b.isVoyage ? 24 : 10
    const maxStep = Math.max(1, Math.ceil(steps * rawT))

    for (let s = 1; s <= maxStep; s++) {
      const localT = Math.min(easedT, (s / steps) * (easedT / Math.max(1e-6, rawT)))
      trail.push(sampleCurvePoint(a, b, rawT === 0 ? 0 : Math.min(easedT, localT), b.isVoyage))
    }

    const head = sampleCurvePoint(a, b, easedT, b.isVoyage)
    currentX = head.x
    currentY = head.y
  }

  if (progress >= last.u - 0.0005) {
    currentX = last.x
    currentY = last.y
    // 若角色在最后一节点明确退场，则标记为 departed 留存淡印
    const lastEvent = CHRONICLE_EVENTS.find((ev) => ev.id === last.eventId)
    if (lastEvent?.departures?.includes(id)) {
      status = 'departed'
    }
  }

  return { id, status, x: currentX, y: currentY, trail }
}

export function getAllCharacterSnapshots(progress: number): CharacterSnapshot[] {
  return CHARACTERS.map((character) => getCharacterSnapshot(character.id, progress))
}

export interface CameraTarget {
  x: number
  y: number
  zoom: number
}

export function getFollowCameraTarget(
  progress: number,
  followTarget: CharacterId | 'overview',
  viewportWidth: number,
  viewportHeight: number,
  rightInset = 0,
): CameraTarget {
  const usableWidth = Math.max(300, viewportWidth - rightInset)
  const topInset = 64
  const bottomInset = viewportWidth < 640 ? 154 : 176
  const usableHeight = Math.max(240, viewportHeight - topInset - bottomInset)

  const overviewZoom = Math.min(
    (usableWidth * 0.96) / MAP_WIDTH,
    (usableHeight * 0.96) / MAP_HEIGHT,
  )

  // 计算当前可视安全区中心相对全屏中心的偏移（转换为世界坐标偏移）
  const screenCenterOffsetX = -rightInset * 0.5
  const screenCenterOffsetY = (topInset - bottomInset) * 0.5

  if (followTarget === 'overview') {
    const zoom = Math.max(0.28, overviewZoom)
    return {
      x: MAP_WIDTH * 0.5 - screenCenterOffsetX / zoom,
      y: MAP_HEIGHT * 0.5 - screenCenterOffsetY / zoom,
      zoom,
    }
  }

  const snap = getCharacterSnapshot(followTarget, progress)
  const activeEvent = CHRONICLE_EVENTS[getCurrentEventIndex(progress)]

  // 跨海远遁途中（ev-12 -> ev-13），自动拉远让观众一眼看到无边海的辽阔阻隔
  const portalU = EVENT_STOP_BY_ID.get('ev-12-portal') ?? 0.6
  const kuixingU = EVENT_STOP_BY_ID.get('ev-13-kuixing') ?? 0.7
  let voyageBlend = 0
  if (followTarget === 'hanli' && progress > portalU && progress < kuixingU) {
    const mid = (progress - portalU) / Math.max(1e-6, kuixingU - portalU)
    voyageBlend = Math.sin(mid * Math.PI)
  }

  const loc = LOCATION_MAP.get(activeEvent.locationId)
  const targetX = snap.status === 'hidden' && loc ? loc.x : snap.x
  const targetY = snap.status === 'hidden' && loc ? loc.y : snap.y

  const closeZoom =
    viewportWidth < 640
      ? Math.max(0.55, overviewZoom * 1.7)
      : Math.max(0.84, overviewZoom * 1.65)
  const zoom = closeZoom + (overviewZoom * 0.98 - closeZoom) * voyageBlend

  const focusX = targetX + (MAP_WIDTH * 0.5 - targetX) * voyageBlend * 0.58
  const focusY = targetY + (MAP_HEIGHT * 0.5 - targetY) * voyageBlend * 0.58

  return {
    x: focusX - screenCenterOffsetX / zoom,
    y: focusY - screenCenterOffsetY / zoom,
    zoom,
  }
}

export function getActiveEncounterPulse(
  progress: number,
): { event: ChronicleEvent; intensity: number } | null {
  for (let i = 0; i < CHRONICLE_EVENTS.length; i++) {
    const event = CHRONICLE_EVENTS[i]
    if (!event.encounter) continue
    const dist = Math.abs(progress - EVENT_STOPS[i])
    if (dist < 0.032) {
      return {
        event,
        intensity: 1 - dist / 0.032,
      }
    }
  }
  return null
}
