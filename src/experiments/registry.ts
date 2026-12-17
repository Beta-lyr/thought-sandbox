import type { ComponentType } from 'react'

export type ExperimentDomainId =
  | 'history'
  | 'civilization'
  | 'human-nature'
  | 'philosophy'
  | 'society'
  | 'cosmos'

export type ExperimentStatus = 'demo' | 'published'

export interface ThoughtDomain {
  id: ExperimentDomainId
  code: string
  name: string
  azimuthLabel: string
  angleDeg: number
  summary: string
}

export interface ExperimentCoordinate {
  ra: string
  dec: string
  /** 星图归一化坐标，范围建议 0.16..0.84 */
  x: number
  y: number
}

export interface ExperimentMeta {
  slug: string
  id: string
  title: string
  domainId: ExperimentDomainId
  status: ExperimentStatus
  coord: ExperimentCoordinate
  question: string
  medium: string
  /** 区分历史事实、哲学理论、虚构演绎与模拟假设 */
  epistemicNote: string
  load: () => Promise<{ default: ComponentType }>
}

/** 六大思想领域的空域坐标象限（不代表已上线具体作品） */
export const THOUGHT_DOMAINS: readonly ThoughtDomain[] = [
  {
    id: 'history',
    code: 'I',
    name: '历史之镜',
    azimuthLabel: '00h — 04h',
    angleDeg: -60,
    summary: '权力、信息传递与历史典故中的认知偏差。',
  },
  {
    id: 'civilization',
    code: 'II',
    name: '文明兴衰',
    azimuthLabel: '04h — 08h',
    angleDeg: 0,
    summary: '人口、土地、制度与长周期演化张力。',
  },
  {
    id: 'human-nature',
    code: 'III',
    name: '人性实验室',
    azimuthLabel: '08h — 12h',
    angleDeg: 60,
    summary: '资源约束下的合作、竞争、利己与涌现策略。',
  },
  {
    id: 'philosophy',
    code: 'IV',
    name: '哲学迷宫',
    azimuthLabel: '12h — 16h',
    angleDeg: 120,
    summary: '同一性、自我、记忆与意识边界。',
  },
  {
    id: 'society',
    code: 'V',
    name: '社会沙盒',
    azimuthLabel: '16h — 20h',
    angleDeg: 180,
    summary: '分配规则、公平正义与制度选择。',
  },
  {
    id: 'cosmos',
    code: 'VI',
    name: '宇宙与存在',
    azimuthLabel: '20h — 24h',
    angleDeg: -120,
    summary: '空间与时间尺度下的短暂、渺小与意义。',
  },
] as const

/**
 * 诚实星图原则：此处仅登记真实已完成并可体验的作品（demo / published）。
 * 未开发的概念不在此占位。
 */
export const EXPERIMENTS: readonly ExperimentMeta[] = [
  {
    slug: 'galaxy-echo',
    id: '01',
    title: '星河回响',
    domainId: 'cosmos',
    status: 'demo',
    coord: {
      ra: '21h 40m',
      dec: '+42°',
      x: 0.413,
      y: 0.296,
    },
    question:
      '抬头望见的星空从来不是“现在”——当光需要数万年穿过星系，我们同一眼看到的究竟是什么？',
    medium: 'Three.js / GLSL',
    epistemicNote:
      '模拟与尺度示意：星系形态由对数旋臂模型程序化生成（非银河系实测星表），历史年代锚点仅用于直觉化对应光程距离。',
    load: () => import('@/experiments/galaxy-echo'),
  },
  {
    slug: 'mortal-journey-map',
    id: '02',
    title: '凡人行迹图',
    domainId: 'history',
    status: 'demo',
    coord: {
      ra: '02h 20m',
      dec: '+42°',
      x: 0.587,
      y: 0.296,
    },
    question:
      '在数百年修仙跨度里，主角与故人的轨迹如何分合交错，又如何各自止步于不同的年代与海域？',
    medium: 'Canvas 2D / 古卷舆图',
    epistemicNote:
      '非官方同人示意地图：地理版图与 18 个前期节点（七玄门 → 越国 → 乱星海）依据公开设定与常见书迷年表近似编排，部分岁数版本略有出入，不包含小说原文段落。',
    load: () => import('@/experiments/mortal-journey-map'),
  },
]
