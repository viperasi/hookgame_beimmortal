// 种植系统类型定义

// 基础类型
export type PlantGrowthStage = 'seed' | 'sprout' | 'growing' | 'flowering' | 'mature' | 'withered';
export type CareType = 'water' | 'fertilize' | 'weed' | 'pest_control';
export type SeedRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type CropCategory = 'herb' | 'flower' | 'fruit' | 'root' | 'tree';
export type FieldStatus = 'empty' | 'planted' | 'growing' | 'ready' | 'withered';
export type EnvironmentType = 'humidity' | 'temperature' | 'spiritual_energy';
export type SkillSpecialization = 'general' | 'herb_cultivation' | 'soil_improvement' | 'growth_acceleration';

// 位置坐标
export interface Position {
  x: number;
  y: number;
}

// 种子类型
export interface SeedType {
  id: string;
  name: string;
  category: CropCategory;
  rarity: SeedRarity;
  growthTime: number; // 生长时间（秒）
  baseYield: number; // 基础产量
  purchasePrice: number; // 购买价格
  description: string;
  growthRequirements: {
    minHumidity: number;
    maxHumidity: number;
    minTemperature: number;
    maxTemperature: number;
    minSpiritualEnergy: number;
  };
  possibleProducts: {
    itemId: string;
    baseQuantity: number;
    qualityMultiplier: number;
  }[];
  icon: string;
}

// 种植位
export interface PlantSlot {
  id: string;
  fieldId: string;
  position: Position;
  status: FieldStatus;
  soilQuality: number; // 土壤品质 0-2
  plantedCrop?: PlantedCrop;
}

// 种植的作物
export interface PlantedCrop {
  id: string;
  slotId: string;
  seedTypeId: string;
  growthStage: PlantGrowthStage;
  health: number; // 0-100
  qualityPotential: number; // 品质潜力 0-3
  plantedAt: number; // 时间戳
  matureAt: number; // 成熟时间戳
  lastCaredAt?: number; // 最后护理时间
  growthModifiers: {
    waterLevel: number; // 水分等级 0-100
    fertilizeLevel: number; // 肥料等级 0-100
    pestResistance: number; // 抗虫害等级 0-100
  };
}

// 灵田
export interface PlantingField {
  id: string;
  name: string;
  level: number;
  maxSlots: number;
  humidity: number; // 湿度 0-100
  temperature: number; // 温度 0-50
  spiritualEnergy: number; // 灵气浓度 0-200
  slots: PlantSlot[];
  upgradeMaterials: {
    itemId: string;
    quantity: number;
  }[];
  createdAt: number;
  updatedAt: number;
}

// 护理记录
export interface CareRecord {
  id: string;
  cropId: string;
  careType: CareType;
  effectValue: number;
  toolUsed?: string;
  performedAt: number;
  costMaterials: {
    itemId: string;
    quantity: number;
  }[];
}

// 收获记录
export interface HarvestRecord {
  id: string;
  cropId: string;
  harvestedItems: {
    itemId: string;
    quantity: number;
    quality: number;
  }[];
  totalQuality: number;
  experienceGained: number;
  bonusSeeds: {
    seedTypeId: string;
    quantity: number;
  }[];
  harvestedAt: number;
}

// 种植技能
export interface PlantingSkill {
  id: string;
  skillName: string;
  level: number;
  experience: number;
  maxExperience: number;
  specialization: SkillSpecialization;
  unlockedAbilities: string[];
  lastUpdated: number;
}

// 技能效果
export interface SkillEffect {
  id: string;
  skillId: string;
  effectType: string;
  effectValue: number;
  conditions: Record<string, unknown>;
}

// 环境调节
export interface EnvironmentAdjustment {
  type: EnvironmentType;
  value: number;
  duration: number; // 持续时间（秒）
  cost: {
    itemId: string;
    quantity: number;
  }[];
}

// 种植工具
export interface PlantingTool {
  id: string;
  name: string;
  type: CareType;
  effectMultiplier: number; // 效果倍数
  durability: number; // 耐久度
  maxDurability: number;
  description: string;
  icon: string;
}

// API 请求/响应类型
export interface PlantSeedRequest {
  fieldId: string;
  seedId: string;
  position: Position;
  quantity: number;
}

export interface PlantSeedResponse {
  success: boolean;
  plantId?: string;
  message: string;
}

export interface CareOperationRequest {
  plantId: string;
  operationType: CareType;
  toolId?: string;
}

export interface CareOperationResponse {
  success: boolean;
  effectValue: number;
  plantStatus: PlantedCrop;
}

export interface HarvestRequest {
  plantId: string;
}

export interface HarvestResponse {
  success: boolean;
  harvestedItems: {
    itemId: string;
    quantity: number;
    quality: number;
  }[];
  experience: number;
  seeds?: {
    seedTypeId: string;
    quantity: number;
  }[];
}

export interface UpgradeFieldRequest {
  fieldId: string;
  targetLevel: number;
  materials: {
    itemId: string;
    quantity: number;
  }[];
}

export interface UpgradeFieldResponse {
  success: boolean;
  newLevel: number;
  unlockedFeatures: string[];
}

export interface AdjustEnvironmentRequest {
  fieldId: string;
  adjustments: EnvironmentAdjustment[];
}

// 种植状态
export interface PlantingState {
  fields: PlantingField[];
  seedInventory: {
    seedTypeId: string;
    quantity: number;
  }[];
  tools: PlantingTool[];
  skills: PlantingSkill[];
  careRecords: CareRecord[];
  harvestRecords: HarvestRecord[];
  currentFieldId: string | null;
  selectedSeedId: string | null;
  isPlanting: boolean;
  isHarvesting: boolean;
  lastUpdateTime: number;
}

// 种植统计
export interface PlantingStats {
  totalPlantsGrown: number;
  totalHarvests: number;
  totalExperience: number;
  averageQuality: number;
  favoriteSeeds: {
    seedTypeId: string;
    count: number;
  }[];
  skillLevels: {
    skillName: string;
    level: number;
  }[];
}

// 种植配置
export interface PlantingConfig {
  maxFields: number;
  baseGrowthTime: number;
  qualityLevels: {
    name: string;
    multiplier: number;
    color: string;
  }[];
  environmentEffects: {
    type: EnvironmentType;
    optimalRange: [number, number];
    effectOnGrowth: number;
    effectOnQuality: number;
  }[];
  careEffects: {
    type: CareType;
    healthBonus: number;
    qualityBonus: number;
    duration: number;
  }[];
}