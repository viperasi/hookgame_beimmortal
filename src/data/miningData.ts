// 采矿系统基础数据配置
import {
  Mineral,
  Vein,
  Tool,
  Skill,
  MineralRarity,
  MineralCategory,
  ToolType,
  SkillType,
  EffectType
} from '../types/mining';

// 基础矿物配置
export const MINING_MINERALS: Mineral[] = [
  // 金属类
  {
    id: 'copper_ore',
    name: '铜矿石',
    description: '最常见的金属矿石，是锻造的基础材料',
    rarity: MineralRarity.COMMON,
    baseValue: 5,
    category: MineralCategory.METAL,
    uses: [
      { type: 'forging', description: '制作基础武器和工具' },
      { type: 'trading', description: '基础交易货币' }
    ],
    icon: '🟫',
    color: '#CD7F32'
  },
  {
    id: 'iron_ore',
    name: '铁矿石',
    description: '坚固的金属矿石，锻造中级装备的主要材料',
    rarity: MineralRarity.UNCOMMON,
    baseValue: 15,
    category: MineralCategory.METAL,
    uses: [
      { type: 'forging', description: '制作中级武器和防具' },
      { type: 'building', description: '建造设施' }
    ],
    icon: '⚫',
    color: '#708090'
  },
  {
    id: 'silver_ore',
    name: '银矿石',
    description: '珍贵的白色金属，具有特殊的魔法传导性',
    rarity: MineralRarity.RARE,
    baseValue: 50,
    category: MineralCategory.METAL,
    uses: [
      { type: 'forging', description: '制作魔法武器' },
      { type: 'alchemy', description: '炼制高级丹药' },
      { type: 'trading', description: '高价值交易' }
    ],
    icon: '⚪',
    color: '#C0C0C0'
  },
  {
    id: 'gold_ore',
    name: '金矿石',
    description: '极其珍贵的黄金矿石，财富的象征',
    rarity: MineralRarity.EPIC,
    baseValue: 100,
    category: MineralCategory.METAL,
    uses: [
      { type: 'forging', description: '制作传说装备' },
      { type: 'trading', description: '顶级交易货币' }
    ],
    icon: '🟡',
    color: '#FFD700'
  },
  {
    id: 'mithril_ore',
    name: '秘银矿石',
    description: '传说中的神秘金属，轻如羽毛却坚如钢铁',
    rarity: MineralRarity.LEGENDARY,
    baseValue: 500,
    category: MineralCategory.METAL,
    uses: [
      { type: 'forging', description: '制作神器级装备' },
      { type: 'alchemy', description: '炼制仙丹' }
    ],
    icon: '✨',
    color: '#E6E6FA'
  },

  // 宝石类
  {
    id: 'ruby',
    name: '红宝石',
    description: '火红色的珍贵宝石，蕴含火焰之力',
    rarity: MineralRarity.RARE,
    baseValue: 80,
    category: MineralCategory.GEM,
    uses: [
      { type: 'forging', description: '镶嵌火属性装备' },
      { type: 'alchemy', description: '炼制火系丹药' }
    ],
    icon: '🔴',
    color: '#E0115F'
  },
  {
    id: 'sapphire',
    name: '蓝宝石',
    description: '深蓝色的神秘宝石，蕴含水之精华',
    rarity: MineralRarity.RARE,
    baseValue: 80,
    category: MineralCategory.GEM,
    uses: [
      { type: 'forging', description: '镶嵌水属性装备' },
      { type: 'alchemy', description: '炼制水系丹药' }
    ],
    icon: '🔵',
    color: '#0F52BA'
  },
  {
    id: 'emerald',
    name: '翡翠',
    description: '翠绿色的生命宝石，蕴含自然之力',
    rarity: MineralRarity.EPIC,
    baseValue: 150,
    category: MineralCategory.GEM,
    uses: [
      { type: 'forging', description: '镶嵌生命装备' },
      { type: 'alchemy', description: '炼制治疗丹药' }
    ],
    icon: '🟢',
    color: '#50C878'
  },

  // 水晶类
  {
    id: 'quartz_crystal',
    name: '石英水晶',
    description: '透明的水晶，能够储存和传导灵力',
    rarity: MineralRarity.UNCOMMON,
    baseValue: 25,
    category: MineralCategory.CRYSTAL,
    uses: [
      { type: 'alchemy', description: '制作法器' },
      { type: 'building', description: '建造修炼设施' }
    ],
    icon: '💎',
    color: '#FFFFFF'
  },
  {
    id: 'spirit_crystal',
    name: '灵石',
    description: '蕴含纯净灵力的神秘水晶',
    rarity: MineralRarity.LEGENDARY,
    baseValue: 1000,
    category: MineralCategory.CRYSTAL,
    uses: [
      { type: 'alchemy', description: '炼制顶级丹药' },
      { type: 'forging', description: '制作仙器' }
    ],
    icon: '💠',
    color: '#9370DB'
  }
];

// 矿脉配置
export const MINING_VEINS: Vein[] = [
  {
    id: 'copper_vein',
    name: '铜矿脉',
    description: '浅层的铜矿脉，适合新手采矿者',
    level: 1,
    difficulty: 1,
    minerals: [
      { mineralId: 'copper_ore', probability: 0.8, minQuantity: 1, maxQuantity: 3 }
    ],
    baseTime: 5000, // 5秒
    experienceReward: 10,
    unlockLevel: 1,
    prerequisites: [],
    explorationCost: 5,
    discoveryReward: [
      { type: 'experience', quantity: 50 },
      { type: 'skill_point', quantity: 1 }
    ],
    icon: '🟫',
    color: '#CD7F32'
  },
  {
    id: 'iron_vein',
    name: '铁矿脉',
    description: '中层的铁矿脉，需要一定的采矿技巧',
    level: 5,
    difficulty: 3,
    minerals: [
      { mineralId: 'iron_ore', probability: 0.7, minQuantity: 1, maxQuantity: 2 },
      { mineralId: 'copper_ore', probability: 0.3, minQuantity: 1, maxQuantity: 1 }
    ],
    baseTime: 8000, // 8秒
    experienceReward: 25,
    unlockLevel: 5,
    prerequisites: ['copper_vein'],
    explorationCost: 10,
    discoveryReward: [
      { type: 'experience', quantity: 100 },
      { type: 'skill_point', quantity: 2 }
    ],
    icon: '⚫',
    color: '#708090'
  },
  {
    id: 'precious_vein',
    name: '贵金属矿脉',
    description: '深层的贵金属矿脉，蕴含银和金矿石',
    level: 15,
    difficulty: 6,
    minerals: [
      { mineralId: 'silver_ore', probability: 0.6, minQuantity: 1, maxQuantity: 2 },
      { mineralId: 'gold_ore', probability: 0.2, minQuantity: 1, maxQuantity: 1 },
      { mineralId: 'iron_ore', probability: 0.4, minQuantity: 1, maxQuantity: 2 }
    ],
    baseTime: 15000, // 15秒
    experienceReward: 60,
    unlockLevel: 15,
    prerequisites: ['iron_vein'],
    explorationCost: 25,
    discoveryReward: [
      { type: 'experience', quantity: 300 },
      { type: 'skill_point', quantity: 3 }
    ],
    icon: '⚪',
    color: '#C0C0C0'
  },
  {
    id: 'gem_vein',
    name: '宝石矿脉',
    description: '稀有的宝石矿脉，产出各种珍贵宝石',
    level: 25,
    difficulty: 8,
    minerals: [
      { mineralId: 'ruby', probability: 0.3, minQuantity: 1, maxQuantity: 1 },
      { mineralId: 'sapphire', probability: 0.3, minQuantity: 1, maxQuantity: 1 },
      { mineralId: 'emerald', probability: 0.1, minQuantity: 1, maxQuantity: 1 },
      { mineralId: 'quartz_crystal', probability: 0.5, minQuantity: 1, maxQuantity: 2 }
    ],
    baseTime: 20000, // 20秒
    experienceReward: 100,
    unlockLevel: 25,
    prerequisites: ['precious_vein'],
    explorationCost: 40,
    discoveryReward: [
      { type: 'experience', quantity: 500 },
      { type: 'skill_point', quantity: 5 }
    ],
    icon: '💎',
    color: '#FF69B4'
  },
  {
    id: 'legendary_vein',
    name: '传说矿脉',
    description: '极其罕见的传说矿脉，蕴含最珍贵的矿物',
    level: 50,
    difficulty: 10,
    minerals: [
      { mineralId: 'mithril_ore', probability: 0.1, minQuantity: 1, maxQuantity: 1 },
      { mineralId: 'spirit_crystal', probability: 0.05, minQuantity: 1, maxQuantity: 1 },
      { mineralId: 'emerald', probability: 0.3, minQuantity: 1, maxQuantity: 2 },
      { mineralId: 'gold_ore', probability: 0.4, minQuantity: 1, maxQuantity: 2 }
    ],
    baseTime: 60000, // 60秒
    experienceReward: 500,
    unlockLevel: 50,
    prerequisites: ['gem_vein'],
    explorationCost: 100,
    discoveryReward: [
      { type: 'experience', quantity: 2000 },
      { type: 'skill_point', quantity: 10 }
    ],
    icon: '✨',
    color: '#9370DB'
  }
];

// 工具配置
export const MINING_TOOLS: Tool[] = [
  {
    id: 'basic_pickaxe',
    name: '基础镐子',
    description: '简单的铁制镐子，适合初学者使用',
    type: ToolType.PICKAXE,
    level: 1,
    efficiency: 1.0,
    durability: 100,
    maxDurability: 100,
    craftingRecipe: {
      materials: [{ id: 'iron_ore', quantity: 3 }],
      cost: 50,
      requiredLevel: 1
    },
    specialEffects: [],
    icon: '⛏️',
    color: '#708090'
  },
  {
    id: 'steel_pickaxe',
    name: '钢制镐子',
    description: '坚固的钢制镐子，提高采矿效率',
    type: ToolType.PICKAXE,
    level: 2,
    efficiency: 1.5,
    durability: 200,
    maxDurability: 200,
    craftingRecipe: {
      materials: [
        { id: 'iron_ore', quantity: 5 },
        { id: 'copper_ore', quantity: 2 }
      ],
      cost: 150,
      requiredLevel: 10
    },
    upgradeRecipe: {
      materials: [{ id: 'iron_ore', quantity: 3 }],
      cost: 100,
      requiredLevel: 10
    },
    specialEffects: [
      {
        type: EffectType.MINING_SPEED,
        value: 0.2,
        description: '采矿速度提升20%'
      }
    ],
    icon: '⛏️',
    color: '#4682B4'
  },
  {
    id: 'enchanted_pickaxe',
    name: '附魔镐子',
    description: '经过魔法强化的镐子，具有特殊能力',
    type: ToolType.PICKAXE,
    level: 3,
    efficiency: 2.0,
    durability: 300,
    maxDurability: 300,
    craftingRecipe: {
      materials: [
        { id: 'silver_ore', quantity: 3 },
        { id: 'quartz_crystal', quantity: 2 }
      ],
      cost: 500,
      requiredLevel: 25
    },
    upgradeRecipe: {
      materials: [
        { id: 'silver_ore', quantity: 2 },
        { id: 'quartz_crystal', quantity: 1 }
      ],
      cost: 300,
      requiredLevel: 25
    },
    specialEffects: [
      {
        type: EffectType.MINING_SPEED,
        value: 0.3,
        description: '采矿速度提升30%'
      },
      {
        type: EffectType.RARE_FIND,
        value: 0.1,
        description: '稀有矿物发现率提升10%'
      }
    ],
    icon: '⛏️',
    color: '#9370DB'
  }
];

// 技能配置
export const MINING_SKILLS: Skill[] = [
  {
    id: 'mining_efficiency',
    name: '采矿效率',
    description: '提高采矿速度和工具效率',
    type: SkillType.EFFICIENCY,
    maxLevel: 10,
    unlockLevel: 1,
    prerequisites: [],
    skillPointCost: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],
    effects: [
      {
        type: EffectType.MINING_SPEED,
        value: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5],
        target: 'all'
      }
    ],
    icon: '⚡'
  },
  {
    id: 'tool_mastery',
    name: '工具精通',
    description: '减少工具耐久度消耗，提高工具效率',
    type: SkillType.DURABILITY,
    maxLevel: 5,
    unlockLevel: 5,
    prerequisites: ['mining_efficiency'],
    skillPointCost: [2, 2, 3, 3, 4],
    effects: [
      {
        type: EffectType.DURABILITY_SAVE,
        value: [0.1, 0.2, 0.3, 0.4, 0.5],
        target: 'tools'
      },
      {
        type: EffectType.TOOL_EFFICIENCY,
        value: [0.1, 0.2, 0.3, 0.4, 0.5],
        target: 'tools'
      }
    ],
    icon: '🔧'
  },
  {
    id: 'treasure_hunter',
    name: '寻宝专家',
    description: '提高发现稀有矿物的概率',
    type: SkillType.DISCOVERY,
    maxLevel: 8,
    unlockLevel: 10,
    prerequisites: ['mining_efficiency'],
    skillPointCost: [2, 3, 3, 4, 4, 5, 5, 6],
    effects: [
      {
        type: EffectType.RARE_FIND,
        value: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4],
        target: 'rare_minerals'
      }
    ],
    icon: '🔍'
  },
  {
    id: 'quantity_bonus',
    name: '丰收专家',
    description: '增加每次采矿获得的矿物数量',
    type: SkillType.BONUS,
    maxLevel: 6,
    unlockLevel: 15,
    prerequisites: ['treasure_hunter'],
    skillPointCost: [3, 3, 4, 4, 5, 5],
    effects: [
      {
        type: EffectType.QUANTITY_BONUS,
        value: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6],
        target: 'all_minerals'
      }
    ],
    icon: '📦'
  },
  {
    id: 'experience_master',
    name: '经验大师',
    description: '提高采矿获得的经验值',
    type: SkillType.BONUS,
    maxLevel: 5,
    unlockLevel: 20,
    prerequisites: ['tool_mastery'],
    skillPointCost: [4, 4, 5, 5, 6],
    effects: [
      {
        type: EffectType.EXPERIENCE_BONUS,
        value: [0.2, 0.4, 0.6, 0.8, 1.0],
        target: 'experience'
      }
    ],
    icon: '📚'
  }
];

// 导出所有数据的集合
export const MINING_DATA = {
  minerals: MINING_MINERALS,
  veins: MINING_VEINS,
  tools: MINING_TOOLS,
  skills: MINING_SKILLS
};

// 为了兼容性，导出别名
export const SKILLS = MINING_SKILLS;
export const VEINS = MINING_VEINS;
export const TOOLS = MINING_TOOLS;
export const MINERALS = MINING_MINERALS;

// 辅助函数
export const getMineralById = (id: string): Mineral | undefined => {
  return MINING_MINERALS.find(mineral => mineral.id === id);
};

export const getVeinById = (id: string): Vein | undefined => {
  return MINING_VEINS.find(vein => vein.id === id);
};

export const getToolById = (id: string): Tool | undefined => {
  return MINING_TOOLS.find(tool => tool.id === id);
};

export const getSkillById = (id: string): Skill | undefined => {
  return MINING_SKILLS.find(skill => skill.id === skill.id);
};

// 根据稀有度获取颜色
export const getRarityColor = (rarity: MineralRarity): string => {
  const colors = {
    [MineralRarity.COMMON]: '#9CA3AF',
    [MineralRarity.UNCOMMON]: '#10B981',
    [MineralRarity.RARE]: '#3B82F6',
    [MineralRarity.EPIC]: '#8B5CF6',
    [MineralRarity.LEGENDARY]: '#F59E0B'
  };
  return colors[rarity] || '#9CA3AF';
};

// 根据稀有度获取星级
export const getRarityStars = (rarity: MineralRarity): string => {
  const stars = {
    [MineralRarity.COMMON]: '★',
    [MineralRarity.UNCOMMON]: '★★',
    [MineralRarity.RARE]: '★★★',
    [MineralRarity.EPIC]: '★★★★',
    [MineralRarity.LEGENDARY]: '★★★★★'
  };
  return stars[rarity] || '★';
};