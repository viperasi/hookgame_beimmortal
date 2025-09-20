import { 
  AchievementTemplate, 
  AchievementCategory, 
  AchievementCondition, 
  AchievementReward 
} from '../types/achievement';

// 成就分类配置
export const achievementCategories: AchievementCategory[] = [
  {
    id: 'cultivation',
    name: '修炼成就',
    description: '修为提升、功法学习相关成就',
    iconUrl: '🧘',
    color: '#9370DB',
    sortOrder: 1,
    isVisible: true
  },
  {
    id: 'combat',
    name: '战斗成就',
    description: '战斗胜利、击败强敌相关成就',
    iconUrl: '⚔️',
    color: '#FF6347',
    sortOrder: 2,
    isVisible: true
  },
  {
    id: 'crafting',
    name: '制作成就',
    description: '炼丹、锻造、炼器相关成就',
    iconUrl: '🔨',
    color: '#32CD32',
    sortOrder: 3,
    isVisible: true
  },
  {
    id: 'exploration',
    name: '探索成就',
    description: '地图探索、宝藏发现相关成就',
    iconUrl: '🗺️',
    color: '#4169E1',
    sortOrder: 4,
    isVisible: true
  },
  {
    id: 'social',
    name: '社交成就',
    description: '好友互动、门派贡献相关成就',
    iconUrl: '👥',
    color: '#FFD700',
    sortOrder: 5,
    isVisible: true
  },
  {
    id: 'collection',
    name: '收集成就',
    description: '物品收集、图鉴完成相关成就',
    iconUrl: '📚',
    color: '#FF69B4',
    sortOrder: 6,
    isVisible: true
  },
  {
    id: 'special',
    name: '特殊成就',
    description: '隐藏成就、限时成就等特殊成就',
    iconUrl: '⭐',
    color: '#8A2BE2',
    sortOrder: 7,
    isVisible: true
  }
];

// 修炼成就模板
const cultivationAchievements: AchievementTemplate[] = [
  {
    id: 'first_breakthrough',
    name: '初窥门径',
    description: '完成第一次境界突破，踏上修仙之路',
    category: 'cultivation',
    difficulty: 'easy',
    points: 10,
    iconUrl: '🌱',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'breakthrough_count',
        type: 'count',
        target: 'breakthrough',
        targetValue: 1,
        currentValue: 0,
        description: '完成1次境界突破',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'cultivation.breakthrough_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'first_breakthrough_exp',
        type: 'experience',
        rewardId: 'cultivation_exp',
        quantity: 100,
        isAutoGrant: true,
        description: '修炼经验 +100',
        rarity: 'common',
        metadata: {}
      },
      {
        id: 'first_breakthrough_title',
        type: 'title',
        rewardId: 'novice_cultivator',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：初学者',
        rarity: 'common',
        metadata: {
          titleData: {
            name: '初学者',
            color: '#90EE90',
            effects: { cultivation_speed: 1.05 }
          }
        }
      }
    ],
    sortOrder: 1,
    tags: ['新手', '突破'],
    rarity: 'common'
  },
  {
    id: 'master_cultivator',
    name: '修炼大师',
    description: '达到筑基期巅峰，成为真正的修炼大师',
    category: 'cultivation',
    difficulty: 'hard',
    points: 100,
    iconUrl: '🏔️',
    isHidden: false,
    isLimited: false,
    prerequisites: {
      level: 50
    },
    conditions: [
      {
        id: 'reach_foundation_peak',
        type: 'reach',
        target: 'cultivation_level',
        targetValue: 60,
        currentValue: 0,
        description: '修为达到筑基期巅峰',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'cultivation.level',
          aggregationType: 'max'
        }
      }
    ],
    rewards: [
      {
        id: 'master_cultivator_title',
        type: 'title',
        rewardId: 'cultivation_master',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：修炼大师',
        rarity: 'epic',
        metadata: {
          titleData: {
            name: '修炼大师',
            color: '#9370DB',
            effects: { cultivation_speed: 1.2, breakthrough_success: 1.1 }
          }
        }
      }
    ],
    sortOrder: 10,
    tags: ['大师', '筑基'],
    rarity: 'epic'
  }
];

// 战斗成就模板
const combatAchievements: AchievementTemplate[] = [
  {
    id: 'first_victory',
    name: '初战告捷',
    description: '赢得第一场战斗的胜利',
    category: 'combat',
    difficulty: 'easy',
    points: 5,
    iconUrl: '🗡️',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'win_count',
        type: 'count',
        target: 'battle_win',
        targetValue: 1,
        currentValue: 0,
        description: '获得1次战斗胜利',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'combat.win_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'first_victory_gold',
        type: 'gold',
        rewardId: 'gold',
        quantity: 50,
        isAutoGrant: true,
        description: '金币 +50',
        rarity: 'common',
        metadata: {}
      }
    ],
    sortOrder: 1,
    tags: ['新手', '战斗'],
    rarity: 'common'
  },
  {
    id: 'hundred_victories',
    name: '百战百胜',
    description: '连续获得100场战斗胜利',
    category: 'combat',
    difficulty: 'hard',
    points: 80,
    iconUrl: '👑',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'consecutive_wins',
        type: 'count',
        target: 'consecutive_battle_wins',
        targetValue: 100,
        currentValue: 0,
        description: '连续获得100次战斗胜利',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'combat.consecutive_wins',
          aggregationType: 'max'
        }
      }
    ],
    rewards: [
      {
        id: 'hundred_victories_title',
        type: 'title',
        rewardId: 'war_god',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：战神',
        rarity: 'legendary',
        metadata: {
          titleData: {
            name: '战神',
            color: '#FFD700',
            effects: { attack_power: 1.15, critical_rate: 1.1 }
          }
        }
      }
    ],
    sortOrder: 20,
    tags: ['连胜', '战神'],
    rarity: 'legendary'
  }
];

// 制作成就模板
const craftingAchievements: AchievementTemplate[] = [
  {
    id: 'first_pill',
    name: '初炼丹药',
    description: '成功炼制第一颗丹药',
    category: 'crafting',
    difficulty: 'easy',
    points: 8,
    iconUrl: '💊',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'craft_pill_count',
        type: 'count',
        target: 'craft_pill',
        targetValue: 1,
        currentValue: 0,
        description: '炼制1颗丹药',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'crafting.pill_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'first_pill_item',
        type: 'item',
        rewardId: 'alchemy_manual',
        quantity: 1,
        isAutoGrant: true,
        description: '获得炼丹手册',
        rarity: 'common',
        metadata: {
          itemData: {
            name: '炼丹手册',
            type: 'book',
            effects: { alchemy_success_rate: 1.05 }
          }
        }
      }
    ],
    sortOrder: 1,
    tags: ['炼丹', '新手'],
    rarity: 'common'
  },
  {
    id: 'master_alchemist',
    name: '炼丹宗师',
    description: '炼制1000颗丹药，成为炼丹宗师',
    category: 'crafting',
    difficulty: 'legendary',
    points: 150,
    iconUrl: '🏺',
    isHidden: false,
    isLimited: false,
    prerequisites: {
      level: 40
    },
    conditions: [
      {
        id: 'craft_thousand_pills',
        type: 'count',
        target: 'craft_pill',
        targetValue: 1000,
        currentValue: 0,
        description: '炼制1000颗丹药',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'crafting.pill_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'master_alchemist_title',
        type: 'title',
        rewardId: 'alchemy_master',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：炼丹宗师',
        rarity: 'legendary',
        metadata: {
          titleData: {
            name: '炼丹宗师',
            color: '#8A2BE2',
            effects: { alchemy_success_rate: 1.3, pill_quality: 1.2 }
          }
        }
      }
    ],
    sortOrder: 30,
    tags: ['炼丹', '宗师'],
    rarity: 'legendary'
  }
];

// 探索成就模板
const explorationAchievements: AchievementTemplate[] = [
  {
    id: 'first_exploration',
    name: '初出茅庐',
    description: '完成第一次地图探索',
    category: 'exploration',
    difficulty: 'easy',
    points: 6,
    iconUrl: '🧭',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'explore_area_count',
        type: 'count',
        target: 'explore_area',
        targetValue: 1,
        currentValue: 0,
        description: '探索1个新区域',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'exploration.area_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'first_exploration_exp',
        type: 'experience',
        rewardId: 'exploration_exp',
        quantity: 50,
        isAutoGrant: true,
        description: '探索经验 +50',
        rarity: 'common',
        metadata: {}
      }
    ],
    sortOrder: 1,
    tags: ['探索', '新手'],
    rarity: 'common'
  },
  {
    id: 'treasure_hunter',
    name: '寻宝大师',
    description: '发现50个隐藏宝藏',
    category: 'exploration',
    difficulty: 'hard',
    points: 90,
    iconUrl: '💎',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'treasure_count',
        type: 'count',
        target: 'find_treasure',
        targetValue: 50,
        currentValue: 0,
        description: '发现50个宝藏',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'exploration.treasure_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'treasure_hunter_title',
        type: 'title',
        rewardId: 'treasure_master',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：寻宝大师',
        rarity: 'epic',
        metadata: {
          titleData: {
            name: '寻宝大师',
            color: '#FFD700',
            effects: { treasure_find_rate: 1.25, luck: 1.15 }
          }
        }
      }
    ],
    sortOrder: 25,
    tags: ['寻宝', '大师'],
    rarity: 'epic'
  }
];

// 社交成就模板
const socialAchievements: AchievementTemplate[] = [
  {
    id: 'first_friend',
    name: '结交好友',
    description: '添加第一个好友',
    category: 'social',
    difficulty: 'easy',
    points: 5,
    iconUrl: '🤝',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'friend_count',
        type: 'count',
        target: 'add_friend',
        targetValue: 1,
        currentValue: 0,
        description: '添加1个好友',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'social.friend_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'first_friend_gold',
        type: 'gold',
        rewardId: 'gold',
        quantity: 30,
        isAutoGrant: true,
        description: '金币 +30',
        rarity: 'common',
        metadata: {}
      }
    ],
    sortOrder: 1,
    tags: ['社交', '好友'],
    rarity: 'common'
  },
  {
    id: 'social_butterfly',
    name: '社交达人',
    description: '拥有100个好友',
    category: 'social',
    difficulty: 'normal',
    points: 40,
    iconUrl: '🦋',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'hundred_friends',
        type: 'reach',
        target: 'friend_count',
        targetValue: 100,
        currentValue: 0,
        description: '拥有100个好友',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'social.friend_count',
          aggregationType: 'max'
        }
      }
    ],
    rewards: [
      {
        id: 'social_butterfly_title',
        type: 'title',
        rewardId: 'social_master',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：社交达人',
        rarity: 'rare',
        metadata: {
          titleData: {
            name: '社交达人',
            color: '#FF69B4',
            effects: { social_exp_bonus: 1.2, friend_help_bonus: 1.1 }
          }
        }
      }
    ],
    sortOrder: 15,
    tags: ['社交', '达人'],
    rarity: 'rare'
  }
];

// 收集成就模板
const collectionAchievements: AchievementTemplate[] = [
  {
    id: 'first_collection',
    name: '收藏家起步',
    description: '收集第一件珍贵物品',
    category: 'collection',
    difficulty: 'easy',
    points: 7,
    iconUrl: '📦',
    isHidden: false,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'rare_item_count',
        type: 'count',
        target: 'collect_rare_item',
        targetValue: 1,
        currentValue: 0,
        description: '收集1件稀有物品',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'collection.rare_item_count',
          aggregationType: 'count'
        }
      }
    ],
    rewards: [
      {
        id: 'first_collection_item',
        type: 'item',
        rewardId: 'storage_bag',
        quantity: 1,
        isAutoGrant: true,
        description: '获得储物袋',
        rarity: 'common',
        metadata: {
          itemData: {
            name: '储物袋',
            type: 'storage',
            effects: { storage_capacity: 10 }
          }
        }
      }
    ],
    sortOrder: 1,
    tags: ['收集', '新手'],
    rarity: 'common'
  }
];

// 特殊成就模板
const specialAchievements: AchievementTemplate[] = [
  {
    id: 'hidden_master',
    name: '隐世高人',
    description: '在不被任何人发现的情况下达到金丹期',
    category: 'special',
    difficulty: 'mythical',
    points: 200,
    iconUrl: '👻',
    isHidden: true,
    isLimited: false,
    prerequisites: {},
    conditions: [
      {
        id: 'stealth_golden_core',
        type: 'reach',
        target: 'cultivation_level',
        targetValue: 80,
        currentValue: 0,
        description: '在隐身状态下达到金丹期',
        isOptional: false,
        weight: 1,
        metadata: {
          trackingKey: 'cultivation.stealth_level',
          aggregationType: 'max'
        }
      }
    ],
    rewards: [
      {
        id: 'hidden_master_title',
        type: 'title',
        rewardId: 'hidden_master',
        quantity: 1,
        isAutoGrant: false,
        description: '获得称号：隐世高人',
        rarity: 'legendary',
        metadata: {
          titleData: {
            name: '隐世高人',
            color: '#2F4F4F',
            effects: { stealth_ability: 2.0, cultivation_speed: 1.5 }
          }
        }
      }
    ],
    sortOrder: 100,
    tags: ['隐藏', '传说'],
    rarity: 'legendary'
  }
];

// 合并所有成就模板
export const achievementTemplates: AchievementTemplate[] = [
  ...cultivationAchievements,
  ...combatAchievements,
  ...craftingAchievements,
  ...explorationAchievements,
  ...socialAchievements,
  ...collectionAchievements,
  ...specialAchievements
];

// 成就点数等级配置
export const achievementLevels = [
  { level: 1, requiredPoints: 0, title: '初学者', color: '#90EE90' },
  { level: 2, requiredPoints: 50, title: '入门者', color: '#87CEEB' },
  { level: 3, requiredPoints: 150, title: '熟练者', color: '#DDA0DD' },
  { level: 4, requiredPoints: 300, title: '专家', color: '#F0E68C' },
  { level: 5, requiredPoints: 500, title: '大师', color: '#FFB6C1' },
  { level: 6, requiredPoints: 800, title: '宗师', color: '#FFA500' },
  { level: 7, requiredPoints: 1200, title: '传说', color: '#FF6347' },
  { level: 8, requiredPoints: 1800, title: '神话', color: '#9370DB' },
  { level: 9, requiredPoints: 2500, title: '至尊', color: '#FFD700' },
  { level: 10, requiredPoints: 3500, title: '无上', color: '#FF1493' }
];

// 成就难度配置
export const difficultyConfig = {
  easy: { color: '#90EE90', multiplier: 1.0, name: '简单' },
  normal: { color: '#87CEEB', multiplier: 1.5, name: '普通' },
  hard: { color: '#FFB6C1', multiplier: 2.0, name: '困难' },
  legendary: { color: '#FFA500', multiplier: 3.0, name: '传说' },
  mythical: { color: '#9370DB', multiplier: 5.0, name: '神话' }
};

// 成就稀有度配置
export const rarityConfig = {
  common: { color: '#FFFFFF', name: '普通' },
  uncommon: { color: '#90EE90', name: '不常见' },
  rare: { color: '#87CEEB', name: '稀有' },
  epic: { color: '#9370DB', name: '史诗' },
  legendary: { color: '#FFD700', name: '传说' }
};

// 默认筛选器配置
export const defaultFilters = {
  category: 'all',
  difficulty: 'all',
  status: 'all' as const,
  rarity: 'all'
};

// 排序选项配置
export const sortOptions = [
  { value: 'name', label: '名称' },
  { value: 'points', label: '点数' },
  { value: 'difficulty', label: '难度' },
  { value: 'completion', label: '完成度' },
  { value: 'date', label: '日期' }
];