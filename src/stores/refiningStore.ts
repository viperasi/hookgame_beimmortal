// 炼器系统状态管理

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  RefiningMaterial,
  Recipe,
  Furnace,
  RefiningProcess,
  Artifact,
  ArtifactQuality
} from '../types/refining';
import {
  REFINING_MATERIALS,
  BASIC_RECIPES,
  FURNACES,
  ENHANCEMENT_EFFECTS
} from '../data/refiningData';
import { useGameStore } from '../store/gameStore';
import { useForgingStore } from '../store/forgingStore';
import { useMiningStore } from '../store/miningStore';

interface RefiningState {
  // 基础数据
  materials: RefiningMaterial[];
  recipes: Recipe[];
  furnaces: Furnace[];
  artifacts: Artifact[];
  
  // 当前状态
  currentFurnace: string | null;
  currentRecipe: string | null;
  currentProcess: RefiningProcess | null;
  
  // 玩家数据
  playerLevel: number;
  skillPoints: number;
  experience: number;
  
  // 材料库存
  materialInventory: Record<string, number>;
  
  // 界面状态
  selectedTab: 'craft' | 'research' | 'furnace' | 'inventory';
  showRecipeDetails: boolean;
  selectedRecipeId: string | null;
  
  // 操作方法
  initializeData: () => void;
  
  // 炼器炉操作
  selectFurnace: (furnaceId: string) => void;
  upgradeFurnace: (furnaceId: string) => boolean;
  setFurnaceTemperature: (furnaceId: string, temperature: number) => void;
  
  // 配方操作
  selectRecipe: (recipeId: string) => void;
  researchRecipe: (recipeId: string) => boolean;
  canCraftRecipe: (recipeId: string) => boolean;
  
  // 炼制操作
  startRefining: (recipeId: string, furnaceId: string, materials: { materialId: string; quantity: number }[]) => boolean;
  updateRefiningProgress: () => void;
  completeRefining: () => Artifact | null;
  cancelRefining: () => void;
  
  // 材料操作
  addMaterial: (materialId: string, quantity: number) => void;
  removeMaterial: (materialId: string, quantity: number) => boolean;
  getMaterialCount: (materialId: string) => number;
  
  // 法器操作
  addArtifact: (artifact: Artifact) => void;
  removeArtifact: (artifactId: string) => void;
  enhanceArtifact: (artifactId: string, enhancementId: string) => boolean;
  
  // 界面操作
  setSelectedTab: (tab: 'craft' | 'research' | 'furnace' | 'inventory') => void;
  setShowRecipeDetails: (show: boolean) => void;
  setSelectedRecipeId: (recipeId: string | null) => void;
  
  // 经验和等级
  addExperience: (amount: number) => void;
  levelUp: () => boolean;
  spendSkillPoints: (amount: number) => boolean;
  
  // 工具方法
  calculateSuccessRate: (recipeId: string, furnaceId: string) => number;
  calculateCraftTime: (recipeId: string, furnaceId: string) => number;
  calculateQualityRange: (recipeId: string, furnaceId: string) => { min: ArtifactQuality; max: ArtifactQuality };
  getAvailableRecipes: () => Recipe[];
  getResearchableRecipes: () => Recipe[];
  
  // 系统集成方法
  convertArtifactToForgingMaterial: (artifactId: string) => boolean;
  shareArtifactWithForging: (artifactId: string) => boolean;
  getMiningMaterials: () => { id: string; quantity: number }[];
  requestMiningMaterials: (materialId: string, quantity: number) => boolean;
}

export const useRefiningStore = create<RefiningState>()(persist(
  (set, get) => ({
    // 初始状态
    materials: [],
    recipes: [],
    furnaces: [],
    artifacts: [],
    
    currentFurnace: null,
    currentRecipe: null,
    currentProcess: null,
    
    playerLevel: 1,
    skillPoints: 0,
    experience: 0,
    
    materialInventory: {},
    
    selectedTab: 'craft',
    showRecipeDetails: false,
    selectedRecipeId: null,
    
    // 初始化数据
    initializeData: () => {
      set({
        materials: [...REFINING_MATERIALS],
        recipes: [...BASIC_RECIPES],
        furnaces: [...FURNACES],
        materialInventory: {
          'iron_ore': 10,
          'spirit_powder': 5,
          'mana_crystal': 2
        }
      });
    },
    
    // 炼器炉操作
    selectFurnace: (furnaceId: string) => {
      set({ currentFurnace: furnaceId });
    },
    
    upgradeFurnace: (furnaceId: string) => {
      const state = get();
      const furnace = state.furnaces.find(f => f.id === furnaceId);
      if (!furnace || furnace.level >= furnace.maxLevel) return false;
      
      const requirements = furnace.upgradeRequirements;
      let canUpgrade = true;
      
      for (const req of requirements) {
        if (state.materialInventory[req.materialId] < req.quantity) {
          canUpgrade = false;
          break;
        }
      }
      
      if (!canUpgrade) return false;
      
      // 执行升级
      set(state => {
        const newFurnaces = state.furnaces.map(f => {
          if (f.id === furnaceId) {
            return {
              ...f,
              level: f.level + 1,
              maxTemperature: f.maxTemperature + 100,
              temperatureStability: Math.min(f.temperatureStability + 0.02, 1.0),
              successRateBonus: f.successRateBonus + 0.02,
              qualityBonus: f.qualityBonus + 0.01,
              speedBonus: f.speedBonus + 0.05
            };
          }
          return f;
        });
        
        const newInventory = { ...state.materialInventory };
        for (const req of requirements) {
          newInventory[req.materialId] -= req.quantity;
        }
        
        return {
          furnaces: newFurnaces,
          materialInventory: newInventory
        };
      });
      
      return true;
    },
    
    setFurnaceTemperature: (furnaceId: string, temperature: number) => {
      set(state => ({
        furnaces: state.furnaces.map(f => 
          f.id === furnaceId 
            ? { ...f, currentTemperature: Math.min(temperature, f.maxTemperature) }
            : f
        )
      }));
    },
    
    // 配方操作
    selectRecipe: (recipeId: string) => {
      set({ currentRecipe: recipeId, selectedRecipeId: recipeId });
    },
    
    researchRecipe: (recipeId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      if (!recipe || recipe.learned) return false;
      
      // 检查前置条件
      for (const prereq of recipe.prerequisites) {
        const prereqRecipe = state.recipes.find(r => r.id === prereq);
        if (!prereqRecipe || !prereqRecipe.learned) return false;
      }
      
      if (state.skillPoints < recipe.researchCost.skillPoints) return false;
      
      // 检查材料
      for (const material of recipe.researchCost.materials) {
        if (state.materialInventory[material.materialId] < material.quantity) {
          return false;
        }
      }
      
      // 执行研究
      set(state => {
        const newRecipes = state.recipes.map(r => 
          r.id === recipeId 
            ? { ...r, learned: true, researchProgress: 1.0 }
            : r
        );
        
        const newInventory = { ...state.materialInventory };
        for (const material of recipe.researchCost.materials) {
          newInventory[material.materialId] -= material.quantity;
        }
        
        return {
          recipes: newRecipes,
          materialInventory: newInventory,
          skillPoints: state.skillPoints - recipe.researchCost.skillPoints
        };
      });
      
      return true;
    },
    
    canCraftRecipe: (recipeId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      if (!recipe || !recipe.learned) return false;
      
      // 检查等级
      if (state.playerLevel < recipe.unlockLevel) return false;
      
      // 检查材料
      for (const material of recipe.materials) {
        if (!material.optional && state.materialInventory[material.materialId] < material.quantity) {
          return false;
        }
      }
      
      return true;
    },
    
    // 炼制操作
    startRefining: (recipeId: string, furnaceId: string, materials: { materialId: string; quantity: number }[]) => {
      const state = get();
      
      // 检查是否已有进行中的炼制
      if (state.currentProcess) return false;
      
      const recipe = state.recipes.find(r => r.id === recipeId);
      const furnace = state.furnaces.find(f => f.id === furnaceId);
      
      if (!recipe || !furnace || !state.canCraftRecipe(recipeId)) return false;
      
      // 检查材料
      for (const material of materials) {
        if (state.materialInventory[material.materialId] < material.quantity) {
          return false;
        }
      }
      
      // 计算炼制参数
      const successRate = state.calculateSuccessRate(recipeId, furnaceId);
      const craftTime = state.calculateCraftTime(recipeId, furnaceId);
      
      // 创建炼制进程
      const process: RefiningProcess = {
        id: `process_${Date.now()}`,
        recipeId,
        furnaceId,
        materials,
        startTime: Date.now(),
        duration: craftTime,
        progress: 0,
        status: 'in_progress',
        successRate,
        temperature: furnace.currentTemperature,
        qualityModifier: 1.0
      };
      
      // 扣除材料
      set(state => {
        const newInventory = { ...state.materialInventory };
        for (const material of materials) {
          newInventory[material.materialId] -= material.quantity;
        }
        
        return {
          currentProcess: process,
          materialInventory: newInventory,
          furnaces: state.furnaces.map(f => 
            f.id === furnaceId ? { ...f, isActive: true } : f
          )
        };
      });
      
      return true;
    },
    
    updateRefiningProgress: () => {
      const state = get();
      if (!state.currentProcess || state.currentProcess.status !== 'in_progress') return;
      
      const elapsed = Date.now() - state.currentProcess.startTime;
      const progress = Math.min(elapsed / state.currentProcess.duration, 1.0);
      
      set(state => ({
        currentProcess: state.currentProcess ? {
          ...state.currentProcess,
          progress
        } : null
      }));
      
      // 如果完成，自动结束炼制
      if (progress >= 1.0) {
        get().completeRefining();
      }
    },
    
    completeRefining: () => {
      const state = get();
      if (!state.currentProcess) return null;
      
      const recipe = state.recipes.find(r => r.id === state.currentProcess!.recipeId);
      const furnace = state.furnaces.find(f => f.id === state.currentProcess!.furnaceId);
      
      if (!recipe || !furnace) return null;
      
      // 判断成功率
      const success = Math.random() < state.currentProcess.successRate;
      
      let artifact: Artifact | null = null;
      
      if (success) {
        // 计算品质
        const qualityRange = state.calculateQualityRange(recipe.id, furnace.id);
        const qualityRoll = Math.random();
        let quality: ArtifactQuality;
        
        if (qualityRoll < 0.1) quality = qualityRange.max;
        else if (qualityRoll < 0.3) quality = Math.max(qualityRange.min, qualityRange.max - 1) as ArtifactQuality;
        else quality = qualityRange.min;
        
        // 计算属性
        const attributes = recipe.baseAttributes.map(attr => {
          const range = attr.max - attr.min;
          const qualityMultiplier = 1 + (quality - 1) * 0.2;
          const value = Math.floor((attr.min + Math.random() * range) * qualityMultiplier);
          
          return {
            type: attr.type,
            value,
            percentage: attr.percentage || false
          };
        });
        
        // 创建法器
        artifact = {
          id: `artifact_${Date.now()}`,
          name: recipe.name,
          description: recipe.description,
          type: recipe.type,
          quality,
          level: recipe.level,
          attributes,
          enhancements: [],
          durability: 100,
          maxDurability: 100,
          value: recipe.level * 100 * quality,
          craftedBy: 'player',
          craftedAt: Date.now()
        };
        
        // 添加法器到仓库
        const { addItemToWarehouse } = useGameStore.getState();
        const warehouseResult = addItemToWarehouse('equipment', artifact.id, 1);
        
        if (warehouseResult.success) {
          // 添加法器到本地库存（用于界面显示）
          get().addArtifact(artifact);
        }
        
        // 获得经验
        const expGain = recipe.level * 10 + quality * 5;
        get().addExperience(expGain);
      }
      
      // 清理炼制状态
      set(state => ({
        currentProcess: null,
        furnaces: state.furnaces.map(f => 
          f.id === state.currentProcess!.furnaceId 
            ? { ...f, isActive: false, currentTemperature: 20 }
            : f
        )
      }));
      
      return artifact;
    },
    
    cancelRefining: () => {
      const state = get();
      if (!state.currentProcess) return;
      
      // 返还部分材料（根据进度）
      const returnRate = Math.max(0, 1 - state.currentProcess.progress);
      
      set(state => {
        const newInventory = { ...state.materialInventory };
        
        if (state.currentProcess) {
          for (const material of state.currentProcess.materials) {
            const returnAmount = Math.floor(material.quantity * returnRate);
            newInventory[material.materialId] = (newInventory[material.materialId] || 0) + returnAmount;
          }
        }
        
        return {
          currentProcess: null,
          materialInventory: newInventory,
          furnaces: state.furnaces.map(f => 
            f.id === state.currentProcess!.furnaceId 
              ? { ...f, isActive: false, currentTemperature: 20 }
              : f
          )
        };
      });
    },
    
    // 材料操作
    addMaterial: (materialId: string, quantity: number) => {
      set(state => ({
        materialInventory: {
          ...state.materialInventory,
          [materialId]: (state.materialInventory[materialId] || 0) + quantity
        }
      }));
    },
    
    removeMaterial: (materialId: string, quantity: number) => {
      const state = get();
      const currentAmount = state.materialInventory[materialId] || 0;
      
      if (currentAmount < quantity) return false;
      
      set(state => ({
        materialInventory: {
          ...state.materialInventory,
          [materialId]: currentAmount - quantity
        }
      }));
      
      return true;
    },
    
    getMaterialCount: (materialId: string) => {
      return get().materialInventory[materialId] || 0;
    },
    
    // 法器操作
    addArtifact: (artifact: Artifact) => {
      set(state => ({
        artifacts: [...state.artifacts, artifact]
      }));
    },
    
    removeArtifact: (artifactId: string) => {
      set(state => ({
        artifacts: state.artifacts.filter(a => a.id !== artifactId)
      }));
    },
    
    enhanceArtifact: (artifactId: string, enhancementId: string) => {
      const state = get();
      const artifact = state.artifacts.find(a => a.id === artifactId);
      const enhancement = ENHANCEMENT_EFFECTS[enhancementId];
      
      if (!artifact || !enhancement) return false;
      
      // 检查是否已有此强化
      const existingEnhancement = artifact.enhancements.find(e => e.id === enhancementId);
      if (existingEnhancement && existingEnhancement.level >= enhancement.maxLevel) {
        return false;
      }
      
      set(state => ({
        artifacts: state.artifacts.map(a => {
          if (a.id === artifactId) {
            const newEnhancements = [...a.enhancements];
            const existingIndex = newEnhancements.findIndex(e => e.id === enhancementId);
            
            if (existingIndex >= 0) {
              newEnhancements[existingIndex] = {
                ...newEnhancements[existingIndex],
                level: newEnhancements[existingIndex].level + 1
              };
            } else {
              newEnhancements.push({
                id: enhancementId,
                name: enhancement.name,
                level: 1,
                maxLevel: enhancement.maxLevel
              });
            }
            
            return { ...a, enhancements: newEnhancements };
          }
          return a;
        })
      }));
      
      return true;
    },
    
    // 界面操作
    setSelectedTab: (tab: 'craft' | 'research' | 'furnace' | 'inventory') => {
      set({ selectedTab: tab });
    },
    
    setShowRecipeDetails: (show: boolean) => {
      set({ showRecipeDetails: show });
    },
    
    setSelectedRecipeId: (recipeId: string | null) => {
      set({ selectedRecipeId: recipeId });
    },
    
    // 经验和等级
    addExperience: (amount: number) => {
      set(state => {
        const newExp = state.experience + amount;
        const newLevel = Math.floor(newExp / 100) + 1;
        const levelUps = newLevel - state.playerLevel;
        
        return {
          experience: newExp,
          playerLevel: newLevel,
          skillPoints: state.skillPoints + levelUps * 2
        };
      });
    },
    
    levelUp: () => {
      const state = get();
      const requiredExp = state.playerLevel * 100;
      
      if (state.experience >= requiredExp) {
        set(state => ({
          playerLevel: state.playerLevel + 1,
          skillPoints: state.skillPoints + 2,
          experience: state.experience - requiredExp
        }));
        return true;
      }
      
      return false;
    },
    
    spendSkillPoints: (amount: number) => {
      const state = get();
      if (state.skillPoints < amount) return false;
      
      set(state => ({
        skillPoints: state.skillPoints - amount
      }));
      
      return true;
    },
    
    // 工具方法
    calculateSuccessRate: (recipeId: string, furnaceId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      const furnace = state.furnaces.find(f => f.id === furnaceId);
      
      if (!recipe || !furnace) return 0;
      
      let successRate = recipe.baseSuccessRate;
      successRate += furnace.successRateBonus;
      
      // 等级加成
      const levelBonus = Math.max(0, (state.playerLevel - recipe.level) * 0.02);
      successRate += levelBonus;
      
      // 温度影响
      const optimalTemp = recipe.level * 200;
      const tempDiff = Math.abs(furnace.currentTemperature - optimalTemp);
      const tempPenalty = Math.min(tempDiff / optimalTemp * 0.2, 0.3);
      successRate -= tempPenalty;
      
      return Math.max(0.1, Math.min(0.95, successRate));
    },
    
    calculateCraftTime: (recipeId: string, furnaceId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      const furnace = state.furnaces.find(f => f.id === furnaceId);
      
      if (!recipe || !furnace) return 0;
      
      let craftTime = recipe.baseTime;
      craftTime *= (1 - furnace.speedBonus);
      
      // 等级加成
      const levelBonus = Math.max(0, (state.playerLevel - recipe.level) * 0.05);
      craftTime *= (1 - levelBonus);
      
      return Math.max(craftTime * 0.3, craftTime);
    },
    
    calculateQualityRange: (recipeId: string, furnaceId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      const furnace = state.furnaces.find(f => f.id === furnaceId);
      
      if (!recipe || !furnace) {
        return { min: ArtifactQuality.COMMON, max: ArtifactQuality.COMMON };
      }
      
      const minQuality = recipe.qualityRange.min;
      let maxQuality = recipe.qualityRange.max;
      
      // 炼器炉品质加成
      const qualityBonus = Math.floor(furnace.qualityBonus * 10);
      maxQuality = Math.min(ArtifactQuality.MYTHIC, maxQuality + qualityBonus);
      
      return { min: minQuality, max: maxQuality };
    },
    
    getAvailableRecipes: () => {
      const state = get();
      return state.recipes.filter(recipe => 
        recipe.learned && 
        state.playerLevel >= recipe.unlockLevel &&
        state.canCraftRecipe(recipe.id)
      );
    },
    
    getResearchableRecipes: () => {
      const state = get();
      return state.recipes.filter(recipe => {
        if (recipe.learned) return false;
        
        // 检查前置条件
        for (const prereq of recipe.prerequisites) {
          const prereqRecipe = state.recipes.find(r => r.id === prereq);
          if (!prereqRecipe || !prereqRecipe.learned) return false;
        }
        
        return true;
      });
    },
    
    // 系统集成方法
    convertArtifactToForgingMaterial: (artifactId: string) => {
      const state = get();
      const artifact = state.artifacts.find(a => a.id === artifactId);
      if (!artifact) return false;
      
      // 将法器转换为锻造材料
      const { addMaterial } = useForgingStore.getState();
      
      // 根据法器品质和类型确定材料类型和数量
      const materialType = artifact.type === 'weapon' ? 'refined_metal' : 'spirit_essence';
      const quantity = artifact.quality * 2; // 品质越高，材料越多
      
      addMaterial(materialType, quantity);
      
      // 从炼器系统中移除法器
      get().removeArtifact(artifactId);
      
      return true;
    },
    
    shareArtifactWithForging: (artifactId: string) => {
       const state = get();
       const artifact = state.artifacts.find(a => a.id === artifactId);
       if (!artifact) return false;
       
       // 将法器信息共享给锻造系统，但不移除
       const { addEquipment } = useForgingStore.getState();
       addEquipment(artifact.id, 1);
       
       return true;
     },
     
     getMiningMaterials: () => {
       const miningState = useMiningStore.getState().state;
       const materials: { id: string; quantity: number }[] = [];
       
       // 从采矿系统获取可用的矿物材料
       Object.entries(miningState.totalMinerals).forEach(([mineralId, quantity]) => {
         if (quantity > 0) {
           materials.push({ id: mineralId, quantity });
         }
       });
       
       return materials;
     },
     
     requestMiningMaterials: (materialId: string, quantity: number) => {
       const miningState = useMiningStore.getState().state;
       const availableQuantity = miningState.totalMinerals[materialId] || 0;
       
       if (availableQuantity < quantity) {
         return false;
       }
       
       // 从采矿系统中扣除材料，添加到炼器系统
       const success = get().addMaterial(materialId, quantity);
       if (success) {
         // 这里应该调用采矿系统的方法来扣除材料
         // 由于采矿系统可能没有直接的扣除方法，我们先简化处理
         console.log(`从采矿系统请求材料: ${materialId} x${quantity}`);
         return true;
       }
       
       return false;
     }
  }),
  {
    name: 'refining-store',
    partialize: (state) => ({
      playerLevel: state.playerLevel,
      skillPoints: state.skillPoints,
      experience: state.experience,
      materialInventory: state.materialInventory,
      artifacts: state.artifacts,
      recipes: state.recipes.map(r => ({
        ...r,
        learned: r.learned,
        researchProgress: r.researchProgress
      })),
      furnaces: state.furnaces.map(f => ({
        ...f,
        level: f.level,
        condition: f.condition
      }))
    })
  }
));

// 初始化数据的 Hook
export const useInitializeRefining = () => {
  const initializeData = useRefiningStore(state => state.initializeData);
  const materials = useRefiningStore(state => state.materials);
  
  // 如果数据为空，则初始化
  if (materials.length === 0) {
    initializeData();
  }
};