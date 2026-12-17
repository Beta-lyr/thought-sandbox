export const GALAXY_RADIUS_KLY = 50
export const GALAXY_DIAMETER_YEARS = 100_000
export const MAX_LOOKBACK_YEARS = 100_000
/** 初始默认回望时间（年），打开即能看见等时球壳切过星盘 */
export const DEFAULT_LOOKBACK_YEARS = 26_000
/** 脉冲自动扫描速率（归一化滑杆值每秒） */
export const PULSE_DURATION_SECONDS = 26

export type ObserverPresetId = 'solar' | 'core' | 'rim'

export interface ObserverPreset {
  id: ObserverPresetId
  label: string
  x: number
  z: number
  note: string
}

export const OBSERVER_PRESETS: readonly ObserverPreset[] = [
  {
    id: 'solar',
    label: '旋臂内侧',
    x: 20,
    z: 16.5,
    note: '距银心约 2.6 万光年（类太阳位置）',
  },
  {
    id: 'core',
    label: '银心近旁',
    x: 4.5,
    z: 3,
    note: '致密暖金核球附近，光壳迅速包络内盘',
  },
  {
    id: 'rim',
    label: '星系外缘',
    x: -36,
    z: -22,
    note: '光需约十万年才横穿至对面旋臂',
  },
] as const

export interface EraAnchor {
  maxYears: number
  era: string
  context: string
}

const ERA_ANCHORS: readonly EraAnchor[] = [
  {
    maxYears: 0,
    era: '此刻',
    context: '观测点原地，光尚未启程',
  },
  {
    maxYears: 100,
    era: '近百年内',
    context: '一段人类生命的长度',
  },
  {
    maxYears: 400,
    era: '明清至近代',
    context: '光学望远镜刚刚指向夜空',
  },
  {
    maxYears: 1_500,
    era: '隋唐至宋元',
    context: '此刻抵达的光在那时离开恒星',
  },
  {
    maxYears: 3_000,
    era: '轴心与秦汉时代',
    context: '文字史书与哲学思辨初兴',
  },
  {
    maxYears: 6_000,
    era: '早期城市与青铜时代',
    context: '两河、尼罗与黄河流域初现城邦',
  },
  {
    maxYears: 12_000,
    era: '农业萌芽时期',
    context: '冰河退去，定居村落刚刚出现',
  },
  {
    maxYears: 32_000,
    era: '末次冰期',
    context: '这一尺度接近太阳到银心的距离',
  },
  {
    maxYears: 70_000,
    era: '早期人类迁徙',
    context: '现代人类正跨越大陆寻找栖居地',
  },
  {
    maxYears: MAX_LOOKBACK_YEARS,
    era: '横穿星系直径',
    context: '另一端出发的光，来自十万年前',
  },
]

export function getEraAnchor(years: number): EraAnchor {
  for (const anchor of ERA_ANCHORS) {
    if (years <= anchor.maxYears) return anchor
  }
  return ERA_ANCHORS[ERA_ANCHORS.length - 1]
}

export function sliderToYears(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  return Math.round(Math.pow(clamped, 2.2) * MAX_LOOKBACK_YEARS)
}

export function yearsToSlider(years: number): number {
  const clamped = Math.max(0, Math.min(MAX_LOOKBACK_YEARS, years))
  return Math.pow(clamped / MAX_LOOKBACK_YEARS, 1 / 2.2)
}

export function formatYears(years: number): string {
  const rounded = Math.round(years)
  if (rounded === 0) return '0 年'
  if (rounded < 1_000) return `${rounded} 年`
  return `${rounded.toLocaleString('en-US')} 年`
}

export interface GalaxyBuffers {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
  brightness: Float32Array
  dustPositions: Float32Array
  dustSizes: Float32Array
  dustOpacity: Float32Array
  bgPositions: Float32Array
  bgColors: Float32Array
  bgSizes: Float32Array
}

function mulberry32(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand: () => number): number {
  const u1 = Math.max(rand(), 1e-6)
  const u2 = rand()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

function lerpColor(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t))
  return [
    a[0] + (b[0] - a[0]) * clamped,
    a[1] + (b[1] - a[1]) * clamped,
    a[2] + (b[2] - a[2]) * clamped,
  ]
}

/** 克制的黑体星色表（避免紫青赛博霓虹） */
const STAR_WARM_CORE: readonly [number, number, number] = [0.96, 0.87, 0.69]
const STAR_GOLD: readonly [number, number, number] = [0.91, 0.77, 0.56]
const STAR_IVORY: readonly [number, number, number] = [0.94, 0.92, 0.87]
const STAR_STEEL_BLUE: readonly [number, number, number] = [0.72, 0.84, 0.96]
const STAR_OCHRE_RIM: readonly [number, number, number] = [0.77, 0.59, 0.44]

export interface GalaxyGenerationOptions {
  seed?: number
  starCount?: number
  dustCount?: number
  backgroundCount?: number
}

export function generateGalaxyBuffers({
  seed = 20261217,
  starCount = 28_000,
  dustCount = 950,
  backgroundCount = 1_600,
}: GalaxyGenerationOptions = {}): GalaxyBuffers {
  const rand = mulberry32(seed)

  const positions = new Float32Array(starCount * 3)
  const colors = new Float32Array(starCount * 3)
  const sizes = new Float32Array(starCount)
  const brightness = new Float32Array(starCount)

  const armCount = 4
  const bulgeCutoff = Math.floor(starCount * 0.16)
  const armCutoff = Math.floor(starCount * 0.88)

  for (let i = 0; i < starCount; i++) {
    let x: number
    let y: number
    let z: number
    let rgb: [number, number, number]
    let size: number
    let lum: number

    if (i < bulgeCutoff) {
      // 椭圆核球：暖白/淡金致密星群（克制亮度，不盖过旋臂）
      const r = Math.pow(rand(), 1.9) * 11.5
      const theta = rand() * Math.PI * 2
      const stretch = 1.18
      x = Math.cos(theta) * r * stretch + gaussian(rand) * 0.9
      z = Math.sin(theta) * r + gaussian(rand) * 0.9
      y = gaussian(rand) * (2.6 * Math.exp(-r / 9.5) + 0.35)

      const radialT = r / 11.5
      rgb = lerpColor(STAR_WARM_CORE, STAR_GOLD, radialT * 0.85)
      size = 0.88 + Math.pow(rand(), 3) * 1.85
      lum = 0.44 + (1 - radialT) * 0.36
    } else if (i < armCutoff) {
      // 四条对数旋臂（2 条主旋臂更浓密紧凑，2 条次旋臂更柔和，形成清晰螺旋结构）
      const armRoll = rand()
      const armIndex =
        armRoll < 0.36 ? 0 : armRoll < 0.72 ? 2 : armRoll < 0.86 ? 1 : 3
      const isMajor = armIndex % 2 === 0
      const baseAngle = (armIndex / armCount) * Math.PI * 2

      const radius = 3.2 + Math.pow(rand(), 1.08) * (GALAXY_RADIUS_KLY - 3.2)
      const twist = 2.95 * Math.log(1 + radius / 5.0)
      const scatter = (isMajor ? 0.11 : 0.19) + radius * 0.0032
      const angle = baseAngle + twist + gaussian(rand) * scatter

      const jitterR = gaussian(rand) * (isMajor ? 0.8 : 1.35)
      const finalR = Math.max(2.0, Math.min(GALAXY_RADIUS_KLY * 1.03, radius + jitterR))

      x = Math.cos(angle) * finalR
      z = Math.sin(angle) * finalR
      y = gaussian(rand) * (0.42 + 1.4 * Math.exp(-finalR / 14))

      const normR = finalR / GALAXY_RADIUS_KLY
      const tempRoll = rand()
      if (isMajor && tempRoll < 0.48 * (1 - normR * 0.25)) {
        rgb = lerpColor(STAR_IVORY, STAR_STEEL_BLUE, 0.4 + rand() * 0.6)
      } else if (tempRoll > 0.72) {
        rgb = lerpColor(STAR_GOLD, STAR_OCHRE_RIM, normR * 0.7 + rand() * 0.2)
      } else {
        rgb = lerpColor(STAR_IVORY, STAR_GOLD, normR * 0.45)
      }

      const rareBright = rand() > 0.988 ? 2.5 : 0
      size = 0.95 + Math.pow(rand(), 2.9) * (isMajor ? 2.2 : 1.65) + rareBright
      lum = (isMajor ? 0.78 : 0.5) + (1 - normR) * 0.24 + (rareBright > 0 ? 0.25 : 0)
    } else {
      // 稀疏晕星与盘间老龄恒星，赋予俯仰旋转时的 3D 视差
      const radius = 5 + Math.pow(rand(), 0.75) * (GALAXY_RADIUS_KLY * 1.08)
      const angle = rand() * Math.PI * 2
      x = Math.cos(angle) * radius
      z = Math.sin(angle) * radius
      y = gaussian(rand) * (1.8 + radius * 0.09)

      const normR = Math.min(1, radius / GALAXY_RADIUS_KLY)
      rgb = lerpColor(STAR_IVORY, STAR_OCHRE_RIM, 0.35 + normR * 0.5)
      size = 0.6 + rand() * 1.15
      lum = 0.24 + rand() * 0.24
    }

    const idx = i * 3
    positions[idx] = x
    positions[idx + 1] = y
    positions[idx + 2] = z

    // 细微星色抖动
    const jitter = 0.92 + rand() * 0.14
    colors[idx] = Math.min(1, rgb[0] * jitter)
    colors[idx + 1] = Math.min(1, rgb[1] * jitter)
    colors[idx + 2] = Math.min(1, rgb[2] * jitter)

    sizes[i] = size
    brightness[i] = lum
  }

  // 主旋臂内侧的暗尘埃带（压出立体层次，而非一团发白光雾）
  const dustPositions = new Float32Array(dustCount * 3)
  const dustSizes = new Float32Array(dustCount)
  const dustOpacity = new Float32Array(dustCount)

  for (let i = 0; i < dustCount; i++) {
    const majorArm = (i % 2) * 2
    const baseAngle = (majorArm / armCount) * Math.PI * 2 - 0.16
    const radius = 6.5 + Math.pow(rand(), 1.05) * 39
    const twist = 2.95 * Math.log(1 + radius / 5.0)
    const angle = baseAngle + twist + gaussian(rand) * 0.12

    const idx = i * 3
    dustPositions[idx] = Math.cos(angle) * radius
    dustPositions[idx + 1] = gaussian(rand) * 0.55
    dustPositions[idx + 2] = Math.sin(angle) * radius

    dustSizes[i] = 10 + rand() * 16
    dustOpacity[i] = 0.08 + rand() * 0.12
  }

  // 远景深空背景星（不受光速球壳影响）
  const bgPositions = new Float32Array(backgroundCount * 3)
  const bgColors = new Float32Array(backgroundCount * 3)
  const bgSizes = new Float32Array(backgroundCount)

  for (let i = 0; i < backgroundCount; i++) {
    const u = rand() * 2 - 1
    const phi = rand() * Math.PI * 2
    const sinTheta = Math.sqrt(Math.max(0, 1 - u * u))
    const r = 210 + rand() * 160

    const idx = i * 3
    bgPositions[idx] = r * sinTheta * Math.cos(phi)
    bgPositions[idx + 1] = r * u
    bgPositions[idx + 2] = r * sinTheta * Math.sin(phi)

    const tone = lerpColor(STAR_STEEL_BLUE, STAR_WARM_CORE, rand())
    const dim = 0.35 + rand() * 0.45
    bgColors[idx] = tone[0] * dim
    bgColors[idx + 1] = tone[1] * dim
    bgColors[idx + 2] = tone[2] * dim

    bgSizes[i] = 0.7 + Math.pow(rand(), 4) * 1.8
  }

  return {
    positions,
    colors,
    sizes,
    brightness,
    dustPositions,
    dustSizes,
    dustOpacity,
    bgPositions,
    bgColors,
    bgSizes,
  }
}
