// 采矿系统类型定义

// 矿物稀有度
export enum MineralRarity {
  COMMON = 'common',        // 普通
  UNCOMMON = 'uncommon',    // 不常见
  RARE = 'rare',            // 稀有
  EPIC = 'epic',            // 史诗
  LEGENDARY = 'legendary'   // 传说
}

// 矿物分类
export enum MineralCategory {
  METAL = 'metal',          // 金属
  GEM = 'gem',              // 宝石
  CRYSTAL = 'crystal',      // 水晶
  STONE = 'stone'           // 石材
}

// 工具类型
export enum ToolType {
  PICKAXE = 'pickaxe',      // 镐子
  DRILL = 'drill',          // 钻头
  HAMMER = 'hammer',        // 锤子
  SHOVEL = 'shovel'         // 铲子
}

// 技能类型
export enum SkillType {
  EFFICIENCY = 'efficiency',    // 效率类
  DISCOVERY = 'discovery',      // 发现类
  DURABILITY = 'durability',    // 耐久类
  BONUS = 'bonus'               // 奖励类
}

// 效果类型
export enum EffectType {
  MINING_SPEED = 'mining_speed',        // 采矿速度
  TOOL_EFFICIENCY = 'tool_efficiency',  // 工具效率
  DURABILITY_SAVE = 'durability_save',  // 耐久节省
  RARE_FIND = 'rare_find',              // 稀有发现
  EXPERIENCE_BONUS = 'experience_bonus', // 经验加成
  QUANTITY_BONUS = 'quantity_bonus'     // 数量加成
}

// 矿物用途
export interface MineralUse {
  type: 'forging' | 'alchemy' | 'building' | 'trading';
  description: string;
}

// 矿物基础信息
export interface Mineral {
  id: string;
  name: string;
  description: string;
  rarity: MineralRarity;
  baseValue: number;
  category: MineralCategory;
  uses: MineralUse[];
  icon: string;
  color: string;
}

// 矿脉产出矿物配置
export interface VeinMineral {
  mineralId: string;
  probability: number;      // 获得概率 (0-1)
  minQuantity: number;      // 最小数量
  maxQuantity: number;      // 最大数量
}

// 奖励配置
export interface Reward {
  type: 'mineral' | 'experience' | 'skill_point';
  id?: string;              // 物品ID（如果是物品奖励）
  quantity: number;
}

// 矿脉配置
export interface Vein {
  id: string;
  name: string;
  description: string;
  level: number;            // 推荐等级
  difficulty: number;       // 难度系数 (1-10)
  minerals: VeinMineral[];  // 可产出的矿物
  baseTime: number;         // 基础采矿时间(秒)
  experienceReward: number; // 经验奖励
  unlockLevel: number;      // 解锁等级要求
  prerequisites: string[];  // 前置矿脉要求
  explorationCost: number;  // 探索消耗的体力
  discoveryReward: Reward[]; // 首次发现奖励
  icon: string;
  color: string;
}

// 工具效果
export interface ToolEffect {
  type: EffectType;
  value: number;
  description: string;
}

// 制作配方
export interface CraftingRecipe {
  materials: { id: string; quantity: number }[];
  cost: number;             // 制作费用
  requiredLevel: number;    // 需要等级
}

// 升级配方
export interface UpgradeRecipe {
  materials: { id: string; quantity: number }[];
  cost: number;             // 升级费用
  requiredLevel: number;    // 需要等级
}

// 工具配置
export interface Tool {
  id: string;
  name: string;
  description: string;
  type: ToolType;
  level: number;
  efficiency: number;       // 效率加成 (1.0 = 100%)
  durability: number;       // 当前耐久度
  maxDurability: number;    // 最大耐久度
  craftingRecipe?: CraftingRecipe;  // 制作配方
  upgradeRecipe?: UpgradeRecipe;    // 升级配方
  specialEffects: ToolEffect[];     // 特殊效果列表
  icon: string;
  color: string;
}

// 技能效果
export interface SkillEffect {
  type: EffectType;
  value: number[];          // 各等级效果值
  target?: string;          // 作用目标
}

// 技能配置
export interface Skill {
  id: string;
  name: string;
  description: string;
  type: SkillType;
  maxLevel: number;
  unlockLevel: number;      // 解锁等级
  prerequisites: string[];  // 前置技能
  skillPointCost: number[]; // 各等级技能点消耗
  effects: SkillEffect[];   // 技能效果列表
  icon: string;
}

// 采矿进度
export interface MiningProgress {
  veinId: string;
  startTime: number;
  duration: number;         // 总持续时间(毫秒)
  progress: number;         // 当前进度 (0-1)
}

// 采矿结果
export interface MiningResult {
  minerals: { id: string; quantity: number }[];
  experience: number;
  toolDurabilityLoss: number;
}

// 采矿操作类型
export enum MiningOperationType {
  START_MINING = 'start_mining',
  STOP_MINING = 'stop_mining',
  COLLECT_RESULT = 'collect_result',
  EXPLORE_VEIN = 'explore_vein',
  EQUIP_TOOL = 'equip_tool',
  UPGRADE_TOOL = 'upgrade_tool',
  LEARN_SKILL = 'learn_skill'
}

// 采矿状态
export interface MiningState {
  // 基础信息
  level: number;
  experience: number;
  skillPoints: number;
  
  // 当前状态
  currentVein: string | null;
  isActive: boolean;
  progress: MiningProgress | null;
  
  // 发现的矿脉
  discoveredVeins: string[];
  
  // 拥有的工具
  tools: Tool[];
  equippedTool: string | null;
  
  // 学习的技能
  learnedSkills: Record<string, number>; // 技能ID -> 等级
  
  // 统计数据
  totalMined: number;
  totalMinerals: Record<string, number>; // 各种矿物的总获得数量
  
  // 设置
  autoCollect: boolean;     // 自动收集
  notifications: boolean;   // 通知开关
}

// 采矿系统Store接口
export interface MiningStore {
  // 状态
  state: MiningState;
  
  // 基础操作
  initializeMining: () => void;
  resetMining: () => void;
  
  // 矿脉操作
  selectVein: (veinId: string) => boolean;
  exploreVein: (veinId: string) => boolean;
  getAvailableVeins: () => Vein[];
  getVeinById: (veinId: string) => Vein | undefined;
  
  // 采矿操作
  startMining: () => boolean;
  stopMining: () => void;
  collectResult: () => MiningResult | null;
  updateProgress: () => void;
  
  // 工具管理
  equipTool: (toolId: string) => boolean;
  upgradeTool: (toolId: string) => boolean;
  repairTool: (toolId: string) => boolean;
  getEquippedTool: () => Tool | null;
  getToolById: (toolId: string) => Tool | undefined;
  
  // 技能系统
  learnSkill: (skillId: string) => boolean;
  upgradeSkill: (skillId: string) => boolean;
  getSkillLevel: (skillId: string) => number;
  getAvailableSkills: () => Skill[];
  
  // 计算方法
  calculateMiningTime: (veinId: string) => number;
  calculateExperienceGain: (veinId: string) => number;
  calculateToolEfficiency: () => number;
  calculateSkillBonus: (effectType: EffectType) => number;
  
  // 等级系统
  gainExperience: (amount: number) => void;
  checkLevelUp: () => boolean;
  getRequiredExperience: (level: number) => number;
  
  // 设置
  toggleAutoCollect: () => void;
  toggleNotifications: () => void;
  
  // 统计和成就
  getTotalMiningTime: () => number;
  getMostMinedMineral: () => string | null;
  getAchievements: () => string[];
  
  // 辅助方法
  canMine: (veinId: string) => boolean;
  canExplore: (veinId: string) => boolean;
  canLearnSkill: (skillId: string) => boolean;
  canUpgradeTool: (toolId: string) => boolean;
}

// 默认采矿状态
export const DEFAULT_MINING_STATE: MiningState = {
  level: 1,
  experience: 0,
  skillPoints: 0,
  currentVein: null,
  isActive: false,
  progress: null,
  discoveredVeins: ['copper_vein'], // 默认发现铜矿脉
  tools: [],
  equippedTool: null,
  learnedSkills: {},
  totalMined: 0,
  totalMinerals: {},
  autoCollect: false,
  notifications: true
};

// 等级配置
export const MINING_LEVEL_CONFIG = {
  maxLevel: 100,
  baseExperience: 100,
  experienceMultiplier: 1.5,
  skillPointsPerLevel: 1
};

// 工具耐久度配置
export const TOOL_DURABILITY_CONFIG = {
  baseDurabilityLoss: 1,
  repairCostMultiplier: 0.1,
  maxRepairLevel: 10
};