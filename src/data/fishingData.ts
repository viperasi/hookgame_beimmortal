import { FishingSpot, Fish, FishingEquipment, FishingSkill } from '../types/fishing';

// 钓点配置数据
export const fishingSpots: FishingSpot[] = [
  {
    id: 'village_pond',
    name: '村庄池塘',
    description: '宁静的村庄池塘，适合初学者练习钓鱼技巧',
    difficulty: 1,
    unlockLevel: 1,
    isUnlocked: true,
    fishTypes: ['carp', 'crucian_carp', 'grass_carp'],
    environment: {
      waterType: 'freshwater',
      depth: 'shallow',
      temperature: 'warm',
      bonus: 1.0
    },
    timeBonus: {
      morning: 1.2,
      afternoon: 1.0,
      evening: 1.1,
      night: 0.8
    }
  },
  {
    id: 'mountain_stream',
    name: '山涧溪流',
    description: '清澈的山涧溪流，水质纯净，鱼类活跃',
    difficulty: 2,
    unlockLevel: 5,
    isUnlocked: false,
    fishTypes: ['trout', 'salmon', 'mountain_fish'],
    environment: {
      waterType: 'freshwater',
      depth: 'medium',
      temperature: 'cold',
      bonus: 1.2
    },
    timeBonus: {
      morning: 1.3,
      afternoon: 1.1,
      evening: 1.0,
      night: 0.7
    }
  },
  {
    id: 'spiritual_lake',
    name: '灵气湖泊',
    description: '充满灵气的神秘湖泊，栖息着珍稀的灵鱼',
    difficulty: 4,
    unlockLevel: 20,
    isUnlocked: false,
    fishTypes: ['spiritual_carp', 'dragon_fish', 'phoenix_fish'],
    environment: {
      waterType: 'spiritual',
      depth: 'deep',
      temperature: 'warm',
      bonus: 2.0
    },
    timeBonus: {
      morning: 1.0,
      afternoon: 1.0,
      evening: 1.5,
      night: 1.8
    }
  },
  {
    id: 'ocean_shore',
    name: '海岸线',
    description: '波涛汹涌的海岸，可以钓到各种海鱼',
    difficulty: 3,
    unlockLevel: 15,
    isUnlocked: false,
    fishTypes: ['sea_bass', 'tuna', 'shark'],
    environment: {
      waterType: 'saltwater',
      depth: 'deep',
      temperature: 'cold',
      bonus: 1.5
    },
    timeBonus: {
      morning: 1.1,
      afternoon: 1.2,
      evening: 1.0,
      night: 0.9
    }
  }
];

// 鱼类配置数据
export const fishTypes: Fish[] = [
  {
    id: 'carp',
    name: '鲤鱼',
    type: 'common',
    rarity: 1,
    baseSize: 25,
    sizeRange: [15, 40],
    requiredLevel: 1,
    preferredBait: ['earthworm', 'corn'],
    catchDifficulty: 1,
    experience: 10,
    nutritionValue: {
      protein: 18,
      fat: 5,
      vitamins: ['B12', 'D']
    },
    marketValue: 20,
    description: '常见的淡水鱼，肉质鲜美，营养丰富'
  },
  {
    id: 'crucian_carp',
    name: '鲫鱼',
    type: 'common',
    rarity: 1,
    baseSize: 20,
    sizeRange: [10, 30],
    requiredLevel: 1,
    preferredBait: ['earthworm', 'rice'],
    catchDifficulty: 1,
    experience: 8,
    nutritionValue: {
      protein: 16,
      fat: 3,
      vitamins: ['B6', 'B12']
    },
    marketValue: 15,
    description: '小巧的淡水鱼，适合煲汤'
  },
  {
    id: 'trout',
    name: '鳟鱼',
    type: 'rare',
    rarity: 2,
    baseSize: 35,
    sizeRange: [25, 50],
    requiredLevel: 5,
    preferredBait: ['fly', 'small_fish'],
    catchDifficulty: 2,
    experience: 25,
    nutritionValue: {
      protein: 22,
      fat: 8,
      vitamins: ['A', 'D', 'B12']
    },
    marketValue: 50,
    description: '美味的山溪鱼类，肉质细嫩'
  },
  {
    id: 'spiritual_carp',
    name: '灵鲤',
    type: 'legendary',
    rarity: 5,
    baseSize: 80,
    sizeRange: [60, 120],
    requiredLevel: 20,
    preferredBait: ['spiritual_bait', 'jade_worm'],
    catchDifficulty: 5,
    experience: 200,
    nutritionValue: {
      protein: 30,
      fat: 12,
      vitamins: ['Spiritual_Essence']
    },
    marketValue: 1000,
    description: '传说中的灵鱼，蕴含丰富的灵气'
  },
  {
    id: 'dragon_fish',
    name: '龙鱼',
    type: 'legendary',
    rarity: 5,
    baseSize: 100,
    sizeRange: [80, 150],
    requiredLevel: 25,
    preferredBait: ['dragon_bait', 'phoenix_feather'],
    catchDifficulty: 5,
    experience: 500,
    nutritionValue: {
      protein: 35,
      fat: 15,
      vitamins: ['Dragon_Essence']
    },
    marketValue: 5000,
    description: '神话中的龙族后裔，极其珍贵'
  }
];

// 钓具配置数据
export const fishingEquipment: FishingEquipment[] = [
  {
    id: 'basic_rod',
    name: '基础鱼竿',
    type: 'rod',
    level: 1,
    efficiency: 1.0,
    successRateBonus: 0,
    rareFishBonus: 0,
    durability: 100,
    maxDurability: 100,
    repairCost: 10,
    specialEffects: [],
    upgrades: [
      {
        level: 2,
        materials: [{ id: 'wood', quantity: 5 }, { id: 'iron', quantity: 2 }],
        cost: 50,
        effects: {
          efficiency: 1.2,
          durability: 120,
          successRate: 5
        }
      }
    ]
  },
  {
    id: 'spiritual_rod',
    name: '灵气鱼竿',
    type: 'rod',
    level: 3,
    efficiency: 2.0,
    successRateBonus: 15,
    rareFishBonus: 20,
    durability: 200,
    maxDurability: 200,
    repairCost: 100,
    specialEffects: [
      { type: 'spiritual_detection', value: 1 },
      { type: 'auto_hook', value: 0.3 }
    ],
    upgrades: [
      {
        level: 4,
        materials: [{ id: 'spiritual_wood', quantity: 3 }, { id: 'jade', quantity: 1 }],
        cost: 500,
        effects: {
          efficiency: 2.5,
          durability: 250,
          successRate: 25
        }
      }
    ]
  },
  {
    id: 'earthworm',
    name: '蚯蚓',
    type: 'bait',
    level: 1,
    efficiency: 1.0,
    successRateBonus: 5,
    rareFishBonus: 0,
    durability: 1,
    maxDurability: 1,
    repairCost: 0,
    specialEffects: [
      { type: 'common_fish_attraction', value: 1.2 }
    ],
    upgrades: []
  },
  {
    id: 'spiritual_bait',
    name: '灵气鱼饵',
    type: 'bait',
    level: 3,
    efficiency: 3.0,
    successRateBonus: 20,
    rareFishBonus: 50,
    durability: 1,
    maxDurability: 1,
    repairCost: 0,
    specialEffects: [
      { type: 'spiritual_fish_attraction', value: 2.0 },
      { type: 'rare_fish_bonus', value: 1.5 }
    ],
    upgrades: []
  }
];

// 钓鱼技能配置数据
export const fishingSkills: FishingSkill[] = [
  {
    id: 'basic_fishing',
    name: '基础钓鱼',
    category: 'technique',
    level: 1,
    experience: 0,
    maxExperience: 100,
    effects: [
      { type: 'success_rate', value: 10 }
    ],
    prerequisites: [],
    unlockLevel: 1,
    description: '掌握基本的钓鱼技巧，提高钓鱼成功率'
  },
  {
    id: 'fish_perception',
    name: '鱼类感知',
    category: 'perception',
    level: 1,
    experience: 0,
    maxExperience: 200,
    effects: [
      { type: 'rare_fish_chance', value: 5 }
    ],
    prerequisites: ['basic_fishing'],
    unlockLevel: 5,
    description: '感知水中鱼类的存在，增加钓到稀有鱼类的几率'
  },
  {
    id: 'patience_mastery',
    name: '耐心掌控',
    category: 'patience',
    level: 1,
    experience: 0,
    maxExperience: 150,
    effects: [
      { type: 'experience_bonus', value: 20 }
    ],
    prerequisites: ['basic_fishing'],
    unlockLevel: 3,
    description: '保持内心平静，增加钓鱼获得的经验值'
  },
  {
    id: 'spiritual_fishing',
    name: '灵气钓鱼',
    category: 'technique',
    level: 1,
    experience: 0,
    maxExperience: 500,
    effects: [
      { type: 'success_rate', value: 25 },
      { type: 'rare_fish_chance', value: 15 }
    ],
    prerequisites: ['fish_perception', 'patience_mastery'],
    unlockLevel: 15,
    description: '运用灵气进行钓鱼，大幅提升成功率和稀有鱼类几率'
  },
  {
    id: 'lucky_catch',
    name: '幸运垂钓',
    category: 'luck',
    level: 1,
    experience: 0,
    maxExperience: 300,
    effects: [
      { type: 'size_bonus', value: 15 },
      { type: 'rare_fish_chance', value: 10 }
    ],
    prerequisites: ['fish_perception'],
    unlockLevel: 10,
    description: '增加钓到大鱼和稀有鱼类的运气'
  }
];

// 默认钓鱼配置
export const defaultFishingConfig = {
  baseSuccessRate: 60,
  baseFishingTime: 30000, // 30秒
  experienceMultiplier: 1.0,
  rareFishBaseChance: 5,
  maxFishingLevel: 50,
  equipmentDurabilityLoss: 1
};

// 钓鱼时间配置
export const fishingTimeConfig = {
  morning: { start: 6, end: 12 },
  afternoon: { start: 12, end: 18 },
  evening: { start: 18, end: 22 },
  night: { start: 22, end: 6 }
};

// 获取当前时间段
export const getCurrentTimeOfDay = (): keyof typeof fishingTimeConfig => {
  const hour = new Date().getHours();
  
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night';
};

// 根据等级解锁钓点
export const unlockSpotsByLevel = (level: number): string[] => {
  return fishingSpots
    .filter(spot => spot.unlockLevel <= level)
    .map(spot => spot.id);
};

// 根据等级解锁技能
export const unlockSkillsByLevel = (level: number): string[] => {
  return fishingSkills
    .filter(skill => skill.unlockLevel <= level)
    .map(skill => skill.id);
};