import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import {
  DEFAULT_LOOKBACK_YEARS,
  GALAXY_RADIUS_KLY,
  MAX_LOOKBACK_YEARS,
  OBSERVER_PRESETS,
  PULSE_DURATION_SECONDS,
  generateGalaxyBuffers,
} from '@/experiments/galaxy-echo/model/galaxyModel'
import {
  BACKGROUND_STAR_FRAGMENT,
  BACKGROUND_STAR_VERTEX,
  DUST_LANE_FRAGMENT,
  DUST_LANE_VERTEX,
  GALAXY_STAR_FRAGMENT,
  GALAXY_STAR_VERTEX,
  LIGHT_SHELL_FRAGMENT,
  LIGHT_SHELL_VERTEX,
} from '@/experiments/galaxy-echo/render/shaders'

const CAMERA_FOV_DEG = 42
const CAMERA_DIR = new Vector3(44, 72, 76).normalize()
const DESKTOP_CAMERA_DIST = 132
const DESKTOP_TARGET = new Vector3(0, -10, 0)
const PORTRAIT_TARGET = new Vector3(0, -14, 0)
const GALACTIC_PLANE = new Plane(new Vector3(0, 1, 0), 0)
const MAX_OBSERVER_RADIUS = 48

function getFramedCamera(aspect: number) {
  const halfFovV = (CAMERA_FOV_DEG * Math.PI) / 360
  const tanHalfH = Math.tan(halfFovV) * Math.max(aspect, 0.35)
  // 窄屏竖屏下按水平视场动态拉远距离，确保直径 10 万光年星盘与外缘信标不被裁切
  const fitHorizontalDist = (GALAXY_RADIUS_KLY + 6) / (tanHalfH * 0.92)
  const distance = Math.min(340, Math.max(DESKTOP_CAMERA_DIST, fitHorizontalDist))
  const target = aspect < 0.85 ? PORTRAIT_TARGET : DESKTOP_TARGET
  return {
    position: CAMERA_DIR.clone().multiplyScalar(distance).add(target),
    target: target.clone(),
    maxDistance: Math.max(220, distance * 1.65),
  }
}

export interface GalaxySceneCallbacks {
  onYearsChange: (years: number) => void
  onObserverMoved: (x: number, z: number) => void
  onContextLost: () => void
}

function createCircleLoop(
  radius: number,
  segments: number,
  plane: 'xz' | 'xy',
  color: string,
  opacity: number,
): LineLoop {
  const pts: number[] = []
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2
    const a = Math.cos(theta) * radius
    const b = Math.sin(theta) * radius
    if (plane === 'xz') {
      pts.push(a, 0, b)
    } else {
      pts.push(a, b, 0)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', createFloat32Attribute(pts, 3))
  const material = new LineBasicMaterial({
    color: new Color(color),
    transparent: true,
    opacity,
    depthWrite: false,
  })
  return new LineLoop(geometry, material)
}

function createFloat32Attribute(values: number[], itemSize: number) {
  return new BufferAttribute(new Float32Array(values), itemSize)
}

export class GalaxyScene {
  private readonly container: HTMLElement
  private readonly callbacks: GalaxySceneCallbacks
  private readonly renderer: WebGLRenderer
  private readonly scene: Scene
  private readonly camera: PerspectiveCamera
  private readonly controls: OrbitControls
  private readonly resizeObserver: ResizeObserver
  private readonly raycaster = new Raycaster()
  private readonly pointerNdc = new Vector2()
  private readonly planeHit = new Vector3()
  private readonly reducedMotion: boolean

  private readonly starMaterial: ShaderMaterial
  private readonly dustMaterial: ShaderMaterial
  private readonly bgMaterial: ShaderMaterial
  private readonly shellMaterial: ShaderMaterial
  private readonly shellGroup = new Group()
  private readonly observerGroup = new Group()
  private readonly geometries: BufferGeometry[] = []
  private readonly materials: (ShaderMaterial | LineBasicMaterial | MeshBasicMaterial)[] = []

  private observerPos = new Vector3(
    OBSERVER_PRESETS[0].x,
    0,
    OBSERVER_PRESETS[0].z,
  )
  /** 连续浮点回望时间（年），自动脉冲按恒定光速匀速外扩 */
  private lookbackYears = DEFAULT_LOOKBACK_YEARS
  private playing = false
  private disposed = false
  private contextLost = false
  private hasUserInteracted = false
  private rafId = 0
  private lastFrameMs = 0
  private elapsedSeconds = 0
  private lastEmitMs = 0
  private pointerDownPos = { x: 0, y: 0 }

  constructor(container: HTMLElement, callbacks: GalaxySceneCallbacks) {
    this.container = container
    this.callbacks = callbacks
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)

    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(pixelRatio)
    this.renderer.setSize(width, height, false)
    this.renderer.setClearColor('#07090d', 1)

    const canvas = this.renderer.domElement
    canvas.style.display = 'block'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.setAttribute('aria-hidden', 'true')
    container.appendChild(canvas)

    const initialFraming = getFramedCamera(width / height)
    this.scene = new Scene()
    this.camera = new PerspectiveCamera(CAMERA_FOV_DEG, width / height, 0.5, 1100)
    this.camera.position.copy(initialFraming.position)

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.target.copy(initialFraming.target)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.06
    this.controls.enablePan = false
    this.controls.minDistance = 16
    this.controls.maxDistance = initialFraming.maxDistance
    this.controls.maxPolarAngle = Math.PI * 0.88
    this.controls.minPolarAngle = 0.14
    this.controls.autoRotate = !this.reducedMotion
    this.controls.autoRotateSpeed = 0.28
    this.controls.update()

    // 用户第一次主动操作镜头后即停止自动环绕，不与操作争抢
    this.controls.addEventListener('start', this.handleControlsStart)

    const isNarrowViewport = width < 640
    const buffers = generateGalaxyBuffers({
      starCount: isNarrowViewport ? 18_000 : 28_000,
      dustCount: isNarrowViewport ? 560 : 950,
      backgroundCount: isNarrowViewport ? 1_000 : 1_600,
    })

    // 1. 远景背景星场
    const bgGeometry = new BufferGeometry()
    bgGeometry.setAttribute(
      'position',
      new BufferAttribute(buffers.bgPositions, 3),
    )
    bgGeometry.setAttribute(
      'aColor',
      new BufferAttribute(buffers.bgColors, 3),
    )
    bgGeometry.setAttribute('aSize', new BufferAttribute(buffers.bgSizes, 1))
    this.bgMaterial = new ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: BACKGROUND_STAR_VERTEX,
      fragmentShader: BACKGROUND_STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    const bgPoints = new Points(bgGeometry, this.bgMaterial)
    bgPoints.renderOrder = -2
    this.scene.add(bgPoints)
    this.geometries.push(bgGeometry)
    this.materials.push(this.bgMaterial)

    // 2. 主旋臂与核球星点
    const starGeometry = new BufferGeometry()
    starGeometry.setAttribute(
      'position',
      new BufferAttribute(buffers.positions, 3),
    )
    starGeometry.setAttribute(
      'aColor',
      new BufferAttribute(buffers.colors, 3),
    )
    starGeometry.setAttribute('aSize', new BufferAttribute(buffers.sizes, 1))
    starGeometry.setAttribute(
      'aBrightness',
      new BufferAttribute(buffers.brightness, 1),
    )
    this.starMaterial = new ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0 },
        uObserver: { value: this.observerPos.clone() },
        uShellRadius: { value: this.lookbackYears / 1000 },
        uShellWidth: { value: 2.2 },
        uShellActive: { value: 1 },
      },
      vertexShader: GALAXY_STAR_VERTEX,
      fragmentShader: GALAXY_STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    const starPoints = new Points(starGeometry, this.starMaterial)
    starPoints.renderOrder = 0
    this.scene.add(starPoints)
    this.geometries.push(starGeometry)
    this.materials.push(this.starMaterial)

    // 3. 暗尘埃吸收带（压出立体旋臂层次）
    const dustGeometry = new BufferGeometry()
    dustGeometry.setAttribute(
      'position',
      new BufferAttribute(buffers.dustPositions, 3),
    )
    dustGeometry.setAttribute(
      'aSize',
      new BufferAttribute(buffers.dustSizes, 1),
    )
    dustGeometry.setAttribute(
      'aOpacity',
      new BufferAttribute(buffers.dustOpacity, 1),
    )
    this.dustMaterial = new ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: DUST_LANE_VERTEX,
      fragmentShader: DUST_LANE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    })
    const dustPoints = new Points(dustGeometry, this.dustMaterial)
    dustPoints.renderOrder = 1
    this.scene.add(dustPoints)
    this.geometries.push(dustGeometry)
    this.materials.push(this.dustMaterial)

    // 4. 银盘 10 万光年外围参考刻度圈
    this.addReferenceRing()

    // 5. 观测点十字信标
    this.buildObserverBeacon()
    this.observerGroup.position.copy(this.observerPos)
    this.scene.add(this.observerGroup)

    // 6. 光速等时球壳（Fresnel 细边缘 + 双大圆暗黄铜环）
    const shellGeometry = new SphereGeometry(1, 56, 36)
    this.shellMaterial = new ShaderMaterial({
      uniforms: {
        uOpacity: { value: 0.34 },
      },
      vertexShader: LIGHT_SHELL_VERTEX,
      fragmentShader: LIGHT_SHELL_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: NormalBlending,
    })
    const shellMesh = new Mesh(shellGeometry, this.shellMaterial)
    shellMesh.renderOrder = 2

    const eqRing = createCircleLoop(1, 96, 'xz', '#c9af7f', 0.48)
    const merRing = createCircleLoop(1, 96, 'xy', '#c9af7f', 0.22)
    eqRing.renderOrder = 3
    merRing.renderOrder = 3

    this.shellGroup.add(shellMesh, eqRing, merRing)
    this.shellGroup.position.copy(this.observerPos)
    this.scene.add(this.shellGroup)

    this.geometries.push(shellGeometry, eqRing.geometry, merRing.geometry)
    this.materials.push(
      this.shellMaterial,
      eqRing.material as LineBasicMaterial,
      merRing.material as LineBasicMaterial,
    )

    this.syncShellUniforms()

    canvas.addEventListener('pointerdown', this.handlePointerDown)
    canvas.addEventListener('pointerup', this.handlePointerUp)
    canvas.addEventListener('webglcontextlost', this.handleContextLost)

    this.resizeObserver = new ResizeObserver(this.handleResize)
    this.resizeObserver.observe(container)

    this.lastFrameMs = performance.now()
    this.tick(this.lastFrameMs)
  }

  private addReferenceRing() {
    const outerRing = createCircleLoop(
      GALAXY_RADIUS_KLY,
      128,
      'xz',
      '#e6e0d2',
      0.11,
    )
    outerRing.position.y = -0.3
    outerRing.renderOrder = -1
    this.scene.add(outerRing)
    this.geometries.push(outerRing.geometry)
    this.materials.push(outerRing.material as LineBasicMaterial)

    // 四个方位刻痕
    const tickMat = new LineBasicMaterial({
      color: new Color('#c9af7f'),
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    })
    this.materials.push(tickMat)

    for (let i = 0; i < 4; i++) {
      const theta = (i / 4) * Math.PI * 2
      const segGeo = new BufferGeometry()
      segGeo.setAttribute(
        'position',
        createFloat32Attribute(
          [
            Math.cos(theta) * (GALAXY_RADIUS_KLY - 1.0),
            -0.3,
            Math.sin(theta) * (GALAXY_RADIUS_KLY - 1.0),
            Math.cos(theta) * (GALAXY_RADIUS_KLY + 2.2),
            -0.3,
            Math.sin(theta) * (GALAXY_RADIUS_KLY + 2.2),
          ],
          3,
        ),
      )
      const seg = new Line(segGeo, tickMat)
      seg.renderOrder = -1
      this.scene.add(seg)
      this.geometries.push(segGeo)
    }
  }

  private buildObserverBeacon() {
    const coreGeo = new SphereGeometry(0.48, 16, 12)
    const coreMat = new MeshBasicMaterial({
      color: new Color('#f2e2bf'),
    })
    const coreMesh = new Mesh(coreGeo, coreMat)
    coreMesh.renderOrder = 4

    const ring = createCircleLoop(1.35, 40, 'xz', '#c9af7f', 0.85)
    ring.renderOrder = 4

    const needleGeo = new BufferGeometry()
    needleGeo.setAttribute(
      'position',
      createFloat32Attribute([0, -2.4, 0, 0, 4.2, 0], 3),
    )
    const needleMat = new LineBasicMaterial({
      color: new Color('#c9af7f'),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
    const needle = new Line(needleGeo, needleMat)
    needle.renderOrder = 4

    this.observerGroup.add(coreMesh, ring, needle)
    this.geometries.push(coreGeo, ring.geometry, needleGeo)
    this.materials.push(
      coreMat,
      ring.material as LineBasicMaterial,
      needleMat,
    )
  }

  private syncShellUniforms() {
    const radius = this.lookbackYears / 1000
    const active =
      this.lookbackYears >= 60 ? 1 : Math.max(0, this.lookbackYears / 60)
    const width = Math.max(1.3, Math.min(3.8, 1.2 + radius * 0.032))

    this.starMaterial.uniforms.uObserver.value.copy(this.observerPos)
    this.starMaterial.uniforms.uShellRadius.value = radius
    this.starMaterial.uniforms.uShellWidth.value = width
    this.starMaterial.uniforms.uShellActive.value = active

    this.shellGroup.position.copy(this.observerPos)
    this.shellGroup.visible = radius > 0.25
    const safeScale = Math.max(0.25, radius)
    this.shellGroup.scale.setScalar(safeScale)
    this.shellMaterial.uniforms.uOpacity.value = Math.min(0.36, active * 0.36)
  }

  private handleControlsStart = () => {
    this.hasUserInteracted = true
    this.controls.autoRotate = false
  }

  private handlePointerDown = (event: PointerEvent) => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY }
  }

  private handlePointerUp = (event: PointerEvent) => {
    if (event.button !== 0) return
    const dx = event.clientX - this.pointerDownPos.x
    const dy = event.clientY - this.pointerDownPos.y
    if (Math.hypot(dx, dy) > 5) return

    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.pointerNdc, this.camera)
    const hit = this.raycaster.ray.intersectPlane(GALACTIC_PLANE, this.planeHit)
    if (!hit) return

    const dist = Math.hypot(hit.x, hit.z)
    let targetX = hit.x
    let targetZ = hit.z
    if (dist > MAX_OBSERVER_RADIUS) {
      const ratio = MAX_OBSERVER_RADIUS / dist
      targetX *= ratio
      targetZ *= ratio
    }

    this.setObserverPosition(targetX, targetZ)
    this.callbacks.onObserverMoved(targetX, targetZ)
  }

  private handleContextLost = (event: Event) => {
    event.preventDefault()
    this.contextLost = true
    cancelAnimationFrame(this.rafId)
    this.callbacks.onContextLost()
  }

  private handleResize = () => {
    if (this.disposed || this.contextLost) return
    const width = Math.max(this.container.clientWidth, 1)
    const height = Math.max(this.container.clientHeight, 1)
    const aspect = width / height
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)

    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(pixelRatio)
    this.renderer.setSize(width, height, false)

    const framing = getFramedCamera(aspect)
    this.controls.maxDistance = framing.maxDistance
    if (!this.hasUserInteracted) {
      this.camera.position.copy(framing.position)
      this.controls.target.copy(framing.target)
      this.controls.update()
    }

    this.starMaterial.uniforms.uPixelRatio.value = pixelRatio
    this.dustMaterial.uniforms.uPixelRatio.value = pixelRatio
    this.bgMaterial.uniforms.uPixelRatio.value = pixelRatio
  }

  private tick = (nowMs: number) => {
    if (this.disposed || this.contextLost) return
    this.rafId = requestAnimationFrame(this.tick)

    const dt = Math.min(0.1, Math.max(0, (nowMs - this.lastFrameMs) / 1000))
    this.lastFrameMs = nowMs

    if (!this.reducedMotion) {
      this.elapsedSeconds += dt
      this.starMaterial.uniforms.uTime.value = this.elapsedSeconds
    }

    if (this.playing) {
      this.lookbackYears += (MAX_LOOKBACK_YEARS / PULSE_DURATION_SECONDS) * dt
      if (this.lookbackYears > MAX_LOOKBACK_YEARS) {
        this.lookbackYears = 0
      }
      this.syncShellUniforms()

      if (nowMs - this.lastEmitMs >= 80) {
        this.lastEmitMs = nowMs
        this.callbacks.onYearsChange(Math.round(this.lookbackYears))
      }
    }

    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  setLookbackYears(years: number) {
    this.lookbackYears = Math.max(0, Math.min(MAX_LOOKBACK_YEARS, years))
    this.syncShellUniforms()
  }

  setPlaying(playing: boolean) {
    this.playing = playing
  }

  setObserverPosition(x: number, z: number) {
    this.observerPos.set(x, 0, z)
    this.observerGroup.position.copy(this.observerPos)
    this.syncShellUniforms()
  }

  resetView() {
    const aspect =
      Math.max(this.container.clientWidth, 1) /
      Math.max(this.container.clientHeight, 1)
    const framing = getFramedCamera(aspect)
    this.hasUserInteracted = false
    this.camera.position.copy(framing.position)
    this.controls.target.copy(framing.target)
    this.controls.maxDistance = framing.maxDistance
    this.controls.autoRotate = !this.reducedMotion
    this.controls.update()
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.rafId)
    this.resizeObserver.disconnect()

    const canvas = this.renderer.domElement
    canvas.removeEventListener('pointerdown', this.handlePointerDown)
    canvas.removeEventListener('pointerup', this.handlePointerUp)
    canvas.removeEventListener('webglcontextlost', this.handleContextLost)

    this.controls.removeEventListener('start', this.handleControlsStart)
    this.controls.dispose()

    for (const geometry of this.geometries) {
      geometry.dispose()
    }
    for (const material of this.materials) {
      material.dispose()
    }

    this.renderer.dispose()
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas)
    }
  }
}
