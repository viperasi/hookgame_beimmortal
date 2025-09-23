// 成就系统类型定义

// 成就分类
export type AchievementCategory = 
  | 'cultivation' // 修炼
  | 'combat' // 战斗
  | 'crafting' // 制作
  | 'exploration' // 探索
  | 'social' // 社交
  | 'collection' // 收集
  | 'special'; // 特殊

// 成就难度
export type AchievementDifficulty = 
  | 'easy' // 简单
  | 'normal' // 普通
  | 'hard' // 困难
  | 'legendary' // 传说
  | 'mythical'; // 神话

// 成就稀有度
export type AchievementRarity = 
  | 'common' // 普通
  | 'uncommon' // 不常见
  | 'rare' // 稀有
  | 'epic' // 史诗
  | 'legendary'; // 传说

// 成就状态
export type AchievementStatus = 
  | 'not_started' // 未开始
  | 'in_progress' // 进行中
  | 'completed' // 已完成
  | 'rewarded'; // 已领奖

// 条件类型
export type ConditionType = 
  | 'count' // 计数
  | 'reach' // 达到
  | 'collect' // 收集
  | 'defeat' // 击败
  | 'craft' // 制作
  | 'explore' // 探索
  | 'time' // 时间
  | 'combo'; // 连击

// 奖励类型
export type RewardType = 
  | 'experience' // 经验
  | 'gold' // 金币
  | 'item' // 物品
  | 'title' // 称号
  | 'badge' // 徽章
  | 'privilege' // 特权
  | 'unlock'; // 解锁

// 成就条件
export interface AchievementCondition {
  id: string;
  type: ConditionType;
  target: string; // 目标对象
  targetValue: number; // 目标数值
  currentValue: number; // 当前数值
  description: string;
  isOptional: boolean; // 是否为可选条件
  weight: number; // 条件权重
  metadata: {
    trackingKey: string; // 数据追踪键
    aggregationType: 'sum' | 'max' | 'min' | 'count' | 'unique';
    timeWindow?: number; // 时间窗口（毫秒）
    resetPeriod?: 'daily' | 'weekly' | 'monthly' | 'never';
  };
}

// 成就奖励
export interface AchievementReward {
  id: string;
  type: RewardType;
  rewardId: string; // 奖励物品ID
  quantity: number;
  isAutoGrant: boolean; // 是否自动发放
  description: string;
  rarity: AchievementRarity;
  metadata: {
    itemData?: object; // 物品数据
    titleData?: {
      name: string;
      color: string;
      effects: object;
    };
    privilegeData?: {
      type: string;
      duration: number;
      effects: object;
    };
  };
}

// 成就模板
export interface AchievementTemplate {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  difficulty: AchievementDifficulty;
  points: number; // 成就点数
  iconUrl: string;
  isHidden: boolean; // 是否为隐藏成就
  isLimited: boolean; // 是否为限时成就
  startTime?: string; // 限时成就开始时间
  endTime?: string; // 限时成就结束时间
  prerequisites: {
    achievements?: string[]; // 前置成就
    level?: number; // 等级要求
    items?: string[]; // 道具要求
  };
  conditions: AchievementCondition[];
  rewards: AchievementReward[];
  sortOrder: number;
  tags: string[];
  rarity: AchievementRarity;
}

// 玩家成就进度
export interface PlayerAchievementProgress {
  playerId: string;
  achievementId: string;
  currentProgress: {
    [conditionId: string]: {
      currentValue: number;
      isCompleted: boolean;
      lastUpdated: string;
    };
  };
  overallProgress: number; // 0-100 整体进度百分比
  isCompleted: boolean;
  completedTime?: string;
  isRewarded: boolean;
  rewardedTime?: string;
  milestones: {
    [percentage: string]: {
      reached: boolean;
      reachedTime?: string;
      rewards?: AchievementReward[];
    };
  };
  notifications: {
    progressNotified: boolean;
    completionNotified: boolean;
    rewardNotified: boolean;
  };
}

// 成就分类信息
export interface AchievementCategory {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  color: string;
  sortOrder: number;
  isVisible: boolean;
}

// 奖励记录
export interface RewardRecord {
  id: string;
  playerId: string;
  achievementId: string;
  rewardType: RewardType;
  rewardData: object;
  receivedTime: string;
  isUsed: boolean;
  usedTime?: string;
}

// 成就分享
export interface AchievementShare {
  id: string;
  playerId: string;
  achievementId: string;
  shareContent: string;
  shareTime: string;
  likes: number;
  comments: object;
  platform: string;
}

// 成就统计数据
export interface AchievementStatistics {
  playerId: string;
  totalAchievements: number;
  completedAchievements: number;
  completionRate: number;
  totalPoints: number;
  categoryStats: {
    [category: string]: {
      total: number;
      completed: number;
      points: number;
      completionRate: number;
    };
  };
  difficultyStats: {
    [difficulty: string]: {
      total: number;
      completed: number;
      completionRate: number;
    };
  };
  recentAchievements: {
    achievementId: string;
    completedTime: string;
    points: number;
  }[];
  streaks: {
    currentStreak: number; // 当前连续完成天数
    longestStreak: number; // 最长连续完成天数
    lastCompletionDate: string;
  };
  rankings: {
    pointsRank: number;
    completionRank: number;
    categoryRanks: {
      [category: string]: number;
    };
  };
}

// 成就通知
export interface AchievementNotification {
  id: string;
  type: 'progress' | 'completion' | 'reward' | 'milestone';
  achievementId: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  data?: object;
}

// 成就筛选器
export interface AchievementFilter {
  category: string;
  difficulty: string;
  status: 'all' | 'completed' | 'in_progress' | 'not_started';
  rarity: string;
  isHidden?: boolean;
  isLimited?: boolean;
}

// 成就排序选项
export type AchievementSortBy = 
  | 'name' // 名称
  | 'points' // 点数
  | 'difficulty' // 难度
  | 'completion' // 完成度
  | 'date'; // 日期

export type SortOrder = 'asc' | 'desc';

// 进度更新
export interface ProgressUpdate {
  achievementId: string;
  conditionId: string;
  value: number;
  timestamp: string;
}

// 成就检测引擎配置
export interface AchievementDetectionEngine {
  // 事件监听器
  eventListeners: {
    [eventType: string]: {
      handler: (data: Record<string, unknown>) => void;
      achievements: string[]; // 相关成就ID列表
      priority: number;
    };
  };
  
  // 数据收集器
  dataCollectors: {
    [dataType: string]: {
      collector: (playerId: string) => Record<string, unknown>;
      updateInterval: number; // 更新间隔（毫秒）
      cacheTimeout: number; // 缓存超时（毫秒）
    };
  };
  
  // 条件检查器
  conditionCheckers: {
    [conditionType: string]: {
      checker: (condition: AchievementCondition, playerData: Record<string, unknown>) => boolean;
      dependencies: string[]; // 依赖的数据类型
    };
  };
  
  // 批量处理配置
  batchProcessing: {
    enabled: boolean;
    batchSize: number;
    processingInterval: number; // 批量处理间隔（毫秒）
    maxRetries: number;
  };
}

// 成就系统状态接口
export interface AchievementState {
  // 基础数据
  achievements: AchievementTemplate[];
  categories: AchievementCategory[];
  playerProgress: Record<string, PlayerAchievementProgress>;
  statistics: AchievementStatistics;
  
  // 当前状态
  currentCategory: string;
  selectedAchievement: AchievementTemplate | null;
  pendingRewards: AchievementReward[];
  recentNotifications: AchievementNotification[];
  
  // 筛选和排序
  filters: AchievementFilter;
  sortBy: AchievementSortBy;
  sortOrder: SortOrder;
  
  // UI状态
  isLoading: boolean;
  error: string | null;
  showRewardModal: boolean;
  showShareModal: boolean;
}

// 成就系统操作接口
export interface AchievementActions {
  // 数据操作
  loadAchievements: () => Promise<void>;
  loadPlayerProgress: (playerId: string) => Promise<void>;
  updateProgress: (achievementId: string, conditionId: string, value: number) => void;
  checkAchievementCompletion: (achievementId: string) => boolean;
  
  // 奖励操作
  claimReward: (achievementId: string) => Promise<void>;
  claimAllRewards: () => Promise<void>;
  
  // 社交操作
  shareAchievement: (achievementId: string, platform: string) => Promise<void>;
  likeAchievement: (shareId: string) => Promise<void>;
  commentOnAchievement: (shareId: string, comment: string) => Promise<void>;
  
  // 查询操作
  getAchievementsByCategory: (category: string) => AchievementTemplate[];
  getCompletedAchievements: () => AchievementTemplate[];
  getInProgressAchievements: () => AchievementTemplate[];
  getAvailableRewards: () => AchievementReward[];
  
  // 统计操作
  calculateCompletionRate: (category?: string) => number;
  getTotalPoints: () => number;
  getRankingPosition: (type: string) => number;
  getAchievementStreak: () => number;
  
  // 筛选和排序
  setFilter: (filter: Partial<AchievementFilter>) => void;
  setSorting: (sortBy: AchievementSortBy, order: SortOrder) => void;
  resetFilters: () => void;
  
  // UI操作
  setCurrentCategory: (category: string) => void;
  setSelectedAchievement: (achievement: AchievementTemplate | null) => void;
  showRewardModal: (show: boolean) => void;
  showShareModal: (show: boolean) => void;
  markNotificationAsRead: (notificationId: string) => void;
  clearNotifications: () => void;
}

// 成就系统完整接口
export interface AchievementStore extends AchievementState, AchievementActions {}

// 成就系统完整接口
export interface AchievementSystem {
  state: AchievementState
  operations: AchievementActions
}

// 默认成就状态
export const DEFAULT_ACHIEVEMENT_STATE = {
  playerAchievements: [] as PlayerAchievementProgress[],
  unclaimedCount: 0
}