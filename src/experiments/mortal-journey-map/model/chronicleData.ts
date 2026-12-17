export const MAP_WIDTH = 2000
export const MAP_HEIGHT = 1120

export type CharacterId =
  | 'hanli'
  | 'mo-dafu'
  | 'li-feiyu'
  | 'nangong-wan'
  | 'xin-ruyin'
  | 'zi-ling'

export type RegionId = 'tiannan' | 'sea' | 'scattered-sea'

export interface MapLocation {
  id: string
  name: string
  subtitle?: string
  region: RegionId
  x: number
  y: number
  kind: 'sect' | 'city' | 'secret' | 'portal' | 'island'
  labelOffset?: readonly [number, number]
}

export interface CharacterProfile {
  id: CharacterId
  name: string
  role: string
  color: string
  dashed: boolean
  isPrimary?: boolean
  /** 退场/终局提示（用于轨迹终点印记说明） */
  epilogue: string
}

export interface ChronicleEvent {
  id: string
  /** 韩立约计年龄（岁，按公开年表近似编排） */
  age: number
  realm: '炼气期' | '筑基期' | '结丹期'
  realmDetail: string
  title: string
  locationId: string
  region: RegionId
  summary: string
  characters: readonly CharacterId[]
  /** 是否属于关键交汇节点（会在地图上触发水墨涟漪） */
  encounter?: boolean
  /** 在本事件结束后退场的角色（轨迹止步于淡印） */
  departures?: readonly CharacterId[]
  /** 本事件为跨海远遁节点，镜头在过渡期间略微拉远展示无边海 */
  voyageFromPrev?: boolean
}

export interface CharacterTrackNode {
  eventId: string
  age: number
  x: number
  y: number
  note?: string
}

export const MAP_LOCATIONS: readonly MapLocation[] = [
  // ── 天南 · 越国与元武国 ──
  {
    id: 'qixuanmen',
    name: '七玄门',
    subtitle: '镜州 · 彩霞山',
    region: 'tiannan',
    x: 245,
    y: 780,
    kind: 'sect',
    labelOffset: [0, 28],
  },
  {
    id: 'shenshougu',
    name: '神手谷',
    region: 'tiannan',
    x: 278,
    y: 742,
    kind: 'secret',
    labelOffset: [42, -16],
  },
  {
    id: 'jiayuan',
    name: '嘉元城',
    region: 'tiannan',
    x: 356,
    y: 842,
    kind: 'city',
    labelOffset: [0, 26],
  },
  {
    id: 'tainan',
    name: '太南山',
    subtitle: '太南小会',
    region: 'tiannan',
    x: 368,
    y: 676,
    kind: 'city',
    labelOffset: [-22, -16],
  },
  {
    id: 'huangfenggu',
    name: '黄枫谷',
    subtitle: '越国 · 建州',
    region: 'tiannan',
    x: 422,
    y: 472,
    kind: 'sect',
    labelOffset: [-24, -18],
  },
  {
    id: 'xuesejindi',
    name: '血色禁地',
    subtitle: '七派试炼',
    region: 'tiannan',
    x: 548,
    y: 538,
    kind: 'secret',
    labelOffset: [22, -14],
  },
  {
    id: 'yanyuezong',
    name: '掩月宗',
    region: 'tiannan',
    x: 576,
    y: 386,
    kind: 'sect',
    labelOffset: [18, -16],
  },
  {
    id: 'yuanwu',
    name: '元武国坊市',
    subtitle: '齐云霄 · 辛如音',
    region: 'tiannan',
    x: 618,
    y: 660,
    kind: 'city',
    labelOffset: [22, 20],
  },
  {
    id: 'portal-tiannan',
    name: '古传送阵',
    subtitle: '废墟密窟',
    region: 'tiannan',
    x: 694,
    y: 590,
    kind: 'portal',
    labelOffset: [6, -24],
  },

  // ── 乱星海 · 内星海与外星海 ──
  {
    id: 'kuixing',
    name: '魁星岛',
    subtitle: '初临星海',
    region: 'scattered-sea',
    x: 1218,
    y: 650,
    kind: 'island',
    labelOffset: [0, 28],
  },
  {
    id: 'tianxing',
    name: '天星城',
    subtitle: '星宫中枢',
    region: 'scattered-sea',
    x: 1412,
    y: 500,
    kind: 'city',
    labelOffset: [0, -26],
  },
  {
    id: 'xiaohuan',
    name: '小寰岛',
    subtitle: '潜修洞府',
    region: 'scattered-sea',
    x: 1326,
    y: 742,
    kind: 'island',
    labelOffset: [0, 26],
  },
  {
    id: 'miaoyin',
    name: '妙音门分舵',
    region: 'scattered-sea',
    x: 1498,
    y: 642,
    kind: 'sect',
    labelOffset: [24, 18],
  },
  {
    id: 'xutiandian',
    name: '虚天殿',
    subtitle: '三百年一现',
    region: 'scattered-sea',
    x: 1628,
    y: 392,
    kind: 'secret',
    labelOffset: [0, -24],
  },
  {
    id: 'waihai',
    name: '外星海群岛',
    subtitle: '猎妖取丹',
    region: 'scattered-sea',
    x: 1732,
    y: 620,
    kind: 'island',
    labelOffset: [-10, 28],
  },
  {
    id: 'guiwu',
    name: '鬼雾海眼',
    subtitle: '阴冥之地入口',
    region: 'scattered-sea',
    x: 1806,
    y: 344,
    kind: 'secret',
    labelOffset: [-12, -22],
  },
] as const

export const LOCATION_MAP = new Map(
  MAP_LOCATIONS.map((location) => [location.id, location]),
)

export const CHARACTERS: readonly CharacterProfile[] = [
  {
    id: 'hanli',
    name: '韩立',
    role: '主角 · 主脉',
    color: '#8f3224',
    dashed: false,
    isPrimary: true,
    epilogue: '自此坠入鬼雾，人界前期行迹暂歇',
  },
  {
    id: 'mo-dafu',
    name: '墨大夫',
    role: '神手谷师父',
    color: '#4e4941',
    dashed: true,
    epilogue: '16 岁夺舍失败，身陨神手谷',
  },
  {
    id: 'li-feiyu',
    name: '厉飞雨',
    role: '七玄门挚友',
    color: '#3c6154',
    dashed: true,
    epilogue: '止步凡尘；韩立后来常借其名行走天下',
  },
  {
    id: 'nangong-wan',
    name: '南宫婉',
    role: '掩月宗长老',
    color: '#31506e',
    dashed: true,
    epilogue: '留守天南，与远遁星海的韩立遥隔万里',
  },
  {
    id: 'xin-ruyin',
    name: '辛如音',
    role: '阵法奇才',
    color: '#7c5634',
    dashed: true,
    epilogue: '身负龙吟之体，修复古传送阵后早逝',
  },
  {
    id: 'zi-ling',
    name: '紫灵',
    role: '妙音门主之女',
    color: '#6b4764',
    dashed: true,
    epilogue: '与韩立共入鬼雾海眼，去向未明',
  },
] as const

export const CHARACTER_MAP = new Map(
  CHARACTERS.map((character) => [character.id, character]),
)

export const CHRONICLE_EVENTS: readonly ChronicleEvent[] = [
  {
    id: 'ev-01-qixuan',
    age: 10,
    realm: '炼气期',
    realmDetail: '初入仙途',
    title: '入七玄门',
    locationId: 'qixuanmen',
    region: 'tiannan',
    summary:
      '山村少年离家赴彩霞山七玄门，拜墨大夫为师并结识同门厉飞雨，山道间偶得一只来历不明的绿瓶。',
    characters: ['hanli', 'mo-dafu', 'li-feiyu'],
  },
  {
    id: 'ev-02-bottle',
    age: 14,
    realm: '炼气期',
    realmDetail: '炼气三层',
    title: '秘谷试瓶',
    locationId: 'shenshougu',
    region: 'tiannan',
    summary:
      '于神手谷隐蔽试探绿瓶催熟灵药之效；同时察觉师父传授功法另有蹊跷，开始处处留心后手。',
    characters: ['hanli', 'mo-dafu', 'li-feiyu'],
  },
  {
    id: 'ev-03-duoshe',
    age: 16,
    realm: '炼气期',
    realmDetail: '炼气六层',
    title: '反杀墨大夫',
    locationId: 'shenshougu',
    region: 'tiannan',
    summary:
      '墨大夫夺舍图谋败露，一番凶险搏杀后反被韩立击杀。这段亦师亦敌的因果，成了韩立谨慎性格的起点。',
    characters: ['hanli', 'mo-dafu'],
    encounter: true,
    departures: ['mo-dafu'],
  },
  {
    id: 'ev-04-farewell',
    age: 18,
    realm: '炼气期',
    realmDetail: '炼气九层',
    title: '辞别厉飞雨',
    locationId: 'qixuanmen',
    region: 'tiannan',
    summary:
      '七玄门风波平定后，韩立留丹辞别故友厉飞雨，踏出凡俗武林。此去仙凡殊途，此后行走天下常报“厉飞雨”之名。',
    characters: ['hanli', 'li-feiyu'],
    departures: ['li-feiyu'],
  },
  {
    id: 'ev-05-jiayuan',
    age: 19,
    realm: '炼气期',
    realmDetail: '炼气十层',
    title: '嘉元城托孤',
    locationId: 'jiayuan',
    region: 'tiannan',
    summary:
      '携墨大夫遗书赴嘉元城照拂墨家遗孤，在红尘城池短暂停留，亲眼体会修仙者与凡俗众生之间的落差。',
    characters: ['hanli'],
  },
  {
    id: 'ev-06-tainan',
    age: 20,
    realm: '炼气期',
    realmDetail: '炼气十一层',
    title: '太南小会',
    locationId: 'tainan',
    region: 'tiannan',
    summary:
      '凭升仙令赴太南山小会交换典籍与灵材，第一次真正看见修仙世界的交易秩序与弱肉强食。',
    characters: ['hanli'],
  },
  {
    id: 'ev-07-huangfeng',
    age: 21,
    realm: '炼气期',
    realmDetail: '炼气十一层',
    title: '拜入黄枫谷',
    locationId: 'huangfenggu',
    region: 'tiannan',
    summary:
      '韩立进入越国七派之一的黄枫谷，隐忍于低阶弟子之中，借助灵药积攒突破筑基的筹码。',
    characters: ['hanli'],
  },
  {
    id: 'ev-08-jindi',
    age: 21,
    realm: '炼气期',
    realmDetail: '炼气十二层',
    title: '血色禁地初遇',
    locationId: 'xuesejindi',
    region: 'tiannan',
    summary:
      '禁地试炼生死一线，韩立收拢大批筑基主药，也在暗穴妖战之中与掩月宗南宫婉意外结下纠葛。',
    characters: ['hanli', 'nangong-wan'],
    encounter: true,
  },
  {
    id: 'ev-09-zhuji',
    age: 25,
    realm: '筑基期',
    realmDetail: '筑基初期',
    title: '地火屋筑基',
    locationId: 'huangfenggu',
    region: 'tiannan',
    summary:
      '自炼筑基丹于黄枫谷地火屋破境成功，转入李化元门下，开始修习《青元剑诀》与《大衍诀》。',
    characters: ['hanli'],
  },
  {
    id: 'ev-10-xinruyin',
    age: 31,
    realm: '筑基期',
    realmDetail: '筑基中期',
    title: '结识辛如音',
    locationId: 'yuanwu',
    region: 'tiannan',
    summary:
      '越国局势渐危，韩立赴元武国结识阵法天才辛如音，请其筹谋修复通往远方的上古传送阵。',
    characters: ['hanli', 'xin-ruyin'],
    encounter: true,
  },
  {
    id: 'ev-11-war',
    age: 32,
    realm: '筑基期',
    realmDetail: '筑基后期',
    title: '烽火重逢南宫婉',
    locationId: 'yanyuezong',
    region: 'tiannan',
    summary:
      '魔道六宗席卷越国，黄枫谷溃退。混乱间韩立再遇南宫婉，阴差阳错后各自分散，一去不知何年再见。',
    characters: ['hanli', 'nangong-wan'],
    encounter: true,
  },
  {
    id: 'ev-12-portal',
    age: 33,
    realm: '筑基期',
    realmDetail: '筑基后期',
    title: '启阵远遁',
    locationId: 'portal-tiannan',
    region: 'tiannan',
    summary:
      '在越国彻底沦陷前启动修复后的古传送阵，告别故土与故人。留于天南的辛如音，终究未等到韩立归来。',
    characters: ['hanli', 'xin-ruyin'],
    departures: ['xin-ruyin'],
  },
  {
    id: 'ev-13-kuixing',
    age: 34,
    realm: '筑基期',
    realmDetail: '筑基后期',
    title: '流落魁星岛',
    locationId: 'kuixing',
    region: 'scattered-sea',
    summary:
      '跨越万里无边海，韩立孤身现身乱星海魁星岛。昔日越国师友已隔天涯，一切须重新藏锋起步。',
    characters: ['hanli'],
    voyageFromPrev: true,
  },
  {
    id: 'ev-14-tianxing',
    age: 52,
    realm: '筑基期',
    realmDetail: '筑基巅峰',
    title: '入驻天星城',
    locationId: 'tianxing',
    region: 'scattered-sea',
    summary:
      '抵达乱星海第一巨城天星城，购置洞府、暗中猎妖积攒资源，在星宫秩序与散修暗流间静待结丹。',
    characters: ['hanli'],
  },
  {
    id: 'ev-15-jiedan',
    age: 126,
    realm: '结丹期',
    realmDetail: '结丹初期',
    title: '结丹遇紫灵',
    locationId: 'xiaohuan',
    region: 'scattered-sea',
    summary:
      '数十载潜修苦熬，伪灵根少年终在乱星海结丹成功；旋即卷入天雷竹与妙音门风波，与紫灵相识。',
    characters: ['hanli', 'zi-ling'],
    encounter: true,
  },
  {
    id: 'ev-16-xutian',
    age: 152,
    realm: '结丹期',
    realmDetail: '结丹初期',
    title: '虚天殿夺宝',
    locationId: 'xutiandian',
    region: 'scattered-sea',
    summary:
      '三百年一开的虚天殿降临内星海，元婴与结丹强者云集；韩立于杀局之中险夺虚天鼎与稀世灵材。',
    characters: ['hanli', 'zi-ling'],
    encounter: true,
  },
  {
    id: 'ev-17-waihai',
    age: 175,
    realm: '结丹期',
    realmDetail: '结丹中期',
    title: '外海潜修',
    locationId: 'waihai',
    region: 'scattered-sea',
    summary:
      '风波之后远避外星海群岛，猎杀妖兽炼化内丹，岁月悄然流逝，修为稳步踏入结丹中期。',
    characters: ['hanli'],
  },
  {
    id: 'ev-18-guiwu',
    age: 199,
    realm: '结丹期',
    realmDetail: '结丹后期',
    title: '误入鬼雾',
    locationId: 'guiwu',
    region: 'scattered-sea',
    summary:
      '进阶结丹后期之际遭遇诡异鬼雾，与紫灵同行跌入阴冥之地。人界前期长卷至此暂落帷幕。',
    characters: ['hanli', 'zi-ling'],
    encounter: true,
    departures: ['zi-ling'],
  },
] as const

/** 各角色独立轨迹（含韩立视线之外的停留与行踪，体现多线交错） */
export const CHARACTER_TRACKS: Readonly<
  Record<CharacterId, readonly CharacterTrackNode[]>
> = {
  hanli: CHRONICLE_EVENTS.map((event) => {
    const loc = LOCATION_MAP.get(event.locationId)!
    return {
      eventId: event.id,
      age: event.age,
      x: loc.x,
      y: loc.y,
    }
  }),
  'mo-dafu': [
    { eventId: 'ev-01-qixuan', age: 10, x: 245, y: 780 },
    { eventId: 'ev-02-bottle', age: 14, x: 278, y: 742 },
    { eventId: 'ev-03-duoshe', age: 16, x: 278, y: 742 },
  ],
  'li-feiyu': [
    { eventId: 'ev-01-qixuan', age: 10, x: 230, y: 794 },
    { eventId: 'ev-02-bottle', age: 14, x: 262, y: 760 },
    { eventId: 'ev-04-farewell', age: 18, x: 245, y: 780 },
  ],
  'nangong-wan': [
    { eventId: 'ev-06-tainan', age: 20, x: 576, y: 386 },
    { eventId: 'ev-08-jindi', age: 21, x: 548, y: 538 },
    { eventId: 'ev-09-zhuji', age: 25, x: 576, y: 386 },
    { eventId: 'ev-11-war', age: 32, x: 576, y: 386 },
    { eventId: 'ev-14-tianxing', age: 52, x: 548, y: 406 },
  ],
  'xin-ruyin': [
    { eventId: 'ev-09-zhuji', age: 25, x: 642, y: 696 },
    { eventId: 'ev-10-xinruyin', age: 31, x: 618, y: 660 },
    { eventId: 'ev-12-portal', age: 33, x: 694, y: 590 },
  ],
  'zi-ling': [
    { eventId: 'ev-14-tianxing', age: 52, x: 1498, y: 642 },
    { eventId: 'ev-15-jiedan', age: 126, x: 1326, y: 742 },
    { eventId: 'ev-16-xutian', age: 152, x: 1628, y: 392 },
    { eventId: 'ev-17-waihai', age: 175, x: 1498, y: 642 },
    { eventId: 'ev-18-guiwu', age: 199, x: 1806, y: 344 },
  ],
}
