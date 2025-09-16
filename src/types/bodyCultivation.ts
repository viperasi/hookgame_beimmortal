import { FiveElements } from './elements'

// 体修境界等级
export enum BodyCultivationRealm {
  MortalBody = 1,      // 凡体
  IronBody = 2,        // 铁体
  CopperBody = 3,      // 铜体
  SilverBody = 4,      // 银体
  GoldBody = 5,        // 金体
  DiamondBody = 6,     // 金刚体
  JadeBody = 7,        // 玉体
  CrystalBody = 8,     // 琉璃体
  DragonBody = 9,      // 龙体
  PhoenixBody = 10,    // 凤体
  ImmortalBody = 11    // 仙体
}

// 体修功法类型
export enum BodyTechniqueType {
  Strength = '力量',
  Constitution = '体质',
  Endurance = '耐力',
  Agility = '敏捷',
  Recovery = '恢复',
  Defense = '防御'
}

// 肉身属性
export interface BodyAttributes {
  strength: number      // 力量
  constitution: number  // 体质
  endurance: number     // 耐力
  agility: number       // 敏捷
  recovery: number      // 恢复力
  toughness: number     // 坚韧度
}

// 体修功法
export interface BodyTechnique {
  id: string
  name: string
  description: string
  realm: BodyCultivationRealm
  type: BodyTechniqueType
  element: FiveElements
  requiredLevel: number
  requiredBodyCultivation: number
  requiredResources: {
    spiritStones: number
    herbs: number
    minerals: number
  }
  attributeBonus: Partial<BodyAttributes>
  experience: number
  maxExperience: number
  isActive: boolean
}

// 体修资源
export interface BodyCultivationResources {
  minerals: number      // 矿物
  bodyTempering: number // 淬体丹
  boneStrengthening: number // 强骨丹
  bloodRefining: number // 炼血丹
}

// 体修成就
export interface BodyAchievement {
  id: string
  name: string
  description: string
  requirement: {
    realm?: BodyCultivationRealm
    attributes?: Partial<BodyAttributes>
    techniques?: string[]
  }
  reward: {
    spiritStones?: number
    resources?: Partial<BodyCultivationResources>
    attributes?: Partial<BodyAttributes>
  }
  isUnlocked: boolean
  isCompleted: boolean
}

// 体修状态
export interface BodyCultivationState {
  realm: BodyCultivationRealm
  experience: number
  maxExperience: number
  attributes: BodyAttributes
  techniques: string[] // 已学习的体修功法ID
  activeTechniques: string[] // 激活的体修功法ID，最多3个
  resources: BodyCultivationResources
  achievements: BodyAchievement[]
  isTraining: boolean
  lastTrainingTime: number
}

// 境界名称映射
export const BODY_REALM_NAMES: Record<BodyCultivationRealm, string> = {
  [BodyCultivationRealm.MortalBody]: '凡体',
  [BodyCultivationRealm.IronBody]: '铁体',
  [BodyCultivationRealm.CopperBody]: '铜体',
  [BodyCultivationRealm.SilverBody]: '银体',
  [BodyCultivationRealm.GoldBody]: '金体',
  [BodyCultivationRealm.DiamondBody]: '金刚体',
  [BodyCultivationRealm.JadeBody]: '玉体',
  [BodyCultivationRealm.CrystalBody]: '琉璃体',
  [BodyCultivationRealm.DragonBody]: '龙体',
  [BodyCultivationRealm.PhoenixBody]: '凤体',
  [BodyCultivationRealm.ImmortalBody]: '仙体'
}

// 基础体修功法
export const BASIC_BODY_TECHNIQUES: BodyTechnique[] = [
  {
    id: 'iron_body_technique',
    name: '铁体诀',
    description: '基础体修功法，通过锻炼肉身增强体质和力量',
    realm: BodyCultivationRealm.MortalBody,
    type: BodyTechniqueType.Constitution,
    element: FiveElements.Tu,
    requiredLevel: 1,
    requiredBodyCultivation: 0,
    requiredResources: {
      spiritStones: 50,
      herbs: 10,
      minerals: 5
    },
    attributeBonus: {
      constitution: 10,
      strength: 5
    },
    experience: 0,
    maxExperience: 100,
    isActive: false
  },
  {
    id: 'strength_training',
    name: '力量锻炼法',
    description: '专门提升力量的体修功法，增强攻击力',
    realm: BodyCultivationRealm.MortalBody,
    type: BodyTechniqueType.Strength,
    element: FiveElements.Jin,
    requiredLevel: 1,
    requiredBodyCultivation: 0,
    requiredResources: {
      spiritStones: 50,
      herbs: 5,
      minerals: 10
    },
    attributeBonus: {
      strength: 15,
      toughness: 5
    },
    experience: 0,
    maxExperience: 100,
    isActive: false
  },
  {
    id: 'agility_training',
    name: '敏捷训练法',
    description: '提升身体敏捷性和反应速度的功法',
    realm: BodyCultivationRealm.MortalBody,
    type: BodyTechniqueType.Agility,
    element: FiveElements.Mu,
    requiredLevel: 1,
    requiredBodyCultivation: 0,
    requiredResources: {
      spiritStones: 50,
      herbs: 15,
      minerals: 0
    },
    attributeBonus: {
      agility: 15,
      endurance: 5
    },
    experience: 0,
    maxExperience: 100,
    isActive: false
  },
  {
    id: 'copper_body_technique',
    name: '铜体功',
    description: '中级体修功法，肉身如铜般坚韧',
    realm: BodyCultivationRealm.IronBody,
    type: BodyTechniqueType.Defense,
    element: FiveElements.Jin,
    requiredLevel: 5,
    requiredBodyCultivation: 1000,
    requiredResources: {
      spiritStones: 200,
      herbs: 30,
      minerals: 50
    },
    attributeBonus: {
      constitution: 25,
      toughness: 20,
      strength: 10
    },
    experience: 0,
    maxExperience: 500,
    isActive: false
  },
  {
    id: 'recovery_technique',
    name: '回春诀',
    description: '提升恢复能力的体修功法，加快伤势愈合',
    realm: BodyCultivationRealm.IronBody,
    type: BodyTechniqueType.Recovery,
    element: FiveElements.Shui,
    requiredLevel: 5,
    requiredBodyCultivation: 1000,
    requiredResources: {
      spiritStones: 150,
      herbs: 50,
      minerals: 10
    },
    attributeBonus: {
      recovery: 30,
      constitution: 15
    },
    experience: 0,
    maxExperience: 500,
    isActive: false
  }
]

// 默认体修状态
export const DEFAULT_BODY_CULTIVATION_STATE: BodyCultivationState = {
  realm: BodyCultivationRealm.MortalBody,
  experience: 0,
  maxExperience: 1000,
  attributes: {
    strength: 10,
    constitution: 10,
    endurance: 10,
    agility: 10,
    recovery: 10,
    toughness: 10
  },
  techniques: ['iron_body_technique'], // 初始拥有铁体诀
  activeTechniques: [],
  resources: {
    minerals: 0,
    bodyTempering: 0,
    boneStrengthening: 0,
    bloodRefining: 0
  },
  achievements: [],
  isTraining: false,
  lastTrainingTime: 0
}