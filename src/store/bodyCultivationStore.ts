import { create } from 'zustand'
import {
  BodyCultivationState,
  BodyCultivationRealm,
  BodyAttributes,
  BodyTechnique,
  BodyCultivationResource,
  BodyCultivationAchievement,
  DEFAULT_BODY_CULTIVATION_STATE,
  BASIC_BODY_TECHNIQUES,
  BODY_CULTIVATION_ACHIEVEMENTS
} from '../types/bodyCultivation'
import { useGameStore } from './gameStore'

export interface BodyCultivationStore {
  // 状态
  state: BodyCultivationState
  isAutoTraining: boolean
  lastTrainingTime: number
  
  // 可用的体修功法和成就
  availableTechniques: BodyTechnique[]
  achievements: BodyCultivationAchievement[]
  
  // 基础操作
  startAutoTraining: () => void
  stopAutoTraining: () => void
  trainBody: () => void
  trainAttribute: (attribute: keyof BodyAttributes) => void
  
  // 功法操作
  learnTechnique: (techniqueId: string) => boolean
  activateTechnique: (techniqueId: string) => boolean
  deactivateTechnique: (techniqueId: string) => boolean
  practiceTechnique: (techniqueId: string) => boolean
  getTechniqueById: (techniqueId: string) => BodyTechnique | undefined
  getLearnedTechniques: () => BodyTechnique[]
  getActiveTechniques: () => BodyTechnique[]
  
  // 境界突破
  attemptBreakthrough: () => boolean
  canBreakthrough: () => boolean
  getBreakthroughRequirements: () => {
    experienceRequired: number
    resourcesRequired: { [key in BodyCultivationResource]: number }
    attributeRequirements: Partial<BodyAttributes>
  }
  
  // 属性计算
  getTotalAttributes: () => BodyAttributes
  getAttributeBonus: () => BodyAttributes
  getTechniqueBonus: () => BodyAttributes
  
  // 资源管理
  addResource: (resource: BodyCultivationResource, amount: number) => void
  consumeResource: (resource: BodyCultivationResource, amount: number) => boolean
  getResourceCount: (resource: BodyCultivationResource) => number
  
  // 成就系统
  checkAchievements: () => void
  unlockAchievement: (achievementId: string) => void
  getUnlockedAchievements: () => BodyCultivationAchievement[]
  
  // 辅助方法
  getRealmName: () => string
  getProgressToNextRealm: () => number
  getCultivationEfficiency: () => number
  getTrainingCost: (attribute: keyof BodyAttributes) => { [key in BodyCultivationResource]?: number }
  getExperienceToNextRealm: () => number
  
  // 重置和初始化
  resetState: () => void
  loadState: (state: BodyCultivationState) => void
}

export const useBodyCultivationStore = create<BodyCultivationStore>((set, get) => ({
  // 初始状态
  state: { ...DEFAULT_BODY_CULTIVATION_STATE },
  isAutoTraining: false,
  lastTrainingTime: 0,
  
  availableTechniques: BASIC_BODY_TECHNIQUES,
  achievements: BODY_CULTIVATION_ACHIEVEMENTS,
  
  // 基础操作实现
  startAutoTraining: () => {
    set({ isAutoTraining: true })
    const autoTrain = () => {
      if (get().isAutoTraining) {
        get().trainBody()
        setTimeout(autoTrain, 2000) // 每2秒自动修炼一次
      }
    }
    autoTrain()
  },
  
  stopAutoTraining: () => {
    set({ isAutoTraining: false })
  },
  
  trainBody: () => {
    
    // 检查是否有足够的炼体材料
    if (get().getResourceCount(BodyCultivationResource.BodyTempering) < 1) {
      return
    }
    
    // 计算修炼效率
    const efficiency = get().getCultivationEfficiency()
    let experienceGain = Math.floor((Math.random() * 5 + 3) * efficiency)
    
    // 应用功法加成
    const activeTechniques = get().getActiveTechniques()
    for (const technique of activeTechniques) {
      if (technique.experienceBonus > 0) {
        experienceGain = Math.floor(experienceGain * (1 + technique.experienceBonus))
      }
    }
    
    // 消耗资源
    get().consumeResource(BodyCultivationResource.BodyTempering, 1)
    
    // 增加经验
    set(state => ({
      state: {
        ...state.state,
        experience: state.state.experience + experienceGain,
        totalExperience: state.state.totalExperience + experienceGain
      },
      lastTrainingTime: Date.now()
    }))
    
    // 检查是否可以突破
    if (get().canBreakthrough()) {
      // 自动尝试突破（可以改为手动）
      get().attemptBreakthrough()
    }
    
    // 检查成就
    get().checkAchievements()
  },
  
  trainAttribute: (attribute: keyof BodyAttributes) => {
    const cost = get().getTrainingCost(attribute)
    
    // 检查资源是否足够
    for (const [resource, amount] of Object.entries(cost)) {
      if (!get().consumeResource(resource as BodyCultivationResource, amount as number)) {
        return // 资源不足
      }
    }
    
    // 增加属性
    const attributeGain = Math.floor(Math.random() * 3) + 1
    set(state => ({
      state: {
        ...state.state,
        attributes: {
          ...state.state.attributes,
          [attribute]: state.state.attributes[attribute] + attributeGain
        }
      }
    }))
    
    get().checkAchievements()
  },
  
  // 功法操作实现
  learnTechnique: (techniqueId: string) => {
    const { state, availableTechniques } = get()
    const technique = availableTechniques.find(t => t.id === techniqueId)
    
    if (!technique) return false
    if (state.techniques.includes(techniqueId)) return false
    
    // 检查学习条件
    if (state.realm < technique.requiredRealm) return false
    
    // 检查资源需求
    for (const [resource, amount] of Object.entries(technique.requiredResources)) {
      if (get().getResourceCount(resource as BodyCultivationResource) < (amount as number)) {
        return false
      }
    }
    
    // 消耗资源
    for (const [resource, amount] of Object.entries(technique.requiredResources)) {
      get().consumeResource(resource as BodyCultivationResource, amount as number)
    }
    
    // 学习功法
    set(state => ({
      state: {
        ...state.state,
        techniques: [...state.state.techniques, techniqueId]
      }
    }))
    
    get().checkAchievements()
    return true
  },
  
  activateTechnique: (techniqueId: string) => {
    const { state } = get()
    
    if (!state.techniques.includes(techniqueId)) return false
    if (state.activeTechniques.includes(techniqueId)) return false
    if (state.activeTechniques.length >= 2) return false // 最多同时激活2个体修功法
    
    set(state => ({
      state: {
        ...state.state,
        activeTechniques: [...state.state.activeTechniques, techniqueId]
      }
    }))
    
    return true
  },
  
  deactivateTechnique: (techniqueId: string) => {
    set(state => ({
      state: {
        ...state.state,
        activeTechniques: state.state.activeTechniques.filter(id => id !== techniqueId)
      }
    }))
    
    return true
  },
  
  practiceTechnique: (techniqueId: string) => {
    const { state } = get()
    const technique = get().getTechniqueById(techniqueId)
    
    if (!technique || !state.techniques.includes(techniqueId)) return false
    
    // 检查资源
    for (const [resource, amount] of Object.entries(technique.requiredResources)) {
      if (!get().consumeResource(resource as BodyCultivationResource, Math.floor((amount as number) / 2))) {
        return false
      }
    }
    
    // 增加功法熟练度（这里简化处理）
    const experienceGain = Math.floor(Math.random() * 10) + 5
    set(state => ({
      state: {
        ...state.state,
        experience: state.state.experience + experienceGain,
        totalExperience: state.state.totalExperience + experienceGain
      }
    }))
    
    return true
  },
  
  getTechniqueById: (techniqueId: string) => {
    return get().availableTechniques.find(t => t.id === techniqueId)
  },
  
  getLearnedTechniques: () => {
    const { state, availableTechniques } = get()
    return availableTechniques.filter(t => state.techniques.includes(t.id))
  },
  
  getActiveTechniques: () => {
    const { state, availableTechniques } = get()
    return availableTechniques.filter(t => state.activeTechniques.includes(t.id))
  },
  
  // 境界突破实现
  attemptBreakthrough: () => {
    if (!get().canBreakthrough()) return false
    
    const { state } = get()
    const requirements = get().getBreakthroughRequirements()
    
    // 消耗资源
    for (const [resource, amount] of Object.entries(requirements.resourcesRequired)) {
      get().consumeResource(resource as BodyCultivationResource, amount)
    }
    
    // 突破成功
    const newRealm = (state.realm + 1) as BodyCultivationRealm
    set(state => ({
      state: {
        ...state.state,
        realm: newRealm,
        experience: 0, // 重置当前境界经验
        experienceToNext: get().getExperienceToNextRealm()
      }
    }))
    
    get().checkAchievements()
    return true
  },
  
  canBreakthrough: () => {
    const { state } = get()
    const requirements = get().getBreakthroughRequirements()
    
    // 检查经验是否足够
    if (state.experience < requirements.experienceRequired) return false
    
    // 检查资源是否足够
    for (const [resource, amount] of Object.entries(requirements.resourcesRequired)) {
      if (get().getResourceCount(resource as BodyCultivationResource) < amount) {
        return false
      }
    }
    
    // 检查属性要求
    for (const [attr, required] of Object.entries(requirements.attributeRequirements)) {
      if (state.attributes[attr as keyof BodyAttributes] < required) {
        return false
      }
    }
    
    return true
  },
  
  getBreakthroughRequirements: () => {
    const { state } = get()
    const nextRealm = state.realm + 1
    
    // 根据境界计算突破需求
    const baseExperience = 100
    const experienceRequired = Math.floor(baseExperience * Math.pow(1.5, nextRealm))
    
    const resourcesRequired: { [key in BodyCultivationResource]: number } = {
      [BodyCultivationResource.Minerals]: 2,
      [BodyCultivationResource.BodyMedicines]: 5,
      [BodyCultivationResource.StrengthOres]: 3,
      [BodyCultivationResource.ConstitutionHerbs]: 3,
      [BodyCultivationResource.AgilityElixirs]: 3,
      [BodyCultivationResource.EnduranceStones]: 3,
      [BodyCultivationResource.BodyTempering]: 10,
      [BodyCultivationResource.BoneStrengthening]: 2,
      [BodyCultivationResource.BloodRefining]: 2
    }
    
    const attributeRequirements: Partial<BodyAttributes> = {
      strength: Math.floor(10 * Math.pow(1.2, nextRealm)),
      constitution: Math.floor(10 * Math.pow(1.2, nextRealm)),
      agility: Math.floor(8 * Math.pow(1.2, nextRealm)),
      endurance: Math.floor(8 * Math.pow(1.2, nextRealm))
    }
    
    return {
      experienceRequired,
      resourcesRequired,
      attributeRequirements
    }
  },
  
  // 属性计算实现
  getTotalAttributes: () => {
    const baseAttributes = get().state.attributes
    const techniqueBonus = get().getTechniqueBonus()
    
    return {
      strength: baseAttributes.strength + techniqueBonus.strength,
      constitution: baseAttributes.constitution + techniqueBonus.constitution,
      agility: baseAttributes.agility + techniqueBonus.agility,
      endurance: baseAttributes.endurance + techniqueBonus.endurance,
      recovery: baseAttributes.recovery + techniqueBonus.recovery,
      toughness: baseAttributes.toughness + techniqueBonus.toughness
    }
  },
  
  getAttributeBonus: () => {
    return get().getTotalAttributes()
  },
  
  getTechniqueBonus: () => {
    const activeTechniques = get().getActiveTechniques()
    const bonus: BodyAttributes = { strength: 0, constitution: 0, agility: 0, endurance: 0, recovery: 0, toughness: 0 }
    
    for (const technique of activeTechniques) {
      if (technique.attributeBonus) {
        bonus.strength += technique.attributeBonus.strength || 0
        bonus.constitution += technique.attributeBonus.constitution || 0
        bonus.agility += technique.attributeBonus.agility || 0
        bonus.endurance += technique.attributeBonus.endurance || 0
      }
    }
    
    return bonus
  },
  
  // 资源管理实现（使用gameStore的资源系统）
  addResource: (resource: BodyCultivationResource, amount: number) => {
    const resourceMap = {
      [BodyCultivationResource.Minerals]: 'minerals',
      [BodyCultivationResource.BodyMedicines]: 'bodyMedicines',
      [BodyCultivationResource.StrengthOres]: 'strengthOres',
      [BodyCultivationResource.ConstitutionHerbs]: 'constitutionHerbs',
      [BodyCultivationResource.AgilityElixirs]: 'agilityElixirs',
      [BodyCultivationResource.EnduranceStones]: 'enduranceStones',
      [BodyCultivationResource.BodyTempering]: 'bodyTempering',
      [BodyCultivationResource.BoneStrengthening]: 'boneStrengthening',
      [BodyCultivationResource.BloodRefining]: 'bloodRefining'
    }
    
    const resourceKey = resourceMap[resource]
    if (resourceKey) {
      useGameStore.setState(state => ({
        resources: {
          ...state.resources,
          [resourceKey]: (state.resources[resourceKey as keyof typeof state.resources] as number) + amount
        }
      }))
    }
  },

  consumeResource: (resource: BodyCultivationResource, amount: number) => {
    const currentAmount = get().getResourceCount(resource)
    if (currentAmount < amount) return false

    const resourceMap = {
      [BodyCultivationResource.Minerals]: 'minerals',
      [BodyCultivationResource.BodyMedicines]: 'bodyMedicines',
      [BodyCultivationResource.StrengthOres]: 'strengthOres',
      [BodyCultivationResource.ConstitutionHerbs]: 'constitutionHerbs',
      [BodyCultivationResource.AgilityElixirs]: 'agilityElixirs',
      [BodyCultivationResource.EnduranceStones]: 'enduranceStones',
      [BodyCultivationResource.BodyTempering]: 'bodyTempering',
      [BodyCultivationResource.BoneStrengthening]: 'boneStrengthening',
      [BodyCultivationResource.BloodRefining]: 'bloodRefining'
    }
    
    const resourceKey = resourceMap[resource]
    if (resourceKey) {
      useGameStore.setState(state => ({
        resources: {
          ...state.resources,
          [resourceKey]: (state.resources[resourceKey as keyof typeof state.resources] as number) - amount
        }
      }))
    }

    return true
  },

  getResourceCount: (resource: BodyCultivationResource) => {
    const gameStore = useGameStore.getState()
    const resourceMap = {
      [BodyCultivationResource.Minerals]: 'minerals',
      [BodyCultivationResource.BodyMedicines]: 'bodyMedicines',
      [BodyCultivationResource.StrengthOres]: 'strengthOres',
      [BodyCultivationResource.ConstitutionHerbs]: 'constitutionHerbs',
      [BodyCultivationResource.AgilityElixirs]: 'agilityElixirs',
      [BodyCultivationResource.EnduranceStones]: 'enduranceStones',
      [BodyCultivationResource.BodyTempering]: 'bodyTempering',
      [BodyCultivationResource.BoneStrengthening]: 'boneStrengthening',
      [BodyCultivationResource.BloodRefining]: 'bloodRefining'
    }
    
    const resourceKey = resourceMap[resource]
    return resourceKey ? (gameStore.resources[resourceKey as keyof typeof gameStore.resources] as number) : 0
  },
  
  // 成就系统实现
  checkAchievements: () => {
    const { state, achievements } = get()
    
    for (const achievement of achievements) {
      if (state.unlockedAchievements.includes(achievement.id)) continue
      
      let unlocked = false
      
      // 检查境界要求
      if (achievement.requirement.realm) {
        unlocked = state.realm >= achievement.requirement.realm
      }
      
      // 检查属性要求
      if (achievement.requirement.attributes) {
        unlocked = Object.entries(achievement.requirement.attributes).every(
          ([attr, value]) => state.attributes[attr as keyof BodyAttributes] >= (value || 0)
        )
      }
      
      // 检查功法要求
      if (achievement.requirement.techniques) {
        unlocked = achievement.requirement.techniques.every(
          techniqueId => state.techniques.includes(techniqueId)
        )
      }
      
      if (unlocked) {
        get().unlockAchievement(achievement.id)
      }
    }
  },
  
  unlockAchievement: (achievementId: string) => {
    const { state } = get()
    if (state.unlockedAchievements.includes(achievementId)) return
    
    set(state => ({
      state: {
        ...state.state,
        unlockedAchievements: [...state.state.unlockedAchievements, achievementId]
      }
    }))
  },
  
  getUnlockedAchievements: () => {
    const { state, achievements } = get()
    return achievements.filter(a => state.unlockedAchievements.includes(a.id))
  },
  
  // 辅助方法实现
  getRealmName: () => {
    const { state } = get()
    const realmNames = {
      [BodyCultivationRealm.MortalBody]: '凡体',
      [BodyCultivationRealm.IronBody]: '铁体',
      [BodyCultivationRealm.CopperBody]: '铜体',
      [BodyCultivationRealm.SteelBody]: '钢体',
      [BodyCultivationRealm.SilverBody]: '银体',
      [BodyCultivationRealm.GoldBody]: '金体',
      [BodyCultivationRealm.DiamondBody]: '金刚体',
      [BodyCultivationRealm.CrystalBody]: '琉璃体',
      [BodyCultivationRealm.JadeBody]: '玉体',
      [BodyCultivationRealm.DragonBody]: '龙体',
      [BodyCultivationRealm.PhoenixBody]: '凤体',
      [BodyCultivationRealm.ImmortalBody]: '仙体',
      [BodyCultivationRealm.DivinBody]: '神体'
    }
    return realmNames[state.realm] || '未知境界'
  },

  getExperienceToNextRealm: () => {
    const { state } = get()
    const baseExp = 1000
    const multiplier = Math.pow(1.5, state.realm - 1)
    return Math.floor(baseExp * multiplier)
  },
  
  getProgressToNextRealm: () => {
    const { state } = get()
    if (state.experienceToNext === 0) return 100
    return Math.floor((state.experience / state.experienceToNext) * 100)
  },
  
  getCultivationEfficiency: () => {
    const { state } = get()
    let efficiency = 1.0
    
    // 境界加成
    efficiency += state.realm * 0.1
    
    // 功法加成
    const activeTechniques = get().getActiveTechniques()
    for (const technique of activeTechniques) {
      if (technique.cultivationBoost > 0) {
        efficiency += technique.cultivationBoost
      }
    }
    
    return efficiency
  },
  
  getTrainingCost: (attribute: keyof BodyAttributes) => {
    const costs: { [key in keyof BodyAttributes]: { [key in BodyCultivationResource]?: number } } = {
      strength: {
        [BodyCultivationResource.StrengthOres]: 2,
        [BodyCultivationResource.BodyTempering]: 1
      },
      constitution: {
        [BodyCultivationResource.ConstitutionHerbs]: 2,
        [BodyCultivationResource.BodyTempering]: 1
      },
      agility: {
        [BodyCultivationResource.AgilityElixirs]: 2,
        [BodyCultivationResource.BodyTempering]: 1
      },
      endurance: {
        [BodyCultivationResource.EnduranceStones]: 2,
        [BodyCultivationResource.BodyTempering]: 1
      },
      recovery: {
        [BodyCultivationResource.BodyMedicines]: 2,
        [BodyCultivationResource.BodyTempering]: 1
      },
      toughness: {
        [BodyCultivationResource.StrengthOres]: 1,
        [BodyCultivationResource.BodyTempering]: 2
      }
    }
    
    return costs[attribute] || {}
  },
  
  // 重置和初始化
  resetState: () => {
    set({
      state: { ...DEFAULT_BODY_CULTIVATION_STATE },
      isAutoTraining: false,
      lastTrainingTime: 0
    })
  },
  
  loadState: (newState: BodyCultivationState) => {
    set({ state: { ...newState } })
  },
  
  // 重置体修状态
  reset: () => {
    set({ state: DEFAULT_BODY_CULTIVATION_STATE })
  },

  // 初始化体修状态
  initialize: () => {
    const { state } = get()
    if (!state.realm) {
      set({ state: DEFAULT_BODY_CULTIVATION_STATE })
    } else {
      // 确保新属性存在
      if (state.experienceToNext === undefined) {
        set({
          state: {
            ...state,
            experienceToNext: state.maxExperience - state.experience,
            totalExperience: state.totalExperience || state.experience,
            unlockedAchievements: state.unlockedAchievements || []
          }
        })
      }
    }
  },
  

}))

// 导出store类型
export type BodyCultivationStoreType = ReturnType<typeof useBodyCultivationStore>