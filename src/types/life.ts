// 生命系统类型定义

// 生命恢复方式
export enum LifeRecoveryMethod {
  Natural = 'natural', // 自然恢复
  Meditation = 'meditation', // 冥想恢复
  Medicine = 'medicine', // 药物恢复
  Technique = 'technique', // 功法恢复
  Rest = 'rest' // 休息恢复
}

// 生命技能类型
export enum LifeSkillType {
  Regeneration = 'regeneration', // 再生术
  Vitality = 'vitality', // 生命力强化
  Healing = 'healing', // 治疗术
  Longevity = 'longevity', // 长生术
  Recovery = 'recovery', // 快速恢复
  Fishing = 'fishing', // 钓鱼术
  Passive = 'passive' // 被动技能
}

// 生命技能接口
export interface LifeSkill {
  id: string
  name: string
  description: string
  type: LifeSkillType
  level: number
  maxLevel: number
  experience: number
  experienceToNext: number
  effects: {
    healthRegenRate?: number // 生命恢复速度加成
    maxHealthBonus?: number // 最大生命值加成
    healingEfficiency?: number // 治疗效率加成
    injuryResistance?: number // 受伤抗性
    recoverySpeed?: number // 恢复速度加成
    recoveryRate?: number // 恢复倍率加成
    maxLifeBonus?: number // 生命上限加成
    fishingSpeed?: number // 钓鱼速度加成
    fishingYield?: number // 钓鱼收获加成
    qualityBonus?: number // 品质加成
    growthSpeed?: number // 种植生长速度加成
    harvestYield?: number // 收获产量加成
    cuttingSpeed?: number // 伐木速度加成
    woodYield?: number // 木材产量加成
  }
  requirements: {
    cultivation: number // 修为要求
    bodyRealm?: number // 体修境界要求
    internalEnergyLevel?: number // 内力等级要求
    level?: number // 等级要求
  }
  cost: {
    spiritStones?: number
    lifeEssence?: number // 生命精华
    healingHerbs: number // 治疗草药
  }
}

// 生命状态接口
export interface LifeState {
  currentHealth: number // 当前生命值
  maxHealth: number // 最大生命值
  baseMaxHealth: number // 基础最大生命值
  healthRegenRate: number // 生命恢复速度（每秒）
  recoveryRate: number // 恢复倍率
  lastRegenTime: number // 上次恢复时间
  isInjured: boolean // 是否受伤
  injuryLevel: number // 受伤程度 (0-100)
  lifeSkills: string[] // 已学生命技能ID列表
  activeLifeSkill: string | null // 当前激活的生命技能
  isRecovering: boolean // 是否正在恢复
  recoveryMethod: LifeRecoveryMethod | null // 当前恢复方式
  lifeForce: number // 生命力等级
  lifeExperience: number // 生命修炼经验
  lifeExperienceToNext: number // 升级所需经验
  longevity: number // 寿命（年）
  age: number // 当前年龄
  skills: LifeSkill[] // 已学习的生命技能
  activeSkills: string[] // 激活的生命技能ID列表
}

// 治疗物品接口
export interface HealingItem {
  id: string
  name: string
  description: string
  type: 'pill' | 'herb' | 'elixir' | 'potion'
  rarity: number // 稀有度 1-5
  healingPower: number // 治疗力度
  healingSpeed: number // 治疗速度
  healAmount: number // 治疗量
  method: LifeRecoveryMethod // 恢复方式
  cost: {
    herbs: number // 草药消耗
  }
  cooldown: number // 冷却时间（秒）
  sideEffects?: {
    dependency?: number // 依赖性
    toxicity?: number // 毒性
  }
  requirements: {
    level: number
    cultivation: number
  }
  price: number
}

// 生命系统常量
export const LIFE_CONSTANTS = {
  BASE_HEALTH: 100, // 基础生命值
  BASE_REGEN_RATE: 0.1, // 基础恢复速度（每秒）
  MAX_INJURY_LEVEL: 100, // 最大受伤程度
  NATURAL_REGEN_INTERVAL: 1000, // 自然恢复间隔（毫秒）
  MEDITATION_REGEN_MULTIPLIER: 3, // 冥想恢复倍数
  REST_REGEN_MULTIPLIER: 2, // 休息恢复倍数
  INJURY_REGEN_PENALTY: 0.5, // 受伤时恢复惩罚
  AGE_HEALTH_PENALTY: 0.01, // 年龄对生命值的影响
  LONGEVITY_BASE: 100 // 基础寿命
}

// 默认生命状态
export const DEFAULT_LIFE_STATE: LifeState = {
  currentHealth: LIFE_CONSTANTS.BASE_HEALTH,
  maxHealth: LIFE_CONSTANTS.BASE_HEALTH,
  baseMaxHealth: LIFE_CONSTANTS.BASE_HEALTH,
  healthRegenRate: LIFE_CONSTANTS.BASE_REGEN_RATE,
  recoveryRate: 1,
  lastRegenTime: Date.now(),
  isInjured: false,
  injuryLevel: 0,
  lifeSkills: [],
  activeLifeSkill: null,
  isRecovering: false,
  recoveryMethod: null,
  lifeForce: 1,
  lifeExperience: 0,
  lifeExperienceToNext: 100,
  longevity: LIFE_CONSTANTS.LONGEVITY_BASE,
  age: 18,
  skills: [],
  activeSkills: []
}

// 基础生命技能数据
export const BASIC_LIFE_SKILLS: LifeSkill[] = [
  {
    id: 'basic_regeneration',
    name: '基础再生术',
    description: '提升自然生命恢复速度',
    type: LifeSkillType.Regeneration,
    level: 1,
    maxLevel: 10,
    experience: 0,
    experienceToNext: 100,
    effects: {
      healthRegenRate: 0.2,
      recoveryRate: 0.1
    },
    requirements: {
      cultivation: 0
    },
    cost: {
      spiritStones: 50,
      lifeEssence: 10,
      healingHerbs: 5
    }
  },
  {
    id: 'vitality_enhancement',
    name: '生命力强化',
    description: '增加生命值上限',
    type: LifeSkillType.Vitality,
    level: 1,
    maxLevel: 10,
    experience: 0,
    experienceToNext: 150,
    effects: {
      maxHealthBonus: 50,
      maxLifeBonus: 25
    },
    requirements: {
      cultivation: 100
    },
    cost: {
      spiritStones: 100,
      lifeEssence: 20,
      healingHerbs: 10
    }
  },
  {
    id: 'healing_arts',
    name: '治疗术',
    description: '提升治疗效果和恢复速度',
    type: LifeSkillType.Healing,
    level: 1,
    maxLevel: 10,
    experience: 0,
    experienceToNext: 200,
    effects: {
      healingEfficiency: 1.5,
      recoverySpeed: 2,
      recoveryRate: 0.2
    },
    requirements: {
      cultivation: 200,
      internalEnergyLevel: 2
    },
    cost: {
      spiritStones: 200,
      lifeEssence: 30,
      healingHerbs: 15
    }
  },
  {
    id: 'planting',
    name: '种植术',
    description: '提高种植效率和收获品质',
    type: LifeSkillType.Passive,
    level: 1,
    maxLevel: 10,
    experience: 0,
    experienceToNext: 100,
    effects: {
      growthSpeed: 0.1,
      harvestYield: 0.05,
      qualityBonus: 0.02
    },
    requirements: {
      cultivation: 0,
      level: 1
    },
    cost: {
      healingHerbs: 1
    }
  },
  {
    id: 'woodcutting',
    name: '伐木术',
    description: '提高伐木效率和木材品质',
    type: LifeSkillType.Passive,
    level: 1,
    maxLevel: 10,
    experience: 0,
    experienceToNext: 100,
    effects: {
      cuttingSpeed: 0.1,
      woodYield: 0.05,
      qualityBonus: 0.02
    },
    requirements: {
      cultivation: 0,
      level: 1
    },
    cost: {
      healingHerbs: 1
    }
  },
  {
    id: 'fishing',
    name: '钓鱼术',
    description: '提高钓鱼效率和鱼类品质',
    type: LifeSkillType.Fishing,
    level: 1,
    maxLevel: 100,
    experience: 0,
    experienceToNext: 100,
    effects: {
      fishingSpeed: 0.1,
      fishingYield: 0.05,
      qualityBonus: 0.02
    },
    requirements: {
      cultivation: 0
    },
    cost: {
      spiritStones: 50,
      lifeEssence: 5,
      healingHerbs: 3
    }
  }
]

// 基础治疗物品
export const BASIC_HEALING_ITEMS: HealingItem[] = [
  {
    id: 'healing_pill',
    name: '治疗丹',
    description: '基础治疗丹药，可恢复少量生命值',
    type: 'pill',
    rarity: 1,
    healingPower: 30,
    healingSpeed: 1,
    healAmount: 30,
    method: LifeRecoveryMethod.Medicine,
    cost: {
      herbs: 1
    },
    cooldown: 5,
    requirements: {
      level: 1,
      cultivation: 0
    },
    price: 10
  },
  {
    id: 'life_elixir',
    name: '生命灵液',
    description: '珍贵的生命灵液，可大幅恢复生命值',
    type: 'elixir',
    rarity: 3,
    healingPower: 100,
    healingSpeed: 2,
    healAmount: 100,
    method: LifeRecoveryMethod.Medicine,
    cost: {
      herbs: 5
    },
    cooldown: 10,
    requirements: {
      level: 5,
      cultivation: 500
    },
    price: 100
  },
  {
    id: 'spirit_herb',
    name: '灵草',
    description: '天然灵草，缓慢但持续恢复生命值',
    type: 'herb',
    rarity: 2,
    healingPower: 50,
    healingSpeed: 0.5,
    healAmount: 50,
    method: LifeRecoveryMethod.Natural,
    cost: {
      herbs: 2
    },
    cooldown: 3,
    requirements: {
      level: 3,
      cultivation: 200
    },
    price: 30
  }
]