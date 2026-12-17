import {
  CHARACTERS,
  CHARACTER_MAP,
  CHRONICLE_EVENTS,
  LOCATION_MAP,
  MAP_HEIGHT,
  MAP_LOCATIONS,
  MAP_WIDTH,
  type CharacterId,
} from '@/experiments/mortal-journey-map/model/chronicleData'
import {
  getActiveEncounterPulse,
  getAllCharacterSnapshots,
  getCurrentEventIndex,
  getFollowCameraTarget,
  sampleCurvePoint,
} from '@/experiments/mortal-journey-map/model/timelineEngine'
import { createInkMapCanvas } from '@/experiments/mortal-journey-map/render/inkMapGenerator'

export interface MapCanvasState {
  progress: number
  playing: boolean
  speed: 1 | 2
  followTarget: CharacterId | 'overview' | 'free'
  visibleCharacters: ReadonlySet<CharacterId>
  panelOpen: boolean
}

export interface MapCanvasCallbacks {
  onProgressChange: (progress: number) => void
  onUserPan: () => void
  onSelectCharacter: (id: CharacterId) => void
}

const PLAYBACK_DURATION_SECONDS = 48

export class MapCanvas {
  private readonly container: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly baseMap: HTMLCanvasElement
  private readonly resizeObserver: ResizeObserver
  private readonly callbacks: MapCanvasCallbacks
  private readonly reducedMotion: boolean

  private state: MapCanvasState
  private camX = 360
  private camY = 720
  private camZoom = 0.92
  private width = 1280
  private height = 800
  private dpr = 1
  private rafId = 0
  private lastFrameMs = 0
  private lastEmitMs = 0
  private elapsedSeconds = 0
  private disposed = false

  private dragging = false
  private dragStart = { x: 0, y: 0, camX: 0, camY: 0 }
  private dragDistance = 0

  constructor(
    container: HTMLElement,
    initialState: MapCanvasState,
    callbacks: MapCanvasCallbacks,
  ) {
    this.container = container
    this.state = initialState
    this.callbacks = callbacks
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    this.baseMap = createInkMapCanvas()
    this.canvas = document.createElement('canvas')
    this.canvas.style.display = 'block'
    this.canvas.style.width = '100%'
    this.canvas.style.height = '100%'
    this.canvas.style.cursor = 'grab'
    this.canvas.setAttribute('aria-hidden', 'true')
    container.appendChild(this.canvas)
    this.ctx = this.canvas.getContext('2d')!

    this.handleResize()
    const startCam = getFollowCameraTarget(
      this.state.progress,
      this.state.followTarget === 'free' ? 'overview' : this.state.followTarget,
      this.width,
      this.height,
      this.getRightInset(),
    )
    this.camX = startCam.x
    this.camY = startCam.y
    this.camZoom = startCam.zoom

    this.canvas.addEventListener('pointerdown', this.handlePointerDown)
    window.addEventListener('pointermove', this.handlePointerMove)
    window.addEventListener('pointerup', this.handlePointerUp)
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false })

    this.resizeObserver = new ResizeObserver(this.handleResize)
    this.resizeObserver.observe(container)

    this.lastFrameMs = performance.now()
    this.tick(this.lastFrameMs)
  }

  updateOptions(next: Omit<MapCanvasState, 'progress'>) {
    this.state = { ...this.state, ...next }
  }

  setProgress(progress: number) {
    this.state = {
      ...this.state,
      progress: Math.max(0, Math.min(1, progress)),
    }
  }

  private handleResize = () => {
    this.width = Math.max(this.container.clientWidth, 1)
    this.height = Math.max(this.container.clientHeight, 1)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
  }

  private handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    this.dragging = true
    this.dragDistance = 0
    this.dragStart = {
      x: event.clientX,
      y: event.clientY,
      camX: this.camX,
      camY: this.camY,
    }
    this.canvas.style.cursor = 'grabbing'
  }

  private handlePointerMove = (event: PointerEvent) => {
    if (!this.dragging) return
    const dx = event.clientX - this.dragStart.x
    const dy = event.clientY - this.dragStart.y
    this.dragDistance = Math.hypot(dx, dy)

    if (this.dragDistance > 5 && this.state.followTarget !== 'free') {
      this.callbacks.onUserPan()
    }

    this.camX = this.clampCamX(this.dragStart.camX - dx / this.camZoom)
    this.camY = this.clampCamY(this.dragStart.camY - dy / this.camZoom)
  }

  private handlePointerUp = (event: PointerEvent) => {
    if (!this.dragging) return
    this.dragging = false
    this.canvas.style.cursor = 'grab'

    // 点击角色印记时切换跟随视角
    if (this.dragDistance <= 5) {
      const rect = this.canvas.getBoundingClientRect()
      const sx = event.clientX - rect.left
      const sy = event.clientY - rect.top
      const wx = (sx - this.width * 0.5) / this.camZoom + this.camX
      const wy = (sy - this.height * 0.5) / this.camZoom + this.camY

      const snapshots = getAllCharacterSnapshots(this.state.progress)
      let hitId: CharacterId | null = null
      let minDist = 24 / this.camZoom
      for (const snap of snapshots) {
        if (snap.status === 'hidden') continue
        if (!this.state.visibleCharacters.has(snap.id)) continue
        const dist = Math.hypot(wx - snap.x, wy - snap.y)
        if (dist < minDist) {
          minDist = dist
          hitId = snap.id
        }
      }
      if (hitId) {
        this.callbacks.onSelectCharacter(hitId)
      }
    }
  }

  private handleWheel = (event: WheelEvent) => {
    event.preventDefault()
    if (this.state.followTarget !== 'free') {
      this.callbacks.onUserPan()
    }
    const factor = event.deltaY > 0 ? 0.9 : 1.11
    const nextZoom = Math.max(0.32, Math.min(2.2, this.camZoom * factor))
    this.camZoom = nextZoom
    this.camX = this.clampCamX(this.camX)
    this.camY = this.clampCamY(this.camY)
  }

  private getRightInset(): number {
    return this.state.panelOpen && this.width >= 768 ? 332 : 0
  }

  private clampCamX(value: number): number {
    return Math.max(80, Math.min(MAP_WIDTH - 80, value))
  }

  private clampCamY(value: number): number {
    return Math.max(80, Math.min(MAP_HEIGHT - 80, value))
  }

  private tick = (nowMs: number) => {
    if (this.disposed) return
    this.rafId = requestAnimationFrame(this.tick)

    const dt = Math.min(0.08, Math.max(0, (nowMs - this.lastFrameMs) / 1000))
    this.lastFrameMs = nowMs
    this.elapsedSeconds += dt

    if (this.state.playing) {
      const nextProgress =
        this.state.progress + (dt * this.state.speed) / PLAYBACK_DURATION_SECONDS
      if (nextProgress >= 1) {
        this.state = { ...this.state, progress: 1, playing: false }
        this.callbacks.onProgressChange(1)
      } else {
        this.state = { ...this.state, progress: nextProgress }
        if (nowMs - this.lastEmitMs >= 70) {
          this.lastEmitMs = nowMs
          this.callbacks.onProgressChange(nextProgress)
        }
      }
    }

    if (this.state.followTarget !== 'free' && !this.dragging) {
      const target = getFollowCameraTarget(
        this.state.progress,
        this.state.followTarget,
        this.width,
        this.height,
        this.getRightInset(),
      )
      const smoothing = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5)
      this.camX += (target.x - this.camX) * smoothing
      this.camY += (target.y - this.camY) * smoothing
      this.camZoom += (target.zoom - this.camZoom) * smoothing
    }

    this.draw()
  }

  private draw() {
    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)

    // 画布底色与古卷纸边同色
    ctx.fillStyle = '#e5dcc8'
    ctx.fillRect(0, 0, this.width, this.height)

    ctx.save()
    ctx.translate(this.width * 0.5, this.height * 0.5)
    ctx.scale(this.camZoom, this.camZoom)
    ctx.translate(-this.camX, -this.camY)

    // 1. 静态水墨舆图底板
    ctx.drawImage(this.baseMap, 0, 0)

    // 2. 古传送阵虚线航海弧（始终淡淡预示两地连接）
    const portalLoc = LOCATION_MAP.get('portal-tiannan')!
    const kuixingLoc = LOCATION_MAP.get('kuixing')!
    ctx.save()
    ctx.setLineDash([7, 8])
    ctx.beginPath()
    for (let s = 0; s <= 32; s++) {
      const pt = sampleCurvePoint(portalLoc, kuixingLoc, s / 32, true)
      if (s === 0) ctx.moveTo(pt.x, pt.y)
      else ctx.lineTo(pt.x, pt.y)
    }
    ctx.strokeStyle = 'rgba(143, 50, 36, 0.22)'
    ctx.lineWidth = 1.6
    ctx.stroke()
    ctx.restore()

    // 3. 地点标记与古风地名
    this.drawLocations(ctx)

    // 4. 关键交汇涟漪
    const pulse = getActiveEncounterPulse(this.state.progress)
    if (pulse) {
      const loc = LOCATION_MAP.get(pulse.event.locationId)
      if (loc) {
        const wave = this.reducedMotion ? 0.5 : (this.elapsedSeconds * 0.7) % 1
        for (let k = 0; k < 2; k++) {
          const r = 14 + ((wave + k * 0.5) % 1) * 44
          const alpha = (1 - ((wave + k * 0.5) % 1)) * 0.42 * pulse.intensity
          ctx.beginPath()
          ctx.arc(loc.x, loc.y, r, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(143, 50, 36, ${alpha})`
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
      }
    }

    // 5. 所有可见人物的渐进轨迹线（先配角后韩立，主线永远清晰压在最上）
    const snapshots = getAllCharacterSnapshots(this.state.progress)
    const ordered = [...snapshots].sort((a, b) => {
      if (a.id === 'hanli') return 1
      if (b.id === 'hanli') return -1
      return 0
    })

    for (const snap of ordered) {
      if (snap.status === 'hidden') continue
      if (!this.state.visibleCharacters.has(snap.id)) continue
      const profile = CHARACTER_MAP.get(snap.id)!

      if (snap.trail.length >= 2) {
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(snap.trail[0].x, snap.trail[0].y)
        for (let i = 1; i < snap.trail.length; i++) {
          ctx.lineTo(snap.trail[i].x, snap.trail[i].y)
        }
        if (profile.dashed) {
          ctx.setLineDash([6, 6])
        }
        ctx.strokeStyle = profile.color
        ctx.globalAlpha =
          snap.id === 'hanli'
            ? 0.9
            : snap.status === 'departed'
              ? 0.45
              : 0.72
        ctx.lineWidth = profile.isPrimary ? 3.1 : 1.9
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke()
        ctx.restore()
      }
    }

    // 6. 人物当前位置印记
    for (const snap of ordered) {
      if (snap.status === 'hidden') continue
      if (!this.state.visibleCharacters.has(snap.id)) continue
      const profile = CHARACTER_MAP.get(snap.id)!
      const isFollowed = this.state.followTarget === snap.id

      ctx.save()
      if (snap.status === 'departed') {
        // 退场/止步淡印（空心圈 + 细叉，克制传达故人止步）
        ctx.beginPath()
        ctx.arc(snap.x, snap.y, 7.5, 0, Math.PI * 2)
        ctx.fillStyle = '#efe7d6'
        ctx.fill()
        ctx.strokeStyle = profile.color
        ctx.globalAlpha = 0.65
        ctx.lineWidth = 1.6
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(snap.x, snap.y, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = profile.color
        ctx.fill()
      } else {
        if (isFollowed || profile.isPrimary) {
          ctx.beginPath()
          ctx.arc(snap.x, snap.y, profile.isPrimary ? 12.5 : 10, 0, Math.PI * 2)
          ctx.strokeStyle = profile.color
          ctx.globalAlpha = isFollowed ? 0.55 : 0.3
          ctx.lineWidth = 1.4
          ctx.stroke()
        }

        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.arc(snap.x, snap.y, profile.isPrimary ? 6.5 : 5, 0, Math.PI * 2)
        ctx.fillStyle = profile.color
        ctx.fill()
        ctx.strokeStyle = '#f6f0e3'
        ctx.lineWidth = 1.6
        ctx.stroke()
      }

      // 姓名小注（韩立始终标注；配角按角色方位错开，避免与地名或韩立重叠）
      const labelOffsets: Record<CharacterId, [number, number]> = {
        hanli: [0, -18],
        'mo-dafu': [-34, -14],
        'li-feiyu': [-46, 12],
        'nangong-wan': [34, -10],
        'xin-ruyin': [16, 28],
        'zi-ling': [38, 12],
      }
      if (profile.isPrimary || isFollowed || snap.status === 'departed') {
        const [lx, ly] = labelOffsets[snap.id]
        ctx.font = profile.isPrimary
          ? '600 16px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
          : '14px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
        ctx.textAlign = 'center'
        const labelX = snap.x + lx
        const labelY = snap.y + ly
        ctx.lineWidth = 4.5
        ctx.strokeStyle = 'rgba(241, 234, 219, 0.94)'
        ctx.lineJoin = 'round'
        const labelText =
          snap.status === 'departed' ? `${profile.name}·止` : profile.name
        ctx.strokeText(labelText, labelX, labelY)
        ctx.fillStyle = profile.color
        ctx.fillText(labelText, labelX, labelY)
      }
      ctx.restore()
    }

    ctx.restore()
  }

  private drawLocations(ctx: CanvasRenderingContext2D) {
    const activeEvent =
      CHRONICLE_EVENTS[getCurrentEventIndex(this.state.progress)] ?? null

    for (const loc of MAP_LOCATIONS) {
      const isActive = activeEvent?.locationId === loc.id
      ctx.save()

      // 城镇/宗门/秘境/传送阵的克制古图符号
      ctx.strokeStyle = isActive
        ? '#8f3224'
        : loc.kind === 'portal'
          ? 'rgba(143, 50, 36, 0.65)'
          : 'rgba(54, 48, 40, 0.58)'
      ctx.fillStyle = isActive ? '#8f3224' : '#efe7d6'
      ctx.lineWidth = 1.4

      if (loc.kind === 'city') {
        const s = loc.id === 'tianxing' ? 8 : 5.5
        ctx.fillRect(loc.x - s, loc.y - s, s * 2, s * 2)
        ctx.strokeRect(loc.x - s, loc.y - s, s * 2, s * 2)
        if (loc.id === 'tianxing') {
          ctx.strokeRect(loc.x - 12, loc.y - 12, 24, 24)
        }
      } else if (loc.kind === 'portal') {
        ctx.beginPath()
        ctx.moveTo(loc.x, loc.y - 7)
        ctx.lineTo(loc.x + 7, loc.y)
        ctx.lineTo(loc.x, loc.y + 7)
        ctx.lineTo(loc.x - 7, loc.y)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.arc(loc.x, loc.y, loc.kind === 'sect' ? 4.8 : 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }

      // 地名文字（宣纸描边避让轨迹与山脊）
      const [ox, oy] = loc.labelOffset ?? [0, 22]
      ctx.textAlign = 'center'
      ctx.font =
        loc.id === 'tianxing' || loc.id === 'huangfenggu' || loc.id === 'qixuanmen'
          ? '600 18px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
          : '15px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
      ctx.lineWidth = 4.5
      ctx.strokeStyle = 'rgba(239, 231, 214, 0.94)'
      ctx.lineJoin = 'round'
      ctx.strokeText(loc.name, loc.x + ox, loc.y + oy)
      ctx.fillStyle = isActive ? '#8f3224' : '#2c261f'
      ctx.fillText(loc.name, loc.x + ox, loc.y + oy)

      if (loc.subtitle && this.camZoom >= 0.65) {
        ctx.font = '12px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
        ctx.lineWidth = 3.5
        ctx.strokeText(loc.subtitle, loc.x + ox, loc.y + oy + 16)
        ctx.fillStyle = 'rgba(72, 64, 52, 0.78)'
        ctx.fillText(loc.subtitle, loc.x + ox, loc.y + oy + 16)
      }

      ctx.restore()
    }
  }

  getCharacterCount(): number {
    return CHARACTERS.length
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.rafId)
    this.resizeObserver.disconnect()
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown)
    window.removeEventListener('pointermove', this.handlePointerMove)
    window.removeEventListener('pointerup', this.handlePointerUp)
    this.canvas.removeEventListener('wheel', this.handleWheel)
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas)
    }
  }
}
