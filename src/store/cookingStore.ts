import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CookingState,
  CookingSession,
  Ingredient,
  Recipe,
  CookingTool,
  CookingSkill,
  IngredientInventory,
  FoodInventory,
  FoodItem,
  CookingStats
} from '../types/cooking';
import {
  ingredients,
  recipes,
  cookingTools,
  cookingSkills,
  defaultCookingStats
} from '../data/cookingData';
import { useGameStore } from './gameStore';
import { useFishingStore } from './fishingStore';
import { usePlantingStore } from './plantingStore';

interface CookingStore extends CookingState {
  // 初始化方法
  initializeCooking: () => void;
  
  // 数据更新方法
  updateIngredients: (newIngredients: Ingredient[]) => void;
  updateRecipes: (newRecipes: Recipe[]) => void;
  updateTools: (newTools: CookingTool[]) => void;
  updateSkills: (newSkills: CookingSkill[]) => void;
  
  // 库存管理方法
  updateIngredientInventory: (ingredientId: string, quantity: number, freshness?: number) => void;
  updateFoodInventory: (foodId: string, quantity: number, quality?: number) => void;
  
  // 工具管理方法
  useTool: (toolId: string, durabilityLoss: number) => void;
  
  // 技能经验方法
  gainExperience: (skillId: string, amount: number) => void;
  
  // 统计更新方法
  updateStats: (updates: Partial<CookingStats>) => void;
}

export const useCookingStore = create<CookingStore>()(persist(
  (set, get) => ({
    // 基础状态
    currentRecipe: null,
    selectedTool: null,
    cookingSession: null,
    isCooking: false,
    cookingProgress: 0,
    heatLevel: 0,
    
    // 数据状态
    ingredients: [...ingredients],
    recipes: [...recipes],
    cookingTools: [...cookingTools],
    skills: [...cookingSkills],
    ingredientInventory: [],
    foodInventory: [],
    cookingStats: { ...defaultCookingStats },
    
    // 初始化方法
    initializeCooking: () => {
      const state = get();
      
      // 初始化基础食材库存
      const initialInventory: IngredientInventory[] = [
        {
          id: 'inv_fish_carp',
          ingredientId: 'fish_carp',
          quantity: 3,
          averageFreshness: 100,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'inv_cabbage',
          ingredientId: 'cabbage',
          quantity: 5,
          averageFreshness: 100,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'inv_carrot',
          ingredientId: 'carrot',
          quantity: 4,
          averageFreshness: 100,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'inv_salt',
          ingredientId: 'salt',
          quantity: 10,
          averageFreshness: 100,
          lastUpdated: new Date().toISOString()
        },
        {
          id: 'inv_ginger',
          ingredientId: 'ginger',
          quantity: 6,
          averageFreshness: 100,
          lastUpdated: new Date().toISOString()
        }
      ];
      
      set({
        ingredientInventory: state.ingredientInventory.length === 0 ? initialInventory : state.ingredientInventory
      });
    },
    
    // 操作方法
    selectRecipe: (recipeId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      if (recipe && recipe.isUnlocked) {
        set({ currentRecipe: recipeId });
      }
    },
    
    selectTool: (toolId: string) => {
      const state = get();
      const tool = state.cookingTools.find(t => t.id === toolId);
      if (tool && tool.durability > 0) {
        set({ selectedTool: toolId });
      }
    },
    
    startCooking: () => {
      const state = get();
      if (!state.currentRecipe || !state.selectedTool || state.isCooking) {
        return;
      }
      
      const recipe = state.recipes.find(r => r.id === state.currentRecipe);
      if (!recipe || !state.canMakeRecipe(recipe.id)) {
        return;
      }
      
      // 创建烹饪会话
      const session: CookingSession = {
        id: `session_${Date.now()}`,
        recipeId: state.currentRecipe,
        toolId: state.selectedTool,
        heatLevel: 3, // 默认中火
        successRate: state.calculateSuccessRate(),
        status: 'preparing',
        startTime: new Date().toISOString(),
        progress: 0,
        currentStep: 0
      };
      
      // 消耗食材
      recipe.ingredients.forEach(ingredient => {
        state.removeIngredient(ingredient.id, ingredient.quantity);
      });
      
      set({
        cookingSession: session,
        isCooking: true,
        cookingProgress: 0,
        heatLevel: 3
      });
      
      // 模拟烹饪过程
      const totalTime = state.calculateCookingTime();
      const interval = setInterval(() => {
        const currentState = get();
        if (!currentState.isCooking || !currentState.cookingSession) {
          clearInterval(interval);
          return;
        }
        
        const newProgress = Math.min(currentState.cookingProgress + (100 / (totalTime / 1000)), 100);
        set({ cookingProgress: newProgress });
        
        if (newProgress >= 100) {
          clearInterval(interval);
          currentState.completeCooking();
        }
      }, 1000);
    },
    
    adjustHeat: (level: number) => {
      const state = get();
      if (state.isCooking && level >= 0 && level <= 5) {
        set({ heatLevel: level });
        
        // 更新烹饪会话
        if (state.cookingSession) {
          set({
            cookingSession: {
              ...state.cookingSession,
              heatLevel: level
            }
          });
        }
      }
    },
    
    completeCooking: () => {
      const state = get();
      if (!state.cookingSession || !state.currentRecipe) {
        return;
      }
      
      const recipe = state.recipes.find(r => r.id === state.currentRecipe);
      if (!recipe) {
        return;
      }
      
      // 计算成功率和品质
      const successRate = state.calculateSuccessRate();
      const isSuccess = Math.random() < (successRate / 100);
      
      if (isSuccess) {
        // 创建食物
        const quality = state.calculateQualityBonus();
        const food: FoodItem = {
          id: `food_${Date.now()}`,
          recipeId: recipe.id,
          name: recipe.name,
          quality: Math.min(100, quality),
          nutritionValue: recipe.effects.reduce((sum, effect) => sum + effect.value, 0),
          effects: recipe.effects.map(effect => ({
            ...effect,
            value: Math.floor(effect.value * (1 + quality / 100))
          })),
          createdDate: new Date().toISOString(),
          duration: recipe.effects[0]?.duration || 60,
          icon: recipe.icon
        };
        
        // 添加到食物库存
        state.updateFoodInventory(food.id, 1, food.quality);
        
        // 更新统计
        state.updateStats({
          successfulCooks: state.cookingStats.successfulCooks + 1,
          totalFoodsMade: state.cookingStats.totalFoodsMade + 1,
          highestQualityFood: Math.max(state.cookingStats.highestQualityFood, food.quality)
        });
        
        // 获得技能经验
        recipe.requiredSkills.forEach(skillId => {
          state.gainExperience(skillId, 10 + Math.floor(recipe.difficulty * 5));
        });
      } else {
        // 烹饪失败
        state.updateStats({
          failedCooks: state.cookingStats.failedCooks + 1
        });
      }
      
      // 消耗工具耐久度
      if (state.selectedTool) {
        state.useTool(state.selectedTool, 5 + recipe.difficulty);
      }
      
      // 重置状态
      set({
        cookingSession: null,
        isCooking: false,
        cookingProgress: 0,
        currentRecipe: null,
        selectedTool: null,
        heatLevel: 0
      });
    },
    
    cancelCooking: () => {
      set({
        cookingSession: null,
        isCooking: false,
        cookingProgress: 0,
        heatLevel: 0
      });
    },
    
    consumeFood: (foodId: string) => {
      const state = get();
      const foodInventory = state.foodInventory.find(f => f.foodId === foodId);
      if (foodInventory && foodInventory.quantity > 0) {
        state.updateFoodInventory(foodId, -1);
        
        // 这里可以触发角色属性加成
        // 需要与角色属性系统集成
      }
    },
    
    repairTool: (toolId: string) => {
      const state = get();
      const tools = state.cookingTools.map(tool => {
        if (tool.id === toolId) {
          return {
            ...tool,
            durability: tool.maxDurability
          };
        }
        return tool;
      });
      
      set({ cookingTools: tools });
    },
    
    upgradeTool: (toolId: string, level: number) => {
      const state = get();
      const tools = state.cookingTools.map(tool => {
        if (tool.id === toolId) {
          const upgrade = tool.upgrades.find(u => u.level === level);
          if (upgrade) {
            return {
              ...tool,
              level: level,
              efficiency: upgrade.effects.efficiency,
              maxDurability: upgrade.effects.durability,
              durability: upgrade.effects.durability,
              heatControl: upgrade.effects.heatControl
            };
          }
        }
        return tool;
      });
      
      set({ cookingTools: tools });
    },
    
    upgradeSkill: (skillId: string) => {
      const state = get();
      const skills = state.skills.map(skill => {
        if (skill.id === skillId && skill.experience >= skill.maxExperience) {
          return {
            ...skill,
            level: skill.level + 1,
            experience: 0,
            maxExperience: Math.floor(skill.maxExperience * 1.5)
          };
        }
        return skill;
      });
      
      set({ skills: skills });
    },
    
    addIngredient: (ingredientId: string, quantity: number) => {
      const state = get();
      state.updateIngredientInventory(ingredientId, quantity);
    },
    
    removeIngredient: (ingredientId: string, quantity: number) => {
      const state = get();
      state.updateIngredientInventory(ingredientId, -quantity);
    },
    
    // 计算方法
    calculateSuccessRate: () => {
      const state = get();
      if (!state.currentRecipe || !state.selectedTool) {
        return 0;
      }
      
      const recipe = state.recipes.find(r => r.id === state.currentRecipe);
      const tool = state.cookingTools.find(t => t.id === state.selectedTool);
      
      if (!recipe || !tool) {
        return 0;
      }
      
      let successRate = recipe.successRate.base;
      
      // 技能加成
      recipe.requiredSkills.forEach(skillId => {
        const skill = state.skills.find(s => s.id === skillId);
        if (skill) {
          successRate += skill.level * recipe.successRate.skillBonus;
        }
      });
      
      // 工具加成
      successRate += tool.efficiency * recipe.successRate.toolBonus;
      
      // 食材品质加成
      const ingredientBonus = recipe.ingredients.reduce((bonus, ingredient) => {
        const inventory = state.ingredientInventory.find(inv => inv.ingredientId === ingredient.id);
        if (inventory) {
          return bonus + (inventory.averageFreshness / 100) * recipe.successRate.ingredientBonus;
        }
        return bonus;
      }, 0);
      
      successRate += ingredientBonus;
      
      return Math.min(100, Math.max(0, successRate));
    },
    
    calculateQualityBonus: () => {
      const state = get();
      if (!state.currentRecipe || !state.selectedTool) {
        return 50;
      }
      
      const recipe = state.recipes.find(r => r.id === state.currentRecipe);
      const tool = state.cookingTools.find(t => t.id === state.selectedTool);
      
      if (!recipe || !tool) {
        return 50;
      }
      
      let quality = 50; // 基础品质
      
      // 技能加成
      recipe.requiredSkills.forEach(skillId => {
        const skill = state.skills.find(s => s.id === skillId);
        if (skill) {
          const qualityEffect = skill.effects.find(e => e.type === 'quality_bonus');
          if (qualityEffect) {
            quality += skill.level * qualityEffect.value * 100;
          }
        }
      });
      
      // 工具加成
      const toolQualityEffect = tool.specialEffects.find(e => e.type === 'quality_bonus');
      if (toolQualityEffect) {
        quality += toolQualityEffect.value * 100;
      }
      
      // 食材新鲜度加成
      const freshnessBonus = recipe.ingredients.reduce((bonus, ingredient) => {
        const inventory = state.ingredientInventory.find(inv => inv.ingredientId === ingredient.id);
        if (inventory) {
          return bonus + (inventory.averageFreshness - 50) * 0.5;
        }
        return bonus;
      }, 0);
      
      quality += freshnessBonus;
      
      return Math.min(100, Math.max(10, quality));
    },
    
    calculateCookingTime: () => {
      const state = get();
      if (!state.currentRecipe || !state.selectedTool) {
        return 60000; // 默认1分钟
      }
      
      const recipe = state.recipes.find(r => r.id === state.currentRecipe);
      const tool = state.cookingTools.find(t => t.id === state.selectedTool);
      
      if (!recipe || !tool) {
        return 60000;
      }
      
      const baseTime = recipe.steps.reduce((total, step) => total + step.duration, 0) * 1000;
      const efficiency = tool.efficiency;
      
      return Math.max(10000, baseTime / efficiency); // 最少10秒
    },
    
    // 仓库集成方法
    getIngredientsFromWarehouse: (requiredIngredients: { id: string; quantity: number }[]) => {
      const gameStore = useGameStore.getState();
      const missingIngredients: { id: string; quantity: number }[] = [];
      
      for (const ingredient of requiredIngredients) {
        const result = gameStore.retrieveItemFromWarehouse('material', ingredient.id, ingredient.quantity);
        if (!result.success) {
          missingIngredients.push({
            id: ingredient.id,
            quantity: ingredient.quantity - (result.retrieved || 0)
          });
        }
      }
      
      return {
        success: missingIngredients.length === 0,
        missingIngredients
      };
    },
    
    // 从钓鱼系统获取鱼类食材
    getFishFromFishingInventory: (fishId: string, quantity: number) => {
      const fishingStore = useFishingStore.getState();
      const fishInventory = fishingStore.fishInventory.find(f => f.fishId === fishId);
      
      if (!fishInventory || fishInventory.quantity < quantity) {
        return {
          success: false,
          available: fishInventory?.quantity || 0,
          message: `鱼类库存不足，需要${quantity}条，仅有${fishInventory?.quantity || 0}条`
        };
      }
      
      // 从钓鱼库存中移除鱼类
      if (fishInventory.quantity === quantity) {
        fishingStore.setState({
          fishInventory: fishingStore.fishInventory.filter(f => f.fishId !== fishId)
        });
      } else {
        fishingStore.setState({
          fishInventory: fishingStore.fishInventory.map(f => 
            f.fishId === fishId 
              ? { ...f, quantity: f.quantity - quantity }
              : f
          )
        });
      }
      
      // 添加到背包作为食材
      const gameStore = useGameStore.getState();
      gameStore.addItemToInventory('material', fishId, quantity);
      
      return {
        success: true,
        message: `成功获取${quantity}条鱼类食材`
      };
    },

    // 从种植系统获取作物食材
    getCropsFromPlantingInventory: (cropId: string, quantity: number) => {
      const plantingStore = usePlantingStore.getState();
      const gameStore = useGameStore.getState();
      
      // 检查仓库中是否有足够的作物
      const warehouseItems = gameStore.getWarehouseItems();
      const cropItem = warehouseItems.find(item => item.id === cropId);
      
      if (!cropItem || cropItem.quantity < quantity) {
        return { success: false, message: `仓库中${cropId}数量不足` };
      }
      
      // 从仓库移除作物
      const removeSuccess = gameStore.removeItemFromWarehouse(cropId, quantity);
      if (!removeSuccess) {
        return { success: false, message: '从仓库移除作物失败' };
      }
      
      // 添加到背包
      gameStore.addItemToInventory(cropId, quantity);
      
      return { success: true, message: `成功获取${quantity}个${cropId}` };
    },

    storeCookingResult: (dishId: string, quantity: number) => {
      const gameStore = useGameStore.getState()
      
      // 尝试存储到仓库，如果仓库满了则添加到背包
      const warehouseResult = gameStore.addItemToWarehouse('consumable', dishId, quantity)
      if (!warehouseResult.success) {
        gameStore.addItemToInventory('consumable', dishId, quantity)
      }
    },
    
    canMakeRecipe: (recipeId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      
      if (!recipe || !recipe.isUnlocked) {
        return false;
      }
      
      // 检查食材是否足够
      return recipe.ingredients.every(ingredient => {
        const quantity = state.getIngredientQuantity(ingredient.id);
        return quantity >= ingredient.quantity;
      });
    },
    
    getOptimalTool: (recipeId: string) => {
      const state = get();
      const recipe = state.recipes.find(r => r.id === recipeId);
      
      if (!recipe) {
        return null;
      }
      
      const suitableTools = state.cookingTools.filter(tool => 
        tool.durability > 0 && 
        recipe.tools.includes(tool.id)
      );
      
      if (suitableTools.length === 0) {
        return null;
      }
      
      // 返回效率最高的工具
      return suitableTools.reduce((best, current) => 
        current.efficiency > best.efficiency ? current : best
      ).id;
    },
    
    updateFreshness: () => {
      const state = get();
      const now = new Date();
      
      const updatedInventory = state.ingredientInventory.map(inventory => {
        const ingredient = state.ingredients.find(i => i.id === inventory.ingredientId);
        if (!ingredient) {
          return inventory;
        }
        
        const lastUpdate = new Date(inventory.lastUpdated);
        const hoursPassed = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60);
        const decay = ingredient.freshnessDecay * hoursPassed;
        const newFreshness = Math.max(0, inventory.averageFreshness - decay);
        
        return {
          ...inventory,
          averageFreshness: newFreshness,
          lastUpdated: now.toISOString()
        };
      });
      
      set({ ingredientInventory: updatedInventory });
    },
    
    getIngredientQuantity: (ingredientId: string) => {
      const state = get();
      const inventory = state.ingredientInventory.find(inv => inv.ingredientId === ingredientId);
      return inventory ? inventory.quantity : 0;
    },
    
    getFoodQuantity: (foodId: string) => {
      const state = get();
      const inventory = state.foodInventory.find(inv => inv.foodId === foodId);
      return inventory ? inventory.quantity : 0;
    },
    
    // 数据更新方法
    updateIngredients: (newIngredients: Ingredient[]) => {
      set({ ingredients: newIngredients });
    },
    
    updateRecipes: (newRecipes: Recipe[]) => {
      set({ recipes: newRecipes });
    },
    
    updateTools: (newTools: CookingTool[]) => {
      set({ cookingTools: newTools });
    },
    
    updateSkills: (newSkills: CookingSkill[]) => {
      set({ skills: newSkills });
    },
    
    // 库存管理方法
    updateIngredientInventory: (ingredientId: string, quantity: number, freshness?: number) => {
      const state = get();
      const existingIndex = state.ingredientInventory.findIndex(inv => inv.ingredientId === ingredientId);
      
      if (existingIndex >= 0) {
        const existing = state.ingredientInventory[existingIndex];
        const newQuantity = Math.max(0, existing.quantity + quantity);
        
        if (newQuantity === 0) {
          // 移除库存项
          const newInventory = state.ingredientInventory.filter((_, index) => index !== existingIndex);
          set({ ingredientInventory: newInventory });
        } else {
          // 更新库存项
          const newInventory = [...state.ingredientInventory];
          newInventory[existingIndex] = {
            ...existing,
            quantity: newQuantity,
            averageFreshness: freshness !== undefined ? freshness : existing.averageFreshness,
            lastUpdated: new Date().toISOString()
          };
          set({ ingredientInventory: newInventory });
        }
      } else if (quantity > 0) {
        // 添加新库存项
        const newInventory: IngredientInventory = {
          id: `inv_${ingredientId}_${Date.now()}`,
          ingredientId,
          quantity,
          averageFreshness: freshness || 100,
          lastUpdated: new Date().toISOString()
        };
        
        set({ ingredientInventory: [...state.ingredientInventory, newInventory] });
      }
    },
    
    updateFoodInventory: (foodId: string, quantity: number, quality?: number) => {
      const state = get();
      const existingIndex = state.foodInventory.findIndex(inv => inv.foodId === foodId);
      
      if (existingIndex >= 0) {
        const existing = state.foodInventory[existingIndex];
        const newQuantity = Math.max(0, existing.quantity + quantity);
        
        if (newQuantity === 0) {
          // 移除库存项
          const newInventory = state.foodInventory.filter((_, index) => index !== existingIndex);
          set({ foodInventory: newInventory });
        } else {
          // 更新库存项
          const newInventory = [...state.foodInventory];
          newInventory[existingIndex] = {
            ...existing,
            quantity: newQuantity,
            averageQuality: quality !== undefined ? quality : existing.averageQuality,
            expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24小时后过期
          };
          set({ foodInventory: newInventory });
        }
      } else if (quantity > 0) {
        // 添加新库存项
        const newInventory: FoodInventory = {
          id: `food_inv_${foodId}_${Date.now()}`,
          foodId,
          quantity,
          averageQuality: quality || 50,
          expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        };
        
        set({ foodInventory: [...state.foodInventory, newInventory] });
      }
    },
    
    // 工具管理方法
    useTool: (toolId: string, durabilityLoss: number) => {
      const state = get();
      const tools = state.cookingTools.map(tool => {
        if (tool.id === toolId) {
          return {
            ...tool,
            durability: Math.max(0, tool.durability - durabilityLoss)
          };
        }
        return tool;
      });
      
      set({ cookingTools: tools });
    },
    
    // 技能经验方法
    gainExperience: (skillId: string, amount: number) => {
      const state = get();
      const skills = state.skills.map(skill => {
        if (skill.id === skillId) {
          const newExperience = skill.experience + amount;
          if (newExperience >= skill.maxExperience) {
            // 自动升级
            return {
              ...skill,
              level: skill.level + 1,
              experience: newExperience - skill.maxExperience,
              maxExperience: Math.floor(skill.maxExperience * 1.5)
            };
          } else {
            return {
              ...skill,
              experience: newExperience
            };
          }
        }
        return skill;
      });
      
      set({ skills: skills });
    },
    
    // 统计更新方法
    updateStats: (updates: Partial<CookingStats>) => {
      const state = get();
      set({
        cookingStats: {
          ...state.cookingStats,
          ...updates
        }
      });
    }
  }),
  {
    name: 'cooking-store',
    partialize: (state) => ({
      ingredientInventory: state.ingredientInventory,
      foodInventory: state.foodInventory,
      cookingTools: state.cookingTools,
      skills: state.skills,
      recipes: state.recipes,
      cookingStats: state.cookingStats
    })
  }
));

// 初始化钩子
export const useInitializeCooking = () => {
  const initializeCooking = useCookingStore(state => state.initializeCooking);
  const updateFreshness = useCookingStore(state => state.updateFreshness);
  
  React.useEffect(() => {
    initializeCooking();
    
    // 定期更新新鲜度
    const interval = setInterval(() => {
      updateFreshness();
    }, 60000); // 每分钟更新一次
    
    return () => clearInterval(interval);
  }, [initializeCooking, updateFreshness]);
};

import React from 'react';