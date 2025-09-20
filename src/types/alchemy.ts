// 炼丹系统类型定义

// 丹药品质等级
export enum PillQuality {
  Common = 'common',      // 普通
  Uncommon = 'uncommon',  // 优良
  Rare = 'rare',          // 稀有
  Epic = 'epic',          // 史诗
  Legendary = 'legendary' // 传说
}

// 丹药类型
export enum PillType {
  Healing = 'healing',        // 治疗类
  Cultivation = 'cultivation', // 修炼类
  Attribute = 'attribute',    // 属性类
  Special = 'special'         // 特殊类
}

// 丹药效果类型
export enum PillEffectType {
  InstantHeal = 'instant_heal',           // 瞬间回血
  ContinuousHeal = 'continuous_heal',     // 持续回血
  CultivationBoost = 'cultivation_boost', // 修炼加速
  AttributeBoost = 'attribute_boost',     // 属性提升
  ExperienceBoost = 'experience_boost',   // 经验加成
  BreakthroughAid = 'breakthrough_aid'    // 突破辅助
}

// 丹药效果
export interface PillEffect {
  type: PillEffectType
  value: number        // 效果数值
  duration?: number    // 持续时间（秒），瞬间效果无需此字段
  description: string  // 效果描述
}

// 丹药基础信息
export interface Pill {
  id: string
  name: string
  description: string
  type: PillType
  quality: PillQuality
  level: number        // 丹药等级
  effects: PillEffect[] // 丹药效果列表
  icon: string         // 图标
  sellPrice: number    // 售价
  stackable: boolean   // 是否可堆叠
  maxStack: number     // 最大堆叠数量
}

// 炼丹材料
export interface AlchemyMaterial {
  id: string
  name: string
  description: string
  rarity: number       // 稀有度 1-5
  icon: string
  sellPrice: number
  category: 'herb' | 'mineral' | 'essence' | 'catalyst' // 材料分类
}

// 配方材料需求
export interface RecipeMaterial {
  materialId: string   // 材料ID
  quantity: number     // 需要数量
  optional?: boolean   // 是否可选材料
}

// 炼丹配方
export interface AlchemyRecipe {
  id: string
  name: string
  description: string
  pillId: string       // 产出丹药ID
  level: number        // 配方等级要求
  materials: RecipeMaterial[] // 所需材料
  baseSuccessRate: number     // 基础成功率 (0-1)
  craftTime: number           // 炼制时间（秒）
  experienceGain: number      // 炼丹经验获得
  unlocked: boolean          // 是否已解锁
  category: PillType         // 配方分类
}

// 炼制状态
export enum AlchemyStatus {
  Idle = 'idle',           // 空闲
  Preparing = 'preparing', // 准备中
  Crafting = 'crafting',   // 炼制中
  Completed = 'completed', // 完成
  Failed = 'failed'        // 失败
}

// 炼制进度
export interface AlchemyProgress {
  recipeId: string
  status: AlchemyStatus
  startTime: number        // 开始时间戳
  duration: number         // 总耗时
  progress: number         // 进度 (0-1)
  successRate: number      // 当前成功率
}

// 炼丹师等级
export interface AlchemistLevel {
  level: number
  experience: number
  maxExperience: number
  successRateBonus: number // 成功率加成
  craftTimeReduction: number // 炼制时间减少
  qualityBonus: number     // 品质提升概率
}

// 炼丹系统状态
export interface AlchemyState {
  alchemistLevel: AlchemistLevel
  knownRecipes: string[]   // 已知配方ID列表
  currentProgress: AlchemyProgress | null
  materials: { [materialId: string]: number } // 材料库存
  pills: { [pillId: string]: number }        // 丹药库存
  selectedRecipe: string | null              // 当前选中的配方
  autoMode: boolean                          // 自动炼丹模式
  furnaceLevel: number                       // 丹炉等级
}

// 丹炉等级配置
export interface FurnaceLevel {
  level: number
  name: string
  description: string
  successRateBonus: number // 成功率加成
  qualityBonus: number     // 品质加成
  speedBonus: number       // 速度加成
  upgradeCost: number      // 升级费用
  requiredLevel: number    // 所需炼丹师等级
}

// 炼丹操作类型
export enum AlchemyActionType {
  StartCrafting = 'start_crafting',
  CancelCrafting = 'cancel_crafting',
  CollectResult = 'collect_result',
  LearnRecipe = 'learn_recipe',
  UpgradeFurnace = 'upgrade_furnace',
  ToggleAutoMode = 'toggle_auto_mode'
}

// 炼丹结果
export interface AlchemyResult {
  success: boolean
  pillId?: string
  quantity: number
  quality: PillQuality
  experienceGained: number
  bonusEffects?: string[] // 额外效果描述
}

// 默认炼丹师等级
export const DEFAULT_ALCHEMIST_LEVEL: AlchemistLevel = {
  level: 1,
  experience: 0,
  maxExperience: 100,
  successRateBonus: 0,
  craftTimeReduction: 0,
  qualityBonus: 0
}

// 默认炼丹状态
export const DEFAULT_ALCHEMY_STATE: AlchemyState = {
  alchemistLevel: DEFAULT_ALCHEMIST_LEVEL,
  knownRecipes: [],
  currentProgress: null,
  materials: {},
  pills: {},
  selectedRecipe: null,
  autoMode: false,
  furnaceLevel: 1
}

// 丹炉等级配置
export const FURNACE_LEVELS: FurnaceLevel[] = [
  {
    level: 1,
    name: '青铜丹炉',
    description: '最基础的炼丹设备',
    successRateBonus: 0,
    qualityBonus: 0,
    speedBonus: 0,
    upgradeCost: 0,
    requiredLevel: 1
  },
  {
    level: 2,
    name: '白银丹炉',
    description: '提升炼丹成功率的丹炉',
    successRateBonus: 0.05,
    qualityBonus: 0.02,
    speedBonus: 0.1,
    upgradeCost: 1000,
    requiredLevel: 5
  },
  {
    level: 3,
    name: '黄金丹炉',
    description: '大幅提升炼丹效率的高级丹炉',
    successRateBonus: 0.1,
    qualityBonus: 0.05,
    speedBonus: 0.2,
    upgradeCost: 5000,
    requiredLevel: 15
  },
  {
    level: 4,
    name: '紫金丹炉',
    description: '炼丹大师专用的顶级丹炉',
    successRateBonus: 0.15,
    qualityBonus: 0.1,
    speedBonus: 0.3,
    upgradeCost: 20000,
    requiredLevel: 30
  },
  {
    level: 5,
    name: '九天神炉',
    description: '传说中的神级炼丹设备',
    successRateBonus: 0.25,
    qualityBonus: 0.2,
    speedBonus: 0.5,
    upgradeCost: 100000,
    requiredLevel: 50
  }
]