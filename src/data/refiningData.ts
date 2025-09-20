// 炼器系统数据配置

import {
  ArtifactType,
  ArtifactQuality,
  MaterialCategory,
  MaterialRarity,
  AttributeType,
  RefiningMaterial,
  Recipe,
  Furnace,
  FurnaceAbility,
  AbilityEffect
} from '../types/refining';

// 炼器材料数据
export const REFINING_MATERIALS: RefiningMaterial[] = [
  // 金属类材料
  {
    id: 'iron_ore',
    name: '铁矿石',
    description: '最基础的金属材料，适合制作入门级法器',
    category: MaterialCategory.METAL,
    quality: 2,
    properties: [
      { type: 'hardness', value: 3, description: '硬度' },
      { type: 'conductivity', value: 2, description: '导电性' }
    ],
    rarity: MaterialRarity.COMMON,
    sources: [
      { type: 'mining', location: '铁矿洞', difficulty: 1, dropRate: 0.8 }
    ],
    usages: [
      { recipeId: 'basic_sword', quantity: 3, importance: 'primary' },
      { recipeId: 'iron_armor', quantity: 5, importance: 'primary' }
    ],
    processable: true,
    processResults: [
      { resultId: 'refined_iron', quantity: 1, successRate: 0.7, requiredTools: ['furnace'] }
    ],
    baseValue: 10,
    stackSize: 99
  },
  {
    id: 'refined_iron',
    name: '精炼铁锭',
    description: '经过精炼的铁锭，品质更高',
    category: MaterialCategory.METAL,
    quality: 4,
    properties: [
      { type: 'hardness', value: 5, description: '硬度' },
      { type: 'conductivity', value: 3, description: '导电性' }
    ],
    rarity: MaterialRarity.UNCOMMON,
    sources: [
      { type: 'forging', location: '锻造台', difficulty: 2, dropRate: 0.7 }
    ],
    usages: [
      { recipeId: 'steel_sword', quantity: 2, importance: 'primary' },
      { recipeId: 'steel_armor', quantity: 4, importance: 'primary' }
    ],
    processable: false,
    processResults: [],
    baseValue: 25,
    stackSize: 99
  },
  {
    id: 'silver_ore',
    name: '银矿石',
    description: '珍贵的银质材料，具有良好的魔法传导性',
    category: MaterialCategory.METAL,
    quality: 5,
    properties: [
      { type: 'magic_conductivity', value: 7, description: '魔法传导性' },
      { type: 'purity', value: 6, description: '纯度' }
    ],
    rarity: MaterialRarity.RARE,
    sources: [
      { type: 'mining', location: '银矿脉', difficulty: 3, dropRate: 0.3 }
    ],
    usages: [
      { recipeId: 'silver_ring', quantity: 2, importance: 'primary' },
      { recipeId: 'magic_sword', quantity: 1, importance: 'secondary' }
    ],
    processable: true,
    processResults: [
      { resultId: 'pure_silver', quantity: 1, successRate: 0.6, requiredTools: ['advanced_furnace'] }
    ],
    baseValue: 50,
    stackSize: 99
  },
  
  // 宝石类材料
  {
    id: 'ruby',
    name: '红宝石',
    description: '火红色的宝石，蕴含强大的火元素力量',
    category: MaterialCategory.GEM,
    quality: 7,
    properties: [
      { type: 'fire_affinity', value: 8, description: '火元素亲和' },
      { type: 'energy_storage', value: 6, description: '能量储存' }
    ],
    rarity: MaterialRarity.RARE,
    sources: [
      { type: 'mining', location: '火山矿洞', difficulty: 4, dropRate: 0.1 }
    ],
    usages: [
      { recipeId: 'fire_sword', quantity: 1, importance: 'primary' },
      { recipeId: 'flame_ring', quantity: 1, importance: 'primary' }
    ],
    processable: false,
    processResults: [],
    baseValue: 200,
    stackSize: 50
  },
  {
    id: 'sapphire',
    name: '蓝宝石',
    description: '深蓝色的宝石，具有强大的水元素力量',
    category: MaterialCategory.GEM,
    quality: 7,
    properties: [
      { type: 'water_affinity', value: 8, description: '水元素亲和' },
      { type: 'mana_enhancement', value: 7, description: '法力增强' }
    ],
    rarity: MaterialRarity.RARE,
    sources: [
      { type: 'mining', location: '深海矿洞', difficulty: 4, dropRate: 0.1 }
    ],
    usages: [
      { recipeId: 'ice_sword', quantity: 1, importance: 'primary' },
      { recipeId: 'wisdom_crown', quantity: 2, importance: 'primary' }
    ],
    processable: false,
    processResults: [],
    baseValue: 200,
    stackSize: 50
  },
  
  // 水晶类材料
  {
    id: 'mana_crystal',
    name: '法力水晶',
    description: '蕴含纯净法力的水晶，是制作法器的重要材料',
    category: MaterialCategory.CRYSTAL,
    quality: 6,
    properties: [
      { type: 'mana_capacity', value: 9, description: '法力容量' },
      { type: 'stability', value: 8, description: '稳定性' }
    ],
    rarity: MaterialRarity.UNCOMMON,
    sources: [
      { type: 'monster', location: '魔法生物', difficulty: 3, dropRate: 0.2 }
    ],
    usages: [
      { recipeId: 'mage_staff', quantity: 1, importance: 'primary' },
      { recipeId: 'mana_ring', quantity: 1, importance: 'primary' }
    ],
    processable: true,
    processResults: [
      { resultId: 'pure_mana_crystal', quantity: 1, successRate: 0.5, requiredTools: ['crystal_refiner'] }
    ],
    baseValue: 100,
    stackSize: 50
  },
  
  // 精华类材料
  {
    id: 'dragon_essence',
    name: '龙之精华',
    description: '来自远古巨龙的精华，蕴含无穷力量',
    category: MaterialCategory.ESSENCE,
    quality: 10,
    properties: [
      { type: 'power_amplification', value: 10, description: '力量放大' },
      { type: 'legendary_aura', value: 9, description: '传说光环' }
    ],
    rarity: MaterialRarity.LEGENDARY,
    sources: [
      { type: 'monster', location: '远古龙穴', difficulty: 10, dropRate: 0.01 }
    ],
    usages: [
      { recipeId: 'dragon_sword', quantity: 1, importance: 'primary' },
      { recipeId: 'dragon_armor', quantity: 1, importance: 'primary' }
    ],
    processable: false,
    processResults: [],
    baseValue: 10000,
    stackSize: 10
  },
  
  // 催化剂类材料
  {
    id: 'spirit_powder',
    name: '灵魂粉末',
    description: '提升炼制成功率的神秘粉末',
    category: MaterialCategory.CATALYST,
    quality: 4,
    properties: [
      { type: 'success_boost', value: 15, description: '成功率提升' },
      { type: 'quality_enhancement', value: 10, description: '品质增强' }
    ],
    rarity: MaterialRarity.UNCOMMON,
    sources: [
      { type: 'shop', location: '炼器商店', difficulty: 1, dropRate: 1.0 }
    ],
    usages: [
      { recipeId: 'any', quantity: 1, importance: 'optional' }
    ],
    processable: false,
    processResults: [],
    baseValue: 75,
    stackSize: 99
  }
];

// 基础配方数据
export const BASIC_RECIPES: Recipe[] = [
  {
    id: 'basic_sword',
    name: '基础长剑',
    description: '最基础的炼器作品，适合新手练习',
    type: ArtifactType.WEAPON,
    level: 1,
    materials: [
      { materialId: 'iron_ore', quantity: 3, minQuality: 1, optional: false, substitutes: [] },
      { materialId: 'spirit_powder', quantity: 1, minQuality: 1, optional: true, substitutes: [] }
    ],
    baseTime: 300,
    baseDifficulty: 2,
    baseSuccessRate: 0.8,
    unlockLevel: 1,
    prerequisites: [],
    researchCost: { skillPoints: 0, materials: [], time: 0 },
    baseAttributes: [
      { type: AttributeType.ATTACK, min: 10, max: 15 }
    ],
    possibleEnhancements: ['sharpness', 'durability'],
    qualityRange: { min: ArtifactQuality.COMMON, max: ArtifactQuality.UNCOMMON },
    learned: true,
    researchProgress: 1.0
  },
  {
    id: 'steel_sword',
    name: '钢铁长剑',
    description: '使用精炼铁锭制作的优质长剑',
    type: ArtifactType.WEAPON,
    level: 3,
    materials: [
      { materialId: 'refined_iron', quantity: 2, minQuality: 3, optional: false, substitutes: [] },
      { materialId: 'mana_crystal', quantity: 1, minQuality: 4, optional: true, substitutes: [] }
    ],
    baseTime: 600,
    baseDifficulty: 4,
    baseSuccessRate: 0.7,
    unlockLevel: 3,
    prerequisites: ['basic_sword'],
    researchCost: { skillPoints: 5, materials: [{ materialId: 'iron_ore', quantity: 5, minQuality: 1, optional: false, substitutes: [] }], time: 1800 },
    baseAttributes: [
      { type: AttributeType.ATTACK, min: 25, max: 35 },
      { type: AttributeType.CRITICAL, min: 5, max: 10, percentage: true }
    ],
    possibleEnhancements: ['sharpness', 'durability', 'critical_strike'],
    qualityRange: { min: ArtifactQuality.UNCOMMON, max: ArtifactQuality.RARE },
    learned: false,
    researchProgress: 0
  },
  {
    id: 'fire_sword',
    name: '烈焰之剑',
    description: '镶嵌红宝石的火焰长剑，攻击带有火焰伤害',
    type: ArtifactType.WEAPON,
    level: 5,
    materials: [
      { materialId: 'refined_iron', quantity: 3, minQuality: 4, optional: false, substitutes: [] },
      { materialId: 'ruby', quantity: 1, minQuality: 6, optional: false, substitutes: [] },
      { materialId: 'spirit_powder', quantity: 2, minQuality: 3, optional: true, substitutes: [] }
    ],
    baseTime: 1200,
    baseDifficulty: 6,
    baseSuccessRate: 0.6,
    unlockLevel: 5,
    prerequisites: ['steel_sword'],
    researchCost: { skillPoints: 10, materials: [{ materialId: 'ruby', quantity: 1, minQuality: 5, optional: false, substitutes: [] }], time: 3600 },
    baseAttributes: [
      { type: AttributeType.ATTACK, min: 40, max: 55 },
      { type: AttributeType.CRITICAL, min: 8, max: 15, percentage: true }
    ],
    possibleEnhancements: ['fire_damage', 'burn_effect', 'flame_aura'],
    qualityRange: { min: ArtifactQuality.RARE, max: ArtifactQuality.EPIC },
    learned: false,
    researchProgress: 0
  },
  {
    id: 'iron_armor',
    name: '铁制护甲',
    description: '基础的防护装备，提供基本的防御力',
    type: ArtifactType.ARMOR,
    level: 2,
    materials: [
      { materialId: 'iron_ore', quantity: 5, minQuality: 2, optional: false, substitutes: [] },
      { materialId: 'spirit_powder', quantity: 1, minQuality: 1, optional: true, substitutes: [] }
    ],
    baseTime: 450,
    baseDifficulty: 3,
    baseSuccessRate: 0.75,
    unlockLevel: 2,
    prerequisites: ['basic_sword'],
    researchCost: { skillPoints: 3, materials: [{ materialId: 'iron_ore', quantity: 3, minQuality: 1, optional: false, substitutes: [] }], time: 900 },
    baseAttributes: [
      { type: AttributeType.DEFENSE, min: 15, max: 25 },
      { type: AttributeType.HEALTH, min: 20, max: 30 }
    ],
    possibleEnhancements: ['damage_reduction', 'health_boost'],
    qualityRange: { min: ArtifactQuality.COMMON, max: ArtifactQuality.UNCOMMON },
    learned: false,
    researchProgress: 0
  },
  {
    id: 'silver_ring',
    name: '银质戒指',
    description: '精美的银戒指，提升法力恢复速度',
    type: ArtifactType.ACCESSORY,
    level: 4,
    materials: [
      { materialId: 'silver_ore', quantity: 2, minQuality: 4, optional: false, substitutes: [] },
      { materialId: 'mana_crystal', quantity: 1, minQuality: 5, optional: false, substitutes: [] }
    ],
    baseTime: 900,
    baseDifficulty: 5,
    baseSuccessRate: 0.65,
    unlockLevel: 4,
    prerequisites: ['iron_armor'],
    researchCost: { skillPoints: 8, materials: [{ materialId: 'silver_ore', quantity: 1, minQuality: 3, optional: false, substitutes: [] }], time: 2700 },
    baseAttributes: [
      { type: AttributeType.MANA, min: 30, max: 50 },
      { type: AttributeType.SPEED, min: 5, max: 10, percentage: true }
    ],
    possibleEnhancements: ['mana_regeneration', 'spell_power'],
    qualityRange: { min: ArtifactQuality.UNCOMMON, max: ArtifactQuality.RARE },
    learned: false,
    researchProgress: 0
  },
  {
    id: 'dragon_sword',
    name: '屠龙神剑',
    description: '传说级武器，蕴含龙之力量的终极长剑',
    type: ArtifactType.WEAPON,
    level: 10,
    materials: [
      { materialId: 'refined_iron', quantity: 5, minQuality: 8, optional: false, substitutes: [] },
      { materialId: 'dragon_essence', quantity: 1, minQuality: 9, optional: false, substitutes: [] },
      { materialId: 'ruby', quantity: 2, minQuality: 7, optional: false, substitutes: [] },
      { materialId: 'spirit_powder', quantity: 5, minQuality: 4, optional: true, substitutes: [] }
    ],
    baseTime: 3600,
    baseDifficulty: 10,
    baseSuccessRate: 0.3,
    unlockLevel: 10,
    prerequisites: ['fire_sword'],
    researchCost: { skillPoints: 50, materials: [{ materialId: 'dragon_essence', quantity: 1, minQuality: 8, optional: false, substitutes: [] }], time: 18000 },
    baseAttributes: [
      { type: AttributeType.ATTACK, min: 100, max: 150 },
      { type: AttributeType.CRITICAL, min: 20, max: 30, percentage: true },
      { type: AttributeType.SPEED, min: 15, max: 25, percentage: true }
    ],
    possibleEnhancements: ['dragon_slayer', 'legendary_power', 'ultimate_sharpness'],
    qualityRange: { min: ArtifactQuality.EPIC, max: ArtifactQuality.MYTHIC },
    learned: false,
    researchProgress: 0
  }
];

// 炼器炉数据
export const FURNACES: Furnace[] = [
  {
    id: 'basic_furnace',
    name: '基础炼器炉',
    description: '最基础的炼器设备，适合制作简单的法器',
    level: 1,
    maxTemperature: 1000,
    temperatureStability: 0.8,
    energyEfficiency: 1.0,
    successRateBonus: 0,
    qualityBonus: 0,
    speedBonus: 0,
    specialAbilities: [],
    supportedTypes: [ArtifactType.WEAPON, ArtifactType.ARMOR],
    upgradeRequirements: [
      { materialId: 'iron_ore', quantity: 10, cost: 500 },
      { materialId: 'mana_crystal', quantity: 2, cost: 200 }
    ],
    maxLevel: 5,
    currentTemperature: 20,
    isActive: false,
    condition: 1.0
  },
  {
    id: 'advanced_furnace',
    name: '高级炼器炉',
    description: '性能更强的炼器炉，支持制作高级法器',
    level: 3,
    maxTemperature: 1500,
    temperatureStability: 0.9,
    energyEfficiency: 1.2,
    successRateBonus: 0.1,
    qualityBonus: 0.05,
    speedBonus: 0.2,
    specialAbilities: [
      {
        id: 'temperature_control',
        name: '精确温控',
        description: '提供更精确的温度控制',
        effect: { type: 'success_rate', value: 0.05 }
      }
    ],
    supportedTypes: [ArtifactType.WEAPON, ArtifactType.ARMOR, ArtifactType.ACCESSORY],
    upgradeRequirements: [
      { materialId: 'refined_iron', quantity: 5, cost: 1000 },
      { materialId: 'ruby', quantity: 1, cost: 500 }
    ],
    maxLevel: 5,
    currentTemperature: 20,
    isActive: false,
    condition: 1.0
  },
  {
    id: 'master_furnace',
    name: '宗师炼器炉',
    description: '传说级的炼器设备，可以制作任何类型的法器',
    level: 5,
    maxTemperature: 2000,
    temperatureStability: 0.95,
    energyEfficiency: 1.5,
    successRateBonus: 0.2,
    qualityBonus: 0.15,
    speedBonus: 0.5,
    specialAbilities: [
      {
        id: 'perfect_control',
        name: '完美控制',
        description: '完美的温度和时间控制',
        effect: { type: 'success_rate', value: 0.1 }
      },
      {
        id: 'quality_enhancement',
        name: '品质提升',
        description: '自动提升产品品质',
        effect: { type: 'quality', value: 0.1 }
      },
      {
        id: 'speed_mastery',
        name: '速度精通',
        description: '大幅缩短炼制时间',
        effect: { type: 'speed', value: 0.3 }
      }
    ],
    supportedTypes: [ArtifactType.WEAPON, ArtifactType.ARMOR, ArtifactType.ACCESSORY, ArtifactType.TREASURE],
    upgradeRequirements: [],
    maxLevel: 5,
    currentTemperature: 20,
    isActive: false,
    condition: 1.0
  }
];

// 强化效果数据
export const ENHANCEMENT_EFFECTS = {
  sharpness: {
    id: 'sharpness',
    name: '锋利',
    description: '增加武器的攻击力',
    maxLevel: 5,
    effects: [{ type: AttributeType.ATTACK, value: 5, percentage: false }]
  },
  durability: {
    id: 'durability',
    name: '耐久',
    description: '增加装备的耐久度',
    maxLevel: 3,
    effects: [{ type: AttributeType.HEALTH, value: 10, percentage: false }]
  },
  critical_strike: {
    id: 'critical_strike',
    name: '暴击',
    description: '增加暴击率',
    maxLevel: 5,
    effects: [{ type: AttributeType.CRITICAL, value: 3, percentage: true }]
  },
  fire_damage: {
    id: 'fire_damage',
    name: '火焰伤害',
    description: '攻击附带火焰伤害',
    maxLevel: 3,
    effects: [{ type: AttributeType.ATTACK, value: 8, percentage: false }]
  },
  mana_regeneration: {
    id: 'mana_regeneration',
    name: '法力回复',
    description: '增加法力回复速度',
    maxLevel: 5,
    effects: [{ type: AttributeType.MANA, value: 15, percentage: false }]
  }
};

// 品质颜色配置
export const QUALITY_COLORS = {
  [ArtifactQuality.COMMON]: '#9CA3AF',     // 灰色
  [ArtifactQuality.UNCOMMON]: '#10B981',   // 绿色
  [ArtifactQuality.RARE]: '#3B82F6',       // 蓝色
  [ArtifactQuality.EPIC]: '#8B5CF6',       // 紫色
  [ArtifactQuality.LEGENDARY]: '#F59E0B',  // 橙色
  [ArtifactQuality.MYTHIC]: '#EF4444'      // 红色
};

// 材料稀有度颜色配置
export const RARITY_COLORS = {
  [MaterialRarity.COMMON]: '#6B7280',      // 灰色
  [MaterialRarity.UNCOMMON]: '#059669',    // 绿色
  [MaterialRarity.RARE]: '#2563EB',        // 蓝色
  [MaterialRarity.EPIC]: '#7C3AED',        // 紫色
  [MaterialRarity.LEGENDARY]: '#D97706'    // 橙色
};