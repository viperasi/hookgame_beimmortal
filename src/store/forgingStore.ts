import { create } from 'zustand'
import {
  ForgingMaterial,
  ForgingRecipe,
  ForgingProgress,
  ForgingResult,
  ForgingStatus,
  baseForgingMaterials,
  furnaceLevelConfigs,
  ForgingQuality,
  ForgingItemType,
  FurnaceConfig
} from '../types/forging'
import { useGameStore } from './gameStore'
import { useFireStore } from './fireStore'

// 锻造状态枚举
// 锻造师等级接口
export interface SmithLevel {
  level: number
  experience: number
  maxExperience: number
  successRateBonus: number
  craftTimeReduction: number
  qualityBonus: number
}

// 锻造系统状态接口
export interface ForgingStore {
  // 状态
  knownRecipes: string[]
  availableRecipes: ForgingRecipe[]
  selectedRecipe: string | null
  materials: Record<string, number>
  equipment: Record<string, number>
  currentProgress: ForgingProgress | null
  isCrafting: boolean
  craftingComplete: boolean
  smithLevel: SmithLevel
  forgeLevel: number
  autoMode: boolean
  
  // 方法
  learnRecipe: (recipeId: string) => boolean
  selectRecipe: (recipeId: string) => void
  addMaterial: (materialId: string, quantity: number) => void
  removeMaterial: (materialId: string, quantity: number) => boolean
  addEquipment: (equipmentId: string, quantity: number) => void
  checkMaterialsForRecipe: (recipeId: string) => boolean
  startForging: (recipeId: string) => boolean
  startCrafting: (recipeId: string) => boolean
  cancelForging: () => void
  cancelCrafting: () => void
  updateForgingProgress: () => void
  collectResult: () => ForgingResult | null
  addExperience: (amount: number) => void
  checkLevelUp: () => boolean
  upgradeForge: () => boolean
  upgradeFurnace: () => boolean
  getMaterialById: (materialId: string) => number
  getMaterialInfo: (materialId: string) => ForgingMaterial | undefined
  getForgeInfo: () => FurnaceConfig
  toggleAutoMode: () => void
  processAutoMode: () => void
  calculateSuccessRate: (recipeId: string) => number
  calculateCraftTime: (recipeId: string) => number
  calculateQualityChance: (recipeId: string) => Record<ForgingQuality, number>
  getSmithLevel: () => SmithLevel
  initializeRecipes: () => void
}



const BASIC_RECIPES: ForgingRecipe[] = [
  {
    id: 'recipe_iron_sword',
    name: '铁剑',
    description: '基础的铁制武器',
    itemType: ForgingItemType.Weapon,
    resultItemId: 'iron_sword',
    materials: [
      { materialId: 'iron_ore', quantity: 3 },
      { materialId: 'coal', quantity: 1 }
    ],
    baseSuccessRate: 0.8,
    craftTime: 30,
    experience: 10,
    requiredLevel: 1,
    requiredFurnaceLevel: 1,
    baseQuality: ForgingQuality.Common,
    icon: '⚔️'
  },
  {
    id: 'recipe_iron_armor',
    name: '铁甲',
    description: '基础的铁制护甲',
    itemType: ForgingItemType.Armor,
    resultItemId: 'iron_armor',
    materials: [
      { materialId: 'iron_ore', quantity: 5 },
      { materialId: 'coal', quantity: 2 }
    ],
    baseSuccessRate: 0.75,
    craftTime: 60,
    experience: 20,
    requiredLevel: 5,
    requiredFurnaceLevel: 2,
    baseQuality: ForgingQuality.Common,
    icon: '🛡️'
  }
]

// 辅助函数
const getRecipeById = (recipeId: string): ForgingRecipe | undefined => {
  return BASIC_RECIPES.find(recipe => recipe.id === recipeId)
}

// 默认锻造师等级
const DEFAULT_SMITH_LEVEL: SmithLevel = {
  level: 1,
  experience: 0,
  maxExperience: 100,
  successRateBonus: 0,
  craftTimeReduction: 0,
  qualityBonus: 0
}

export const useForgingStore = create<ForgingStore>((set, get) => ({
  // 初始状态
  knownRecipes: [],
  availableRecipes: BASIC_RECIPES,
  selectedRecipe: null,
  materials: {},
  equipment: {},
  currentProgress: null,
  isCrafting: false,
  craftingComplete: false,
  smithLevel: { ...DEFAULT_SMITH_LEVEL },
  forgeLevel: 1,
  autoMode: false,
  
  // 学习配方
  learnRecipe: (recipeId: string) => {
    const state = get()
    if (state.knownRecipes.includes(recipeId)) return false
    
    set({
      knownRecipes: [...state.knownRecipes, recipeId]
    })
    return true
  },
  
  // 选择配方
  selectRecipe: (recipeId: string) => {
    set({ selectedRecipe: recipeId })
  },
  
  // 添加材料
  addMaterial: (materialId: string, quantity: number) => {
    const state = get()
    set({
      materials: {
        ...state.materials,
        [materialId]: (state.materials[materialId] || 0) + quantity
      }
    })
  },
  
  // 移除材料
  removeMaterial: (materialId: string, quantity: number) => {
    const state = get()
    const currentQuantity = state.materials[materialId] || 0
    
    if (currentQuantity < quantity) return false
    
    set({
      materials: {
        ...state.materials,
        [materialId]: currentQuantity - quantity
      }
    })
    return true
  },
  
  // 添加装备
  addEquipment: (equipmentId: string, quantity: number) => {
    const state = get()
    set({
      equipment: {
        ...state.equipment,
        [equipmentId]: (state.equipment[equipmentId] || 0) + quantity
      }
    })
  },
  
  // 检查配方材料是否足够
  checkMaterialsForRecipe: (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return false
    
    const state = get()
    const gameStore = useGameStore.getState()
    
    return recipe.materials.every(material => {
      const localAvailable = state.materials[material.materialId] || 0
      const warehouseItemId = gameStore.getWarehouseItemId('material', material.materialId)
      const warehouseAvailable = warehouseItemId ? gameStore.getWarehouseItemCount('material', warehouseItemId) : 0
      const inventoryItemId = gameStore.getInventoryItemId(material.materialId)
      const inventoryAvailable = inventoryItemId ? gameStore.getInventoryItemCount(inventoryItemId) : 0
      
      const totalAvailable = localAvailable + warehouseAvailable + inventoryAvailable
      return totalAvailable >= material.quantity
    })
  },
  
  // 开始锻造
  startForging: (recipeId: string) => {
    const state = get()
    const recipe = getRecipeById(recipeId)
    
    if (!recipe) return false
    if (state.isCrafting) return false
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
          remainingNeeded -= remainingNeeded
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
    
    const craftTime = get().calculateCraftTime(recipeId)
    const successRate = get().calculateSuccessRate(recipeId)
    
    set({
      currentProgress: {
        recipeId,
        status: ForgingStatus.Forging,
        startTime: Date.now(),
        duration: craftTime * 1000,
        progress: 0,
        temperature: 1000,
        stability: 0.8,
        successRate
      },
      isCrafting: true,
      craftingComplete: false
    })
    
    return true
  },
  
  // 取消锻造
  cancelForging: () => {
    set({ 
      currentProgress: null,
      isCrafting: false,
      craftingComplete: false
    })
  },

  // 开始制作（别名）
  startCrafting: (recipeId: string) => {
    return get().startForging(recipeId)
  },

  // 取消制作（别名）
  cancelCrafting: () => {
    get().cancelForging()
  },
  
  // 更新锻造进度
  updateForgingProgress: () => {
    const state = get()
    if (!state.currentProgress || state.currentProgress.status !== ForgingStatus.Forging) return
    
    const elapsed = Date.now() - state.currentProgress.startTime
    const progress = Math.min(elapsed / state.currentProgress.duration, 1)
    
    if (progress >= 1) {
      set({
        currentProgress: {
          ...state.currentProgress,
          status: ForgingStatus.Completed,
          progress: 1
        },
        isCrafting: false,
        craftingComplete: true
      })
    } else {
      set({
        currentProgress: {
          ...state.currentProgress,
          progress
        }
      })
    }
  },
  
  // 收集锻造结果
  collectResult: () => {
    const state = get()
    if (!state.currentProgress || state.currentProgress.status !== ForgingStatus.Completed) {
      return null
    }
    
    const recipe = getRecipeById(state.currentProgress.recipeId)
    if (!recipe) return null
    
    // 判断成功失败
    const success = Math.random() < state.currentProgress.successRate
    
    let result: ForgingResult
    
    if (success) {
      // 成功 - 计算品质
      const qualityChances = get().calculateQualityChance(recipe.id)
      const rand = Math.random()
      let quality = ForgingQuality.Common
      let cumulative = 0
      
      for (const [q, chance] of Object.entries(qualityChances)) {
        cumulative += chance
        if (rand < cumulative) {
          quality = q as ForgingQuality
          break
        }
      }
      
      // 添加装备到库存
      const gameStore = useGameStore.getState()
      const warehouseResult = gameStore.addItemToWarehouse('equipment', recipe.resultItemId, 1)
      if (!warehouseResult.success) {
        get().addEquipment(recipe.resultItemId, 1)
      }
      
      result = {
          success: true,
          itemId: recipe.resultItemId,
          itemName: recipe.name,
          quality,
          experience: recipe.experience,
          message: `成功锻造了${recipe.name}！`
        }
    } else {
      result = {
          success: false,
          experience: Math.floor(recipe.experience * 0.3),
          message: `锻造${recipe.name}失败了...`
        }
    }
    
    // 添加经验
    get().addExperience(result.experience)
    
    // 如果锻造成功，触发成就检查
    if (success) {
      // 触发成就检查
      import('./achievementStore').then(({ useAchievementStore }) => {
        const achievementStore = useAchievementStore.getState()
        
        // 更新制作相关成就进度
        achievementStore.updateAchievementProgress('craft_item_1', 1) // 制作1个物品
        achievementStore.updateAchievementProgress('craft_item_10', 1) // 制作10个物品
        achievementStore.updateAchievementProgress('craft_item_100', 1) // 制作100个物品
        
        // 根据品质更新特定成就
        if (result.quality === ForgingQuality.Rare) {
          achievementStore.updateAchievementProgress('craft_rare_item', 1)
        }
        if (result.quality === ForgingQuality.Epic) {
          achievementStore.updateAchievementProgress('craft_epic_item', 1)
        }
        if (result.quality === ForgingQuality.Legendary) {
          achievementStore.updateAchievementProgress('craft_legendary_item', 1)
        }
      })
    }
    
    // 清除进度
    set({ 
      currentProgress: null,
      isCrafting: false,
      craftingComplete: true
    })
    
    return result
  },
  
  // 添加锻造经验
  addExperience: (amount: number) => {
    const state = get()
    const newExp = state.smithLevel.experience + amount
    
    set({
      smithLevel: {
        ...state.smithLevel,
        experience: newExp
      }
    })
    
    get().checkLevelUp()
  },
  
  // 检查升级
  checkLevelUp: () => {
    const state = get()
    const { level, experience, maxExperience } = state.smithLevel
    
    if (experience >= maxExperience) {
      const newLevel = level + 1
      const newMaxExp = Math.floor(maxExperience * 1.5)
      
      set({
        smithLevel: {
          level: newLevel,
          experience: experience - maxExperience,
          maxExperience: newMaxExp,
          successRateBonus: newLevel * 0.02,
          craftTimeReduction: Math.min(newLevel * 0.01, 0.5),
          qualityBonus: newLevel * 0.01
        }
      })
      
      return true
    }
    
    return false
  },
  
  // 升级锻造炉
  upgradeForge: () => {
    const state = get()
    const nextLevel = state.forgeLevel + 1
    const forgeConfig = furnaceLevelConfigs[nextLevel]
    
    if (!forgeConfig) return false
    if (state.smithLevel.level < forgeConfig.level) return false
    
    set({ forgeLevel: nextLevel })
    return true
  },
  
  // 升级熔炉（别名）
  upgradeFurnace: () => {
    return get().upgradeForge()
  },

  // 获取材料数量
  getMaterialById: (materialId: string) => {
    const state = get()
    return state.materials[materialId] || 0
  },

  // 获取材料信息
  getMaterialInfo: (materialId: string) => {
    return baseForgingMaterials.find(material => material.id === materialId)
  },

  // 获取锻造炉信息
  getForgeInfo: () => {
    const state = get()
    return furnaceLevelConfigs[state.forgeLevel] || furnaceLevelConfigs[1]
  },
  
  // 切换自动模式
  toggleAutoMode: () => {
    const state = get()
    set({ autoMode: !state.autoMode })
  },
  
  // 处理自动锻造
  processAutoMode: () => {
    const state = get()
    if (!state.autoMode || !state.selectedRecipe) return
    if (state.isCrafting) return
    
    if (state.craftingComplete) {
      get().collectResult()
    }
    
    if (get().checkMaterialsForRecipe(state.selectedRecipe)) {
      get().startForging(state.selectedRecipe)
    }
  },
  
  // 计算成功率
  calculateSuccessRate: (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return 0
    
    const state = get()
    const forgeInfo = get().getForgeInfo()
    
    let successRate = recipe.baseSuccessRate
    successRate += state.smithLevel.successRateBonus
    successRate += forgeInfo.successRateBonus
    
    // 火焰等级对成功率的影响
    try {
      const fireStore = useFireStore.getState()
      const forgingBonus = fireStore.getForgingBonus()
      successRate += forgingBonus * 0.015 // 每点火焰加成提供1.5%成功率
    } catch (error) {
      // 如果火焰系统未加载，忽略加成
    }
    
    return Math.min(successRate, 0.95)
  },
  
  // 计算锻造时间
  calculateCraftTime: (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) return 0
    
    const state = get()
    const forgeInfo = get().getForgeInfo()
    
    let craftTime = recipe.craftTime
    craftTime *= (1 - state.smithLevel.craftTimeReduction)
    craftTime *= (1 - forgeInfo.speedBonus)
    
    // 火焰等级对锻造时间的影响
    try {
      const fireStore = useFireStore.getState()
      const forgingBonus = fireStore.getForgingBonus()
      const timeReduction = Math.min(forgingBonus * 0.008, 0.4) // 每点火焰加成减少0.8%时间，最多40%
      craftTime *= (1 - timeReduction)
    } catch (error) {
      // 如果火焰系统未加载，忽略加成
    }
    
    return Math.max(craftTime, 10)
  },
  
  // 计算品质概率
  calculateQualityChance: (recipeId: string) => {
    const recipe = getRecipeById(recipeId)
    if (!recipe) {
      return {
        [ForgingQuality.Common]: 1,
        [ForgingQuality.Uncommon]: 0,
        [ForgingQuality.Rare]: 0,
        [ForgingQuality.Epic]: 0,
        [ForgingQuality.Legendary]: 0,
        [ForgingQuality.Mythical]: 0
      }
    }
    
    const state = get()
    const forgeInfo = get().getForgeInfo()
    
    let totalBonus = state.smithLevel.qualityBonus + forgeInfo.qualityBonus
    
    // 火焰等级对品质的影响
    try {
      const fireStore = useFireStore.getState()
      const forgingBonus = fireStore.getForgingBonus()
      totalBonus += forgingBonus * 0.003 // 每点火焰加成提供0.3%品质加成
    } catch (error) {
      // 如果火焰系统未加载，忽略加成
    }
    
    const baseChances = {
      [ForgingQuality.Common]: 0.65,
      [ForgingQuality.Uncommon]: 0.25,
      [ForgingQuality.Rare]: 0.08,
      [ForgingQuality.Epic]: 0.015,
      [ForgingQuality.Legendary]: 0.004,
      [ForgingQuality.Mythical]: 0.001
    }
    
    const adjustedChances = { ...baseChances }
    adjustedChances[ForgingQuality.Common] -= totalBonus
    adjustedChances[ForgingQuality.Uncommon] += totalBonus * 0.4
    adjustedChances[ForgingQuality.Rare] += totalBonus * 0.3
    adjustedChances[ForgingQuality.Epic] += totalBonus * 0.2
    adjustedChances[ForgingQuality.Legendary] += totalBonus * 0.08
    adjustedChances[ForgingQuality.Mythical] += totalBonus * 0.02
    
    Object.keys(adjustedChances).forEach(quality => {
      const qualityKey = quality as keyof typeof adjustedChances
      adjustedChances[qualityKey] = Math.max(0, adjustedChances[qualityKey])
    })
    
    return adjustedChances
  },
  
  // 获取锻造师等级
  getSmithLevel: () => {
    const state = get()
    return state.smithLevel
  },
  
  // 初始化配方
  initializeRecipes: () => {
    set({
      knownRecipes: ['recipe_iron_sword'] // 默认知道基础铁剑配方
    })
  }
}))

// 自动更新锻造进度的定时器
setInterval(() => {
  const store = useForgingStore.getState()
  if (store.isCrafting) {
    store.updateForgingProgress()
  }
  if (store.autoMode) {
    store.processAutoMode()
  }
}, 1000)