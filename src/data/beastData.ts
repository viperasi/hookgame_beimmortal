import { BeastTemplate, SkillTemplate, BeastItem, TrainingProgram } from '../types/beast';

// 神兽模板数据
export const beastTemplates: BeastTemplate[] = [
  {
    id: 'fire_dragon',
    name: '烈焰龙',
    type: 'dragon',
    element: 'fire',
    rarity: 5,
    baseAttributes: {
      health: 1000,
      maxHealth: 1000,
      attack: 150,
      defense: 120,
      speed: 80,
      mana: 200,
      maxMana: 200,
      intelligence: 90
    },
    growthRates: {
      health: 50,
      attack: 8,
      defense: 6,
      speed: 4,
      mana: 10,
      intelligence: 5
    },
    skillIds: ['fire_breath', 'dragon_claw', 'flame_shield'],
    evolutionPaths: [],
    appearance: {
      modelPath: '/models/fire_dragon.glb',
      textures: ['/textures/fire_dragon_red.jpg'],
      animations: ['idle', 'fly', 'attack', 'roar'],
      scale: 1.5,
      colors: ['#FF4500', '#DC143C', '#B22222']
    },
    mountConfig: {
      speedBonus: 50,
      abilities: ['fly', 'fire_immunity'],
      isFlying: true,
      isWaterWalking: false,
      specialEffects: ['flame_trail', 'wing_fire']
    },
    captureInfo: {
      baseRate: 5,
      locations: ['火山', '熔岩洞穴'],
      timeRestrictions: ['白天'],
      weatherRequirements: ['晴朗', '炎热']
    },
    description: '传说中的烈焰之龙，拥有毁天灭地的火焰力量，是最强大的火系神兽之一。'
  },
  {
    id: 'ice_phoenix',
    name: '冰凰',
    type: 'phoenix',
    element: 'water',
    rarity: 5,
    baseAttributes: {
      health: 800,
      maxHealth: 800,
      attack: 120,
      defense: 100,
      speed: 140,
      mana: 250,
      maxMana: 250,
      intelligence: 120
    },
    growthRates: {
      health: 40,
      attack: 6,
      defense: 5,
      speed: 7,
      mana: 12,
      intelligence: 8
    },
    skillIds: ['ice_storm', 'phoenix_rebirth', 'frost_heal'],
    evolutionPaths: [],
    appearance: {
      modelPath: '/models/ice_phoenix.glb',
      textures: ['/textures/ice_phoenix_blue.jpg'],
      animations: ['idle', 'fly', 'attack', 'rebirth'],
      scale: 1.2,
      colors: ['#00BFFF', '#4169E1', '#1E90FF']
    },
    mountConfig: {
      speedBonus: 70,
      abilities: ['fly', 'ice_immunity', 'rebirth'],
      isFlying: true,
      isWaterWalking: true,
      specialEffects: ['ice_trail', 'frost_aura']
    },
    captureInfo: {
      baseRate: 3,
      locations: ['雪山', '冰川'],
      timeRestrictions: ['夜晚'],
      weatherRequirements: ['下雪', '寒冷']
    },
    description: '涅槃重生的冰雪凤凰，掌控着冰霜与治愈的神秘力量。'
  },
  {
    id: 'earth_qilin',
    name: '土麒麟',
    type: 'qilin',
    element: 'earth',
    rarity: 4,
    baseAttributes: {
      health: 1200,
      maxHealth: 1200,
      attack: 100,
      defense: 180,
      speed: 60,
      mana: 150,
      maxMana: 150,
      intelligence: 100
    },
    growthRates: {
      health: 60,
      attack: 5,
      defense: 9,
      speed: 3,
      mana: 8,
      intelligence: 6
    },
    skillIds: ['earth_quake', 'stone_armor', 'healing_light'],
    evolutionPaths: [],
    appearance: {
      modelPath: '/models/earth_qilin.glb',
      textures: ['/textures/earth_qilin_brown.jpg'],
      animations: ['idle', 'walk', 'attack', 'blessing'],
      scale: 1.3,
      colors: ['#8B4513', '#A0522D', '#CD853F']
    },
    mountConfig: {
      speedBonus: 30,
      abilities: ['earth_walk', 'blessing'],
      isFlying: false,
      isWaterWalking: false,
      specialEffects: ['earth_aura', 'golden_light']
    },
    captureInfo: {
      baseRate: 8,
      locations: ['山脉', '森林'],
      timeRestrictions: ['黄昏'],
      weatherRequirements: ['晴朗']
    },
    description: '仁慈的土系麒麟，象征着祥瑞与守护，拥有强大的防御和治愈能力。'
  },
  {
    id: 'wind_spirit',
    name: '风灵',
    type: 'spirit',
    element: 'air',
    rarity: 3,
    baseAttributes: {
      health: 600,
      maxHealth: 600,
      attack: 90,
      defense: 70,
      speed: 160,
      mana: 180,
      maxMana: 180,
      intelligence: 110
    },
    growthRates: {
      health: 30,
      attack: 5,
      defense: 4,
      speed: 8,
      mana: 9,
      intelligence: 7
    },
    skillIds: ['wind_blade', 'speed_boost', 'tornado'],
    evolutionPaths: [
      {
        targetId: 'storm_lord',
        requirements: {
          level: 30,
          loyalty: 80,
          materials: [{ id: 'storm_crystal', quantity: 1 }]
        }
      }
    ],
    appearance: {
      modelPath: '/models/wind_spirit.glb',
      textures: ['/textures/wind_spirit_white.jpg'],
      animations: ['idle', 'float', 'attack', 'whirlwind'],
      scale: 0.8,
      colors: ['#F0F8FF', '#E6E6FA', '#B0E0E6']
    },
    captureInfo: {
      baseRate: 15,
      locations: ['高原', '悬崖'],
      timeRestrictions: ['任何时间'],
      weatherRequirements: ['多风']
    },
    description: '轻盈的风之精灵，速度极快，擅长风系魔法和辅助技能。'
  },
  {
    id: 'shadow_wolf',
    name: '暗影狼',
    type: 'demon',
    element: 'dark',
    rarity: 3,
    baseAttributes: {
      health: 700,
      maxHealth: 700,
      attack: 130,
      defense: 90,
      speed: 120,
      mana: 120,
      maxMana: 120,
      intelligence: 80
    },
    growthRates: {
      health: 35,
      attack: 7,
      defense: 5,
      speed: 6,
      mana: 6,
      intelligence: 4
    },
    skillIds: ['shadow_strike', 'stealth', 'howl'],
    evolutionPaths: [
      {
        targetId: 'demon_wolf_king',
        requirements: {
          level: 25,
          loyalty: 70,
          materials: [{ id: 'dark_essence', quantity: 3 }]
        }
      }
    ],
    appearance: {
      modelPath: '/models/shadow_wolf.glb',
      textures: ['/textures/shadow_wolf_black.jpg'],
      animations: ['idle', 'run', 'attack', 'howl'],
      scale: 1.0,
      colors: ['#2F2F2F', '#1C1C1C', '#000000']
    },
    mountConfig: {
      speedBonus: 40,
      abilities: ['stealth', 'night_vision'],
      isFlying: false,
      isWaterWalking: false,
      specialEffects: ['shadow_trail', 'red_eyes']
    },
    captureInfo: {
      baseRate: 12,
      locations: ['暗黑森林', '废墟'],
      timeRestrictions: ['夜晚'],
      weatherRequirements: ['阴天', '雾天']
    },
    description: '来自暗影界的魔狼，拥有隐身和暗系攻击能力，是优秀的刺客型神兽。'
  }
];

// 技能模板数据
export const skillTemplates: SkillTemplate[] = [
  {
    id: 'fire_breath',
    name: '烈焰吐息',
    type: 'attack',
    element: 'fire',
    baseDamage: 200,
    manaCost: 30,
    cooldownTime: 8,
    castTime: 2,
    range: 5,
    effects: [
      {
        type: 'damage',
        value: 200,
        duration: 0,
        target: 'enemy'
      },
      {
        type: 'debuff',
        value: 10,
        duration: 5,
        target: 'enemy'
      }
    ],
    requirements: {
      level: 1,
      intelligence: 50,
      element: 'fire'
    },
    animations: {
      cast: 'breath_charge',
      effect: 'fire_stream',
      impact: 'fire_explosion'
    },
    soundEffects: ['dragon_roar', 'fire_whoosh', 'explosion'],
    description: '喷射强烈的火焰攻击敌人，造成火焰伤害并附加灼烧效果。'
  },
  {
    id: 'ice_storm',
    name: '冰暴',
    type: 'attack',
    element: 'water',
    baseDamage: 150,
    manaCost: 40,
    cooldownTime: 10,
    castTime: 3,
    range: 8,
    effects: [
      {
        type: 'damage',
        value: 150,
        duration: 0,
        target: 'all'
      },
      {
        type: 'debuff',
        value: 20,
        duration: 6,
        target: 'all'
      }
    ],
    requirements: {
      level: 5,
      intelligence: 80,
      element: 'water'
    },
    animations: {
      cast: 'ice_gather',
      effect: 'ice_storm',
      impact: 'ice_shatter'
    },
    soundEffects: ['wind_howl', 'ice_crack', 'storm'],
    description: '召唤冰雪风暴攻击所有敌人，造成冰冻伤害并降低敌人速度。'
  },
  {
    id: 'earth_quake',
    name: '大地震击',
    type: 'attack',
    element: 'earth',
    baseDamage: 180,
    manaCost: 35,
    cooldownTime: 12,
    castTime: 2.5,
    range: 6,
    effects: [
      {
        type: 'damage',
        value: 180,
        duration: 0,
        target: 'all'
      },
      {
        type: 'control',
        value: 2,
        duration: 3,
        target: 'all'
      }
    ],
    requirements: {
      level: 3,
      intelligence: 60,
      element: 'earth'
    },
    animations: {
      cast: 'stomp_charge',
      effect: 'ground_crack',
      impact: 'earth_explosion'
    },
    soundEffects: ['earth_rumble', 'rock_crash', 'ground_shake'],
    description: '震击大地造成范围伤害，并有概率击倒敌人。'
  },
  {
    id: 'healing_light',
    name: '治愈之光',
    type: 'support',
    element: 'light',
    baseDamage: 0,
    manaCost: 25,
    cooldownTime: 6,
    castTime: 1.5,
    range: 3,
    effects: [
      {
        type: 'heal',
        value: 150,
        duration: 0,
        target: 'ally'
      },
      {
        type: 'buff',
        value: 15,
        duration: 10,
        target: 'ally'
      }
    ],
    requirements: {
      level: 2,
      intelligence: 70
    },
    animations: {
      cast: 'light_gather',
      effect: 'healing_beam',
      impact: 'light_sparkle'
    },
    soundEffects: ['holy_chime', 'healing_hum', 'light_twinkle'],
    description: '释放神圣之光治愈友军，恢复生命值并提供临时防御加成。'
  },
  {
    id: 'shadow_strike',
    name: '暗影突击',
    type: 'attack',
    element: 'dark',
    baseDamage: 160,
    manaCost: 20,
    cooldownTime: 5,
    castTime: 1,
    range: 4,
    effects: [
      {
        type: 'damage',
        value: 160,
        duration: 0,
        target: 'enemy'
      },
      {
        type: 'debuff',
        value: 25,
        duration: 4,
        target: 'enemy'
      }
    ],
    requirements: {
      level: 1,
      intelligence: 40,
      element: 'dark'
    },
    animations: {
      cast: 'shadow_merge',
      effect: 'shadow_dash',
      impact: 'dark_explosion'
    },
    soundEffects: ['shadow_whisper', 'blade_slash', 'dark_impact'],
    description: '瞬间移动到敌人身后发动致命攻击，造成暗系伤害并降低敌人命中率。'
  }
];

// 神兽物品数据
export const beastItems: BeastItem[] = [
  {
    id: 'spirit_fruit',
    name: '灵果',
    type: 'food',
    rarity: 2,
    effects: [
      {
        attribute: 'health',
        value: 50
      },
      {
        value: 10,
        duration: 60
      }
    ],
    quantity: 0,
    description: '富含灵气的果实，能够恢复神兽体力并提升心情。',
    icon: '🍎'
  },
  {
    id: 'mana_crystal',
    name: '法力水晶',
    type: 'food',
    rarity: 3,
    effects: [
      {
        attribute: 'mana',
        value: 100
      },
      {
        attribute: 'intelligence',
        value: 5,
        duration: 300
      }
    ],
    quantity: 0,
    description: '蕴含纯净法力的水晶，能够恢复神兽法力并临时提升智力。',
    icon: '💎'
  },
  {
    id: 'strength_pill',
    name: '力量丹',
    type: 'medicine',
    rarity: 3,
    effects: [
      {
        attribute: 'attack',
        value: 10
      }
    ],
    quantity: 0,
    description: '炼制的丹药，能够永久提升神兽的攻击力。',
    icon: '💊'
  },
  {
    id: 'defense_armor',
    name: '守护铠甲',
    type: 'equipment',
    rarity: 4,
    effects: [
      {
        attribute: 'defense',
        value: 25
      },
      {
        attribute: 'health',
        value: 100
      }
    ],
    quantity: 0,
    description: '神兽专用的防护铠甲，大幅提升防御力和生命值。',
    icon: '🛡️'
  },
  {
    id: 'dragon_egg',
    name: '龙蛋',
    type: 'egg',
    rarity: 5,
    effects: [],
    quantity: 0,
    description: '神秘的龙族蛋，孵化后可能获得强大的龙系神兽。',
    icon: '🥚'
  }
];

// 训练项目数据
export const trainingPrograms: TrainingProgram[] = [
  {
    id: 'strength_training',
    name: '力量训练',
    type: 'strength',
    duration: 30,
    cost: [
      { itemId: 'spirit_fruit', quantity: 2 }
    ],
    effects: [
      {
        attribute: 'attack',
        minGain: 3,
        maxGain: 8
      },
      {
        attribute: 'health',
        minGain: 10,
        maxGain: 20
      }
    ],
    loyaltyChange: 5,
    fatigueIncrease: 20,
    requirements: {
      level: 1
    },
    description: '通过重量训练提升神兽的攻击力和体质。'
  },
  {
    id: 'agility_training',
    name: '敏捷训练',
    type: 'agility',
    duration: 25,
    cost: [
      { itemId: 'spirit_fruit', quantity: 1 }
    ],
    effects: [
      {
        attribute: 'speed',
        minGain: 5,
        maxGain: 12
      }
    ],
    loyaltyChange: 3,
    fatigueIncrease: 15,
    requirements: {
      level: 1
    },
    description: '通过敏捷训练提升神兽的速度和反应能力。'
  },
  {
    id: 'intelligence_training',
    name: '智力训练',
    type: 'intelligence',
    duration: 40,
    cost: [
      { itemId: 'mana_crystal', quantity: 1 }
    ],
    effects: [
      {
        attribute: 'intelligence',
        minGain: 4,
        maxGain: 10
      },
      {
        attribute: 'mana',
        minGain: 15,
        maxGain: 30
      }
    ],
    loyaltyChange: 8,
    fatigueIncrease: 10,
    requirements: {
      level: 3,
      attribute: 'intelligence',
      minValue: 50
    },
    description: '通过冥想和学习提升神兽的智力和法力值。'
  },
  {
    id: 'endurance_training',
    name: '耐力训练',
    type: 'endurance',
    duration: 35,
    cost: [
      { itemId: 'spirit_fruit', quantity: 3 }
    ],
    effects: [
      {
        attribute: 'defense',
        minGain: 4,
        maxGain: 9
      },
      {
        attribute: 'health',
        minGain: 20,
        maxGain: 40
      }
    ],
    loyaltyChange: 6,
    fatigueIncrease: 25,
    requirements: {
      level: 2
    },
    description: '通过持久训练提升神兽的防御力和生命值上限。'
  },
  {
    id: 'spirit_training',
    name: '精神训练',
    type: 'spirit',
    duration: 45,
    cost: [
      { itemId: 'mana_crystal', quantity: 2 }
    ],
    effects: [
      {
        attribute: 'mana',
        minGain: 25,
        maxGain: 50
      },
      {
        attribute: 'intelligence',
        minGain: 6,
        maxGain: 12
      }
    ],
    loyaltyChange: 10,
    fatigueIncrease: 5,
    requirements: {
      level: 5,
      attribute: 'mana',
      minValue: 100
    },
    description: '通过精神修炼大幅提升神兽的法力值和智力。'
  }
];

// 默认神兽数据（用于测试）
export const defaultBeasts = [
  {
    id: 'beast_001',
    templateId: 'wind_spirit',
    playerId: 'player_001',
    name: '小风',
    level: 5,
    experience: 120,
    maxExperience: 200,
    attributes: {
      health: 750,
      maxHealth: 750,
      attack: 115,
      defense: 90,
      speed: 200,
      mana: 225,
      maxMana: 225,
      intelligence: 145
    },
    status: {
      loyalty: 75,
      mood: 85,
      hunger: 60,
      fatigue: 30,
      health: 90
    },
    currentState: 'idle' as const,
    skills: [
      {
        id: 'wind_blade',
        level: 3,
        experience: 45,
        cooldown: 0,
        lastUsed: ''
      },
      {
        id: 'speed_boost',
        level: 2,
        experience: 20,
        cooldown: 0,
        lastUsed: ''
      }
    ],
    equipment: {},
    personality: {
      aggression: 30,
      intelligence: 80,
      loyalty: 75,
      independence: 60
    },
    battleStats: {
      battlesWon: 8,
      battlesLost: 2,
      totalDamageDealt: 1500,
      totalDamageTaken: 800,
      favoriteSkill: 'wind_blade'
    },
    isActive: true,
    isMounted: false,
    createdAt: '2024-01-15T10:30:00Z',
    lastInteraction: '2024-01-20T14:20:00Z'
  }
];