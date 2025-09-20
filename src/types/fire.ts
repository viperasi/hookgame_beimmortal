// 生火系统类型定义

// 燃料类型
export enum FuelType {
  Wood = 'wood',           // 木材
  Charcoal = 'charcoal',   // 木炭
  Coal = 'coal',           // 煤炭
  SpiritWood = 'spiritWood', // 灵木
  FireStone = 'fireStone', // 火石
  PhoenixFeather = 'phoenixFeather', // 凤凰羽毛
  DragonBreath = 'dragonBreath'      // 龙息石
}

// 火焰等级
export enum FireLevel {
  Spark = 1,        // 火花
  SmallFlame = 2,   // 小火
  MediumFlame = 3,  // 中火
  LargeFlame = 4,   // 大火
  IntenseFlame = 5, // 烈火
  SacredFlame = 6,  // 圣火
  DivineFire = 7,   // 神火
  ImmortalFire = 8  // 仙火
}

// 火焰状态
export enum FireStatus {
  Extinguished = 'extinguished', // 熄灭
  Igniting = 'igniting',         // 点燃中
  Burning = 'burning',           // 燃烧中
  Dying = 'dying',               // 即将熄灭
  Stable = 'stable'              // 稳定燃烧
}

// 燃料属性
export interface Fuel {
  id: string
  name: string
  description: string
  type: FuelType
  burnTime: number      // 燃烧时间（秒）
  heatValue: number     // 热值（影响火焰等级）
  ignitionDifficulty: number // 点燃难度 (1-10)
  smokeLevel: number    // 烟雾等级
  rarity: number        // 稀有度 (1-5)
  cost: number          // 获取成本
  icon: string
  stackable: boolean
  maxStack: number
  effects?: FuelEffect[] // 特殊效果
}

// 燃料特殊效果
export interface FuelEffect {
  type: FuelEffectType
  value: number
  duration?: number
  description: string
}

// 燃料效果类型
export enum FuelEffectType {
  AlchemyBoost = 'alchemy_boost',     // 炼丹加成
  ForgingBoost = 'forging_boost',     // 锻造加成
  CookingBoost = 'cooking_boost',     // 烹饪加成
  HeatStability = 'heat_stability',   // 热量稳定
  CleanBurning = 'clean_burning',     // 清洁燃烧
  LongBurning = 'long_burning'        // 持久燃烧
}

// 火炉类型
export enum FurnaceType {
  BasicFurnace = 'basic_furnace',     // 基础火炉
  AlchemyFurnace = 'alchemy_furnace', // 炼丹炉
  ForgingFurnace = 'forging_furnace', // 锻造炉
  CookingStove = 'cooking_stove',     // 烹饪灶
  SacredAltar = 'sacred_altar'        // 圣火祭坛
}

// 火炉配置
export interface Furnace {
  id: string
  name: string
  description: string
  type: FurnaceType
  level: number
  maxFireLevel: FireLevel    // 支持的最大火焰等级
  efficiency: number         // 燃料效率加成
  heatRetention: number      // 保温能力
  ignitionBonus: number      // 点火加成
  specialEffects: string[]   // 特殊效果
  upgradeCost: number
  requiredMaterials: { [key: string]: number }
}

// 生火进度
export interface FireProgress {
  status: FireStatus
  currentLevel: FireLevel
  temperature: number        // 当前温度
  maxTemperature: number     // 最大温度
  burnTimeRemaining: number  // 剩余燃烧时间
  totalBurnTime: number      // 总燃烧时间
  fuelConsumptionRate: number // 燃料消耗速率
  lastUpdateTime: number     // 上次更新时间
}

// 生火技能
export interface FireSkill {
  id: string
  name: string
  description: string
  level: number
  experience: number
  maxExperience: number
  effects: {
    ignitionSpeedBonus: number    // 点火速度加成
    fuelEfficiencyBonus: number   // 燃料效率加成
    temperatureControlBonus: number // 温度控制加成
    fireStabilityBonus: number    // 火焰稳定性加成
  }
}

// 生火系统状态
export interface FireState {
  // 基础状态
  isActive: boolean
  currentFurnace: string | null  // 当前使用的火炉ID
  progress: FireProgress
  
  // 燃料库存
  fuels: { [fuelId: string]: number }
  selectedFuel: string | null
  
  // 火炉
  furnaces: { [furnaceId: string]: Furnace }
  unlockedFurnaces: string[]
  
  // 技能
  fireSkill: FireSkill
  
  // 设置
  autoRefuel: boolean           // 自动添加燃料
  targetFireLevel: FireLevel    // 目标火焰等级
  temperatureAlerts: boolean    // 温度警报
  
  // 统计
  totalBurnTime: number         // 总燃烧时间
  totalFuelConsumed: number     // 总燃料消耗
  successfulIgnitions: number   // 成功点火次数
  
  // 成就
  achievements: string[]        // 已获得的生火成就
}

// 生火操作类型
export enum FireActionType {
  IgniteFire = 'ignite_fire',
  ExtinguishFire = 'extinguish_fire',
  AddFuel = 'add_fuel',
  RemoveFuel = 'remove_fuel',
  AdjustAirflow = 'adjust_airflow',
  UpgradeFurnace = 'upgrade_furnace',
  ToggleAutoRefuel = 'toggle_auto_refuel',
  SetTargetLevel = 'set_target_level'
}

// 生火结果
export interface FireResult {
  success: boolean
  fireLevel: FireLevel
  temperature: number
  burnTime: number
  experienceGained: number
  message: string
  effects?: string[]  // 特殊效果描述
}

// 火焰等级名称映射
export const FIRE_LEVEL_NAMES: Record<FireLevel, string> = {
  [FireLevel.Spark]: '火花',
  [FireLevel.SmallFlame]: '小火',
  [FireLevel.MediumFlame]: '中火',
  [FireLevel.LargeFlame]: '大火',
  [FireLevel.IntenseFlame]: '烈火',
  [FireLevel.SacredFlame]: '圣火',
  [FireLevel.DivineFire]: '神火',
  [FireLevel.ImmortalFire]: '仙火'
}

// 燃料类型名称映射
export const FUEL_TYPE_NAMES: Record<FuelType, string> = {
  [FuelType.Wood]: '木材',
  [FuelType.Charcoal]: '木炭',
  [FuelType.Coal]: '煤炭',
  [FuelType.SpiritWood]: '灵木',
  [FuelType.FireStone]: '火石',
  [FuelType.PhoenixFeather]: '凤凰羽毛',
  [FuelType.DragonBreath]: '龙息石'
}

// 基础燃料配置
export const BASIC_FUELS: Fuel[] = [
  {
    id: 'basic_wood',
    name: '普通木材',
    description: '最基础的燃料，容易获得但燃烧时间较短',
    type: FuelType.Wood,
    burnTime: 300,  // 5分钟
    heatValue: 100,
    ignitionDifficulty: 2,
    smokeLevel: 3,
    rarity: 1,
    cost: 1,
    icon: '🪵',
    stackable: true,
    maxStack: 999
  },
  {
    id: 'charcoal',
    name: '木炭',
    description: '经过处理的燃料，燃烧更持久，热值更高',
    type: FuelType.Charcoal,
    burnTime: 600,  // 10分钟
    heatValue: 200,
    ignitionDifficulty: 3,
    smokeLevel: 1,
    rarity: 2,
    cost: 3,
    icon: '⚫',
    stackable: true,
    maxStack: 999
  },
  {
    id: 'spirit_wood',
    name: '灵木',
    description: '蕴含灵气的特殊木材，能产生更高等级的火焰',
    type: FuelType.SpiritWood,
    burnTime: 900,  // 15分钟
    heatValue: 400,
    ignitionDifficulty: 4,
    smokeLevel: 0,
    rarity: 3,
    cost: 10,
    icon: '🌟',
    stackable: true,
    maxStack: 99,
    effects: [
      {
        type: FuelEffectType.AlchemyBoost,
        value: 0.1,
        description: '炼丹成功率提升10%'
      }
    ]
  },
  {
    id: 'forging_coal',
    name: '锻造煤',
    description: '专门用于锻造的特制煤炭，能提升锻造效果',
    type: FuelType.Coal,
    burnTime: 800,  // 13分钟
    heatValue: 350,
    ignitionDifficulty: 3,
    smokeLevel: 2,
    rarity: 3,
    cost: 8,
    icon: '⚫',
    stackable: true,
    maxStack: 99,
    effects: [
      {
        type: FuelEffectType.ForgingBoost,
        value: 15,
        description: '锻造效果提升15点'
      }
    ]
  }
]

// 基础火炉配置
export const BASIC_FURNACES: Furnace[] = [
  {
    id: 'basic_furnace',
    name: '基础火炉',
    description: '最简单的生火设备',
    type: FurnaceType.BasicFurnace,
    level: 1,
    maxFireLevel: FireLevel.MediumFlame,
    efficiency: 1.0,
    heatRetention: 0.8,
    ignitionBonus: 0,
    specialEffects: [],
    upgradeCost: 0,
    requiredMaterials: {}
  },
  {
    id: 'alchemy_furnace',
    name: '炼丹炉',
    description: '专门用于炼丹的特制火炉',
    type: FurnaceType.AlchemyFurnace,
    level: 1,
    maxFireLevel: FireLevel.LargeFlame,
    efficiency: 1.2,
    heatRetention: 0.9,
    ignitionBonus: 1,
    specialEffects: ['炼丹加成'],
    upgradeCost: 500,
    requiredMaterials: {
      'iron': 10,
      'clay': 20
    }
  }
]

// 默认生火技能
export const DEFAULT_FIRE_SKILL: FireSkill = {
  id: 'fire_mastery',
  name: '生火精通',
  description: '掌握生火的基本技巧',
  level: 1,
  experience: 0,
  maxExperience: 100,
  effects: {
    ignitionSpeedBonus: 0,
    fuelEfficiencyBonus: 0,
    temperatureControlBonus: 0,
    fireStabilityBonus: 0
  }
}

// 默认生火状态
export const DEFAULT_FIRE_STATE: FireState = {
  isActive: false,
  currentFurnace: 'basic_furnace',
  progress: {
    status: FireStatus.Extinguished,
    currentLevel: FireLevel.Spark,
    temperature: 20,
    maxTemperature: 1000,
    burnTimeRemaining: 0,
    totalBurnTime: 0,
    fuelConsumptionRate: 1,
    lastUpdateTime: Date.now()
  },
  fuels: {
    'basic_wood': 10,
    'charcoal': 5,
    'spirit_wood': 3,
    'forging_coal': 5
  },
  selectedFuel: 'basic_wood',
  furnaces: {
    'basic_furnace': BASIC_FURNACES[0]
  },
  unlockedFurnaces: ['basic_furnace'],
  fireSkill: DEFAULT_FIRE_SKILL,
  autoRefuel: false,
  targetFireLevel: FireLevel.MediumFlame,
  temperatureAlerts: true,
  totalBurnTime: 0,
  totalFuelConsumed: 0,
  successfulIgnitions: 0,
  achievements: []
}