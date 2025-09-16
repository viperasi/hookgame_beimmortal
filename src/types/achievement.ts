// 成就类型定义
export interface Achievement {
  id: string
  name: string
  description: string
  category: AchievementCategory
  type: AchievementType
  target: number // 目标值
  reward: AchievementReward
  icon: string
  rarity: AchievementRarity
}

export interface PlayerAchievement {
  id: string
  progress: number // 当前进度
  completed: boolean
  completedAt?: number // 完成时间戳
  claimed: boolean // 是否已领取奖励
}

export enum AchievementCategory {
  BodyCultivation = 'body_cultivation', // 体修相关
  SpiritCultivation = 'spirit_cultivation', // 气修相关
  Combat = 'combat', // 战斗相关
  Exploration = 'exploration', // 探索相关
  Collection = 'collection', // 收集相关
  Social = 'social' // 社交相关
}

export enum AchievementType {
  Cumulative = 'cumulative', // 累计型（如总共修炼1000次）
  Milestone = 'milestone', // 里程碑型（如达到某个境界）
  Streak = 'streak', // 连续型（如连续修炼7天）
  OneTime = 'one_time' // 一次性（如加入门派）
}

export enum AchievementRarity {
  Common = 'common', // 普通
  Rare = 'rare', // 稀有
  Epic = 'epic', // 史诗
  Legendary = 'legendary' // 传说
}

export interface AchievementReward {
  spiritStones?: number
  bodyMedicines?: number
  strengthOres?: number
  constitutionHerbs?: number
  agilityElixirs?: number
  enduranceStones?: number
  bodyTempering?: number
  experience?: number
  title?: string // 称号奖励
}

// 体修成就列表
export const BODY_CULTIVATION_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_body_cultivation',
    name: '初入体修',
    description: '完成第一次体修修炼',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.OneTime,
    target: 1,
    reward: {
      bodyMedicines: 5,
      bodyTempering: 10
    },
    icon: '🏋️',
    rarity: AchievementRarity.Common
  },
  {
    id: 'body_cultivation_100',
    name: '体修百次',
    description: '累计进行100次体修修炼',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Cumulative,
    target: 100,
    reward: {
      bodyMedicines: 20,
      bodyTempering: 30,
      experience: 500
    },
    icon: '💪',
    rarity: AchievementRarity.Rare
  },
  {
    id: 'first_body_breakthrough',
    name: '肉身突破',
    description: '完成第一次体修境界突破',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.OneTime,
    target: 1,
    reward: {
      bodyMedicines: 15,
      bodyTempering: 20,
      title: '破境者'
    },
    icon: '⚡',
    rarity: AchievementRarity.Rare
  },
  {
    id: 'body_realm_5',
    name: '肉身大成',
    description: '体修境界达到第5重',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Milestone,
    target: 5,
    reward: {
      bodyMedicines: 50,
      bodyTempering: 50,
      experience: 1000,
      title: '体修大师'
    },
    icon: '🌟',
    rarity: AchievementRarity.Epic
  },
  {
    id: 'strength_master',
    name: '力量大师',
    description: '力量属性达到50点',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Milestone,
    target: 50,
    reward: {
      strengthOres: 30,
      bodyTempering: 20,
      title: '力量大师'
    },
    icon: '🔥',
    rarity: AchievementRarity.Epic
  },
  {
    id: 'constitution_master',
    name: '体质大师',
    description: '体质属性达到50点',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Milestone,
    target: 50,
    reward: {
      constitutionHerbs: 30,
      bodyTempering: 20,
      title: '体质大师'
    },
    icon: '🛡️',
    rarity: AchievementRarity.Epic
  },
  {
    id: 'agility_master',
    name: '敏捷大师',
    description: '敏捷属性达到50点',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Milestone,
    target: 50,
    reward: {
      agilityElixirs: 30,
      bodyTempering: 20,
      title: '敏捷大师'
    },
    icon: '⚡',
    rarity: AchievementRarity.Epic
  },
  {
    id: 'endurance_master',
    name: '耐力大师',
    description: '耐力属性达到50点',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Milestone,
    target: 50,
    reward: {
      enduranceStones: 30,
      bodyTempering: 20,
      title: '耐力大师'
    },
    icon: '🏃',
    rarity: AchievementRarity.Epic
  },
  {
    id: 'body_technique_master',
    name: '功法大师',
    description: '学会5种体修功法',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Cumulative,
    target: 5,
    reward: {
      bodyMedicines: 30,
      bodyTempering: 40,
      experience: 800,
      title: '功法大师'
    },
    icon: '📚',
    rarity: AchievementRarity.Epic
  },
  {
    id: 'perfect_body',
    name: '完美肉身',
    description: '所有体修属性都达到100点',
    category: AchievementCategory.BodyCultivation,
    type: AchievementType.Milestone,
    target: 100,
    reward: {
      bodyMedicines: 100,
      strengthOres: 50,
      constitutionHerbs: 50,
      agilityElixirs: 50,
      enduranceStones: 50,
      bodyTempering: 100,
      experience: 5000,
      title: '完美体修者'
    },
    icon: '👑',
    rarity: AchievementRarity.Legendary
  }
]

// 成就状态管理
export interface AchievementState {
  playerAchievements: PlayerAchievement[]
  unclaimedCount: number // 未领取奖励的成就数量
}

export const DEFAULT_ACHIEVEMENT_STATE: AchievementState = {
  playerAchievements: BODY_CULTIVATION_ACHIEVEMENTS.map(achievement => ({
    id: achievement.id,
    progress: 0,
    completed: false,
    claimed: false
  })),
  unclaimedCount: 0
}