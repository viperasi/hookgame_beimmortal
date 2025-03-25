import { FiveElements } from './elements'

export enum TechniqueLevel {
  ShiFang = 1, // 十方
  JiuGong = 2, // 九宫
  BaGua = 3,   // 八卦
  QiXing = 4,  // 七星
  LiuHe = 5,   // 六合
  WuXing = 6,  // 五行
  SiXiang = 7, // 四象
  SanCai = 8,  // 三才
  LiangYi = 9, // 两仪
  TaiJi = 10,  // 太极
  WuJi = 11    // 无极
}

export enum TechniqueType {
  Attack = '攻击',
  Defense = '防御',
  Cultivation = '修炼',
  Movement = '身法',
  Control = '控制',
  Healing = '治疗'
}

export interface Technique {
  id: string
  name: string
  description: string
  level: TechniqueLevel
  type: TechniqueType
  element: FiveElements
  requiredLevel: number
  requiredCultivation: number
  cultivationBoost: number
  attackBoost: number
  defenseBoost: number
  speedBoost: number
  maxHpBoost: number
  experience: number
  maxExperience: number
}

// 基础功法列表
export const BASIC_TECHNIQUES: Technique[] = [
  {
    id: 'jingliangxin',
    name: '静心诀',
    description: '初级修炼功法，可以帮助修炼者平心静气，提高修炼速度',
    level: TechniqueLevel.ShiFang,
    type: TechniqueType.Cultivation,
    element: FiveElements.Mu,
    requiredLevel: 1,
    requiredCultivation: 0,
    cultivationBoost: 1.1,
    attackBoost: 0,
    defenseBoost: 0,
    speedBoost: 0,
    maxHpBoost: 0,
    experience: 0,
    maxExperience: 100
  },
  {
    id: 'wujianshu',
    name: '无极剑法',
    description: '初级攻击功法，以轻灵为主，增加攻击力',
    level: TechniqueLevel.ShiFang,
    type: TechniqueType.Attack,
    element: FiveElements.Jin,
    requiredLevel: 1,
    requiredCultivation: 0,
    cultivationBoost: 0,
    attackBoost: 10,
    defenseBoost: 0,
    speedBoost: 5,
    maxHpBoost: 0,
    experience: 0,
    maxExperience: 100
  },
  {
    id: 'taijihunyuan',
    name: '太极混元功',
    description: '初级防御功法，通过引导内息运行周天，增强防御力',
    level: TechniqueLevel.ShiFang,
    type: TechniqueType.Defense,
    element: FiveElements.Tu,
    requiredLevel: 1,
    requiredCultivation: 0,
    cultivationBoost: 0,
    attackBoost: 0,
    defenseBoost: 10,
    speedBoost: 0,
    maxHpBoost: 20,
    experience: 0,
    maxExperience: 100
  },
  {
    id: 'qingfengbu',
    name: '清风步',
    description: '初级身法功法，轻如清风，迅捷如风',
    level: TechniqueLevel.ShiFang,
    type: TechniqueType.Movement,
    element: FiveElements.Mu,
    requiredLevel: 1,
    requiredCultivation: 0,
    cultivationBoost: 0,
    attackBoost: 0,
    defenseBoost: 0,
    speedBoost: 15,
    maxHpBoost: 0,
    experience: 0,
    maxExperience: 100
  },
  {
    id: 'liehuojue',
    name: '烈火诀',
    description: '中级攻击功法，体内真气如烈火般爆发',
    level: TechniqueLevel.JiuGong,
    type: TechniqueType.Attack,
    element: FiveElements.Huo,
    requiredLevel: 5,
    requiredCultivation: 1000,
    cultivationBoost: 0,
    attackBoost: 30,
    defenseBoost: 0,
    speedBoost: 0,
    maxHpBoost: 0,
    experience: 0,
    maxExperience: 500
  },
  {
    id: 'xuanyuanditu',
    name: '玄元地盾',
    description: '中级防御功法，如大地般厚重的防御',
    level: TechniqueLevel.JiuGong,
    type: TechniqueType.Defense,
    element: FiveElements.Tu,
    requiredLevel: 5,
    requiredCultivation: 1000,
    cultivationBoost: 0,
    attackBoost: 0,
    defenseBoost: 30,
    speedBoost: 0,
    maxHpBoost: 50,
    experience: 0,
    maxExperience: 500
  },
  {
    id: 'xuanwuzhenjing',
    name: '玄武真经',
    description: '高级功法，以防御见长，兼有攻击能力',
    level: TechniqueLevel.BaGua,
    type: TechniqueType.Defense,
    element: FiveElements.Shui,
    requiredLevel: 10,
    requiredCultivation: 5000,
    cultivationBoost: 0.2,
    attackBoost: 20,
    defenseBoost: 50,
    speedBoost: 0,
    maxHpBoost: 100,
    experience: 0,
    maxExperience: 1000
  },
  {
    id: 'qingyunjianfa',
    name: '青云剑法',
    description: '高级剑法，剑气纵横，攻击力极强',
    level: TechniqueLevel.BaGua,
    type: TechniqueType.Attack,
    element: FiveElements.Jin,
    requiredLevel: 10,
    requiredCultivation: 5000,
    cultivationBoost: 0.1,
    attackBoost: 80,
    defenseBoost: 0,
    speedBoost: 20,
    maxHpBoost: 0,
    experience: 0,
    maxExperience: 1000
  }
] 