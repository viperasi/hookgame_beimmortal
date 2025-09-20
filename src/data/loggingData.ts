// 伐木系统数据配置
import { ForestArea, Tree, LoggingTool, WoodMaterial, LoggingSkill, LoggingConfig } from '../types/logging';

// 森林区域配置
export const forestAreas: ForestArea[] = [
  {
    id: 'basic_forest',
    name: '普通森林',
    description: '适合新手的基础森林区域，树木种类丰富，伐木难度较低。',
    difficulty: 1,
    unlockLevel: 1,
    isUnlocked: true,
    trees: ['oak', 'pine', 'birch'],
    environment: {
      weather: '晴朗',
      season: '春季',
      bonus: 1.0
    }
  },
  {
    id: 'spiritual_forest',
    name: '灵木林',
    description: '蕴含灵气的森林，生长着珍贵的灵木，需要一定的伐木技能。',
    difficulty: 3,
    unlockLevel: 10,
    isUnlocked: false,
    trees: ['spiritual_oak', 'moon_pine', 'star_birch'],
    environment: {
      weather: '微风',
      season: '夏季',
      bonus: 1.2
    }
  },
  {
    id: 'ancient_forest',
    name: '古树林',
    description: '古老神秘的森林，生长着千年古树，伐木风险与收益并存。',
    difficulty: 5,
    unlockLevel: 25,
    isUnlocked: false,
    trees: ['ancient_oak', 'dragon_pine', 'phoenix_birch'],
    environment: {
      weather: '雾气',
      season: '秋季',
      bonus: 1.5
    }
  }
];

// 树木配置
export const trees: Tree[] = [
  // 普通森林树木
  {
    id: 'oak',
    name: '橡树',
    type: 'common',
    rarity: 1,
    baseYield: 3,
    requiredLevel: 1,
    requiredTool: 'basic_axe',
    loggingTime: 30,
    experience: 10,
    drops: [
      { materialId: 'oak_wood', quantity: 2, probability: 1.0 },
      { materialId: 'oak_bark', quantity: 1, probability: 0.5 }
    ]
  },
  {
    id: 'pine',
    name: '松树',
    type: 'common',
    rarity: 1,
    baseYield: 4,
    requiredLevel: 3,
    requiredTool: 'basic_axe',
    loggingTime: 45,
    experience: 15,
    drops: [
      { materialId: 'pine_wood', quantity: 3, probability: 1.0 },
      { materialId: 'pine_resin', quantity: 1, probability: 0.3 }
    ]
  },
  {
    id: 'birch',
    name: '白桦',
    type: 'common',
    rarity: 2,
    baseYield: 2,
    requiredLevel: 5,
    requiredTool: 'basic_axe',
    loggingTime: 25,
    experience: 12,
    drops: [
      { materialId: 'birch_wood', quantity: 2, probability: 1.0 },
      { materialId: 'birch_bark', quantity: 1, probability: 0.7 }
    ]
  },
  // 灵木林树木
  {
    id: 'spiritual_oak',
    name: '灵橡',
    type: 'spiritual',
    rarity: 3,
    baseYield: 5,
    requiredLevel: 10,
    requiredTool: 'steel_axe',
    loggingTime: 60,
    experience: 30,
    drops: [
      { materialId: 'spiritual_oak_wood', quantity: 3, probability: 1.0 },
      { materialId: 'spiritual_essence', quantity: 1, probability: 0.2 }
    ]
  },
  {
    id: 'moon_pine',
    name: '月松',
    type: 'spiritual',
    rarity: 4,
    baseYield: 6,
    requiredLevel: 15,
    requiredTool: 'steel_axe',
    loggingTime: 90,
    experience: 45,
    drops: [
      { materialId: 'moon_pine_wood', quantity: 4, probability: 1.0 },
      { materialId: 'moonlight_resin', quantity: 1, probability: 0.15 }
    ]
  },
  // 古树林树木
  {
    id: 'ancient_oak',
    name: '千年古橡',
    type: 'legendary',
    rarity: 5,
    baseYield: 10,
    requiredLevel: 25,
    requiredTool: 'spiritual_axe',
    loggingTime: 180,
    experience: 100,
    drops: [
      { materialId: 'ancient_oak_wood', quantity: 8, probability: 1.0 },
      { materialId: 'ancient_essence', quantity: 1, probability: 0.1 },
      { materialId: 'time_crystal', quantity: 1, probability: 0.05 }
    ]
  }
];

// 伐木工具配置
export const loggingTools: LoggingTool[] = [
  {
    id: 'basic_axe',
    name: '基础斧头',
    type: 'axe',
    level: 1,
    efficiency: 1.0,
    durability: 100,
    maxDurability: 100,
    repairCost: 10,
    upgrades: [
      {
        level: 2,
        materials: [{ id: 'iron_ore', quantity: 5 }],
        cost: 50,
        effects: { efficiency: 1.2, durability: 120 }
      }
    ]
  },
  {
    id: 'steel_axe',
    name: '钢制斧头',
    type: 'axe',
    level: 2,
    efficiency: 1.5,
    durability: 200,
    maxDurability: 200,
    repairCost: 25,
    upgrades: [
      {
        level: 3,
        materials: [{ id: 'steel_ingot', quantity: 3 }],
        cost: 100,
        effects: { efficiency: 1.8, durability: 250 }
      }
    ]
  },
  {
    id: 'spiritual_axe',
    name: '灵器斧',
    type: 'spiritual_tool',
    level: 3,
    efficiency: 2.0,
    durability: 300,
    maxDurability: 300,
    repairCost: 50,
    upgrades: [
      {
        level: 4,
        materials: [{ id: 'spiritual_crystal', quantity: 2 }],
        cost: 200,
        effects: { efficiency: 2.5, durability: 400 }
      }
    ]
  },
  {
    id: 'basic_saw',
    name: '基础锯子',
    type: 'saw',
    level: 1,
    efficiency: 0.8,
    durability: 80,
    maxDurability: 80,
    repairCost: 8,
    upgrades: [
      {
        level: 2,
        materials: [{ id: 'iron_ore', quantity: 3 }],
        cost: 40,
        effects: { efficiency: 1.0, durability: 100 }
      }
    ]
  }
];

// 木材配置
export const woodMaterials: WoodMaterial[] = [
  {
    id: 'oak_wood',
    name: '橡木',
    type: 'common',
    quality: 1,
    marketValue: 5,
    description: '坚硬耐用的橡木，是建造和制作的基础材料。',
    uses: ['建造', '制作工具', '燃料'],
    stackSize: 100
  },
  {
    id: 'pine_wood',
    name: '松木',
    type: 'common',
    quality: 1,
    marketValue: 4,
    description: '轻便的松木，适合制作各种器具。',
    uses: ['建造', '制作', '装饰'],
    stackSize: 100
  },
  {
    id: 'birch_wood',
    name: '桦木',
    type: 'common',
    quality: 2,
    marketValue: 6,
    description: '质地细腻的桦木，常用于精细制作。',
    uses: ['精细制作', '装饰', '药材'],
    stackSize: 100
  },
  {
    id: 'spiritual_oak_wood',
    name: '灵橡木',
    type: 'spiritual',
    quality: 3,
    marketValue: 20,
    description: '蕴含灵气的橡木，可用于制作灵器。',
    uses: ['灵器制作', '阵法', '炼丹'],
    stackSize: 50
  },
  {
    id: 'moon_pine_wood',
    name: '月松木',
    type: 'spiritual',
    quality: 4,
    marketValue: 35,
    description: '吸收月华的松木，具有神秘的力量。',
    uses: ['高级灵器', '法阵', '修炼辅助'],
    stackSize: 50
  },
  {
    id: 'ancient_oak_wood',
    name: '千年橡木',
    type: 'legendary',
    quality: 5,
    marketValue: 100,
    description: '千年古橡的木材，蕴含时间的力量。',
    uses: ['传说装备', '时间法阵', '长生药'],
    stackSize: 20
  },
  // 副产品
  {
    id: 'oak_bark',
    name: '橡树皮',
    type: 'common',
    quality: 1,
    marketValue: 2,
    description: '橡树的树皮，可用于制药和染色。',
    uses: ['制药', '染色', '防腐'],
    stackSize: 200
  },
  {
    id: 'pine_resin',
    name: '松脂',
    type: 'common',
    quality: 1,
    marketValue: 8,
    description: '松树分泌的树脂，具有防水和粘合作用。',
    uses: ['防水', '粘合', '制香'],
    stackSize: 100
  },
  {
    id: 'spiritual_essence',
    name: '灵气精华',
    type: 'spiritual',
    quality: 3,
    marketValue: 50,
    description: '从灵木中提取的精华，修炼必备。',
    uses: ['修炼', '炼丹', '灵器强化'],
    stackSize: 50
  }
];

// 伐木技能配置
export const loggingSkills: LoggingSkill[] = [
  {
    id: 'basic_logging',
    name: '基础伐木',
    category: 'efficiency',
    level: 1,
    experience: 0,
    maxExperience: 100,
    effects: [
      { type: 'logging_speed', value: 1.1 },
      { type: 'yield_bonus', value: 0.05 }
    ],
    prerequisites: [],
    unlockLevel: 1
  },
  {
    id: 'tool_mastery',
    name: '工具精通',
    category: 'tool_mastery',
    level: 0,
    experience: 0,
    maxExperience: 200,
    effects: [
      { type: 'tool_efficiency', value: 1.2 },
      { type: 'durability_save', value: 0.1 }
    ],
    prerequisites: ['basic_logging'],
    unlockLevel: 5
  },
  {
    id: 'resource_finder',
    name: '资源探测',
    category: 'resource_bonus',
    level: 0,
    experience: 0,
    maxExperience: 300,
    effects: [
      { type: 'rare_drop_chance', value: 0.15 },
      { type: 'bonus_materials', value: 0.1 }
    ],
    prerequisites: ['basic_logging'],
    unlockLevel: 8
  },
  {
    id: 'spiritual_sensing',
    name: '灵木感知',
    category: 'efficiency',
    level: 0,
    experience: 0,
    maxExperience: 500,
    effects: [
      { type: 'spiritual_tree_access', value: 1 },
      { type: 'spiritual_yield', value: 1.3 }
    ],
    prerequisites: ['tool_mastery', 'resource_finder'],
    unlockLevel: 15
  },
  {
    id: 'ancient_wisdom',
    name: '古木智慧',
    category: 'resource_bonus',
    level: 0,
    experience: 0,
    maxExperience: 1000,
    effects: [
      { type: 'ancient_tree_access', value: 1 },
      { type: 'legendary_drop_chance', value: 0.05 }
    ],
    prerequisites: ['spiritual_sensing'],
    unlockLevel: 25
  }
];

// 伐木系统配置
export const loggingConfig: LoggingConfig = {
  maxInventorySize: 1000,
  autoSaveInterval: 30000, // 30秒
  experienceMultiplier: 1.0,
  skillPointsPerLevel: 1,
  baseLoggingTime: 30, // 30秒
  maxToolDurability: 500
};

// 默认玩家工具（初始拥有）
export const defaultPlayerTools: string[] = ['basic_axe'];

// 默认解锁区域
export const defaultUnlockedAreas: string[] = ['basic_forest'];

// 经验等级表
export const experienceTable: number[] = [
  0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700, 3250,
  3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450, 11500,
  12600, 13750, 14950, 16200, 17500, 18850, 20250, 21700, 23200, 24750
];