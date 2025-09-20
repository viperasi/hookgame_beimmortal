// 内力系统类型定义

// 经脉状态
export interface Meridian {
  id: string
  name: string
  description: string
  isUnlocked: boolean
  level: number
  maxLevel: number
  energyCapacity: number
  flowRate: number
  blockageLevel: number // 阻塞程度 0-100
  unlockCost: {
    meridianStones: number
    energyCrystals: number
  }
}

// 内功心法
export interface InternalTechnique {
  id: string
  name: string
  description: string
  type: 'basic' | 'advanced' | 'supreme' | 'legendary'
  level: number
  maxLevel: number
  energyBonus: number
  cultivationSpeed: number
  energyCost: number
  requiredLevel: number
  cost: {
    spiritStones: number
    energyCrystals: number
  }
  requirements: {
    minLevel: number
    requiredMeridians: string[]
    requiredTechniques: string[]
  }
  effects: {
    energyRegeneration: number
    maxEnergyBonus: number
    cultivationEfficiency: number
  }
  isActive: boolean
}

// 内力修炼方式
export interface CultivationMethod {
  id: string
  name: string
  description: string
  energyCost: number
  duration: number // 修炼时间（分钟）
  effects: {
    energyGain: number
    experienceGain: number
    meridianProgress: number
  }
  requirements: {
    minEnergyLevel: number
    requiredMeridians: string[]
  }
}

// 内力状态
export interface InternalEnergyState {
  // 基础属性
  currentEnergy: number
  maxEnergy: number
  energyLevel: number
  experience: number
  experienceToNext: number
  
  // 经脉系统
  meridians: Meridian[]
  unlockedMeridians: string[]
  
  // 内功心法
  techniques: InternalTechnique[]
  activeTechnique: string | null
  
  // 修炼状态
  isCultivating: boolean
  cultivationMethod: string | null
  cultivationStartTime: number | null
  cultivationProgress: number
  
  // 修炼效率
  cultivationEfficiency: number
  energyRegeneration: number
  
  // 与其他系统的关联
  qiCultivationBonus: number
  bodyCultivationBonus: number
}

// 内力修炼事件
export interface CultivationEvent {
  id: string
  type: 'breakthrough' | 'meridian_unlock' | 'technique_learned' | 'energy_surge' | 'blockage_cleared'
  title: string
  description: string
  effects: {
    energyGain?: number
    experienceGain?: number
    meridianUnlock?: string
    techniqueUnlock?: string
  }
  timestamp: number
}

// 内力系统配置
export interface InternalEnergyConfig {
  baseEnergyCapacity: number
  energyPerLevel: number
  experiencePerLevel: number
  cultivationBaseTime: number
  meridianUnlockThresholds: number[]
  techniqueUnlockRequirements: Record<string, {
    level: number
    meridians: string[]
  }>
}