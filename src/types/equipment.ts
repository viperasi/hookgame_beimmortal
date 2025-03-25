import { FiveElements } from './elements'
import { TechniqueLevel } from './technique'

export enum EquipmentType {
  Weapon = '武器',
  Armor = '防具',
  Accessory = '法宝'
}

export enum EquipmentSlot {
  Weapon = '武器',
  Armor = '防具',
  Accessory1 = '法宝1',
  Accessory2 = '法宝2'
}

export enum EquipmentRarity {
  Common = 1,     // 凡品
  Uncommon = 2,   // 下品
  Rare = 3,       // 中品
  Epic = 4,       // 上品
  Legendary = 5,  // 极品
  Mythic = 6,     // 仙品
  Divine = 7,     // 神品
  Immortal = 8    // 不朽
}

// 装备属性词缀
export interface EquipmentAffix {
  name: string
  description: string
  attackBoost?: number
  defenseBoost?: number
  speedBoost?: number
  maxHpBoost?: number
  cultivationBoost?: number
  element?: FiveElements
}

export interface Equipment {
  id: string
  name: string
  description: string
  type: EquipmentType
  slot: EquipmentSlot
  level: TechniqueLevel
  rarity: EquipmentRarity
  element: FiveElements
  requiredLevel: number
  baseAttack: number
  baseDefense: number
  baseSpeed: number
  baseMaxHp: number
  durability: number
  maxDurability: number
  affixes: EquipmentAffix[]
}

// 装备的稀有度对应颜色
export const rarityColors = {
  [EquipmentRarity.Common]: '#9E9E9E',     // 灰色
  [EquipmentRarity.Uncommon]: '#4CAF50',   // 绿色
  [EquipmentRarity.Rare]: '#2196F3',       // 蓝色
  [EquipmentRarity.Epic]: '#9C27B0',       // 紫色
  [EquipmentRarity.Legendary]: '#FF9800',  // 橙色
  [EquipmentRarity.Mythic]: '#FF5722',     // 红色
  [EquipmentRarity.Divine]: '#FFEB3B',     // 金色
  [EquipmentRarity.Immortal]: '#00BCD4'    // 青色
}

// 装备词缀池
export const EQUIPMENT_AFFIXES: EquipmentAffix[] = [
  // 攻击词缀
  {
    name: '锋利',
    description: '增加攻击力',
    attackBoost: 5
  },
  {
    name: '霸道',
    description: '大幅增加攻击力',
    attackBoost: 15
  },
  {
    name: '天罡',
    description: '极大增加攻击力',
    attackBoost: 30
  },
  
  // 防御词缀
  {
    name: '坚固',
    description: '增加防御力',
    defenseBoost: 5
  },
  {
    name: '铁壁',
    description: '大幅增加防御力',
    defenseBoost: 15
  },
  {
    name: '金刚',
    description: '极大增加防御力',
    defenseBoost: 30
  },
  
  // 速度词缀
  {
    name: '迅捷',
    description: '增加速度',
    speedBoost: 3
  },
  {
    name: '疾风',
    description: '大幅增加速度',
    speedBoost: 8
  },
  {
    name: '闪电',
    description: '极大增加速度',
    speedBoost: 15
  },
  
  // 生命词缀
  {
    name: '健壮',
    description: '增加生命上限',
    maxHpBoost: 20
  },
  {
    name: '强健',
    description: '大幅增加生命上限',
    maxHpBoost: 50
  },
  {
    name: '不灭',
    description: '极大增加生命上限',
    maxHpBoost: 100
  },
  
  // 修炼词缀
  {
    name: '灵动',
    description: '略微增加修炼速度',
    cultivationBoost: 0.05
  },
  {
    name: '悟道',
    description: '增加修炼速度',
    cultivationBoost: 0.1
  },
  {
    name: '通灵',
    description: '大幅增加修炼速度',
    cultivationBoost: 0.2
  },
  
  // 五行属性词缀
  {
    name: '赤焰',
    description: '附加火属性伤害',
    attackBoost: 10,
    element: FiveElements.Huo
  },
  {
    name: '寒冰',
    description: '附加水属性伤害',
    attackBoost: 10,
    element: FiveElements.Shui
  },
  {
    name: '金锋',
    description: '附加金属性伤害',
    attackBoost: 10,
    element: FiveElements.Jin
  },
  {
    name: '碎岩',
    description: '附加土属性伤害',
    attackBoost: 10,
    element: FiveElements.Tu
  },
  {
    name: '青风',
    description: '附加木属性伤害',
    attackBoost: 10,
    element: FiveElements.Mu
  }
]

// 基础装备列表
export const BASIC_EQUIPMENTS: Equipment[] = [
  // 武器
  {
    id: 'bronze_sword',
    name: '青铜剑',
    description: '普通的青铜剑，锋利度一般',
    type: EquipmentType.Weapon,
    slot: EquipmentSlot.Weapon,
    level: TechniqueLevel.ShiFang,
    rarity: EquipmentRarity.Common,
    element: FiveElements.Jin,
    requiredLevel: 1,
    baseAttack: 10,
    baseDefense: 0,
    baseSpeed: 2,
    baseMaxHp: 0,
    durability: 100,
    maxDurability: 100,
    affixes: []
  },
  {
    id: 'iron_sword',
    name: '精铁剑',
    description: '由精铁打造的剑，锋利耐用',
    type: EquipmentType.Weapon,
    slot: EquipmentSlot.Weapon,
    level: TechniqueLevel.JiuGong,
    rarity: EquipmentRarity.Uncommon,
    element: FiveElements.Jin,
    requiredLevel: 5,
    baseAttack: 25,
    baseDefense: 0,
    baseSpeed: 3,
    baseMaxHp: 0,
    durability: 150,
    maxDurability: 150,
    affixes: [
      {
        name: '锋利',
        description: '增加攻击力',
        attackBoost: 5
      }
    ]
  },
  {
    id: 'flame_sword',
    name: '烈焰剑',
    description: '剑身缠绕着熊熊烈火',
    type: EquipmentType.Weapon,
    slot: EquipmentSlot.Weapon,
    level: TechniqueLevel.BaGua,
    rarity: EquipmentRarity.Rare,
    element: FiveElements.Huo,
    requiredLevel: 10,
    baseAttack: 50,
    baseDefense: 0,
    baseSpeed: 5,
    baseMaxHp: 0,
    durability: 200,
    maxDurability: 200,
    affixes: [
      {
        name: '赤焰',
        description: '附加火属性伤害',
        attackBoost: 10,
        element: FiveElements.Huo
      },
      {
        name: '霸道',
        description: '大幅增加攻击力',
        attackBoost: 15
      }
    ]
  },
  
  // 防具
  {
    id: 'cloth_robe',
    name: '布衣',
    description: '普通的布制长袍，提供基础防护',
    type: EquipmentType.Armor,
    slot: EquipmentSlot.Armor,
    level: TechniqueLevel.ShiFang,
    rarity: EquipmentRarity.Common,
    element: FiveElements.Mu,
    requiredLevel: 1,
    baseAttack: 0,
    baseDefense: 5,
    baseSpeed: 0,
    baseMaxHp: 10,
    durability: 80,
    maxDurability: 80,
    affixes: []
  },
  {
    id: 'leather_armor',
    name: '兽皮甲',
    description: '用兽皮制成的护甲，提供较好的防护',
    type: EquipmentType.Armor,
    slot: EquipmentSlot.Armor,
    level: TechniqueLevel.JiuGong,
    rarity: EquipmentRarity.Uncommon,
    element: FiveElements.Mu,
    requiredLevel: 5,
    baseAttack: 0,
    baseDefense: 15,
    baseSpeed: 2,
    baseMaxHp: 30,
    durability: 120,
    maxDurability: 120,
    affixes: [
      {
        name: '坚固',
        description: '增加防御力',
        defenseBoost: 5
      }
    ]
  },
  {
    id: 'earth_armor',
    name: '玄土甲',
    description: '以特殊玄土制成的护甲，防御极高',
    type: EquipmentType.Armor,
    slot: EquipmentSlot.Armor,
    level: TechniqueLevel.BaGua,
    rarity: EquipmentRarity.Rare,
    element: FiveElements.Tu,
    requiredLevel: 10,
    baseAttack: 0,
    baseDefense: 40,
    baseSpeed: 0,
    baseMaxHp: 80,
    durability: 200,
    maxDurability: 200,
    affixes: [
      {
        name: '碎岩',
        description: '附加土属性伤害',
        attackBoost: 10,
        element: FiveElements.Tu
      },
      {
        name: '铁壁',
        description: '大幅增加防御力',
        defenseBoost: 15
      }
    ]
  },
  
  // 法宝
  {
    id: 'spirit_pearl',
    name: '灵气珠',
    description: '蕴含少量灵气的珠子，略微提升修炼速度',
    type: EquipmentType.Accessory,
    slot: EquipmentSlot.Accessory1,
    level: TechniqueLevel.ShiFang,
    rarity: EquipmentRarity.Uncommon,
    element: FiveElements.Shui,
    requiredLevel: 1,
    baseAttack: 0,
    baseDefense: 0,
    baseSpeed: 0,
    baseMaxHp: 10,
    durability: 50,
    maxDurability: 50,
    affixes: [
      {
        name: '灵动',
        description: '略微增加修炼速度',
        cultivationBoost: 0.05
      }
    ]
  },
  {
    id: 'wind_talisman',
    name: '御风符',
    description: '具有御风能力的符箓，能显著提升速度',
    type: EquipmentType.Accessory,
    slot: EquipmentSlot.Accessory1,
    level: TechniqueLevel.JiuGong,
    rarity: EquipmentRarity.Rare,
    element: FiveElements.Mu,
    requiredLevel: 5,
    baseAttack: 0,
    baseDefense: 0,
    baseSpeed: 10,
    baseMaxHp: 0,
    durability: 100,
    maxDurability: 100,
    affixes: [
      {
        name: '疾风',
        description: '大幅增加速度',
        speedBoost: 8
      },
      {
        name: '青风',
        description: '附加木属性伤害',
        attackBoost: 10,
        element: FiveElements.Mu
      }
    ]
  },
  {
    id: 'spirit_jade',
    name: '聚灵玉',
    description: '能够聚集天地灵气的玉佩，大幅提升修炼速度',
    type: EquipmentType.Accessory,
    slot: EquipmentSlot.Accessory2,
    level: TechniqueLevel.BaGua,
    rarity: EquipmentRarity.Epic,
    element: FiveElements.Shui,
    requiredLevel: 10,
    baseAttack: 5,
    baseDefense: 5,
    baseSpeed: 5,
    baseMaxHp: 20,
    durability: 150,
    maxDurability: 150,
    affixes: [
      {
        name: '通灵',
        description: '大幅增加修炼速度',
        cultivationBoost: 0.2
      },
      {
        name: '寒冰',
        description: '附加水属性伤害',
        attackBoost: 10,
        element: FiveElements.Shui
      }
    ]
  }
] 