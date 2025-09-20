import {
  Ingredient,
  Recipe,
  CookingTool,
  CookingSkill,
  CookingConfig
} from '../types/cooking';

// 食材数据
export const ingredients: Ingredient[] = [
  {
    id: 'rice',
    name: '稻米',
    type: 'grain',
    rarity: 1,
    nutritionValue: {
      energy: 130,
      protein: 2.7,
      carbs: 28,
      fat: 0.3,
      vitamins: ['B1', 'B3'],
      minerals: ['铁', '锌']
    },
    effects: [
      { type: 'health', value: 10, duration: 0 },
      { type: 'satiety', value: 20, duration: 300 }
    ],
    description: '基础的谷物食材，提供稳定的能量来源',
    marketPrice: 5,
    stackSize: 99
  },
  // 鱼类食材
  {
    id: 'carp',
    name: '鲤鱼',
    type: 'fish',
    rarity: 1,
    nutritionValue: {
      energy: 127,
      protein: 18,
      carbs: 0,
      fat: 5,
      vitamins: ['B12', 'D'],
      minerals: ['磷', '硒']
    },
    effects: [
      { type: 'health', value: 15, duration: 0 },
      { type: 'mana', value: 10, duration: 0 }
    ],
    description: '常见的淡水鱼，肉质鲜美，营养丰富',
    marketPrice: 20,
    stackSize: 50
  },
  {
    id: 'crucian_carp',
    name: '鲫鱼',
    type: 'fish',
    rarity: 1,
    nutritionValue: {
      energy: 112,
      protein: 16,
      carbs: 0,
      fat: 3,
      vitamins: ['B6', 'B12'],
      minerals: ['钙', '磷']
    },
    effects: [
      { type: 'health', value: 12, duration: 0 },
      { type: 'satiety', value: 15, duration: 200 }
    ],
    description: '小巧的淡水鱼，适合煲汤',
    marketPrice: 15,
    stackSize: 50
  },
  {
    id: 'trout',
    name: '鳟鱼',
    type: 'fish',
    rarity: 2,
    nutritionValue: {
      energy: 148,
      protein: 22,
      carbs: 0,
      fat: 8,
      vitamins: ['A', 'D', 'B12'],
      minerals: ['硒', '磷']
    },
    effects: [
      { type: 'health', value: 25, duration: 0 },
      { type: 'mana', value: 15, duration: 0 },
      { type: 'agility', value: 2, duration: 600 }
    ],
    description: '美味的山溪鱼类，肉质细嫩',
    marketPrice: 50,
    stackSize: 30
  },
  {
    id: 'spiritual_carp',
    name: '灵鲤',
    type: 'fish',
    rarity: 5,
    nutritionValue: {
      energy: 200,
      protein: 30,
      carbs: 0,
      fat: 12,
      vitamins: ['Spiritual_Essence'],
      minerals: ['灵石精华']
    },
    effects: [
      { type: 'health', value: 100, duration: 0 },
      { type: 'mana', value: 80, duration: 0 },
      { type: 'cultivation', value: 50, duration: 1800 }
    ],
    description: '传说中的灵鱼，蕴含丰富的灵气',
    marketPrice: 1000,
    stackSize: 10
  },
  // 种植作物食材
  {
    id: 'lingcao',
    name: '灵草',
    type: 'herb',
    rarity: 1,
    nutritionValue: {
      energy: 50,
      protein: 3,
      carbs: 8,
      fat: 0.5,
      vitamins: ['Spiritual_Energy'],
      minerals: ['灵气精华']
    },
    effects: [
      { type: 'mana', value: 20, duration: 0 },
      { type: 'spiritual_power', value: 5, duration: 300 }
    ],
    description: '基础的灵药材料，含有微量灵气',
    marketPrice: 8,
    stackSize: 99
  },
  {
    id: 'huichun_flower',
    name: '回春花',
    type: 'herb',
    rarity: 2,
    nutritionValue: {
      energy: 80,
      protein: 4,
      carbs: 12,
      fat: 1,
      vitamins: ['Healing_Essence'],
      minerals: ['生命精华']
    },
    effects: [
      { type: 'health', value: 50, duration: 0 },
      { type: 'regeneration', value: 10, duration: 600 }
    ],
    description: '珍贵的治疗系灵药，具有强大的恢复效果',
    marketPrice: 30,
    stackSize: 50
  },
  {
    id: 'juling_fruit',
    name: '聚灵果',
    type: 'fruit',
    rarity: 3,
    nutritionValue: {
      energy: 120,
      protein: 6,
      carbs: 20,
      fat: 2,
      vitamins: ['Spiritual_Concentration'],
      minerals: ['聚灵精华']
    },
    effects: [
      { type: 'mana', value: 80, duration: 0 },
      { type: 'spiritual_power', value: 20, duration: 900 },
      { type: 'cultivation', value: 30, duration: 1200 }
    ],
    description: '稀有的灵果，富含浓郁的灵气',
    marketPrice: 100,
    stackSize: 30
  },
  {
    id: 'qiannian_ginseng',
    name: '千年人参',
    type: 'root',
    rarity: 4,
    nutritionValue: {
      energy: 200,
      protein: 10,
      carbs: 30,
      fat: 3,
      vitamins: ['Ancient_Wisdom'],
      minerals: ['千年精华']
    },
    effects: [
      { type: 'health', value: 150, duration: 0 },
      { type: 'mana', value: 120, duration: 0 },
      { type: 'cultivation', value: 80, duration: 1800 },
      { type: 'wisdom', value: 10, duration: 3600 }
    ],
    description: '传说中的千年人参，极其珍贵的炼丹材料',
    marketPrice: 500,
    stackSize: 20
  },
  // 肉类
  {
    id: 'fish_carp',
    name: '鲤鱼',
    type: 'meat',
    freshness: 100,
    maxFreshness: 100,
    freshnessDecay: 2,
    nutritionValue: {
      protein: 18,
      carbohydrate: 0,
      fat: 5,
      vitamins: ['B12', 'D'],
      minerals: ['磷', '硒'],
      spiritualEnergy: 5
    },
    source: ['钓鱼'],
    baseQuality: 3,
    rarity: 2,
    storageRequirement: {
      temperature: 'cold',
      humidity: 'medium',
      container: 'sealed'
    },
    cookingProperties: {
      heatResistance: 3,
      cookingTime: 15,
      flavorIntensity: 4
    },
    description: '新鲜的鲤鱼，肉质鲜美，富含蛋白质。',
    icon: '🐟'
  },
  {
    id: 'fish_bass',
    name: '鲈鱼',
    type: 'meat',
    freshness: 100,
    maxFreshness: 100,
    freshnessDecay: 2,
    nutritionValue: {
      protein: 20,
      carbohydrate: 0,
      fat: 3,
      vitamins: ['B6', 'B12'],
      minerals: ['钾', '磷'],
      spiritualEnergy: 8
    },
    source: ['钓鱼'],
    baseQuality: 4,
    rarity: 3,
    storageRequirement: {
      temperature: 'cold',
      humidity: 'medium',
      container: 'sealed'
    },
    cookingProperties: {
      heatResistance: 4,
      cookingTime: 12,
      flavorIntensity: 5
    },
    description: '优质鲈鱼，肉质细嫩，营养丰富。',
    icon: '🐟'
  },
  // 蔬菜类
  {
    id: 'cabbage',
    name: '白菜',
    type: 'vegetable',
    freshness: 100,
    maxFreshness: 100,
    freshnessDecay: 1,
    nutritionValue: {
      protein: 1,
      carbohydrate: 3,
      fat: 0,
      vitamins: ['C', 'K'],
      minerals: ['钙', '钾'],
      spiritualEnergy: 2
    },
    source: ['种植', '购买'],
    baseQuality: 2,
    rarity: 1,
    storageRequirement: {
      temperature: 'cold',
      humidity: 'high',
      container: 'normal'
    },
    cookingProperties: {
      heatResistance: 2,
      cookingTime: 8,
      flavorIntensity: 2
    },
    description: '新鲜的白菜，清脆爽口，富含维生素。',
    icon: '🥬'
  },
  {
    id: 'carrot',
    name: '胡萝卜',
    type: 'vegetable',
    freshness: 100,
    maxFreshness: 100,
    freshnessDecay: 0.5,
    nutritionValue: {
      protein: 1,
      carbohydrate: 9,
      fat: 0,
      vitamins: ['A', 'K1'],
      minerals: ['钾'],
      spiritualEnergy: 3
    },
    source: ['种植', '购买'],
    baseQuality: 2,
    rarity: 1,
    storageRequirement: {
      temperature: 'room',
      humidity: 'medium',
      container: 'normal'
    },
    cookingProperties: {
      heatResistance: 4,
      cookingTime: 10,
      flavorIntensity: 3
    },
    description: '营养丰富的胡萝卜，含有丰富的胡萝卜素。',
    icon: '🥕'
  },
  // 调料类
  {
    id: 'salt',
    name: '盐',
    type: 'seasoning',
    freshness: 100,
    maxFreshness: 100,
    freshnessDecay: 0,
    nutritionValue: {
      protein: 0,
      carbohydrate: 0,
      fat: 0,
      vitamins: [],
      minerals: ['钠', '氯'],
      spiritualEnergy: 0
    },
    source: ['购买'],
    baseQuality: 3,
    rarity: 1,
    storageRequirement: {
      temperature: 'room',
      humidity: 'low',
      container: 'sealed'
    },
    cookingProperties: {
      heatResistance: 5,
      cookingTime: 0,
      flavorIntensity: 5
    },
    description: '基础调料，提升食物的味道。',
    icon: '🧂'
  },
  {
    id: 'ginger',
    name: '生姜',
    type: 'spice',
    freshness: 100,
    maxFreshness: 100,
    freshnessDecay: 0.3,
    nutritionValue: {
      protein: 2,
      carbohydrate: 18,
      fat: 1,
      vitamins: ['C', 'B6'],
      minerals: ['锰', '钾'],
      spiritualEnergy: 4
    },
    source: ['种植', '购买'],
    baseQuality: 3,
    rarity: 2,
    storageRequirement: {
      temperature: 'room',
      humidity: 'medium',
      container: 'normal'
    },
    cookingProperties: {
      heatResistance: 4,
      cookingTime: 5,
      flavorIntensity: 4
    },
    description: '辛辣的生姜，具有去腥增香的作用。',
    icon: '🫚'
  }
];

// 菜谱数据
export const recipes: Recipe[] = [
  {
    id: 'steamed_egg',
    name: '蒸蛋',
    ingredients: [
      { id: 'egg', quantity: 2 },
      { id: 'salt', quantity: 1 }
    ],
    cookingTime: 60,
    difficulty: 1,
    experience: 10,
    effects: [
      { type: 'health', value: 20, duration: 0 },
      { type: 'satiety', value: 30, duration: 300 }
    ],
    description: '简单易做的蒸蛋，嫩滑可口',
    unlockLevel: 1,
    category: 'basic'
  },
  // 鱼类菜谱
  {
    id: 'fish_soup_basic',
    name: '鲜鱼汤',
    ingredients: [
      { id: 'crucian_carp', quantity: 1 },
      { id: 'ginger', quantity: 1 },
      { id: 'salt', quantity: 1 }
    ],
    cookingTime: 180,
    difficulty: 2,
    experience: 25,
    effects: [
      { type: 'health', value: 40, duration: 0 },
      { type: 'mana', value: 20, duration: 0 },
      { type: 'satiety', value: 60, duration: 600 }
    ],
    description: '营养丰富的鱼汤，温补身体',
    unlockLevel: 3,
    category: 'soup'
  },
  {
    id: 'grilled_trout',
    name: '烤鳟鱼',
    ingredients: [
      { id: 'trout', quantity: 1 },
      { id: 'herbs', quantity: 2 },
      { id: 'oil', quantity: 1 }
    ],
    cookingTime: 120,
    difficulty: 3,
    experience: 40,
    effects: [
      { type: 'health', value: 60, duration: 0 },
      { type: 'mana', value: 30, duration: 0 },
      { type: 'agility', value: 5, duration: 900 }
    ],
    description: '香嫩的烤鳟鱼，提升敏捷',
    unlockLevel: 8,
    category: 'grilled'
  },
  {
    id: 'spiritual_fish_stew',
    name: '灵鱼炖汤',
    ingredients: [
      { id: 'spiritual_carp', quantity: 1 },
      { id: 'spiritual_herbs', quantity: 3 },
      { id: 'jade_salt', quantity: 1 }
    ],
    cookingTime: 300,
    difficulty: 5,
    experience: 150,
    effects: [
      { type: 'health', value: 200, duration: 0 },
      { type: 'mana', value: 150, duration: 0 },
      { type: 'cultivation', value: 100, duration: 3600 },
      { type: 'spiritual_power', value: 50, duration: 1800 }
    ],
    description: '传说中的灵鱼料理，大幅提升修为',
    unlockLevel: 25,
    category: 'legendary'
  },
  {
    id: 'steamed_fish',
    name: '清蒸鱼',
    category: 'steam',
    difficulty: 2,
    requiredLevel: 1,
    requiredSkills: ['basic_steaming'],
    isUnlocked: true,
    ingredients: [
      { id: 'fish_carp', quantity: 1, minQuality: 2, isOptional: false },
      { id: 'ginger', quantity: 2, minQuality: 1, isOptional: false },
      { id: 'salt', quantity: 1, minQuality: 1, isOptional: false }
    ],
    tools: ['steamer'],
    steps: [
      {
        order: 1,
        action: 'prepare',
        duration: 5,
        heatLevel: 0,
        description: '清洗鱼类，切片生姜'
      },
      {
        order: 2,
        action: 'season',
        duration: 2,
        heatLevel: 0,
        description: '用盐和生姜腌制鱼肉'
      },
      {
        order: 3,
        action: 'steam',
        duration: 15,
        heatLevel: 3,
        description: '大火蒸制15分钟'
      },
      {
        order: 4,
        action: 'finish',
        duration: 1,
        heatLevel: 0,
        description: '装盘完成'
      }
    ],
    effects: [
      { type: 'health', value: 50, duration: 60 },
      { type: 'stamina', value: 30, duration: 45 }
    ],
    successRate: {
      base: 80,
      skillBonus: 10,
      toolBonus: 5,
      ingredientBonus: 5
    },
    unlockConditions: [],
    description: '传统的清蒸鱼，保持鱼肉的鲜美，营养丰富。',
    icon: '🐟'
  },
  {
    id: 'stir_fried_vegetables',
    name: '炒时蔬',
    category: 'stir_fry',
    difficulty: 1,
    requiredLevel: 1,
    requiredSkills: ['basic_stir_fry'],
    isUnlocked: true,
    ingredients: [
      { id: 'cabbage', quantity: 1, minQuality: 1, isOptional: false },
      { id: 'carrot', quantity: 1, minQuality: 1, isOptional: false },
      { id: 'salt', quantity: 1, minQuality: 1, isOptional: false }
    ],
    tools: ['pan'],
    steps: [
      {
        order: 1,
        action: 'prepare',
        duration: 3,
        heatLevel: 0,
        description: '清洗蔬菜，切成适当大小'
      },
      {
        order: 2,
        action: 'heat',
        duration: 2,
        heatLevel: 4,
        description: '热锅下油'
      },
      {
        order: 3,
        action: 'cook',
        duration: 8,
        heatLevel: 4,
        description: '大火快炒蔬菜'
      },
      {
        order: 4,
        action: 'season',
        duration: 1,
        heatLevel: 2,
        description: '加盐调味'
      },
      {
        order: 5,
        action: 'finish',
        duration: 1,
        heatLevel: 0,
        description: '装盘完成'
      }
    ],
    effects: [
      { type: 'health', value: 30, duration: 30 },
      { type: 'mana', value: 20, duration: 30 }
    ],
    successRate: {
      base: 90,
      skillBonus: 5,
      toolBonus: 3,
      ingredientBonus: 2
    },
    unlockConditions: [],
    description: '简单的炒蔬菜，清爽健康，补充维生素。',
    icon: '🥬'
  },
  {
    id: 'fish_soup',
    name: '鲜鱼汤',
    category: 'soup',
    difficulty: 3,
    requiredLevel: 3,
    requiredSkills: ['basic_soup', 'ingredient_preparation'],
    isUnlocked: false,
    ingredients: [
      { id: 'fish_bass', quantity: 1, minQuality: 3, isOptional: false },
      { id: 'ginger', quantity: 3, minQuality: 2, isOptional: false },
      { id: 'salt', quantity: 1, minQuality: 1, isOptional: false }
    ],
    tools: ['pot'],
    steps: [
      {
        order: 1,
        action: 'prepare',
        duration: 8,
        heatLevel: 0,
        description: '处理鱼类，准备配料'
      },
      {
        order: 2,
        action: 'heat',
        duration: 3,
        heatLevel: 4,
        description: '热锅煎鱼至两面金黄'
      },
      {
        order: 3,
        action: 'cook',
        duration: 25,
        heatLevel: 3,
        description: '加水大火煮开后转中火炖煮'
      },
      {
        order: 4,
        action: 'season',
        duration: 2,
        heatLevel: 1,
        description: '加盐调味'
      },
      {
        order: 5,
        action: 'finish',
        duration: 1,
        heatLevel: 0,
        description: '盛汤完成'
      }
    ],
    effects: [
      { type: 'health', value: 80, duration: 90 },
      { type: 'mana', value: 60, duration: 75 },
      { type: 'stamina', value: 40, duration: 60 }
    ],
    successRate: {
      base: 70,
      skillBonus: 15,
      toolBonus: 8,
      ingredientBonus: 7
    },
    unlockConditions: [
      { type: 'level', value: 3 },
      { type: 'recipe', value: 'steamed_fish' }
    ],
    description: '营养丰富的鲜鱼汤，滋补身体，恢复精力。',
    icon: '🍲'
  },
  {
    id: 'sweet_cake',
    name: '甜蛋糕',
    category: 'dessert',
    difficulty: 4,
    requiredLevel: 15,
    requiredSkills: ['advanced_baking'],
    isUnlocked: false,
    ingredients: [
      { id: 'flour', quantity: 3, minQuality: 2, isOptional: false },
      { id: 'sugar', quantity: 2, minQuality: 1, isOptional: false },
      { id: 'egg', quantity: 2, minQuality: 2, isOptional: false }
    ],
    tools: ['oven'],
    steps: [
      {
        order: 1,
        action: 'prepare',
        duration: 10,
        heatLevel: 0,
        description: '准备材料，混合面糊'
      },
      {
        order: 2,
        action: 'bake',
        duration: 30,
        heatLevel: 2,
        description: '烘烤蛋糕'
      },
      {
        order: 3,
        action: 'finish',
        duration: 5,
        heatLevel: 0,
        description: '装饰完成'
      }
    ],
    effects: [
      { type: 'happiness', value: 50, duration: 120 },
      { type: 'energy', value: 40, duration: 60 }
    ],
    successRate: {
      base: 60,
      skillBonus: 20,
      toolBonus: 10,
      ingredientBonus: 10
    },
    unlockConditions: [
      { type: 'level', value: 15 },
      { type: 'skill', value: 'advanced_baking' }
    ],
    description: '香甜可口的蛋糕，提升心情',
    unlockLevel: 8,
    category: 'dessert'
  },
  // 种植作物菜谱
  {
    id: 'lingcao_soup',
    name: '灵草汤',
    ingredients: [
      { id: 'lingcao', quantity: 2 },
      { id: 'water', quantity: 1 }
    ],
    cookingTime: 300,
    difficulty: 1,
    experience: 15,
    effects: [
      { type: 'mana', value: 50, duration: 0 },
      { type: 'spiritual_power', value: 10, duration: 600 }
    ],
    description: '用灵草熬制的汤品，能够恢复法力并提升灵力',
    unlockLevel: 3,
    category: 'soup'
  },
  {
    id: 'huichun_tea',
    name: '回春花茶',
    ingredients: [
      { id: 'huichun_flower', quantity: 1 },
      { id: 'water', quantity: 1 }
    ],
    cookingTime: 180,
    difficulty: 2,
    experience: 25,
    effects: [
      { type: 'health', value: 80, duration: 0 },
      { type: 'regeneration', value: 15, duration: 900 }
    ],
    description: '回春花制成的茶饮，具有强大的治疗效果',
    unlockLevel: 5,
    category: 'beverage'
  },
  {
    id: 'juling_juice',
    name: '聚灵果汁',
    ingredients: [
      { id: 'juling_fruit', quantity: 1 },
      { id: 'water', quantity: 1 }
    ],
    cookingTime: 120,
    difficulty: 3,
    experience: 40,
    effects: [
      { type: 'mana', value: 120, duration: 0 },
      { type: 'spiritual_power', value: 30, duration: 1200 },
      { type: 'cultivation', value: 50, duration: 1800 }
    ],
    description: '聚灵果榨制的果汁，富含浓郁的灵气',
    unlockLevel: 7,
    category: 'beverage'
  },
  {
    id: 'ginseng_stew',
    name: '千年人参炖汤',
    ingredients: [
      { id: 'qiannian_ginseng', quantity: 1 },
      { id: 'water', quantity: 2 },
      { id: 'salt', quantity: 1 }
    ],
    cookingTime: 1800,
    difficulty: 5,
    experience: 100,
    effects: [
      { type: 'health', value: 200, duration: 0 },
      { type: 'mana', value: 180, duration: 0 },
      { type: 'cultivation', value: 120, duration: 3600 },
      { type: 'wisdom', value: 20, duration: 7200 }
    ],
    description: '用千年人参炖制的珍贵汤品，效果极其强大',
    unlockLevel: 12,
    category: 'soup'
  },
  {
    id: 'mixed_herb_salad',
    name: '灵草沙拉',
    ingredients: [
      { id: 'lingcao', quantity: 1 },
      { id: 'huichun_flower', quantity: 1 },
      { id: 'oil', quantity: 1 }
    ],
    cookingTime: 60,
    difficulty: 2,
    experience: 30,
    effects: [
      { type: 'health', value: 60, duration: 0 },
      { type: 'mana', value: 40, duration: 0 },
      { type: 'spiritual_power', value: 15, duration: 900 }
    ],
    description: '新鲜灵草制成的沙拉，清香怡人',
    unlockLevel: 4,
    category: 'salad'
  },
  {
    id: 'carp_rice_bowl',
    name: '鲤鱼盖饭',
    category: 'main_dish',
    difficulty: 2,
    requiredLevel: 5,
    requiredSkills: ['basic_stir_fry'],
    isUnlocked: false,
    ingredients: [
      { id: 'carp', quantity: 1, minQuality: 2, isOptional: false },
      { id: 'rice', quantity: 2, minQuality: 1, isOptional: false },
      { id: 'soy_sauce', quantity: 1, minQuality: 1, isOptional: false }
    ],
    tools: ['pan'],
    steps: [
      {
        order: 1,
        action: 'prepare',
        duration: 8,
        heatLevel: 0,
        description: '处理鱼肉，准备米饭'
      },
      {
        order: 2,
        action: 'cook',
        duration: 12,
        heatLevel: 3,
        description: '煎制鱼肉'
      },
      {
        order: 3,
        action: 'season',
        duration: 2,
        heatLevel: 1,
        description: '调味装盘'
      }
    ],
    effects: [
      { type: 'health', value: 50, duration: 0 },
      { type: 'mana', value: 25, duration: 0 },
      { type: 'satiety', value: 80, duration: 800 }
    ],
    successRate: {
      base: 75,
      skillBonus: 12,
      toolBonus: 8,
      ingredientBonus: 5
    },
    unlockConditions: [
      { type: 'level', value: 5 }
    ],
    description: '美味的鲤鱼盖饭，饱腹感十足',
    unlockLevel: 5,
    category: 'main_dish'
  }
];

// 烹饪工具数据
export const cookingTools: CookingTool[] = [
  {
    id: 'pan',
    name: '铁锅',
    type: 'pan',
    level: 1,
    efficiency: 1.0,
    heatControl: 3,
    durability: 100,
    maxDurability: 100,
    repairCost: 10,
    specialEffects: [],
    supportedCategories: ['stir_fry', 'roast'],
    upgrades: [
      {
        level: 2,
        materials: [{ id: 'iron_ore', quantity: 5 }],
        cost: 50,
        effects: { efficiency: 1.2, durability: 120, heatControl: 4 }
      }
    ],
    description: '基础的铁锅，适合炒菜和煎制。',
    icon: '🍳'
  },
  {
    id: 'pot',
    name: '砂锅',
    type: 'pot',
    level: 1,
    efficiency: 1.0,
    heatControl: 4,
    durability: 80,
    maxDurability: 80,
    repairCost: 15,
    specialEffects: [
      { type: 'quality_bonus', value: 0.1 }
    ],
    supportedCategories: ['soup', 'steam'],
    upgrades: [
      {
        level: 2,
        materials: [{ id: 'clay', quantity: 8 }],
        cost: 60,
        effects: { efficiency: 1.3, durability: 100, heatControl: 5 }
      }
    ],
    description: '传统砂锅，保温性好，适合炖煮汤品。',
    icon: '🫕'
  },
  {
    id: 'steamer',
    name: '蒸笼',
    type: 'steamer',
    level: 1,
    efficiency: 1.1,
    heatControl: 5,
    durability: 90,
    maxDurability: 90,
    repairCost: 12,
    specialEffects: [
      { type: 'success_rate', value: 0.05 }
    ],
    supportedCategories: ['steam'],
    upgrades: [
      {
        level: 2,
        materials: [{ id: 'bamboo', quantity: 10 }],
        cost: 40,
        effects: { efficiency: 1.4, durability: 110, heatControl: 6 }
      }
    ],
    description: '竹制蒸笼，蒸制食物保持原味。',
    icon: '🥟'
  }
];

// 烹饪技能数据
export const cookingSkills: CookingSkill[] = [
  {
    id: 'basic_stir_fry',
    name: '基础炒制',
    category: 'basic',
    level: 1,
    experience: 0,
    maxExperience: 100,
    effects: [
      { type: 'success_rate', value: 0.05 }
    ],
    prerequisites: [],
    unlockLevel: 1,
    specialAbilities: [
      {
        name: '快速炒制',
        description: '减少炒菜时间10%',
        effect: 'time_reduction_10'
      }
    ],
    description: '掌握基本的炒制技巧，提高炒菜成功率。',
    icon: '🍳'
  },
  {
    id: 'basic_steaming',
    name: '基础蒸制',
    category: 'basic',
    level: 1,
    experience: 0,
    maxExperience: 100,
    effects: [
      { type: 'quality_bonus', value: 0.1 }
    ],
    prerequisites: [],
    unlockLevel: 1,
    specialAbilities: [
      {
        name: '精准蒸制',
        description: '蒸制食物品质提升10%',
        effect: 'quality_bonus_10'
      }
    ],
    description: '掌握蒸制技巧，保持食材原有营养。',
    icon: '🥟'
  },
  {
    id: 'basic_soup',
    name: '基础汤品',
    category: 'basic',
    level: 0,
    experience: 0,
    maxExperience: 150,
    effects: [
      { type: 'effect_duration', value: 0.2 }
    ],
    prerequisites: ['basic_steaming'],
    unlockLevel: 2,
    specialAbilities: [
      {
        name: '营养提取',
        description: '汤品效果持续时间延长20%',
        effect: 'duration_bonus_20'
      }
    ],
    description: '学习制作营养汤品，延长食物效果时间。',
    icon: '🍲'
  },
  {
    id: 'ingredient_preparation',
    name: '食材处理',
    category: 'basic',
    level: 0,
    experience: 0,
    maxExperience: 120,
    effects: [
      { type: 'ingredient_efficiency', value: 0.15 }
    ],
    prerequisites: [],
    unlockLevel: 2,
    specialAbilities: [
      {
        name: '精细处理',
        description: '食材利用率提升15%',
        effect: 'ingredient_efficiency_15'
      }
    ],
    description: '提升食材处理技巧，减少浪费。',
    icon: '🔪'
  },
  {
    id: 'advanced_seasoning',
    name: '高级调味',
    category: 'advanced',
    level: 0,
    experience: 0,
    maxExperience: 200,
    effects: [
      { type: 'quality_bonus', value: 0.25 },
      { type: 'success_rate', value: 0.1 }
    ],
    prerequisites: ['basic_stir_fry', 'basic_steaming'],
    unlockLevel: 5,
    specialAbilities: [
      {
        name: '完美调味',
        description: '大幅提升食物品质和成功率',
        effect: 'perfect_seasoning'
      }
    ],
    description: '掌握高级调味技巧，显著提升菜肴品质。',
    icon: '🧂'
  }
];

// 烹饪配置
export const cookingConfig: CookingConfig = {
  maxCookingTime: 3600, // 最大烹饪时间(秒)
  freshnessDecayRate: 1, // 新鲜度衰减倍率
  qualityThresholds: [20, 40, 60, 80, 95], // 品质等级阈值
  experienceRates: {
    basic: 1.0,
    advanced: 1.5,
    master: 2.0,
    spiritual: 3.0
  },
  heatLevels: [
    { name: '关火', temperature: 0, description: '不加热' },
    { name: '小火', temperature: 100, description: '低温慢煮' },
    { name: '中小火', temperature: 150, description: '温和加热' },
    { name: '中火', temperature: 200, description: '适中火候' },
    { name: '中大火', temperature: 250, description: '较强火力' },
    { name: '大火', temperature: 300, description: '高温快煮' }
  ]
};

// 默认烹饪统计
export const defaultCookingStats = {
  totalCookingTime: 0,
  successfulCooks: 0,
  failedCooks: 0,
  favoriteRecipe: '',
  highestQualityFood: 0,
  totalFoodsMade: 0
};