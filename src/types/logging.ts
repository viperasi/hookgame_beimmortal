// 伐木系统类型定义

// 森林区域配置
export interface ForestArea {
  id: string;
  name: string;
  description: string;
  difficulty: number; // 1-5难度等级
  unlockLevel: number; // 解锁所需等级
  isUnlocked: boolean;
  trees: string[]; // 包含的树木ID列表
  environment: {
    weather: string;
    season: string;
    bonus: number; // 环境加成
  };
}

// 树木配置
export interface Tree {
  id: string;
  name: string;
  type: 'common' | 'spiritual' | 'rare' | 'legendary';
  rarity: number; // 1-5稀有度
  baseYield: number; // 基础产量
  requiredLevel: number; // 所需等级
  requiredTool: string; // 所需工具类型
  loggingTime: number; // 伐木时间(秒)
  experience: number; // 获得经验
  drops: {
    materialId: string;
    quantity: number;
    probability: number;
  }[];
}

// 伐木工具配置
export interface LoggingTool {
  id: string;
  name: string;
  type: 'axe' | 'saw' | 'spiritual_tool';
  level: number;
  efficiency: number; // 效率倍数
  durability: number; // 当前耐久度
  maxDurability: number; // 最大耐久度
  repairCost: number; // 修理费用
  upgrades: {
    level: number;
    materials: { id: string; quantity: number }[];
    cost: number;
    effects: {
      efficiency: number;
      durability: number;
    };
  }[];
}

// 木材配置
export interface WoodMaterial {
  id: string;
  name: string;
  type: 'common' | 'spiritual' | 'rare' | 'legendary';
  quality: number; // 1-5品质等级
  marketValue: number; // 市场价值
  description: string;
  uses: string[]; // 用途列表
  stackSize: number; // 堆叠上限
}

// 伐木技能配置
export interface LoggingSkill {
  id: string;
  name: string;
  category: 'efficiency' | 'tool_mastery' | 'resource_bonus';
  level: number;
  experience: number;
  maxExperience: number;
  effects: {
    type: string;
    value: number;
  }[];
  speedBonus?: number;
  yieldBonus?: number;
  qualityBonus?: number;
  prerequisites: string[]; // 前置技能
  unlockLevel: number;
}

// 木材库存
export interface WoodInventory {
  id: string;
  materialId: string;
  quantity: number;
  quality: number;
  acquiredDate: string;
}

// 伐木操作
export interface LoggingOperation {
  id: string;
  treeId: string;
  toolId: string;
  duration: number;
  efficiency: number;
  status: 'idle' | 'logging' | 'completed';
  startTime: string;
  progress: number; // 0-100
}

// 状态管理接口
export interface LoggingState {
  // 基础状态
  currentArea: string | null;
  selectedTree: string | null;
  selectedTool: string | null;
  isLogging: boolean;
  loggingProgress: number;
  currentOperation: LoggingOperation | null;
  
  // 数据状态
  forestAreas: ForestArea[];
  trees: Tree[];
  tools: LoggingTool[];
  materials: WoodMaterial[];
  skills: LoggingSkill[];
  inventory: WoodInventory[];
  
  // 玩家状态
  playerLevel: number;
  totalExperience: number;
  skillPoints: number;
  
  // 操作方法
  selectArea: (areaId: string) => void;
  selectTree: (treeId: string) => void;
  selectTool: (toolId: string) => void;
  startLogging: () => void;
  completeLogging: () => void;
  cancelLogging: () => void;
  repairTool: (toolId: string) => void;
  upgradeTool: (toolId: string, level: number) => void;
  upgradeSkill: (skillId: string) => void;
  
  // 计算方法
  calculateLoggingTime: (treeId: string, toolId: string) => number;
  calculateYield: (treeId: string, toolId: string) => number;
  canAccessArea: (areaId: string) => boolean;
  canUseTree: (treeId: string) => boolean;
  canUseTool: (toolId: string) => boolean;
  
  // 初始化方法
  initializeData: () => void;
  loadPlayerData: () => void;
  savePlayerData: () => void;
}

// 伐木事件类型
export type LoggingEventType = 
  | 'area_selected'
  | 'tree_selected'
  | 'tool_selected'
  | 'logging_started'
  | 'logging_completed'
  | 'logging_cancelled'
  | 'tool_repaired'
  | 'tool_upgraded'
  | 'skill_upgraded'
  | 'material_obtained';

// 伐木事件
export interface LoggingEvent {
  type: LoggingEventType;
  timestamp: number;
  data: {
    [key: string]: string | number | boolean | object;
  };
}

// 伐木统计
export interface LoggingStats {
  totalLoggingTime: number;
  totalMaterialsObtained: number;
  totalExperienceGained: number;
  areasUnlocked: number;
  toolsOwned: number;
  skillsLearned: number;
}

// 伐木配置
export interface LoggingConfig {
  maxInventorySize: number;
  autoSaveInterval: number;
  experienceMultiplier: number;
  skillPointsPerLevel: number;
  baseLoggingTime: number;
  maxToolDurability: number;
}