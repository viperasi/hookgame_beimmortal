// 神兽系统类型定义

// 基础枚举类型
export type BeastType = 'spirit' | 'demon' | 'fairy' | 'divine' | 'ancient'
export type BeastRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythical'
export type BeastStatus = 'idle' | 'training' | 'battling' | 'breeding' | 'resting'
export type SkillType = 'attack' | 'defense' | 'support' | 'passive' | 'ultimate'
export type TrainingType = 'strength' | 'agility' | 'endurance' | 'spirit' | 'skill'

// 神兽潜力值
export interface BeastPotential {
  hpGrowth: number
  attackGrowth: number
  defenseGrowth: number
  speedGrowth: number
  spiritGrowth: number
}

// 神兽属性
export interface BeastAttributes {
  hp: number
  maxHp: number
  attack: number
  defense: number
  speed: number
  spirit: number
  potential: BeastPotential
}

// 技能效果
export interface SkillEffect {
  type: 'damage' | 'heal' | 'buff' | 'debuff' | 'control'
  target: 'self' | 'enemy' | 'ally' | 'all'
  value: number
  duration?: number
  probability?: number
}

// 学习条件
export interface LearnCondition {
  type: 'level' | 'intimacy' | 'item' | 'evolution'
  value: number | string
}

// 技能模板
export interface SkillTemplate {
  id: string
  name: string
  type: SkillType
  description: string
  effects: SkillEffect[]
  mpCost: number
  cooldown: number
  learnConditions: LearnCondition[]
  animation: string
}

// 神兽技能
export interface BeastSkill {
  id: string
  beastId: string
  skillId: string
  level: number
  experience: number
  learnedAt: number
}

// 捕获信息
export interface CaptureInfo {
  locations: string[]
  baseRate: number
  requiredLevel: number
  timeRestrictions?: string[]
  specialConditions?: string[]
}

// 神兽模板
export interface BeastTemplate {
  id: string
  name: string
  type: BeastType
  rarity: BeastRarity
  baseAttributes: BeastAttributes
  growthRates: BeastPotential
  learnableSkills: string[]
  modelPath: string
  captureInfo: CaptureInfo
  description: string
}

// 神兽装备
export interface BeastEquipment {
  id: string
  name: string
  type: 'weapon' | 'armor' | 'accessory'
  attributeBonus: Partial<BeastAttributes>
  description: string
}

// 神兽实例
export interface Beast {
  id: string
  userId: string
  templateId: string
  name: string
  level: number
  experience: number
  intimacy: number
  attributes: BeastAttributes
  skills: BeastSkill[]
  rarity: BeastRarity
  status: BeastStatus
  equipment?: BeastEquipment[]
  createdAt: number
  updatedAt: number
}

// 遗传数据
export interface InheritanceData {
  attributeInheritance: Record<string, number>
  skillInheritance: string[]
  rarityBonus: number
  mutationChance: number
}

// 繁殖配对
export interface BreedingPair {
  id: string
  parent1Id: string
  parent2Id: string
  offspringId?: string
  breedingTime: number
  inheritanceData: InheritanceData
  status: 'breeding' | 'hatching' | 'completed'
  createdAt: number
}

// 训练记录
export interface TrainingRecord {
  id: string
  beastId: string
  trainingType: TrainingType
  attributeGains: Partial<BeastAttributes>
  resourcesUsed: Record<string, number>
  timestamp: number
}

// 战斗奖励
export interface BattleReward {
  type: 'experience' | 'item' | 'currency'
  value: number
  itemId?: string
}

// 战斗数据
export interface BattleData {
  turns: number
  damageDealt: number
  damageReceived: number
  skillsUsed: string[]
  duration: number
}

// 战斗记录
export interface BattleRecord {
  id: string
  beastId: string
  opponentId: string
  isVictory: boolean
  experienceGained: number
  rewards: BattleReward[]
  battleData: BattleData
  timestamp: number
}

// 战斗动作
export interface BattleAction {
  type: 'skill' | 'item' | 'defend' | 'escape'
  skillId?: string
  itemId?: string
  target: 'self' | 'enemy'
}

// 战斗步骤结果
export interface BattleStepResult {
  actorId: string
  action: BattleAction
  damage?: number
  healing?: number
  effects?: string[]
  success: boolean
  message: string
}

// 战斗结果
export interface BattleResult {
  steps: BattleStepResult[]
  isFinished: boolean
  winner?: Beast
  rewards?: BattleReward[]
}

// 战斗会话
export interface BattleSession {
  id: string
  beast1: Beast
  beast2: Beast
  currentTurn: number
  status: 'active' | 'finished'
  history: BattleStepResult[]
  createdAt: number
}

// 技能结果
export interface SkillResult {
  success: boolean
  damage?: number
  healing?: number
  effects?: string[]
  message: string
}

// 训练结果
export interface TrainingResult {
  success: boolean
  attributeGains: Partial<BeastAttributes>
  experienceGained: number
  message: string
}

// 学习结果
export interface LearnResult {
  success: boolean
  skillId: string
  message: string
}

// 升级结果
export interface UpgradeResult {
  success: boolean
  newLevel: number
  message: string
}

// 进化需求
export interface EvolutionRequirement {
  type: 'level' | 'intimacy' | 'item' | 'condition'
  value: number | string
  description: string
  satisfied: boolean
}

// 兼容性结果
export interface CompatibilityResult {
  compatible: boolean
  successRate: number
  reasons: string[]
}

// 繁殖进度
export interface BreedingProgress {
  pairId: string
  progress: number
  timeRemaining: number
  status: 'breeding' | 'hatching' | 'completed'
}

// 后代预测
export interface OffspringPrediction {
  attributeRange: {
    min: BeastAttributes
    max: BeastAttributes
  }
  possibleSkills: string[]
  rarityChances: Record<BeastRarity, number>
  specialTraits: string[]
}

// 资源消耗
export interface ResourceCost {
  currency: number
  items: Record<string, number>
  energy: number
}

// 神兽统计
export interface BeastStats {
  totalBeasts: number
  beastsByType: Record<BeastType, number>
  beastsByRarity: Record<BeastRarity, number>
  averageLevel: number
  totalBattles: number
  winRate: number
}

// 神兽过滤器
export interface BeastFilter {
  type?: BeastType
  rarity?: BeastRarity
  status?: BeastStatus
  levelRange?: [number, number]
  searchText?: string
}

// 神兽排序
export interface BeastSort {
  field: 'level' | 'experience' | 'intimacy' | 'createdAt' | 'name'
  direction: 'asc' | 'desc'
}

// 神兽列表选项
export interface BeastListOptions {
  filter?: BeastFilter
  sort?: BeastSort
  page?: number
  limit?: number
}

// 神兽商店物品
export interface BeastShopItem {
  id: string
  name: string
  type: 'skill_book' | 'equipment' | 'evolution_stone' | 'capture_tool'
  price: number
  currency: 'gold' | 'gems' | 'tokens'
  description: string
  requirements?: LearnCondition[]
}

// 神兽事件
export interface BeastEvent {
  id: string
  type: 'level_up' | 'skill_learned' | 'evolution' | 'battle_won' | 'breeding_complete'
  beastId: string
  data: Record<string, unknown>
  timestamp: number
  message: string
}

// 神兽成就
export interface BeastAchievement {
  id: string
  name: string
  description: string
  condition: {
    type: 'beast_count' | 'level_reached' | 'battles_won' | 'rare_beast_captured'
    value: number
    beastType?: BeastType
    rarity?: BeastRarity
  }
  reward: {
    type: 'currency' | 'item' | 'title'
    value: number
    itemId?: string
  }
  unlocked: boolean
  progress: number
}

// 神兽配置
export interface BeastConfig {
  maxBeastsPerUser: number
  maxLevel: number
  baseExperienceRequired: number
  experienceGrowthRate: number
  captureRateModifier: number
  trainingCostMultiplier: number
  breedingCooldown: number
  intimacyGrowthRate: number
}

// 导出默认配置
export const DEFAULT_BEAST_CONFIG: BeastConfig = {
  maxBeastsPerUser: 50,
  maxLevel: 100,
  baseExperienceRequired: 100,
  experienceGrowthRate: 1.2,
  captureRateModifier: 1.0,
  trainingCostMultiplier: 1.0,
  breedingCooldown: 24 * 60 * 60 * 1000, // 24小时
  intimacyGrowthRate: 1.0
}