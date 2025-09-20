// 锻造系统类型定义

// 锻造材料类型
export enum ForgingMaterialType {
  Metal = 'metal',           // 金属
  Gem = 'gem',              // 宝石
  Crystal = 'crystal',       // 水晶
  Essence = 'essence',       // 精华
  Core = 'core',            // 核心
  Catalyst = 'catalyst'      // 催化剂
}

// 锻造品质等级
export enum ForgingQuality {
  Common = 'common',         // 普通
  Uncommon = 'uncommon',     // 优良
  Rare = 'rare',            // 稀有
  Epic = 'epic',            // 史诗
  Legendary = 'legendary',   // 传说
  Mythical = 'mythical'      // 神话
}

// 锻造物品类型
export enum ForgingItemType {
  Weapon = 'weapon',         // 武器
  Armor = 'armor',          // 护甲
  Accessory = 'accessory',   // 饰品
  Tool = 'tool',            // 工具
  Component = 'component'    // 组件
}

// 锻造材料
export interface ForgingMaterial {
  id: string
  name: string
  description: string
  type: ForgingMaterialType
  rarity: number            // 稀有度 1-5
  icon: string
  sellPrice: number
  meltingPoint?: number     // 熔点
  hardness?: number         // 硬度
  conductivity?: number     // 导电性
  magicAffinity?: number    // 魔法亲和力
}

// 配方材料需求
export interface ForgingRecipeMaterial {
  materialId: string        // 材料ID
  quantity: number          // 需要数量
  optional?: boolean        // 是否可选材料
}

// 锻造配方
export interface ForgingRecipe {
  id: string
  name: string
  description: string
  itemType: ForgingItemType
  materials: ForgingRecipeMaterial[]
  craftTime: number         // 锻造时间（秒）
  baseSuccessRate: number   // 基础成功率 0-1
  requiredLevel: number     // 需要的锻造等级
  requiredFurnaceLevel: number // 需要的熔炉等级
  experience: number        // 获得经验
  resultItemId: string      // 产出物品ID
  baseQuality: ForgingQuality // 基础品质
  icon: string
}

// 锻造状态枚举
export enum ForgingStatus {
  Idle = 'idle',
  Forging = 'forging',
  Completed = 'completed'
}

// 锻造进度
export interface ForgingProgress {
  recipeId: string
  startTime: number
  duration: number
  progress: number          // 0-100
  temperature: number       // 当前温度
  stability: number         // 稳定性
  status: ForgingStatus     // 锻造状态
  successRate: number       // 成功率
}

// 锻造师等级
export interface ForgeLevel {
  level: number
  experience: number
  maxExperience: number
  successRateBonus: number  // 成功率加成
  craftTimeReduction: number // 锻造时间减少
  qualityBonus: number      // 品质提升概率
  temperatureControl: number // 温度控制能力
}

// 熔炉配置
export interface FurnaceConfig {
  level: number
  maxTemperature: number    // 最高温度
  heatEfficiency: number    // 加热效率
  temperatureStability: number // 温度稳定性
  fuelConsumption: number   // 燃料消耗倍率
  qualityBonus: number      // 品质加成
  speedBonus: number        // 速度加成
  successRateBonus: number  // 成功率加成
}

// 锻造系统状态
export interface ForgingState {
  forgeLevel: ForgeLevel
  knownRecipes: string[]    // 已知配方ID列表
  currentProgress: ForgingProgress | null
  materials: { [materialId: string]: number } // 材料库存
  items: { [itemId: string]: number }        // 锻造物品库存
  selectedRecipe: ForgingRecipe | null       // 当前选中的配方
  furnaceLevel: number      // 熔炉等级
  furnaceConfig: FurnaceConfig
  autoMode: boolean         // 自动锻造模式
  isCrafting: boolean       // 是否正在锻造
  craftingProgress: number  // 锻造进度 0-100
  craftingComplete: boolean // 锻造是否完成
  level: number            // 锻造等级
  experience: number       // 锻造经验
}

// 锻造结果
export interface ForgingResult {
  success: boolean
  itemId?: string
  itemName?: string
  quality?: ForgingQuality
  experience: number
  message: string
}

// 锻造动作类型
export enum ForgingActionType {
  LearnRecipe = 'learn_recipe',
  SelectRecipe = 'select_recipe',
  AddMaterial = 'add_material',
  RemoveMaterial = 'remove_material',
  StartCrafting = 'start_crafting',
  CancelCrafting = 'cancel_crafting',
  CollectResult = 'collect_result',
  UpgradeFurnace = 'upgrade_furnace',
  ToggleAutoMode = 'toggle_auto_mode',
  AdjustTemperature = 'adjust_temperature'
}

// 基础锻造材料数据
export const baseForgingMaterials: ForgingMaterial[] = [
  {
    id: 'iron_ore',
    name: '铁矿石',
    description: '最基础的金属材料，用于锻造入门装备',
    type: ForgingMaterialType.Metal,
    rarity: 1,
    icon: '🪨',
    sellPrice: 5,
    meltingPoint: 1200,
    hardness: 3,
    conductivity: 2
  },
  {
    id: 'steel_ingot',
    name: '钢锭',
    description: '经过精炼的钢材，强度和韧性都很出色',
    type: ForgingMaterialType.Metal,
    rarity: 2,
    icon: '🔩',
    sellPrice: 15,
    meltingPoint: 1400,
    hardness: 5,
    conductivity: 3
  },
  {
    id: 'mithril',
    name: '秘银',
    description: '传说中的金属，轻盈而坚固，具有魔法传导性',
    type: ForgingMaterialType.Metal,
    rarity: 4,
    icon: '✨',
    sellPrice: 100,
    meltingPoint: 1800,
    hardness: 8,
    conductivity: 5,
    magicAffinity: 7
  },
  {
    id: 'fire_crystal',
    name: '火焰水晶',
    description: '蕴含火元素力量的水晶，可增强武器的火属性',
    type: ForgingMaterialType.Crystal,
    rarity: 3,
    icon: '🔥',
    sellPrice: 50,
    magicAffinity: 8
  },
  {
    id: 'dragon_scale',
    name: '龙鳞',
    description: '来自巨龙的鳞片，具有极强的防护能力',
    type: ForgingMaterialType.Essence,
    rarity: 5,
    icon: '🐉',
    sellPrice: 500,
    hardness: 10,
    magicAffinity: 9
  }
]

// 基础锻造配方
export const baseForgingRecipes: ForgingRecipe[] = [
  {
    id: 'iron_sword',
    name: '铁剑',
    description: '用铁矿石锻造的基础武器',
    itemType: ForgingItemType.Weapon,
    materials: [
      { materialId: 'iron_ore', quantity: 3 }
    ],
    craftTime: 300, // 5分钟
    baseSuccessRate: 0.8,
    requiredLevel: 1,
    requiredFurnaceLevel: 1,
    experience: 50,
    resultItemId: 'iron_sword',
    baseQuality: ForgingQuality.Common,
    icon: '⚔️'
  },
  {
    id: 'steel_armor',
    name: '钢甲',
    description: '用钢锭锻造的护甲',
    itemType: ForgingItemType.Armor,
    materials: [
      { materialId: 'steel_ingot', quantity: 5 },
      { materialId: 'iron_ore', quantity: 2 }
    ],
    craftTime: 600, // 10分钟
    baseSuccessRate: 0.7,
    requiredLevel: 3,
    requiredFurnaceLevel: 2,
    experience: 120,
    resultItemId: 'steel_armor',
    baseQuality: ForgingQuality.Uncommon,
    icon: '🛡️'
  },
  {
    id: 'mithril_blade',
    name: '秘银刃',
    description: '用秘银锻造的高级武器',
    itemType: ForgingItemType.Weapon,
    materials: [
      { materialId: 'mithril', quantity: 2 },
      { materialId: 'fire_crystal', quantity: 1 }
    ],
    craftTime: 1200, // 20分钟
    baseSuccessRate: 0.5,
    requiredLevel: 8,
    requiredFurnaceLevel: 5,
    experience: 300,
    resultItemId: 'mithril_blade',
    baseQuality: ForgingQuality.Rare,
    icon: '🗡️'
  }
]

// 熔炉等级配置
export const furnaceLevelConfigs: { [level: number]: FurnaceConfig } = {
  1: {
    level: 1,
    maxTemperature: 1000,
    heatEfficiency: 1.0,
    temperatureStability: 0.8,
    fuelConsumption: 1.0,
    qualityBonus: 0,
    speedBonus: 0,
    successRateBonus: 0
  },
  2: {
    level: 2,
    maxTemperature: 1200,
    heatEfficiency: 1.1,
    temperatureStability: 0.85,
    fuelConsumption: 0.95,
    qualityBonus: 0.05,
    speedBonus: 0.1,
    successRateBonus: 0.05
  },
  3: {
    level: 3,
    maxTemperature: 1400,
    heatEfficiency: 1.2,
    temperatureStability: 0.9,
    fuelConsumption: 0.9,
    qualityBonus: 0.1,
    speedBonus: 0.15,
    successRateBonus: 0.1
  },
  4: {
    level: 4,
    maxTemperature: 1600,
    heatEfficiency: 1.3,
    temperatureStability: 0.92,
    fuelConsumption: 0.85,
    qualityBonus: 0.15,
    speedBonus: 0.2,
    successRateBonus: 0.15
  },
  5: {
    level: 5,
    maxTemperature: 1800,
    heatEfficiency: 1.4,
    temperatureStability: 0.95,
    fuelConsumption: 0.8,
    qualityBonus: 0.2,
    speedBonus: 0.25,
    successRateBonus: 0.2
  }
}