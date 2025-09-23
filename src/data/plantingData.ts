// 种植系统数据配置
import type {
  SeedType,
  PlantingSkill,
  PlantingTool,
  PlantingConfig,
  CareType
} from '../types/planting';

// 种子类型数据
export const seedTypes: SeedType[] = [
  {
    id: 'lingcao_seed',
    name: '灵草种子',
    category: 'herb',
    rarity: 'common',
    growthTime: 3600, // 1小时
    baseYield: 2,
    purchasePrice: 10,
    description: '最基础的灵药种子，生长周期短，适合新手种植',
    growthRequirements: {
      minHumidity: 30,
      maxHumidity: 80,
      minTemperature: 15,
      maxTemperature: 35,
      minSpiritualEnergy: 50
    },
    possibleProducts: [
      {
        itemId: 'lingcao',
        baseQuantity: 2,
        qualityMultiplier: 1.0
      }
    ],
    icon: '🌿'
  },
  {
    id: 'huichun_flower_seed',
    name: '回春花种子',
    category: 'flower',
    rarity: 'uncommon',
    growthTime: 7200, // 2小时
    baseYield: 1,
    purchasePrice: 25,
    description: '珍贵的治疗系灵药，炼制回血丹的主要材料',
    growthRequirements: {
      minHumidity: 40,
      maxHumidity: 70,
      minTemperature: 20,
      maxTemperature: 30,
      minSpiritualEnergy: 80
    },
    possibleProducts: [
      {
        itemId: 'huichun_flower',
        baseQuantity: 1,
        qualityMultiplier: 1.5
      }
    ],
    icon: '🌸'
  },
  {
    id: 'juling_fruit_seed',
    name: '聚灵果种子',
    category: 'fruit',
    rarity: 'rare',
    growthTime: 14400, // 4小时
    baseYield: 1,
    purchasePrice: 50,
    description: '稀有的灵果种子，果实富含灵气，炼丹上品',
    growthRequirements: {
      minHumidity: 50,
      maxHumidity: 90,
      minTemperature: 25,
      maxTemperature: 35,
      minSpiritualEnergy: 120
    },
    possibleProducts: [
      {
        itemId: 'juling_fruit',
        baseQuantity: 1,
        qualityMultiplier: 2.0
      }
    ],
    icon: '🍇'
  },
  {
    id: 'qiannian_ginseng_seed',
    name: '千年人参种子',
    category: 'root',
    rarity: 'epic',
    growthTime: 86400, // 24小时
    baseYield: 1,
    purchasePrice: 200,
    description: '传说中的千年人参，极其珍贵的炼丹材料',
    growthRequirements: {
      minHumidity: 60,
      maxHumidity: 80,
      minTemperature: 18,
      maxTemperature: 25,
      minSpiritualEnergy: 180
    },
    possibleProducts: [
      {
        itemId: 'qiannian_ginseng',
        baseQuantity: 1,
        qualityMultiplier: 3.0
      }
    ],
    icon: '🥕'
  },
  {
    id: 'tianshan_snow_lotus_seed',
    name: '天山雪莲种子',
    category: 'flower',
    rarity: 'legendary',
    growthTime: 172800, // 48小时
    baseYield: 1,
    purchasePrice: 500,
    description: '传说中的天山雪莲，万年难遇的仙药',
    growthRequirements: {
      minHumidity: 20,
      maxHumidity: 40,
      minTemperature: 0,
      maxTemperature: 10,
      minSpiritualEnergy: 250
    },
    possibleProducts: [
      {
        itemId: 'tianshan_snow_lotus',
        baseQuantity: 1,
        qualityMultiplier: 5.0
      }
    ],
    icon: '❄️'
  }
];

// 种植工具数据
export const plantingTools: PlantingTool[] = [
  {
    id: 'basic_watering_can',
    name: '基础水壶',
    type: 'water',
    effectMultiplier: 1.0,
    durability: 100,
    maxDurability: 100,
    description: '普通的浇水工具，提供基础的浇水效果',
    icon: '🪣'
  },
  {
    id: 'spiritual_watering_can',
    name: '灵泉水壶',
    type: 'water',
    effectMultiplier: 1.5,
    durability: 80,
    maxDurability: 80,
    description: '注入灵泉的水壶，浇水效果更佳',
    icon: '💧'
  },
  {
    id: 'basic_fertilizer',
    name: '基础肥料',
    type: 'fertilize',
    effectMultiplier: 1.0,
    durability: 50,
    maxDurability: 50,
    description: '普通的植物肥料，提供基础营养',
    icon: '🌱'
  },
  {
    id: 'spiritual_fertilizer',
    name: '灵气肥料',
    type: 'fertilize',
    effectMultiplier: 2.0,
    durability: 30,
    maxDurability: 30,
    description: '富含灵气的高级肥料，大幅提升植物品质',
    icon: '✨'
  },
  {
    id: 'weeding_hoe',
    name: '除草锄',
    type: 'weed',
    effectMultiplier: 1.0,
    durability: 200,
    maxDurability: 200,
    description: '专门用于除草的工具，保持土壤清洁',
    icon: '🔨'
  },
  {
    id: 'pest_spray',
    name: '驱虫喷雾',
    type: 'pest_control',
    effectMultiplier: 1.0,
    durability: 20,
    maxDurability: 20,
    description: '天然的驱虫剂，保护植物免受害虫侵扰',
    icon: '🧴'
  }
];

// 初始技能数据
export const initialSkills: PlantingSkill[] = [
  {
    id: 'basic_planting',
    skillName: '基础种植',
    level: 1,
    experience: 0,
    maxExperience: 100,
    specialization: 'general',
    unlockedAbilities: ['basic_plant', 'basic_water', 'basic_harvest'],
    lastUpdated: Date.now()
  },
  {
    id: 'herb_cultivation',
    skillName: '灵药培育',
    level: 1,
    experience: 0,
    maxExperience: 150,
    specialization: 'herb_cultivation',
    unlockedAbilities: ['herb_identification', 'quality_enhancement'],
    lastUpdated: Date.now()
  },
  {
    id: 'soil_improvement',
    skillName: '土壤改良',
    level: 1,
    experience: 0,
    maxExperience: 120,
    specialization: 'soil_improvement',
    unlockedAbilities: ['soil_analysis', 'fertility_boost'],
    lastUpdated: Date.now()
  },
  {
    id: 'growth_acceleration',
    skillName: '催熟术',
    level: 1,
    experience: 0,
    maxExperience: 200,
    specialization: 'growth_acceleration',
    unlockedAbilities: ['time_acceleration', 'growth_boost'],
    lastUpdated: Date.now()
  }
];

// 种植配置
export const plantingConfig: PlantingConfig = {
  maxFields: 5,
  baseGrowthTime: 3600, // 1小时
  qualityLevels: [
    { name: '普通', multiplier: 1.0, color: '#9CA3AF' },
    { name: '优良', multiplier: 1.5, color: '#10B981' },
    { name: '精品', multiplier: 2.0, color: '#3B82F6' },
    { name: '极品', multiplier: 3.0, color: '#8B5CF6' },
    { name: '传说', multiplier: 5.0, color: '#F59E0B' }
  ],
  environmentEffects: [
    {
      type: 'humidity',
      optimalRange: [50, 70],
      effectOnGrowth: 0.2,
      effectOnQuality: 0.15
    },
    {
      type: 'temperature',
      optimalRange: [20, 30],
      effectOnGrowth: 0.15,
      effectOnQuality: 0.1
    },
    {
      type: 'spiritual_energy',
      optimalRange: [100, 150],
      effectOnGrowth: 0.3,
      effectOnQuality: 0.25
    }
  ],
  careEffects: [
    {
      type: 'water',
      healthBonus: 10,
      qualityBonus: 0.05,
      duration: 3600 // 1小时
    },
    {
      type: 'fertilize',
      healthBonus: 5,
      qualityBonus: 0.15,
      duration: 7200 // 2小时
    },
    {
      type: 'weed',
      healthBonus: 15,
      qualityBonus: 0.1,
      duration: 14400 // 4小时
    },
    {
      type: 'pest_control',
      healthBonus: 20,
      qualityBonus: 0.08,
      duration: 10800 // 3小时
    }
  ]
};

// 经验值计算公式
export const experienceFormulas = {
  // 种植经验
  planting: (seedRarity: string) => {
    const rarityMultipliers = {
      common: 1,
      uncommon: 2,
      rare: 4,
      epic: 8,
      legendary: 16
    };
    return 10 * (rarityMultipliers[seedRarity as keyof typeof rarityMultipliers] || 1);
  },
  
  // 护理经验
  caring: (careType: CareType) => {
    const careMultipliers = {
      water: 1,
      fertilize: 2,
      weed: 3,
      pest_control: 4
    };
    return 5 * careMultipliers[careType];
  },
  
  // 收获经验
  harvesting: (quality: number, quantity: number) => {
    return Math.floor(quality * quantity * 15);
  },
  
  // 技能升级所需经验
  skillLevelUp: (currentLevel: number) => {
    return Math.floor(100 * Math.pow(1.5, currentLevel - 1));
  }
};

// 品质计算公式
export const qualityCalculation = {
  // 基础品质计算
  calculateBaseQuality: (crop: { health: number; seedTypeId: string }, environment: { humidity: number; temperature: number; spiritualEnergy: number }) => {
    let quality = 1.0;
    
    // 健康度影响
    quality *= (crop.health / 100);
    
    // 环境影响
    const seedType = seedTypes.find(s => s.id === crop.seedTypeId);
    if (seedType) {
      const req = seedType.growthRequirements;
      
      // 湿度影响
      if (environment.humidity >= req.minHumidity && environment.humidity <= req.maxHumidity) {
        quality *= 1.2;
      }
      
      // 温度影响
      if (environment.temperature >= req.minTemperature && environment.temperature <= req.maxTemperature) {
        quality *= 1.15;
      }
      
      // 灵气影响
      if (environment.spiritualEnergy >= req.minSpiritualEnergy) {
        quality *= 1.3;
      }
    }
    
    return Math.min(quality, 5.0); // 最高5倍品质
  },
  
  // 护理加成计算
  calculateCareBonus: (careRecords: { careType: string; performedAt: number }[]) => {
    let bonus = 0;
    const now = Date.now();
    
    careRecords.forEach(record => {
      const timeDiff = now - record.performedAt;
      const careConfig = plantingConfig.careEffects.find(c => c.type === record.careType);
      
      if (careConfig && timeDiff < careConfig.duration * 1000) {
        bonus += careConfig.qualityBonus;
      }
    });
    
    return Math.min(bonus, 2.0); // 最高2倍护理加成
  }
};

// 默认灵田配置
export const defaultFields = [
  {
    id: 'field_1',
    name: '初级灵田',
    level: 1,
    maxSlots: 9,
    humidity: 50,
    temperature: 25,
    spiritualEnergy: 100,
    slots: [],
    upgradeMaterials: [
      { itemId: 'spirit_stone', quantity: 100 },
      { itemId: 'fertile_soil', quantity: 50 }
    ],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];

// 生成初始种植位
export const generateInitialSlots = (fieldId: string, maxSlots: number) => {
  const slots = [];
  const gridSize = Math.ceil(Math.sqrt(maxSlots));
  
  for (let i = 0; i < maxSlots; i++) {
    const x = i % gridSize;
    const y = Math.floor(i / gridSize);
    
    slots.push({
      id: `slot_${fieldId}_${i}`,
      fieldId,
      position: { x, y },
      status: 'empty' as const,
      soilQuality: 1.0
    });
  }
  
  return slots;
};

// 导出所有数据
export {
  seedTypes as SEED_TYPES,
  plantingTools as PLANTING_TOOLS,
  initialSkills as INITIAL_SKILLS,
  plantingConfig as PLANTING_CONFIG,
  defaultFields as DEFAULT_FIELDS
};