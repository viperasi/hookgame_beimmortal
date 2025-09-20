import { create } from 'zustand'
import {
  FireLevel,
  FireStatus,
  Fuel,
  Furnace,
  FireResult,
  FuelEffect,
  FuelEffectType,
  FireState,
  BASIC_FUELS,
  BASIC_FURNACES,
  FIRE_LEVEL_NAMES,
  DEFAULT_FIRE_STATE
} from '../types/fire'

export interface FireStore {
  // 状态
  state: FireState
  isAutoManaging: boolean
  lastUpdateTime: number
  
  // 可用的燃料和火炉
  availableFuels: Fuel[]
  availableFurnaces: Furnace[]
  
  // 基础操作
  igniteFire: () => FireResult
  extinguishFire: () => void
  addFuel: (fuelId: string, amount?: number) => boolean
  removeFuel: (fuelId: string, amount: number) => boolean
  adjustAirflow: (increase: boolean) => void
  
  // 自动管理
  startAutoManagement: () => void
  stopAutoManagement: () => void
  updateFireProgress: () => void
  
  // 燃料管理
  getFuelById: (fuelId: string) => Fuel | undefined
  getFuelCount: (fuelId: string) => number
  getSelectedFuel: () => Fuel | undefined
  setSelectedFuel: (fuelId: string) => void
  canAddFuel: (fuelId: string, amount: number) => boolean
  
  // 火炉管理
  getFurnaceById: (furnaceId: string) => Furnace | undefined
  getCurrentFurnace: () => Furnace | undefined
  switchFurnace: (furnaceId: string) => boolean
  upgradeFurnace: () => boolean
  unlockFurnace: (furnaceId: string) => boolean
  
  // 火焰控制
  maintainTargetLevel: () => void
  calculateFireLevel: () => FireLevel
  calculateTemperature: () => number
  getFireEfficiency: () => number
  
  // 技能系统
  gainFireExperience: (amount: number) => void
  levelUpFireSkill: () => boolean
  getSkillBonus: (type: 'ignition' | 'efficiency' | 'control' | 'stability') => number
  
  // 效果系统
  getActiveEffects: () => FuelEffect[]
  getAlchemyBonus: () => number
  getForgingBonus: () => number
  getCookingBonus: () => number
  
  // 设置
  toggleAutoRefuel: () => void
  setTargetFireLevel: (level: FireLevel) => void
  toggleTemperatureAlerts: () => void
  
  // 统计和成就
  updateStatistics: (burnTime: number, fuelConsumed: number) => void
  checkFireAchievements: () => void
  
  // 辅助方法
  getFireLevelName: () => string
  getFireStatusDescription: () => string
  getBurnTimeRemaining: () => string
  getTemperatureColor: () => string
  
  // 重置和初始化
  resetState: () => void
  loadState: (state: FireState) => void
}

export const useFireStore = create<FireStore>((set, get) => ({
  // 初始状态
  state: { ...DEFAULT_FIRE_STATE },
  isAutoManaging: false,
  lastUpdateTime: Date.now(),
  
  availableFuels: BASIC_FUELS,
  availableFurnaces: BASIC_FURNACES,
  
  // 基础操作实现
  igniteFire: () => {
    const { state, getSelectedFuel, getCurrentFurnace, getSkillBonus } = get()
    
    if (state.isActive) {
      return {
        success: false,
        fireLevel: state.progress.currentLevel,
        temperature: state.progress.temperature,
        burnTime: 0,
        experienceGained: 0,
        message: '火焰已经在燃烧中'
      }
    }
    
    const fuel = getSelectedFuel()
    const furnace = getCurrentFurnace()
    
    if (!fuel || !furnace) {
      return {
        success: false,
        fireLevel: FireLevel.Spark,
        temperature: 20,
        burnTime: 0,
        experienceGained: 0,
        message: '缺少燃料或火炉'
      }
    }
    
    if (get().getFuelCount(fuel.id) < 1) {
      return {
        success: false,
        fireLevel: FireLevel.Spark,
        temperature: 20,
        burnTime: 0,
        experienceGained: 0,
        message: '燃料不足'
      }
    }
    
    // 计算点火成功率
    const baseSuccessRate = Math.max(0.1, 1 - (fuel.ignitionDifficulty / 10))
    const skillBonus = getSkillBonus('ignition')
    const furnaceBonus = furnace.ignitionBonus
    const successRate = Math.min(0.95, baseSuccessRate + skillBonus + furnaceBonus)
    
    const success = Math.random() < successRate
    
    if (success) {
      // 消耗燃料
      get().removeFuel(fuel.id, 1)
      
      // 计算初始火焰等级和温度
      const initialLevel = Math.min(
        Math.ceil(fuel.heatValue / 150),
        furnace.maxFireLevel
      ) as FireLevel
      
      const initialTemperature = Math.min(
        fuel.heatValue * (1 + furnace.efficiency - 1),
        furnace.level * 200
      )
      
      // 更新状态
      set(state => ({
        state: {
          ...state.state,
          isActive: true,
          progress: {
            status: FireStatus.Burning,
            currentLevel: initialLevel,
            temperature: initialTemperature,
            maxTemperature: Math.max(initialTemperature, state.state.progress.maxTemperature),
            burnTimeRemaining: fuel.burnTime * furnace.efficiency,
            totalBurnTime: fuel.burnTime * furnace.efficiency,
            fuelConsumptionRate: 1 / furnace.efficiency,
            lastUpdateTime: Date.now()
          },
          successfulIgnitions: state.state.successfulIgnitions + 1
        }
      }))
      
      // 获得经验
      const experienceGain = Math.floor(fuel.rarity * 2 + initialLevel)
      get().gainFireExperience(experienceGain)
      
      // 开始自动更新
      if (!get().isAutoManaging) {
        get().startAutoManagement()
      }
      
      return {
        success: true,
        fireLevel: initialLevel,
        temperature: initialTemperature,
        burnTime: fuel.burnTime * furnace.efficiency,
        experienceGained: experienceGain,
        message: `成功点燃${FIRE_LEVEL_NAMES[initialLevel]}！`
      }
    } else {
      // 点火失败，仍然消耗少量燃料
      get().removeFuel(fuel.id, 0.1)
      
      return {
        success: false,
        fireLevel: FireLevel.Spark,
        temperature: 20,
        burnTime: 0,
        experienceGained: 1,
        message: '点火失败，请检查燃料和技巧'
      }
    }
  },
  
  extinguishFire: () => {
    set(state => ({
      state: {
        ...state.state,
        isActive: false,
        progress: {
          ...state.state.progress,
          status: FireStatus.Extinguished,
          currentLevel: FireLevel.Spark,
          temperature: 20,
          burnTimeRemaining: 0,
          lastUpdateTime: Date.now()
        }
      }
    }))
    
    get().stopAutoManagement()
  },
  
  addFuel: (fuelId: string, amount = 1) => {
    const { state, getFuelById, canAddFuel } = get()
    
    if (!state.isActive) return false
    if (!canAddFuel(fuelId, amount)) return false
    
    const fuel = getFuelById(fuelId)
    if (!fuel) return false
    
    // 消耗燃料库存
    if (!get().removeFuel(fuelId, amount)) return false
    
    // 增加燃烧时间
    const furnace = get().getCurrentFurnace()
    const additionalBurnTime = fuel.burnTime * amount * (furnace?.efficiency || 1)
    
    set(state => ({
      state: {
        ...state.state,
        progress: {
          ...state.state.progress,
          burnTimeRemaining: state.state.progress.burnTimeRemaining + additionalBurnTime,
          totalBurnTime: state.state.progress.totalBurnTime + additionalBurnTime,
          lastUpdateTime: Date.now()
        }
      }
    }))
    
    // 更新火焰等级
    get().maintainTargetLevel()
    
    return true
  },
  
  removeFuel: (fuelId: string, amount: number) => {
    const currentAmount = get().getFuelCount(fuelId)
    if (currentAmount < amount) return false
    
    set(state => ({
      state: {
        ...state.state,
        fuels: {
          ...state.state.fuels,
          [fuelId]: Math.max(0, currentAmount - amount)
        },
        totalFuelConsumed: state.state.totalFuelConsumed + amount
      }
    }))
    
    return true
  },
  
  adjustAirflow: (increase: boolean) => {
    const { state } = get()
    if (!state.isActive) return
    
    const adjustment = increase ? 1.1 : 0.9
    
    set(state => ({
      state: {
        ...state.state,
        progress: {
          ...state.state.progress,
          fuelConsumptionRate: state.state.progress.fuelConsumptionRate * adjustment,
          temperature: Math.min(
            state.state.progress.maxTemperature,
            state.state.progress.temperature * adjustment
          )
        }
      }
    }))
  },
  
  // 自动管理
  startAutoManagement: () => {
    set({ isAutoManaging: true })
    
    const autoUpdate = () => {
      if (get().isAutoManaging) {
        get().updateFireProgress()
        
        // 自动添加燃料
        if (get().state.autoRefuel) {
          const { state, getSelectedFuel } = get()
          if (state.progress.burnTimeRemaining < 60 && state.isActive) { // 少于1分钟时自动添加
            const fuel = getSelectedFuel()
            if (fuel && get().getFuelCount(fuel.id) > 0) {
              get().addFuel(fuel.id, 1)
            }
          }
        }
        
        setTimeout(autoUpdate, 1000) // 每秒更新一次
      }
    }
    
    autoUpdate()
  },
  
  stopAutoManagement: () => {
    set({ isAutoManaging: false })
  },
  
  updateFireProgress: () => {
    const { state } = get()
    if (!state.isActive) return
    
    const now = Date.now()
    const deltaTime = (now - state.progress.lastUpdateTime) / 1000 // 转换为秒
    
    if (deltaTime < 1) return // 避免过于频繁的更新
    
    const consumptionRate = state.progress.fuelConsumptionRate
    const timeConsumed = deltaTime * consumptionRate
    const newBurnTime = Math.max(0, state.progress.burnTimeRemaining - timeConsumed)
    
    if (newBurnTime <= 0) {
      // 燃料耗尽，火焰熄灭
      get().extinguishFire()
      return
    }
    
    // 计算新的火焰等级和温度
    const burnRatio = newBurnTime / state.progress.totalBurnTime
    const newLevel = get().calculateFireLevel()
    const newTemperature = get().calculateTemperature()
    
    // 确定火焰状态
    let newStatus = FireStatus.Burning
    if (newBurnTime < 30) {
      newStatus = FireStatus.Dying
    } else if (burnRatio > 0.8) {
      newStatus = FireStatus.Stable
    }
    
    set(state => ({
      state: {
        ...state.state,
        progress: {
          ...state.state.progress,
          burnTimeRemaining: newBurnTime,
          currentLevel: newLevel,
          temperature: newTemperature,
          status: newStatus,
          lastUpdateTime: now
        },
        totalBurnTime: state.state.totalBurnTime + timeConsumed
      },
      lastUpdateTime: now
    }))
    
    // 维持目标火焰等级
    get().maintainTargetLevel()
    
    // 更新统计
    get().updateStatistics(timeConsumed, timeConsumed * consumptionRate)
  },
  
  // 燃料管理
  getFuelById: (fuelId: string) => {
    return get().availableFuels.find(fuel => fuel.id === fuelId)
  },
  
  getFuelCount: (fuelId: string) => {
    return get().state.fuels[fuelId] || 0
  },
  
  getSelectedFuel: () => {
    const { state, getFuelById } = get()
    return state.selectedFuel ? getFuelById(state.selectedFuel) : undefined
  },
  
  setSelectedFuel: (fuelId: string) => {
    set(state => ({
      state: {
        ...state.state,
        selectedFuel: fuelId
      }
    }))
  },
  
  canAddFuel: (fuelId: string, amount: number) => {
    const { state } = get()
    if (!state.isActive) return false
    return get().getFuelCount(fuelId) >= amount
  },
  
  // 火炉管理
  getFurnaceById: (furnaceId: string) => {
    return get().availableFurnaces.find(furnace => furnace.id === furnaceId)
  },
  
  getCurrentFurnace: () => {
    const { state, getFurnaceById } = get()
    return state.currentFurnace ? getFurnaceById(state.currentFurnace) : undefined
  },
  
  switchFurnace: (furnaceId: string) => {
    const { state } = get()
    if (state.isActive) return false // 燃烧时不能切换火炉
    if (!state.unlockedFurnaces.includes(furnaceId)) return false
    
    set(state => ({
      state: {
        ...state.state,
        currentFurnace: furnaceId
      }
    }))
    
    return true
  },
  
  upgradeFurnace: () => {
    // TODO: 实现火炉升级逻辑
    return false
  },
  
  unlockFurnace: (furnaceId: string) => {
    const { state } = get()
    if (state.unlockedFurnaces.includes(furnaceId)) return false
    
    set(state => ({
      state: {
        ...state.state,
        unlockedFurnaces: [...state.state.unlockedFurnaces, furnaceId]
      }
    }))
    
    return true
  },
  
  // 火焰控制
  maintainTargetLevel: () => {
    const { state } = get()
    if (!state.isActive) return
    
    const currentLevel = state.progress.currentLevel
    const targetLevel = state.targetFireLevel
    
    if (currentLevel < targetLevel) {
      // 需要增加火力
      get().adjustAirflow(true)
    } else if (currentLevel > targetLevel) {
      // 需要减少火力
      get().adjustAirflow(false)
    }
  },
  
  calculateFireLevel: () => {
    const { state, getCurrentFurnace } = get()
    const furnace = getCurrentFurnace()
    if (!furnace) return FireLevel.Spark
    
    const temperature = state.progress.temperature
    const maxLevel = furnace.maxFireLevel
    
    // 根据温度计算火焰等级
    if (temperature < 100) return FireLevel.Spark
    if (temperature < 200) return Math.min(FireLevel.SmallFlame, maxLevel)
    if (temperature < 400) return Math.min(FireLevel.MediumFlame, maxLevel)
    if (temperature < 600) return Math.min(FireLevel.LargeFlame, maxLevel)
    if (temperature < 800) return Math.min(FireLevel.IntenseFlame, maxLevel)
    if (temperature < 1000) return Math.min(FireLevel.SacredFlame, maxLevel)
    if (temperature < 1200) return Math.min(FireLevel.DivineFire, maxLevel)
    return Math.min(FireLevel.ImmortalFire, maxLevel)
  },
  
  calculateTemperature: () => {
    const { state, getCurrentFurnace } = get()
    const furnace = getCurrentFurnace()
    if (!furnace) return 20
    
    const baseTemp = state.progress.temperature
    const burnRatio = state.progress.burnTimeRemaining / state.progress.totalBurnTime
    const retention = furnace.heatRetention
    
    // 温度随时间衰减
    return Math.max(20, baseTemp * burnRatio * retention)
  },
  
  getFireEfficiency: () => {
    const { getCurrentFurnace, getSkillBonus } = get()
    const furnace = getCurrentFurnace()
    const skillBonus = getSkillBonus('efficiency')
    
    return (furnace?.efficiency || 1) * (1 + skillBonus)
  },
  
  // 技能系统
  gainFireExperience: (amount: number) => {
    set(state => {
      const newExp = state.state.fireSkill.experience + amount
      const maxExp = state.state.fireSkill.maxExperience
      
      if (newExp >= maxExp) {
        // 升级
        const newLevel = state.state.fireSkill.level + 1
        const remainingExp = newExp - maxExp
        const newMaxExp = maxExp * 1.5
        
        return {
          state: {
            ...state.state,
            fireSkill: {
              ...state.state.fireSkill,
              level: newLevel,
              experience: remainingExp,
              maxExperience: newMaxExp,
              effects: {
                ignitionSpeedBonus: newLevel * 0.02,
                fuelEfficiencyBonus: newLevel * 0.01,
                temperatureControlBonus: newLevel * 0.015,
                fireStabilityBonus: newLevel * 0.01
              }
            }
          }
        }
      } else {
        return {
          state: {
            ...state.state,
            fireSkill: {
              ...state.state.fireSkill,
              experience: newExp
            }
          }
        }
      }
    })
  },
  
  levelUpFireSkill: () => {
    const { state } = get()
    return state.fireSkill.experience >= state.fireSkill.maxExperience
  },
  
  getSkillBonus: (type: 'ignition' | 'efficiency' | 'control' | 'stability') => {
    const { state } = get()
    const effects = state.fireSkill.effects
    
    switch (type) {
      case 'ignition': return effects.ignitionSpeedBonus
      case 'efficiency': return effects.fuelEfficiencyBonus
      case 'control': return effects.temperatureControlBonus
      case 'stability': return effects.fireStabilityBonus
      default: return 0
    }
  },
  
  // 效果系统
  getActiveEffects: () => {
    const { getSelectedFuel } = get()
    const fuel = getSelectedFuel()
    return fuel?.effects || []
  },
  
  getAlchemyBonus: () => {
    const effects = get().getActiveEffects()
    return effects
      .filter(effect => effect.type === FuelEffectType.AlchemyBoost)
      .reduce((total, effect) => total + effect.value, 0)
  },
  
  getForgingBonus: () => {
    const effects = get().getActiveEffects()
    return effects
      .filter(effect => effect.type === FuelEffectType.ForgingBoost)
      .reduce((total, effect) => total + effect.value, 0)
  },
  
  getCookingBonus: () => {
    const effects = get().getActiveEffects()
    return effects
      .filter(effect => effect.type === FuelEffectType.CookingBoost)
      .reduce((total, effect) => total + effect.value, 0)
  },
  
  // 设置
  toggleAutoRefuel: () => {
    set(state => ({
      state: {
        ...state.state,
        autoRefuel: !state.state.autoRefuel
      }
    }))
  },
  
  setTargetFireLevel: (level: FireLevel) => {
    set(state => ({
      state: {
        ...state.state,
        targetFireLevel: level
      }
    }))
  },
  
  toggleTemperatureAlerts: () => {
    set(state => ({
      state: {
        ...state.state,
        temperatureAlerts: !state.state.temperatureAlerts
      }
    }))
  },
  
  // 统计和成就
  updateStatistics: (burnTime: number, fuelConsumed: number) => {
    set(state => ({
      state: {
        ...state.state,
        totalBurnTime: state.state.totalBurnTime + burnTime,
        totalFuelConsumed: state.state.totalFuelConsumed + fuelConsumed
      }
    }))
    
    get().checkFireAchievements()
  },
  
  checkFireAchievements: () => {
    // TODO: 实现成就检查逻辑
  },
  
  // 辅助方法
  getFireLevelName: () => {
    const { state } = get()
    return FIRE_LEVEL_NAMES[state.progress.currentLevel] || '未知'
  },
  
  getFireStatusDescription: () => {
    const { state } = get()
    switch (state.progress.status) {
      case FireStatus.Extinguished: return '已熄灭'
      case FireStatus.Igniting: return '点燃中'
      case FireStatus.Burning: return '燃烧中'
      case FireStatus.Dying: return '即将熄灭'
      case FireStatus.Stable: return '稳定燃烧'
      default: return '未知状态'
    }
  },
  
  getBurnTimeRemaining: () => {
    const { state } = get()
    const seconds = Math.floor(state.progress.burnTimeRemaining)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  },
  
  getTemperatureColor: () => {
    const { state } = get()
    const temp = state.progress.temperature
    
    if (temp < 100) return 'text-blue-500'
    if (temp < 300) return 'text-green-500'
    if (temp < 500) return 'text-yellow-500'
    if (temp < 700) return 'text-orange-500'
    if (temp < 900) return 'text-red-500'
    return 'text-purple-500'
  },
  
  // 重置和初始化
  resetState: () => {
    set({
      state: { ...DEFAULT_FIRE_STATE },
      isAutoManaging: false,
      lastUpdateTime: Date.now()
    })
  },
  
  loadState: (state: FireState) => {
    set({ state: { ...state } })
  }
}))