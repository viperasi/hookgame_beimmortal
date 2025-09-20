// 钓鱼系统类型定义

// 钓点配置
export interface FishingSpot {
  id: string;
  name: string;
  description: string;
  difficulty: number; // 1-5难度等级
  unlockLevel: number; // 解锁所需等级
  isUnlocked: boolean;
  fishTypes: string[]; // 包含的鱼类ID列表
  environment: {
    waterType: 'freshwater' | 'saltwater' | 'spiritual';
    depth: 'shallow' | 'medium' | 'deep';
    temperature: 'cold' | 'warm' | 'hot';
    bonus: number; // 环境加成
  };
  timeBonus: {
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
}

// 鱼类配置
export interface Fish {
  id: string;
  name: string;
  type: 'common' | 'rare' | 'epic' | 'legendary' | 'spiritual';
  rarity: number; // 1-5稀有度
  baseSize: number; // 基础大小(cm)
  sizeRange: [number, number]; // 大小范围
  requiredLevel: number; // 所需等级
  preferredBait: string[]; // 偏好鱼饵
  catchDifficulty: number; // 钓取难度
  experience: number; // 获得经验
  nutritionValue: {
    protein: number;
    fat: number;
    vitamins: string[];
  };
  marketValue: number; // 市场价值
  description: string;
}

// 钓具配置
export interface FishingEquipment {
  id: string;
  name: string;
  type: 'rod' | 'reel' | 'line' | 'bait' | 'hook';
  level: number;
  efficiency: number; // 效率倍数
  successRateBonus: number; // 成功率加成
  rareFishBonus: number; // 稀有鱼类加成
  durability: number; // 当前耐久度
  maxDurability: number; // 最大耐久度
  repairCost: number; // 修理费用
  specialEffects: {
    type: string;
    value: number;
  }[];
  upgrades: {
    level: number;
    materials: { id: string; quantity: number }[];
    cost: number;
    effects: {
      efficiency: number;
      durability: number;
      successRate: number;
    };
  }[];
}

// 钓鱼技能配置
export interface FishingSkill {
  id: string;
  name: string;
  category: 'technique' | 'perception' | 'patience' | 'luck';
  level: number;
  experience: number;
  maxExperience: number;
  effects: {
    type: 'success_rate' | 'rare_fish_chance' | 'experience_bonus' | 'size_bonus';
    value: number;
  }[];
  prerequisites: string[]; // 前置技能
  unlockLevel: number;
  description: string;
}

// 鱼类收获记录
export interface FishCatch {
  id: string;
  fishId: string;
  size: number;
  quality: number;
  experience: number;
  caughtDate: string;
}

// 鱼类库存
export interface FishInventory {
  id: string;
  fishId: string;
  quantity: number;
  averageSize: number;
  averageQuality: number;
  lastCaughtDate: string;
}

// 钓鱼会话
export interface FishingSession {
  id: string;
  spotId: string;
  equipmentId: string;
  duration: number;
  successRate: number;
  status: 'preparing' | 'fishing' | 'completed' | 'failed';
  startTime: string;
}

// 钓鱼状态管理接口
export interface FishingState {
  // 基础状态
  currentSpot: string | null;
  selectedEquipment: {
    rod: string | null;
    reel: string | null;
    line: string | null;
    bait: string | null;
    hook: string | null;
  };
  isFishing: boolean;
  fishingProgress: number;
  currentSession: FishingSession | null;
  
  // 数据状态
  fishingSpots: FishingSpot[];
  fishTypes: Fish[];
  equipment: FishingEquipment[];
  skills: FishingSkill[];
  fishInventory: FishInventory[];
  fishCollection: FishCatch[];
  
  // 操作方法
  selectSpot: (spotId: string) => void;
  selectEquipment: (type: string, equipmentId: string) => void;
  startFishing: () => void;
  completeFishing: () => void;
  catchFish: (fishId: string) => void;
  repairEquipment: (equipmentId: string) => void;
  upgradeEquipment: (equipmentId: string, level: number) => void;
  upgradeSkill: (skillId: string) => void;
  
  // 计算方法
  calculateSuccessRate: () => number;
  calculateRareFishChance: () => number;
  calculateFishingTime: () => number;
  canAccessSpot: (spotId: string) => boolean;
  getOptimalEquipment: (fishId: string) => string[];
}

// 钓鱼界面组件属性
export interface FishingInterfaceProps {
  className?: string;
}

// 钓鱼操作结果
export interface FishingResult {
  success: boolean;
  fish?: Fish;
  size?: number;
  quality?: number;
  experience: number;
  message: string;
}

// 钓具升级材料
export interface UpgradeMaterial {
  id: string;
  name: string;
  quantity: number;
  required: number;
}

// 钓鱼统计数据
export interface FishingStats {
  totalCatches: number;
  totalExperience: number;
  rareFishCaught: number;
  bestSize: number;
  favoriteSpot: string;
  totalFishingTime: number;
}