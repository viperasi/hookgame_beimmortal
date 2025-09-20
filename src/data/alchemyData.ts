// 炼丹系统基础数据
import {
  Pill,
  AlchemyMaterial,
  AlchemyRecipe,
  PillType,
  PillQuality,
  PillEffectType
} from '../types/alchemy'

// 基础炼丹材料
export const ALCHEMY_MATERIALS: AlchemyMaterial[] = [
  // 草药类
  {
    id: 'ginseng',
    name: '人参',
    description: '珍贵的药材，具有强大的生命力',
    rarity: 3,
    icon: '🌿',
    sellPrice: 50,
    category: 'herb'
  },
  {
    id: 'lingzhi',
    name: '灵芝',
    description: '仙家灵药，蕴含丰富的灵气',
    rarity: 4,
    icon: '🍄',
    sellPrice: 100,
    category: 'herb'
  },
  {
    id: 'blood_lotus',
    name: '血莲',
    description: '生长在血池中的奇异莲花',
    rarity: 5,
    icon: '🌺',
    sellPrice: 200,
    category: 'herb'
  },
  {
    id: 'spirit_grass',
    name: '灵草',
    description: '普通的灵气草药',
    rarity: 1,
    icon: '🌱',
    sellPrice: 10,
    category: 'herb'
  },
  {
    id: 'moon_flower',
    name: '月华花',
    description: '只在月圆之夜开放的神秘花朵',
    rarity: 4,
    icon: '🌙',
    sellPrice: 150,
    category: 'herb'
  },
  
  // 矿物类
  {
    id: 'spirit_crystal',
    name: '灵晶',
    description: '蕴含纯净灵气的水晶',
    rarity: 2,
    icon: '💎',
    sellPrice: 30,
    category: 'mineral'
  },
  {
    id: 'fire_stone',
    name: '火灵石',
    description: '炽热的火属性矿石',
    rarity: 3,
    icon: '🔥',
    sellPrice: 80,
    category: 'mineral'
  },
  {
    id: 'ice_crystal',
    name: '寒冰晶',
    description: '永不融化的寒冰结晶',
    rarity: 3,
    icon: '❄️',
    sellPrice: 80,
    category: 'mineral'
  },
  
  // 精华类
  {
    id: 'beast_essence',
    name: '妖兽精华',
    description: '妖兽体内凝聚的精华',
    rarity: 3,
    icon: '⚡',
    sellPrice: 120,
    category: 'essence'
  },
  {
    id: 'dragon_blood',
    name: '龙血',
    description: '传说中龙族的血液',
    rarity: 5,
    icon: '🩸',
    sellPrice: 500,
    category: 'essence'
  },
  
  // 催化剂类
  {
    id: 'spirit_water',
    name: '灵泉水',
    description: '来自灵泉的纯净水源',
    rarity: 1,
    icon: '💧',
    sellPrice: 5,
    category: 'catalyst'
  },
  {
    id: 'phoenix_feather',
    name: '凤凰羽毛',
    description: '凤凰脱落的珍贵羽毛',
    rarity: 5,
    icon: '🪶',
    sellPrice: 1000,
    category: 'catalyst'
  }
]

// 基础丹药
export const BASIC_PILLS: Pill[] = [
  {
    id: 'healing_pill_basic',
    name: '回血丹',
    description: '基础的治疗丹药，能够快速恢复生命值',
    type: PillType.Healing,
    quality: PillQuality.Common,
    level: 1,
    effects: [
      {
        type: PillEffectType.InstantHeal,
        value: 100,
        description: '立即恢复100点生命值'
      }
    ],
    icon: '🔴',
    sellPrice: 50,
    stackable: true,
    maxStack: 99
  },
  {
    id: 'healing_pill_advanced',
    name: '大回血丹',
    description: '高级治疗丹药，恢复效果更佳',
    type: PillType.Healing,
    quality: PillQuality.Uncommon,
    level: 5,
    effects: [
      {
        type: PillEffectType.InstantHeal,
        value: 300,
        description: '立即恢复300点生命值'
      }
    ],
    icon: '🔴',
    sellPrice: 150,
    stackable: true,
    maxStack: 99
  },
  {
    id: 'cultivation_pill_basic',
    name: '修炼丹',
    description: '提升修炼效率的基础丹药',
    type: PillType.Cultivation,
    quality: PillQuality.Common,
    level: 3,
    effects: [
      {
        type: PillEffectType.CultivationBoost,
        value: 1.5,
        duration: 300,
        description: '5分钟内修炼效率提升50%'
      }
    ],
    icon: '🟡',
    sellPrice: 100,
    stackable: true,
    maxStack: 50
  },
  {
    id: 'strength_pill',
    name: '力量丹',
    description: '临时提升攻击力的丹药',
    type: PillType.Attribute,
    quality: PillQuality.Common,
    level: 2,
    effects: [
      {
        type: PillEffectType.AttributeBoost,
        value: 20,
        duration: 600,
        description: '10分钟内攻击力+20'
      }
    ],
    icon: '🟠',
    sellPrice: 80,
    stackable: true,
    maxStack: 50
  },
  {
    id: 'defense_pill',
    name: '防御丹',
    description: '临时提升防御力的丹药',
    type: PillType.Attribute,
    quality: PillQuality.Common,
    level: 2,
    effects: [
      {
        type: PillEffectType.AttributeBoost,
        value: 15,
        duration: 600,
        description: '10分钟内防御力+15'
      }
    ],
    icon: '🔵',
    sellPrice: 80,
    stackable: true,
    maxStack: 50
  },
  {
    id: 'experience_pill',
    name: '悟道丹',
    description: '增加修炼经验的珍贵丹药',
    type: PillType.Special,
    quality: PillQuality.Rare,
    level: 10,
    effects: [
      {
        type: PillEffectType.ExperienceBoost,
        value: 500,
        description: '直接获得500点修炼经验'
      }
    ],
    icon: '🟣',
    sellPrice: 500,
    stackable: true,
    maxStack: 20
  },
  {
    id: 'breakthrough_pill',
    name: '破境丹',
    description: '辅助突破境界的神奇丹药',
    type: PillType.Special,
    quality: PillQuality.Epic,
    level: 15,
    effects: [
      {
        type: PillEffectType.BreakthroughAid,
        value: 0.3,
        description: '突破成功率+30%'
      }
    ],
    icon: '🟪',
    sellPrice: 2000,
    stackable: true,
    maxStack: 10
  }
]

// 基础炼丹配方
export const BASIC_RECIPES: AlchemyRecipe[] = [
  {
    id: 'recipe_healing_basic',
    name: '回血丹配方',
    description: '最基础的治疗丹药配方',
    pillId: 'healing_pill_basic',
    level: 1,
    materials: [
      { materialId: 'ginseng', quantity: 1 },
      { materialId: 'spirit_water', quantity: 2 }
    ],
    baseSuccessRate: 0.8,
    craftTime: 30,
    experienceGain: 10,
    unlocked: true,
    category: PillType.Healing
  },
  {
    id: 'recipe_healing_advanced',
    name: '大回血丹配方',
    description: '高级治疗丹药配方',
    pillId: 'healing_pill_advanced',
    level: 5,
    materials: [
      { materialId: 'lingzhi', quantity: 1 },
      { materialId: 'ginseng', quantity: 2 },
      { materialId: 'spirit_crystal', quantity: 1 },
      { materialId: 'spirit_water', quantity: 3 }
    ],
    baseSuccessRate: 0.6,
    craftTime: 60,
    experienceGain: 25,
    unlocked: false,
    category: PillType.Healing
  },
  {
    id: 'recipe_cultivation_basic',
    name: '修炼丹配方',
    description: '提升修炼效率的丹药配方',
    pillId: 'cultivation_pill_basic',
    level: 3,
    materials: [
      { materialId: 'spirit_grass', quantity: 3 },
      { materialId: 'spirit_crystal', quantity: 2 },
      { materialId: 'spirit_water', quantity: 1 }
    ],
    baseSuccessRate: 0.7,
    craftTime: 45,
    experienceGain: 15,
    unlocked: false,
    category: PillType.Cultivation
  },
  {
    id: 'recipe_strength',
    name: '力量丹配方',
    description: '提升攻击力的丹药配方',
    pillId: 'strength_pill',
    level: 2,
    materials: [
      { materialId: 'fire_stone', quantity: 1 },
      { materialId: 'beast_essence', quantity: 1 },
      { materialId: 'spirit_water', quantity: 2 }
    ],
    baseSuccessRate: 0.75,
    craftTime: 40,
    experienceGain: 12,
    unlocked: false,
    category: PillType.Attribute
  },
  {
    id: 'recipe_defense',
    name: '防御丹配方',
    description: '提升防御力的丹药配方',
    pillId: 'defense_pill',
    level: 2,
    materials: [
      { materialId: 'ice_crystal', quantity: 1 },
      { materialId: 'spirit_crystal', quantity: 2 },
      { materialId: 'spirit_water', quantity: 2 }
    ],
    baseSuccessRate: 0.75,
    craftTime: 40,
    experienceGain: 12,
    unlocked: false,
    category: PillType.Attribute
  },
  {
    id: 'recipe_experience',
    name: '悟道丹配方',
    description: '增加修炼经验的珍贵配方',
    pillId: 'experience_pill',
    level: 10,
    materials: [
      { materialId: 'moon_flower', quantity: 1 },
      { materialId: 'lingzhi', quantity: 2 },
      { materialId: 'spirit_crystal', quantity: 3 },
      { materialId: 'beast_essence', quantity: 1 }
    ],
    baseSuccessRate: 0.4,
    craftTime: 120,
    experienceGain: 50,
    unlocked: false,
    category: PillType.Special
  },
  {
    id: 'recipe_breakthrough',
    name: '破境丹配方',
    description: '辅助突破的神级配方',
    pillId: 'breakthrough_pill',
    level: 15,
    materials: [
      { materialId: 'blood_lotus', quantity: 1 },
      { materialId: 'dragon_blood', quantity: 1 },
      { materialId: 'phoenix_feather', quantity: 1 },
      { materialId: 'spirit_crystal', quantity: 5 }
    ],
    baseSuccessRate: 0.2,
    craftTime: 300,
    experienceGain: 100,
    unlocked: false,
    category: PillType.Special
  }
]

// 根据炼丹师等级获取可用配方
export function getAvailableRecipes(alchemistLevel: number): AlchemyRecipe[] {
  return BASIC_RECIPES.filter(recipe => recipe.level <= alchemistLevel)
}

// 根据ID获取丹药信息
export function getPillById(pillId: string): Pill | undefined {
  return BASIC_PILLS.find(pill => pill.id === pillId)
}

// 根据ID获取材料信息
export function getMaterialById(materialId: string): AlchemyMaterial | undefined {
  return ALCHEMY_MATERIALS.find(material => material.id === materialId)
}

// 根据ID获取配方信息
export function getRecipeById(recipeId: string): AlchemyRecipe | undefined {
  return BASIC_RECIPES.find(recipe => recipe.id === recipeId)
}