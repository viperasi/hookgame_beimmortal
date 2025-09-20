// 炼器系统类型定义

// 法器类型枚举
export enum ArtifactType {
  WEAPON = 'weapon',      // 武器
  ARMOR = 'armor',        // 防具
  ACCESSORY = 'accessory', // 饰品
  TREASURE = 'treasure'   // 法宝
}

// 法器品质枚举
export enum ArtifactQuality {
  COMMON = 'common',         // 普通
  UNCOMMON = 'uncommon',     // 优秀
  RARE = 'rare',             // 稀有
  EPIC = 'epic',             // 史诗
  LEGENDARY = 'legendary',   // 传说
  MYTHIC = 'mythic'          // 神话
}

// 材料分类枚举
export enum MaterialCategory {
  METAL = 'metal',           // 金属
  GEM = 'gem',               // 宝石
  CRYSTAL = 'crystal',       // 水晶
  ESSENCE = 'essence',       // 精华
  CATALYST = 'catalyst'      // 催化剂
}

// 材料稀有度枚举
export enum MaterialRarity {
  COMMON = 'common',         // 普通
  UNCOMMON = 'uncommon',     // 不常见
  RARE = 'rare',             // 稀有
  EPIC = 'epic',             // 史诗
  LEGENDARY = 'legendary'    // 传说
}

// 炼制状态枚举
export enum RefiningStatus {
  IDLE = 'idle',             // 空闲
  PREPARING = 'preparing',   // 准备中
  REFINING = 'refining',     // 炼制中
  COMPLETED = 'completed',   // 完成
  FAILED = 'failed'          // 失败
}

// 属性类型枚举
export enum AttributeType {
  ATTACK = 'attack',         // 攻击力
  DEFENSE = 'defense',       // 防御力
  HEALTH = 'health',         // 生命值
  MANA = 'mana',             // 法力值
  SPEED = 'speed',           // 速度
  CRITICAL = 'critical',     // 暴击率
  ACCURACY = 'accuracy',     // 命中率
  EVASION = 'evasion'        // 闪避率
}

// 属性接口
export interface Attribute {
  type: AttributeType;
  value: number;
  percentage?: boolean;      // 是否为百分比属性
}

// 属性范围接口
export interface AttributeRange {
  type: AttributeType;
  min: number;
  max: number;
  percentage?: boolean;
}

// 强化效果接口
export interface Enhancement {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  effects: Attribute[];
}

// 特殊效果接口
export interface SpecialEffect {
  id: string;
  name: string;
  description: string;
  trigger: string;           // 触发条件
  effect: string;            // 效果描述
  value: number;
}

// 套装效果接口
export interface SetBonus {
  setId: string;
  setName: string;
  requiredPieces: number;
  bonusEffects: Attribute[];
}

// 法器接口
export interface Artifact {
  id: string;
  name: string;
  description: string;
  type: ArtifactType;
  level: number;
  quality: ArtifactQuality;
  
  // 基础属性
  baseAttributes: Attribute[];
  
  // 强化相关
  enhancementLevel: number;
  enhancements: Enhancement[];
  maxEnhancements: number;
  
  // 特殊效果
  specialEffects: SpecialEffect[];
  setBonus?: SetBonus;
  
  // 制作信息
  craftedBy: string;
  craftTime: number;
  materials: string[];
  
  // 耐久度
  durability: number;
  maxDurability: number;
}

// 材料需求接口
export interface MaterialRequirement {
  materialId: string;
  quantity: number;
  minQuality: number;
  optional: boolean;
  substitutes: string[];     // 可替代材料
}

// 研究消耗接口
export interface ResearchCost {
  skillPoints: number;
  materials: MaterialRequirement[];
  time: number;              // 研究时间(秒)
}

// 品质范围接口
export interface QualityRange {
  min: ArtifactQuality;
  max: ArtifactQuality;
}

// 配方接口
export interface Recipe {
  id: string;
  name: string;
  description: string;
  type: ArtifactType;
  level: number;
  
  // 制作要求
  materials: MaterialRequirement[];
  baseTime: number;          // 基础炼制时间(秒)
  baseDifficulty: number;    // 基础难度 (1-10)
  baseSuccessRate: number;   // 基础成功率 (0-1)
  
  // 学习条件
  unlockLevel: number;       // 解锁等级
  prerequisites: string[];   // 前置配方
  researchCost: ResearchCost; // 研究消耗
  
  // 产出配置
  baseAttributes: AttributeRange[]; // 基础属性范围
  possibleEnhancements: string[];   // 可能的强化效果
  qualityRange: QualityRange;       // 品质范围
  
  // 学习状态
  learned: boolean;
  researchProgress: number;  // 研究进度 (0-1)
}

// 炼器材料接口
export interface RefiningMaterial {
  id: string;
  name: string;
  description: string;
  category: MaterialCategory;
  quality: number;           // 材料品质 (1-10)
  
  // 属性
  properties: MaterialProperty[];
  rarity: MaterialRarity;
  
  // 来源
  sources: MaterialSource[];
  
  // 用途
  usages: MaterialUsage[];
  
  // 处理
  processable: boolean;
  processResults: ProcessResult[];
  
  // 市场价值
  baseValue: number;
  
  // 存储信息
  stackSize: number;
}

// 材料属性接口
export interface MaterialProperty {
  type: string;
  value: number;
  description: string;
}

// 材料来源接口
export interface MaterialSource {
  type: 'mining' | 'forging' | 'monster' | 'shop' | 'quest';
  location?: string;
  difficulty?: number;
  dropRate?: number;
}

// 材料用途接口
export interface MaterialUsage {
  recipeId: string;
  quantity: number;
  importance: 'primary' | 'secondary' | 'optional';
}

// 处理结果接口
export interface ProcessResult {
  resultId: string;
  quantity: number;
  successRate: number;
  requiredTools: string[];
}

// 炼器炉能力接口
export interface FurnaceAbility {
  id: string;
  name: string;
  description: string;
  effect: AbilityEffect;
}

// 能力效果接口
export interface AbilityEffect {
  type: 'success_rate' | 'quality' | 'speed' | 'special';
  value: number;
  condition?: string;
}

// 升级需求接口
export interface UpgradeRequirement {
  materialId: string;
  quantity: number;
  cost: number;
}

// 炼器炉接口
export interface Furnace {
  id: string;
  name: string;
  description: string;
  level: number;
  
  // 性能属性
  maxTemperature: number;    // 最高温度
  temperatureStability: number; // 温度稳定性
  energyEfficiency: number;  // 能量效率
  
  // 加成效果
  successRateBonus: number;  // 成功率加成
  qualityBonus: number;      // 品质加成
  speedBonus: number;        // 速度加成
  
  // 特殊能力
  specialAbilities: FurnaceAbility[];
  supportedTypes: ArtifactType[]; // 支持的法器类型
  
  // 升级相关
  upgradeRequirements: UpgradeRequirement[];
  maxLevel: number;
  
  // 状态
  currentTemperature: number;
  isActive: boolean;
  condition: number;         // 炉子状况 (0-1)
}

// 炼制进度接口
export interface RefiningProgress {
  id: string;
  recipeId: string;
  startTime: number;
  estimatedEndTime: number;
  currentPhase: RefiningPhase;
  
  // 进度信息
  overallProgress: number;   // 总进度 (0-1)
  phaseProgress: number;     // 当前阶段进度 (0-1)
  
  // 状态信息
  currentTemperature: number;
  targetTemperature: number;
  stability: number;
  
  // 成功率
  currentSuccessRate: number;
  qualityPrediction: ArtifactQuality;
  
  // 材料消耗
  materialsUsed: Record<string, number>;
  
  // 事件日志
  events: RefiningEvent[];
}

// 炼制阶段枚举
export enum RefiningPhase {
  PREPARATION = 'preparation', // 准备阶段
  HEATING = 'heating',         // 加热阶段
  MELTING = 'melting',         // 熔炼阶段
  SHAPING = 'shaping',         // 塑形阶段
  COOLING = 'cooling',         // 冷却阶段
  FINISHING = 'finishing'      // 完成阶段
}

// 炼制事件接口
export interface RefiningEvent {
  timestamp: number;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
  impact?: number;           // 对成功率的影响
}

// 炼器系统状态接口
export interface RefiningState {
  // 基础信息
  level: number;
  experience: number;
  skillPoints: number;
  
  // 当前状态
  currentRecipe: string | null;
  isRefining: boolean;
  progress: RefiningProgress | null;
  
  // 学习的配方
  learnedRecipes: string[];
  researchProgress: Record<string, number>;
  
  // 拥有的炼器炉
  furnaces: Furnace[];
  activeFurnace: string | null;
  
  // 制作的法器
  artifacts: Artifact[];
  
  // 学习的技能
  learnedSkills: Record<string, number>;
  
  // 统计数据
  totalRefined: number;
  successfulRefinements: number;
  artifactsByType: Record<string, number>;
  
  // 设置
  autoMode: boolean;         // 自动模式
  notifications: boolean;    // 通知开关
  
  // 最后更新时间
  lastUpdated: number;
}

// 炼器操作类型枚举
export enum RefiningAction {
  START_REFINING = 'start_refining',
  CONTROL_TEMPERATURE = 'control_temperature',
  ADD_MATERIAL = 'add_material',
  CANCEL_REFINING = 'cancel_refining',
  COMPLETE_REFINING = 'complete_refining',
  LEARN_RECIPE = 'learn_recipe',
  UPGRADE_FURNACE = 'upgrade_furnace'
}

// 炼器结果接口
export interface RefiningResult {
  success: boolean;
  artifact?: Artifact;
  experience: number;
  skillPoints: number;
  materialsReturned: Record<string, number>; // 失败时返回的材料
  message: string;
  quality: ArtifactQuality;
  bonusEffects: string[];    // 额外获得的效果
}

// 默认配置
export const DEFAULT_REFINING_LEVEL = 1;
export const MAX_REFINING_LEVEL = 100;
export const EXPERIENCE_PER_LEVEL = 1000;
export const SKILL_POINTS_PER_LEVEL = 2;

// 默认炼器状态
export const DEFAULT_REFINING_STATE: RefiningState = {
  level: DEFAULT_REFINING_LEVEL,
  experience: 0,
  skillPoints: 0,
  currentRecipe: null,
  isRefining: false,
  progress: null,
  learnedRecipes: ['basic_sword'],
  researchProgress: {},
  furnaces: [],
  activeFurnace: null,
  artifacts: [],
  learnedSkills: {},
  totalRefined: 0,
  successfulRefinements: 0,
  artifactsByType: {},
  autoMode: false,
  notifications: true,
  lastUpdated: Date.now()
};

// 炼器炉等级配置
export const FURNACE_LEVEL_CONFIG = {
  1: { maxTemp: 1000, stability: 0.8, efficiency: 1.0 },
  2: { maxTemp: 1200, stability: 0.85, efficiency: 1.1 },
  3: { maxTemp: 1500, stability: 0.9, efficiency: 1.2 },
  4: { maxTemp: 1800, stability: 0.92, efficiency: 1.3 },
  5: { maxTemp: 2000, stability: 0.95, efficiency: 1.5 }
};