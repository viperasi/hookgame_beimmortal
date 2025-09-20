import { create } from 'zustand'
import {
  AlchemyState,
  AlchemyRecipe,
  AlchemyStatus,
  AlchemyResult,
  PillQuality,
  AlchemistLevel,
  DEFAULT_ALCHEMY_STATE,
  FURNACE_LEVELS
} from '../types/alchemy'
import {
  BASIC_RECIPES,
  getRecipeById
} from '../data/alchemyData'
import { useGameStore } from './gameStore'

interface AlchemyStore extends AlchemyState {
  // 基础操作
  initializeAlchemy: () => void
  
  // 配方相关
  learnRecipe: (recipeId: string) => boolean
  selectRecipe: (recipeId: string) => void
  getKnownRecipes: () => AlchemyRecipe[]
  getSelectedRecipe: () => AlchemyRecipe | null
  
  // 材料相关
  addMaterial: (materialId: string, quantity: number) => void
  removeMaterial: (materialId: string, quantity: number) => boolean
  getMaterialCount: (materialId: string) => number
  checkMaterialsForRecipe: (recipeId: string) => boolean
  
  // 丹药相关
  addPill: (pillId: string, quantity: number) => void
  removePill: (pillId: string, quantity: number) => boolean
  getPillCount: (pillId: string) => number
  
  // 炼制相关
  startCrafting: (recipeId: string) => Promise<boolean>
  cancelCrafting: () => void
  updateCraftingProgress: () => void
  collectResult: () => Promise<AlchemyResult | null>
  
  // 炼丹师等级相关
  addExperience: (amount: number) => void
  checkLevelUp: () => boolean
  
  // 丹炉相关
  upgradeFurnace: () => boolean
  getFurnaceInfo: () => typeof FURNACE_LEVELS[0]
  
  // 自动炼丹
  toggleAutoMode: () => void
  processAutoMode: () => Promise<void>
  
  // 计算相关
  calculateSuccessRate: (recipeId: string) => Promise<number>
  calculateCraftTime: (recipeId: string) => Promise<number>
  calculateQualityChance: (recipeId: string) => Promise<{ [key in PillQuality]: number }>
  
  // 获取炼丹师等级
  getAlchemistLevel: () => AlchemistLevel
  
  // 初始化配方
  initializeRecipes: () => void
}

export const useAlchemyStore = create<AlchemyStore>((set, get) => ({
  ...DEFAULT_ALCHEMY_STATE,
  
  // 初始化炼丹系统
  initializeAlchemy: () => {
    set({
      knownRecipes: ['recipe_healing_basic'], // 默认知道基础回血丹配方
      materials: {
        'ginseng': 5,
        'spirit_water': 10,
        'spirit_grass': 3,
        'spirit_crystal': 2
      }
    })
  },
  
  // 学习配方
  learnRecipe: (recipeId: string) => {
    const state = get()
    const recipe = getRecipeById(recipeId)
    
    if (!recipe) return false
    if (state.knownRecipes.includes(recipeId)) return false
    if (state.alchemistLevel.level < recipe.level) return false
    
    set({
      knownRecipes: [...state.knownRecipes, recipeId]
    })
    return true
  },
  
  // 选择配方
  selectRecipe: (recipeId: string) => {
    const state = get()
    if (state.knownRecipes.includes(recipeId)) {
      set({ selectedRecipe: recipeId })
    }
  },
  
  // 获取已知配方
  getKnownRecipes: () => {
    const state = get()
    return BASIC_RECIPES.filter(recipe => state.knownRecipes.includes(recipe.id))
  },
  
  // 获取选中的配方
  getSelectedRecipe: () => {
    const state = get()
    return state.selectedRecipe ? getRecipeById(state.selectedRecipe) || null : null
  },
  
  // 添加材料
  addMaterial: (materialId: string, quantity: number) => {
    const state = get()
    const currentCount = state.materials[materialId] || 0
    set({
      materials: {
        ...state.materials,
        [materialId]: currentCount + quantity
      }
    })
  },
  
  // 移除材料
  removeMaterial: (materialId: string, quantity: number) => {
    const state = get()
    const currentCount = state.materials[materialId] || 0
    
    if (currentCount < quantity) return false
    
    set({
      materials: {
        ...state.materials,
        [materialId]: currentCount - quantity
      }
    })
    return true
  },
  
  // 获取材料数量
  getMaterialCount: (materialId: string) => {
    const state = get()
    return state.materials[materialId] || 0
  },
  
  // 检查配方材料是否足够（从仓库和背包中检查）
  checkMaterialsForRecipe: (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return false
    
    const state = get()
    const gameStore = useGameStore.getState()
    
    return recipe.materials.every(material => {
      // 检查炼丹系统本地材料
      const localAvailable = state.materials[material.materialId] || 0
      // 检查仓库中的材料
      const warehouseAvailable = gameStore.getWarehouseItemCount('material', material.materialId)
      // 检查背包中的材料
      const inventoryAvailable = gameStore.getInventoryItemCount(material.materialId)
      
      const totalAvailable = localAvailable + warehouseAvailable + inventoryAvailable
      return totalAvailable >= material.quantity
    })
  },
  
  // 添加丹药
  addPill: (pillId: string, quantity: number) => {
    const state = get()
    const currentCount = state.pills[pillId] || 0
    set({
      pills: {
        ...state.pills,
        [pillId]: currentCount + quantity
      }
    })
  },
  
  // 移除丹药
  removePill: (pillId: string, quantity: number) => {
    const state = get()
    const currentCount = state.pills[pillId] || 0
    
    if (currentCount < quantity) return false
    
    set({
      pills: {
        ...state.pills,
        [pillId]: currentCount - quantity
      }
    })
    return true
  },
  
  // 获取丹药数量
  getPillCount: (pillId: string) => {
    const state = get()
    return state.pills[pillId] || 0
  },
  
  // 开始炼制
  startCrafting: async (recipeId: string) => {
    const state = get()
    const recipe = getRecipeById(recipeId)
    
    if (!recipe) return false
    if (state.currentProgress?.status === AlchemyStatus.Crafting) return false
    if (!get().checkMaterialsForRecipe(recipeId)) return false
    
    const gameStore = useGameStore.getState()
    
    // 消耗材料（优先从本地，然后仓库，最后背包）
    recipe.materials.forEach(material => {
      let remainingNeeded = material.quantity
      
      // 先从本地材料消耗
      const localAvailable = state.materials[material.materialId] || 0
      const localToConsume = Math.min(localAvailable, remainingNeeded)
      if (localToConsume > 0) {
        get().removeMaterial(material.materialId, localToConsume)
        remainingNeeded -= localToConsume
      }
      
      // 再从仓库消耗
      if (remainingNeeded > 0) {
        const warehouseItemId = gameStore.getWarehouseItemId('material', material.materialId)
        const warehouseResult = warehouseItemId ? gameStore.retrieveItemFromWarehouse(warehouseItemId, remainingNeeded) : { success: false }
        if (warehouseResult.success) {
          remainingNeeded -= remainingNeeded // 假设成功时消耗了所需数量
        }
      }
      
      // 最后从背包消耗
      if (remainingNeeded > 0) {
        const inventoryItemId = gameStore.getInventoryItemId(material.materialId)
        if (inventoryItemId) {
          gameStore.removeItemFromInventory(inventoryItemId, remainingNeeded)
        }
      }
    })
    
    const craftTime = await get().calculateCraftTime(recipeId)
    const successRate = await get().calculateSuccessRate(recipeId)
    
    set({
      currentProgress: {
        recipeId,
        status: AlchemyStatus.Crafting,
        startTime: Date.now(),
        duration: craftTime * 1000, // 转换为毫秒
        progress: 0,
        successRate
      }
    })
    
    return true
  },
  
  // 取消炼制
  cancelCrafting: () => {
    set({ currentProgress: null })
  },
  
  // 更新炼制进度
  updateCraftingProgress: () => {
    const state = get()
    if (!state.currentProgress || state.currentProgress.status !== AlchemyStatus.Crafting) return
    
    const elapsed = Date.now() - state.currentProgress.startTime
    const progress = Math.min(elapsed / state.currentProgress.duration, 1)
    
    if (progress >= 1) {
      // 炼制完成
      set({
        currentProgress: {
          ...state.currentProgress,
          status: AlchemyStatus.Completed,
          progress: 1
        }
      })
    } else {
      // 更新进度
      set({
        currentProgress: {
          ...state.currentProgress,
          progress
        }
      })
    }
  },
  
  // 收集炼制结果
  collectResult: async () => {
    const state = get()
    if (!state.currentProgress || state.currentProgress.status !== AlchemyStatus.Completed) {
      return null
    }
    
    const recipe = getRecipeById(state.currentProgress.recipeId)
    if (!recipe) return null
    
    // 判断成功失败
    const success = Math.random() < state.currentProgress.successRate
    
    let result: AlchemyResult
    
    if (success) {
      // 成功 - 计算品质
      const qualityChances = await get().calculateQualityChance(recipe.id)
      const rand = Math.random()
      let quality = PillQuality.Common
      let cumulative = 0
      
      for (const [q, chance] of Object.entries(qualityChances)) {
        cumulative += chance
        if (rand < cumulative) {
          quality = q as PillQuality
          break
        }
      }
      
      // 添加丹药到库存（优先添加到仓库）
      const gameStore = useGameStore.getState()
      const warehouseResult = gameStore.addItemToWarehouse('pill', recipe.pillId, 1)
      if (!warehouseResult.success) {
        // 如果仓库满了，添加到炼丹系统本地存储
        get().addPill(recipe.pillId, 1)
      }
      
      result = {
        success: true,
        pillId: recipe.pillId,
        quantity: 1,
        quality,
        experienceGained: recipe.experienceGain
      }
    } else {
      // 失败
      result = {
        success: false,
        quantity: 0,
        quality: PillQuality.Common,
        experienceGained: Math.floor(recipe.experienceGain * 0.3) // 失败也给少量经验
      }
    }
    
    // 添加经验
    get().addExperience(result.experienceGained)
    
    // 如果炼丹成功，触发成就检查
    if (result.success) {
      // 触发成就检查
      import('./achievementStore').then(({ useAchievementStore }) => {
        const achievementStore = useAchievementStore.getState()
        
        // 更新制作相关成就进度
        achievementStore.updateAchievementProgress('craft_item_1', 1) // 制作1个物品
        achievementStore.updateAchievementProgress('craft_item_10', 1) // 制作10个物品
        achievementStore.updateAchievementProgress('craft_item_100', 1) // 制作100个物品
        
        // 根据品质更新特定成就
        if (result.quality === PillQuality.Rare) {
          achievementStore.updateAchievementProgress('craft_rare_item', 1)
        }
        if (result.quality === PillQuality.Epic) {
          achievementStore.updateAchievementProgress('craft_epic_item', 1)
        }
        if (result.quality === PillQuality.Legendary) {
          achievementStore.updateAchievementProgress('craft_legendary_item', 1)
        }
      })
    }
    
    // 清除进度
    set({ currentProgress: null })
    
    return result
  },
  
  // 添加炼丹经验
  addExperience: (amount: number) => {
    const state = get()
    const newExp = state.alchemistLevel.experience + amount
    
    set({
      alchemistLevel: {
        ...state.alchemistLevel,
        experience: newExp
      }
    })
    
    // 检查升级
    get().checkLevelUp()
  },
  
  // 检查升级
  checkLevelUp: () => {
    const state = get()
    const { level, experience, maxExperience } = state.alchemistLevel
    
    if (experience >= maxExperience) {
      const newLevel = level + 1
      const newMaxExp = Math.floor(maxExperience * 1.5)
      
      set({
        alchemistLevel: {
          level: newLevel,
          experience: experience - maxExperience,
          maxExperience: newMaxExp,
          successRateBonus: newLevel * 0.02, // 每级+2%成功率
          craftTimeReduction: Math.min(newLevel * 0.01, 0.5), // 每级减少1%时间，最多50%
          qualityBonus: newLevel * 0.01 // 每级+1%品质加成
        }
      })
      
      return true
    }
    
    return false
  },
  
  // 升级丹炉
  upgradeFurnace: () => {
    const state = get()
    const nextLevel = state.furnaceLevel + 1
    const furnaceConfig = FURNACE_LEVELS[nextLevel - 1]
    
    if (!furnaceConfig) return false
    if (state.alchemistLevel.level < furnaceConfig.requiredLevel) return false
    
    // 这里应该检查是否有足够的资源，暂时简化
    set({ furnaceLevel: nextLevel })
    return true
  },
  
  // 获取丹炉信息
  getFurnaceInfo: () => {
    const state = get()
    return FURNACE_LEVELS[state.furnaceLevel - 1]
  },
  
  // 切换自动模式
  toggleAutoMode: () => {
    const state = get()
    set({ autoMode: !state.autoMode })
  },
  
  // 处理自动炼丹
  processAutoMode: async () => {
    const state = get()
    if (!state.autoMode || !state.selectedRecipe) return
    if (state.currentProgress?.status === AlchemyStatus.Crafting) return
    
    // 如果有完成的炼制，先收集结果
    if (state.currentProgress?.status === AlchemyStatus.Completed) {
      await get().collectResult()
    }
    
    // 如果材料足够，开始新的炼制
    if (get().checkMaterialsForRecipe(state.selectedRecipe)) {
      await get().startCrafting(state.selectedRecipe)
    }
  },
  
  // 计算成功率
  calculateSuccessRate: async (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return 0
    
    const state = get()
    const furnaceInfo = get().getFurnaceInfo()
    
    let successRate = recipe.baseSuccessRate
    successRate += state.alchemistLevel.successRateBonus
    successRate += furnaceInfo.successRateBonus
    
    // 火焰等级对成功率的影响
    try {
      const { useFireStore } = await import('./fireStore')
      const fireStore = useFireStore.getState()
      const alchemyBonus = fireStore.getAlchemyBonus()
      successRate += alchemyBonus * 0.01 // 每点火焰加成提供1%成功率
    } catch (error) {
      // 如果火焰系统未加载，忽略加成
    }
    
    return Math.min(successRate, 0.95) // 最高95%成功率
  },
  
  // 计算炼制时间
  calculateCraftTime: async (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return 0
    
    const state = get()
    const furnaceInfo = get().getFurnaceInfo()
    
    let craftTime = recipe.craftTime
    craftTime *= (1 - state.alchemistLevel.craftTimeReduction)
    craftTime *= (1 - furnaceInfo.speedBonus)
    
    // 火焰等级对炼制时间的影响
    try {
      const { useFireStore } = await import('./fireStore')
      const fireStore = useFireStore.getState()
      const alchemyBonus = fireStore.getAlchemyBonus()
      const timeReduction = Math.min(alchemyBonus * 0.005, 0.3) // 每点火焰加成减少0.5%时间，最多30%
      craftTime *= (1 - timeReduction)
    } catch (error) {
      // 如果火焰系统未加载，忽略加成
    }
    
    return Math.max(craftTime, 5) // 最少5秒
  },
  
  // 计算品质概率
  calculateQualityChance: async (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) {
      return {
        [PillQuality.Common]: 1,
        [PillQuality.Uncommon]: 0,
        [PillQuality.Rare]: 0,
        [PillQuality.Epic]: 0,
        [PillQuality.Legendary]: 0
      }
    }
    
    const state = get()
    const furnaceInfo = get().getFurnaceInfo()
    
    const baseQualityBonus = state.alchemistLevel.qualityBonus + furnaceInfo.qualityBonus
    
    // 基础品质概率
    const baseChances = {
      [PillQuality.Common]: 0.7,
      [PillQuality.Uncommon]: 0.2,
      [PillQuality.Rare]: 0.08,
      [PillQuality.Epic]: 0.015,
      [PillQuality.Legendary]: 0.005
    }
    
    // 应用品质加成（包括火焰等级加成）
    const adjustedChances = { ...baseChances }
    let totalBonus = baseQualityBonus
    
    // 火焰等级对品质的影响
    try {
      const { useFireStore } = await import('./fireStore')
      const fireStore = useFireStore.getState()
      const alchemyBonus = fireStore.getAlchemyBonus()
      totalBonus += alchemyBonus * 0.002 // 每点火焰加成提供0.2%品质加成
    } catch (error) {
      // 如果火焰系统未加载，忽略加成
    }
    
    // 从普通品质转移概率到更高品质
    adjustedChances[PillQuality.Common] -= totalBonus
    adjustedChances[PillQuality.Uncommon] += totalBonus * 0.5
    adjustedChances[PillQuality.Rare] += totalBonus * 0.3
    adjustedChances[PillQuality.Epic] += totalBonus * 0.15
    adjustedChances[PillQuality.Legendary] += totalBonus * 0.05
    
    // 确保概率不为负
    Object.keys(adjustedChances).forEach(quality => {
      adjustedChances[quality as PillQuality] = Math.max(0, adjustedChances[quality as PillQuality])
    })
    
    return adjustedChances
  },
  
  // 获取炼丹师等级
  getAlchemistLevel: () => {
    const state = get()
    return state.alchemistLevel
  },
  
  // 初始化配方
  initializeRecipes: () => {
    set({
      knownRecipes: ['recipe_healing_basic'] // 默认知道基础回血丹配方
    })
  }
}))

// 自动更新炼制进度的定时器
setInterval(() => {
  const store = useAlchemyStore.getState()
  if (store.currentProgress?.status === 'crafting') {
    store.updateCraftingProgress()
  }
  if (store.autoMode) {
    store.processAutoMode()
  }
}, 1000) // 每秒更新一次