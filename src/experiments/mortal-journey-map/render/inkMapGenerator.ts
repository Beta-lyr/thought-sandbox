import {
  MAP_HEIGHT,
  MAP_WIDTH,
} from '@/experiments/mortal-journey-map/model/chronicleData'

function mulberry32(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawSmoothClosedPolygon(
  ctx: CanvasRenderingContext2D,
  points: readonly (readonly [number, number])[],
) {
  const n = points.length
  if (n < 3) return
  ctx.beginPath()
  const firstMidX = (points[n - 1][0] + points[0][0]) * 0.5
  const firstMidY = (points[n - 1][1] + points[0][1]) * 0.5
  ctx.moveTo(firstMidX, firstMidY)
  for (let i = 0; i < n; i++) {
    const curr = points[i]
    const next = points[(i + 1) % n]
    ctx.quadraticCurveTo(
      curr[0],
      curr[1],
      (curr[0] + next[0]) * 0.5,
      (curr[1] + next[1]) * 0.5,
    )
  }
  ctx.closePath()
}

function makeIslandPolygon(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  lobes = 10,
): [number, number][] {
  const rand = mulberry32(seed)
  const pts: [number, number][] = []
  const phaseA = rand() * Math.PI * 2
  const phaseB = rand() * Math.PI * 2
  for (let i = 0; i < lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2
    const wobble =
      1 +
      0.16 * Math.sin(angle * 2 + phaseA) +
      0.11 * Math.cos(angle * 3 + phaseB) +
      (rand() - 0.5) * 0.16
    pts.push([cx + Math.cos(angle) * rx * wobble, cy + Math.sin(angle) * ry * wobble])
  }
  return pts
}

function drawMountainPeak(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone = 0.24,
) {
  // 淡墨山体
  ctx.beginPath()
  ctx.moveTo(x - w * 0.6, y)
  ctx.quadraticCurveTo(x - w * 0.16, y - h * 0.72, x, y - h)
  ctx.quadraticCurveTo(x + w * 0.18, y - h * 0.68, x + w * 0.62, y)
  ctx.closePath()

  const grad = ctx.createLinearGradient(x - w * 0.4, y - h, x + w * 0.4, y)
  grad.addColorStop(0, `rgba(68, 66, 58, ${tone * 0.92})`)
  grad.addColorStop(0.55, `rgba(92, 92, 82, ${tone * 0.55})`)
  grad.addColorStop(1, `rgba(239, 231, 214, 0.04)`)
  ctx.fillStyle = grad
  ctx.fill()

  // 背阴山脊线条（仿古舆图勾勒）
  ctx.beginPath()
  ctx.moveTo(x - w * 0.56, y - 1)
  ctx.quadraticCurveTo(x - w * 0.15, y - h * 0.72, x, y - h)
  ctx.quadraticCurveTo(x + w * 0.15, y - h * 0.64, x + w * 0.56, y - 1)
  ctx.strokeStyle = `rgba(54, 49, 41, ${tone * 1.15})`
  ctx.lineWidth = 1.25
  ctx.stroke()

  // 峰顶轻笔分脊
  ctx.beginPath()
  ctx.moveTo(x, y - h + 1)
  ctx.quadraticCurveTo(x - w * 0.06, y - h * 0.48, x - w * 0.14, y - h * 0.12)
  ctx.strokeStyle = `rgba(48, 44, 37, ${tone * 0.75})`
  ctx.lineWidth = 0.9
  ctx.stroke()
}

function drawWaveGroup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  rows: number,
) {
  ctx.save()
  ctx.strokeStyle = 'rgba(78, 86, 82, 0.18)'
  ctx.lineWidth = 1
  for (let r = 0; r < rows; r++) {
    const ry = y + r * 9
    const rx = x + (r % 2 === 0 ? 0 : 12)
    ctx.beginPath()
    const segs = 3
    const segW = width / segs
    ctx.moveTo(rx, ry)
    for (let s = 0; s < segs; s++) {
      ctx.quadraticCurveTo(
        rx + segW * (s + 0.5),
        ry - 4.5,
        rx + segW * (s + 1),
        ry,
      )
    }
    ctx.stroke()
  }
  ctx.restore()
}

function drawLandmassWithRipples(
  ctx: CanvasRenderingContext2D,
  points: readonly (readonly [number, number])[],
  center: readonly [number, number],
  tint: string,
) {
  // 岸线外三圈古舆图水波纹
  const scales = [1.14, 1.075, 1.03]
  const alphas = [0.1, 0.16, 0.24]
  scales.forEach((scale, idx) => {
    const scaled = points.map(([px, py]) => [
      center[0] + (px - center[0]) * scale,
      center[1] + (py - center[1]) * scale,
    ] as const)
    drawSmoothClosedPolygon(ctx, scaled)
    ctx.strokeStyle = `rgba(82, 90, 86, ${alphas[idx]})`
    ctx.lineWidth = idx === 2 ? 1.1 : 0.8
    ctx.stroke()
  })

  // 陆地淡墨底色与岸线
  drawSmoothClosedPolygon(ctx, points)
  ctx.fillStyle = tint
  ctx.fill()
  ctx.strokeStyle = 'rgba(54, 49, 41, 0.48)'
  ctx.lineWidth = 1.6
  ctx.stroke()
}

/**
 * 一次性离屏生成「古卷水墨舆图」底板（宣纸纤维、海岸线、水波纹、山脉笔触与朱印）。
 * 所有随机元素均使用固定种子，零外部图片依赖。
 */
export function createInkMapCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = MAP_WIDTH
  canvas.height = MAP_HEIGHT
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(10086)

  // 1. 暖米黄宣纸底色 + 四周轻微做旧暗角
  ctx.fillStyle = '#efe7d6'
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT)

  const vignette = ctx.createRadialGradient(
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    MAP_WIDTH * 0.26,
    MAP_WIDTH * 0.5,
    MAP_HEIGHT * 0.5,
    MAP_WIDTH * 0.62,
  )
  vignette.addColorStop(0, 'rgba(255, 251, 242, 0.26)')
  vignette.addColorStop(0.65, 'rgba(218, 206, 180, 0.08)')
  vignette.addColorStop(1, 'rgba(168, 148, 114, 0.34)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT)

  // 极淡的海域淡青水晕
  const seaWash = ctx.createRadialGradient(
    1180,
    560,
    120,
    1180,
    560,
    820,
  )
  seaWash.addColorStop(0, 'rgba(104, 122, 120, 0.085)')
  seaWash.addColorStop(1, 'rgba(104, 122, 120, 0.0)')
  ctx.fillStyle = seaWash
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT)

  // 2. 宣纸纤维微纹与轻微折痕
  for (let i = 0; i < 620; i++) {
    const fx = rand() * MAP_WIDTH
    const fy = rand() * MAP_HEIGHT
    const len = 10 + rand() * 34
    const ang = (rand() - 0.5) * 0.4
    ctx.beginPath()
    ctx.moveTo(fx, fy)
    ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len)
    ctx.strokeStyle =
      rand() > 0.5
        ? `rgba(116, 98, 72, ${0.02 + rand() * 0.03})`
        : `rgba(255, 252, 244, ${0.08 + rand() * 0.1})`
    ctx.lineWidth = 0.8
    ctx.stroke()
  }

  // 古卷竖向轻折痕
  for (const fx of [500, 1000, 1500]) {
    ctx.beginPath()
    ctx.moveTo(fx, 36)
    ctx.lineTo(fx, MAP_HEIGHT - 36)
    ctx.strokeStyle = 'rgba(120, 102, 74, 0.08)'
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // 3. 左岸 · 天南大陆（越国与元武国）
  const tiannanCoast: [number, number][] = [
    [60, 110],
    [340, 96],
    [555, 165],
    [640, 290],
    [690, 415],
    [764, 520],
    [758, 635],
    [684, 748],
    [608, 868],
    [438, 946],
    [225, 960],
    [64, 895],
  ]
  drawLandmassWithRipples(
    ctx,
    tiannanCoast,
    [380, 560],
    'rgba(186, 180, 158, 0.42)',
  )

  // 天南内部一条蜿蜒河流
  ctx.beginPath()
  ctx.moveTo(312, 310)
  ctx.bezierCurveTo(378, 420, 488, 448, 486, 560)
  ctx.bezierCurveTo(484, 672, 384, 756, 448, 912)
  ctx.strokeStyle = 'rgba(72, 92, 96, 0.28)'
  ctx.lineWidth = 2.4
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(486, 590)
  ctx.bezierCurveTo(568, 618, 650, 588, 742, 608)
  ctx.strokeStyle = 'rgba(72, 92, 96, 0.22)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  // 天南群山笔触
  const tiannanPeaks: readonly (readonly [number, number, number, number, number])[] = [
    [195, 792, 82, 46, 0.25],
    [248, 762, 108, 66, 0.29],
    [304, 780, 74, 40, 0.22],
    [156, 520, 96, 58, 0.22],
    [216, 484, 120, 72, 0.28],
    [360, 456, 98, 56, 0.24],
    [438, 428, 114, 68, 0.3],
    [510, 396, 86, 48, 0.23],
    [492, 290, 90, 52, 0.21],
    [588, 724, 90, 52, 0.22],
    [640, 706, 76, 42, 0.2],
  ]
  for (const [px, py, pw, ph, tone] of tiannanPeaks) {
    drawMountainPeak(ctx, px, py, pw, ph, tone)
  }

  // 4. 中部 · 无边海古典水波纹与留白题记
  drawWaveGroup(ctx, 845, 310, 120, 3)
  drawWaveGroup(ctx, 910, 540, 138, 4)
  drawWaveGroup(ctx, 820, 780, 110, 3)
  drawWaveGroup(ctx, 1020, 740, 96, 2)
  drawWaveGroup(ctx, 1210, 295, 110, 3)
  drawWaveGroup(ctx, 1520, 820, 130, 3)
  drawWaveGroup(ctx, 1740, 470, 96, 3)

  ctx.save()
  ctx.fillStyle = 'rgba(54, 52, 46, 0.56)'
  ctx.font = '28px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
  ctx.textAlign = 'center'
  ctx.fillText('无边海', 954, 412)
  ctx.font = '17px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
  ctx.fillStyle = 'rgba(54, 52, 46, 0.48)'
  ctx.fillText('远隔万里 · 惟古传送阵可渡', 954, 444)
  ctx.restore()

  // 5. 右侧 · 乱星海群岛（内星海 + 外星海 + 虚天殿与鬼雾秘境）
  const islands: readonly {
    x: number
    y: number
    rx: number
    ry: number
    seed: number
    peaks?: boolean
    tint?: string
  }[] = [
    // 魁星岛
    { x: 1218, y: 650, rx: 56, ry: 40, seed: 301, peaks: true },
    // 小寰岛与周边礁屿
    { x: 1326, y: 742, rx: 38, ry: 27, seed: 302, peaks: true },
    { x: 1266, y: 785, rx: 20, ry: 14, seed: 303 },
    // 天星城主岛（星宫中枢）
    {
      x: 1412,
      y: 500,
      rx: 78,
      ry: 58,
      seed: 304,
      peaks: true,
      tint: 'rgba(182, 171, 146, 0.48)',
    },
    // 妙音门周边岛链
    { x: 1498, y: 642, rx: 44, ry: 32, seed: 305, peaks: true },
    { x: 1368, y: 368, rx: 36, ry: 25, seed: 306 },
    { x: 1268, y: 468, rx: 24, ry: 18, seed: 307 },
    { x: 1522, y: 452, rx: 26, ry: 19, seed: 308 },
    // 外星海猎妖群岛
    { x: 1692, y: 608, rx: 34, ry: 24, seed: 309, peaks: true },
    { x: 1762, y: 638, rx: 42, ry: 30, seed: 310, peaks: true },
    { x: 1732, y: 718, rx: 28, ry: 19, seed: 311 },
    { x: 1838, y: 564, rx: 26, ry: 19, seed: 312 },
    { x: 1648, y: 734, rx: 22, ry: 16, seed: 313 },
    { x: 1848, y: 742, rx: 32, ry: 22, seed: 314 },
  ]

  for (const island of islands) {
    const poly = makeIslandPolygon(
      island.x,
      island.y,
      island.rx,
      island.ry,
      island.seed,
    )
    drawLandmassWithRipples(
      ctx,
      poly,
      [island.x, island.y],
      island.tint ?? 'rgba(186, 179, 156, 0.44)',
    )
    if (island.peaks) {
      drawMountainPeak(
        ctx,
        island.x - island.rx * 0.14,
        island.y + 4,
        island.rx * 0.56,
        island.ry * 0.58,
        0.22,
      )
    }
  }

  // 虚天殿秘境虚环（飘忽于内星海东北）
  ctx.save()
  ctx.setLineDash([5, 6])
  for (const r of [34, 52]) {
    ctx.beginPath()
    ctx.arc(1628, 392, r, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(143, 50, 36, 0.24)'
    ctx.lineWidth = 1.1
    ctx.stroke()
  }
  ctx.restore()

  // 鬼雾海眼淡墨漩涡
  ctx.save()
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.arc(1806, 344, 20 + i * 16, i * 0.7, i * 0.7 + Math.PI * 1.45)
    ctx.strokeStyle = `rgba(54, 58, 62, ${0.26 - i * 0.05})`
    ctx.lineWidth = 1.8 - i * 0.25
    ctx.stroke()
  }
  const mist = ctx.createRadialGradient(1806, 344, 8, 1806, 344, 82)
  mist.addColorStop(0, 'rgba(54, 58, 62, 0.16)')
  mist.addColorStop(1, 'rgba(54, 58, 62, 0)')
  ctx.fillStyle = mist
  ctx.beginPath()
  ctx.arc(1806, 344, 82, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // 大区水墨题署
  ctx.save()
  ctx.font = '28px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
  ctx.fillStyle = 'rgba(46, 40, 32, 0.56)'
  ctx.textAlign = 'left'
  ctx.fillText('天南 · 越国', 156, 224)
  ctx.textAlign = 'right'
  ctx.fillText('乱星海 · 内外星海', 1848, 212)
  ctx.restore()

  // 6. 极细古卷双框边线与四角折角
  ctx.strokeStyle = 'rgba(92, 80, 62, 0.36)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(28, 28, MAP_WIDTH - 56, MAP_HEIGHT - 56)
  ctx.strokeStyle = 'rgba(92, 80, 62, 0.2)'
  ctx.lineWidth = 1
  ctx.strokeRect(36, 36, MAP_WIDTH - 72, MAP_HEIGHT - 72)

  // 左上角淡朱印记（印刷在纸面上）
  ctx.save()
  ctx.fillStyle = 'rgba(143, 50, 36, 0.82)'
  ctx.fillRect(62, 60, 28, 72)
  ctx.strokeStyle = 'rgba(241, 234, 219, 0.72)'
  ctx.lineWidth = 1
  ctx.strokeRect(65, 63, 22, 66)
  ctx.fillStyle = '#f4ede0'
  ctx.font = '13px "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif'
  ctx.textAlign = 'center'
  ctx.fillText('人', 76, 81)
  ctx.fillText('界', 76, 98)
  ctx.fillText('舆', 76, 114)
  ctx.fillText('图', 76, 128)
  ctx.restore()

  return canvas
}
