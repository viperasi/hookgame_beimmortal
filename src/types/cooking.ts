// 烹饪系统类型定义

// 食材类型
export type IngredientType = 'meat' | 'vegetable' | 'fruit' | 'spice' | 'spiritual' | 'seasoning';

// 菜谱类别
export type RecipeCategory = 'soup' | 'stir_fry' | 'steam' | 'roast' | 'raw' | 'spiritual';

// 烹饪工具类型
export type CookingToolType = 'pan' | 'pot' | 'steamer' | 'oven' | 'grill' | 'spiritual_furnace';

// 技能类别
export type SkillCategory = 'basic' | 'advanced' | 'master' | 'spiritual';

// 烹饪步骤动作
export type CookingAction = 'prepare' | 'heat' | 'mix' | 'season' | 'cook' | 'finish';

// 效果类型
export type EffectType = 'health' | 'mana' | 'stamina' | 'attack' | 'defense' | 'experience';

// 解锁条件类型
export type UnlockConditionType = 'level' | 'recipe' | 'ingredient' | 'achievement';

// 烹饪会话状态
export type CookingSessionStatus = 'preparing' | 'cooking' | 'completed' | 'failed';

// 存储要求
export interface StorageRequirement {
  temperature: 'cold' | 'room' | 'warm';
  humidity: 'low' | 'medium' | 'high';
  container: 'normal' | 'sealed' | 'spiritual';
}

// 营养价值
export interface NutritionValue {
  protein: number;
  carbohydrate: number;
  fat: number;
  vitamins: string[];
  minerals: string[];
  spiritualEnergy: number;
}

// 烹饪属性
export interface CookingProperties {
  heatResistance: number; // 耐热性
  cookingTime: number; // 烹饪时间
  flavorIntensity: number; // 味道强度
}

// 食材接口
export interface Ingredient {
  id: string;
  name: string;
  type: IngredientType;
  freshness: number; // 0-100 新鲜度
  maxFreshness: number; // 最大新鲜度
  freshnessDecay: number; // 新鲜度衰减速度
  nutritionValue: NutritionValue;
  source: string[]; // 获取来源
  baseQuality: number; // 基础品质
  rarity: number; // 稀有度 1-5
  storageRequirement: StorageRequirement;
  cookingProperties: CookingProperties;
  description: string;
  icon?: string;
}

// 菜谱食材要求
export interface RecipeIngredient {
  id: string;
  quantity: number;
  minQuality: number;
  isOptional: boolean;
}

// 烹饪步骤
export interface CookingStep {
  order: number;
  action: CookingAction;
  duration: number;
  heatLevel: number; // 1-5 火候等级
  description: string;
}

// 效果
export interface Effect {
  type: EffectType;
  value: number;
  duration: number; // 持续时间(分钟)
}

// 成功率计算
export interface SuccessRate {
  base: number;
  skillBonus: number;
  toolBonus: number;
  ingredientBonus: number;
}

// 解锁条件
export interface UnlockCondition {
  type: UnlockConditionType;
  value: string | number;
}

// 菜谱接口
export interface Recipe {
  id: string;
  name: string;
  category: RecipeCategory;
  difficulty: number; // 1-5 难度等级
  requiredLevel: number; // 所需烹饪等级
  requiredSkills: string[]; // 前置技能
  isUnlocked: boolean;
  ingredients: RecipeIngredient[];
  tools: string[]; // 所需工具
  steps: CookingStep[];
  effects: Effect[];
  successRate: SuccessRate;
  unlockConditions: UnlockCondition[];
  description: string;
  icon?: string;
}

// 特殊效果
export interface SpecialEffect {
  type: 'success_rate' | 'quality_bonus' | 'time_reduction' | 'effect_enhancement';
  value: number;
}

// 工具升级
export interface ToolUpgrade {
  level: number;
  materials: { id: string; quantity: number }[];
  cost: number;
  effects: {
    efficiency: number;
    durability: number;
    heatControl: number;
  };
}

// 烹饪工具接口
export interface CookingTool {
  id: string;
  name: string;
  type: CookingToolType;
  level: number;
  efficiency: number; // 效率倍数
  heatControl: number; // 火候控制精度
  durability: number; // 当前耐久度
  maxDurability: number; // 最大耐久度
  repairCost: number; // 修理费用
  specialEffects: SpecialEffect[];
  supportedCategories: string[]; // 支持的菜系
  upgrades: ToolUpgrade[];
  description: string;
  icon?: string;
}

// 技能效果
export interface SkillEffect {
  type: 'success_rate' | 'quality_bonus' | 'effect_duration' | 'ingredient_efficiency';
  value: number;
}

// 特殊能力
export interface SpecialAbility {
  name: string;
  description: string;
  effect: string;
}

// 烹饪技能接口
export interface CookingSkill {
  id: string;
  name: string;
  category: SkillCategory;
  level: number;
  experience: number;
  maxExperience: number;
  effects: SkillEffect[];
  prerequisites: string[]; // 前置技能
  unlockLevel: number;
  specialAbilities: SpecialAbility[];
  description: string;
  icon?: string;
}

// 食材库存
export interface IngredientInventory {
  id: string;
  ingredientId: string;
  quantity: number;
  averageFreshness: number;
  lastUpdated: string;
}

// 食物库存
export interface FoodInventory {
  id: string;
  foodId: string;
  quantity: number;
  averageQuality: number;
  expiryDate: string;
}

// 食物项目
export interface FoodItem {
  id: string;
  recipeId: string;
  name: string;
  quality: number;
  nutritionValue: number;
  effects: Effect[];
  createdDate: string;
  duration: number;
  icon?: string;
}

// 烹饪会话
export interface CookingSession {
  id: string;
  recipeId: string;
  toolId: string;
  heatLevel: number;
  successRate: number;
  status: CookingSessionStatus;
  startTime: string;
  progress: number;
  currentStep: number;
}

// 烹饪统计
export interface CookingStats {
  totalCookingTime: number;
  successfulCooks: number;
  failedCooks: number;
  favoriteRecipe: string;
  highestQualityFood: number;
  totalFoodsMade: number;
}

// 烹饪状态管理接口
export interface CookingState {
  // 基础状态
  currentRecipe: string | null;
  selectedTool: string | null;
  cookingSession: CookingSession | null;
  isCooking: boolean;
  cookingProgress: number;
  heatLevel: number;
  
  // 数据状态
  ingredients: Ingredient[];
  recipes: Recipe[];
  cookingTools: CookingTool[];
  skills: CookingSkill[];
  ingredientInventory: IngredientInventory[];
  foodInventory: FoodInventory[];
  cookingStats: CookingStats;
  
  // 操作方法
  selectRecipe: (recipeId: string) => void;
  selectTool: (toolId: string) => void;
  startCooking: () => void;
  adjustHeat: (level: number) => void;
  completeCooking: () => void;
  cancelCooking: () => void;
  consumeFood: (foodId: string) => void;
  repairTool: (toolId: string) => void;
  upgradeTool: (toolId: string, level: number) => void;
  upgradeSkill: (skillId: string) => void;
  addIngredient: (ingredientId: string, quantity: number) => void;
  removeIngredient: (ingredientId: string, quantity: number) => void;
  
  // 计算方法
  calculateSuccessRate: () => number;
  calculateQualityBonus: () => number;
  calculateCookingTime: () => number;
  canMakeRecipe: (recipeId: string) => boolean;
  getOptimalTool: (recipeId: string) => string | null;
  updateFreshness: () => void;
  getIngredientQuantity: (ingredientId: string) => number;
  getFoodQuantity: (foodId: string) => number;
}

// 烹饪事件
export interface CookingEvent {
  type: 'cooking_started' | 'cooking_completed' | 'cooking_failed' | 'skill_upgraded' | 'recipe_unlocked';
  data: Record<string, unknown>;
  timestamp: string;
}

// 烹饪配置
export interface CookingConfig {
  maxCookingTime: number;
  freshnessDecayRate: number;
  qualityThresholds: number[];
  experienceRates: {
    basic: number;
    advanced: number;
    master: number;
    spiritual: number;
  };
  heatLevels: {
    name: string;
    temperature: number;
    description: string;
  }[];
}