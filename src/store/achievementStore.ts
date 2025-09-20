import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { 
  Achievement, 
  AchievementTemplate, 
  PlayerAchievementProgress, 
  AchievementCondition,
  AchievementReward,
  AchievementFilters,
  AchievementSortBy
} from '../types/achievement';
import { achievementTemplates, achievementCategories, achievementLevels } from '../data/achievementData';

interface AchievementState {
  // 成就数据
  achievements: Achievement[];
  playerProgress: Record<string, PlayerAchievementProgress>;
  unlockedAchievements: string[];
  completedAchievements: string[];
  
  // 统计数据
  totalPoints: number;
  currentLevel: number;
  progressToNextLevel: number;
  completionRate: number;
  
  // UI状态
  selectedCategory: string;
  filters: AchievementFilters;
  sortBy: AchievementSortBy;
  searchQuery: string;
  isLoading: boolean;
  
  // 奖励相关
  unclaimedRewards: AchievementReward[];
  recentlyCompleted: string[];
  
  // Actions
  initializeAchievements: () => void;
  updateProgress: (achievementId: string, conditionId: string, value: number) => void;
  completeAchievement: (achievementId: string) => void;
  claimReward: (rewardId: string) => void;
  setFilters: (filters: Partial<AchievementFilters>) => void;
  setSortBy: (sortBy: AchievementSortBy) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  getFilteredAchievements: () => Achievement[];
  getAchievementsByCategory: (category: string) => Achievement[];
  getCategoryProgress: (category: string) => { completed: number; total: number; percentage: number };
  getRecentAchievements: (limit?: number) => Achievement[];
  checkAchievementCompletion: (achievementId: string) => boolean;
  calculatePlayerLevel: () => { level: number; progress: number; nextLevelPoints: number };
  trackEvent: (eventType: string, eventData: any) => void;
  resetProgress: () => void;
}

export const useAchievementStore = create<AchievementState>()(devtools(
  (set, get) => ({
    // 初始状态
    achievements: [],
    playerProgress: {},
    unlockedAchievements: [],
    completedAchievements: [],
    
    totalPoints: 0,
    currentLevel: 1,
    progressToNextLevel: 0,
    completionRate: 0,
    
    selectedCategory: 'all',
    filters: {
      category: 'all',
      difficulty: 'all',
      status: 'all',
      rarity: 'all'
    },
    sortBy: 'name',
    searchQuery: '',
    isLoading: false,
    
    unclaimedRewards: [],
    recentlyCompleted: [],
    
    // 初始化成就系统
    initializeAchievements: () => {
      set({ isLoading: true });
      
      try {
        // 从模板创建成就实例
        const achievements: Achievement[] = achievementTemplates.map(template => ({
          ...template,
          isUnlocked: !template.isHidden, // 非隐藏成就默认解锁
          isCompleted: false,
          completedAt: undefined,
          progress: template.conditions.reduce((acc, condition) => {
            acc[condition.id] = {
              conditionId: condition.id,
              currentValue: condition.currentValue,
              targetValue: condition.targetValue,
              isCompleted: false,
              lastUpdated: new Date()
            };
            return acc;
          }, {} as Record<string, PlayerAchievementProgress>)
        }));
        
        // 初始化玩家进度
        const playerProgress: Record<string, PlayerAchievementProgress> = {};
        achievements.forEach(achievement => {
          achievement.conditions.forEach(condition => {
            const progressKey = `${achievement.id}_${condition.id}`;
            playerProgress[progressKey] = {
              conditionId: condition.id,
              currentValue: 0,
              targetValue: condition.targetValue,
              isCompleted: false,
              lastUpdated: new Date()
            };
          });
        });
        
        set({
          achievements,
          playerProgress,
          isLoading: false
        });
        
        // 计算初始统计数据
        get().calculatePlayerLevel();
      } catch (error) {
        console.error('Failed to initialize achievements:', error);
        set({ isLoading: false });
      }
    },
    
    // 更新进度
    updateProgress: (achievementId: string, conditionId: string, value: number) => {
      const state = get();
      const progressKey = `${achievementId}_${conditionId}`;
      const currentProgress = state.playerProgress[progressKey];
      
      if (!currentProgress || currentProgress.isCompleted) return;
      
      const newValue = Math.max(currentProgress.currentValue, value);
      const isCompleted = newValue >= currentProgress.targetValue;
      
      set({
        playerProgress: {
          ...state.playerProgress,
          [progressKey]: {
            ...currentProgress,
            currentValue: newValue,
            isCompleted,
            lastUpdated: new Date()
          }
        }
      });
      
      // 检查成就是否完成
      if (isCompleted) {
        get().checkAchievementCompletion(achievementId);
      }
    },
    
    // 完成成就
    completeAchievement: (achievementId: string) => {
      const state = get();
      const achievement = state.achievements.find(a => a.id === achievementId);
      
      if (!achievement || achievement.isCompleted) return;
      
      const updatedAchievements = state.achievements.map(a => 
        a.id === achievementId 
          ? { ...a, isCompleted: true, completedAt: new Date() }
          : a
      );
      
      const newUnclaimedRewards = [...state.unclaimedRewards, ...achievement.rewards];
      const newRecentlyCompleted = [achievementId, ...state.recentlyCompleted.slice(0, 9)];
      
      set({
        achievements: updatedAchievements,
        completedAchievements: [...state.completedAchievements, achievementId],
        unclaimedRewards: newUnclaimedRewards,
        recentlyCompleted: newRecentlyCompleted,
        totalPoints: state.totalPoints + achievement.points
      });
      
      // 重新计算等级
      get().calculatePlayerLevel();
      
      console.log(`Achievement completed: ${achievement.name}`);
    },
    
    // 领取奖励
    claimReward: (rewardId: string) => {
      const state = get();
      const reward = state.unclaimedRewards.find(r => r.id === rewardId);
      
      if (!reward) return;
      
      // 自动发放奖励的逻辑
      if (reward.isAutoGrant) {
        // 这里可以调用其他store的方法来发放奖励
        console.log(`Auto-granted reward: ${reward.description}`);
      }
      
      set({
        unclaimedRewards: state.unclaimedRewards.filter(r => r.id !== rewardId)
      });
    },
    
    // 设置筛选器
    setFilters: (filters: Partial<AchievementFilters>) => {
      set(state => ({
        filters: { ...state.filters, ...filters }
      }));
    },
    
    // 设置排序方式
    setSortBy: (sortBy: AchievementSortBy) => {
      set({ sortBy });
    },
    
    // 设置搜索查询
    setSearchQuery: (query: string) => {
      set({ searchQuery: query });
    },
    
    // 设置选中分类
    setSelectedCategory: (category: string) => {
      set({ selectedCategory: category });
    },
    
    // 获取筛选后的成就
    getFilteredAchievements: () => {
      const state = get();
      let filtered = state.achievements;
      
      // 分类筛选
      if (state.filters.category !== 'all') {
        filtered = filtered.filter(a => a.category === state.filters.category);
      }
      
      // 难度筛选
      if (state.filters.difficulty !== 'all') {
        filtered = filtered.filter(a => a.difficulty === state.filters.difficulty);
      }
      
      // 状态筛选
      if (state.filters.status !== 'all') {
        switch (state.filters.status) {
          case 'completed':
            filtered = filtered.filter(a => a.isCompleted);
            break;
          case 'in_progress':
            filtered = filtered.filter(a => !a.isCompleted && a.isUnlocked);
            break;
          case 'locked':
            filtered = filtered.filter(a => !a.isUnlocked);
            break;
        }
      }
      
      // 稀有度筛选
      if (state.filters.rarity !== 'all') {
        filtered = filtered.filter(a => a.rarity === state.filters.rarity);
      }
      
      // 搜索筛选
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        filtered = filtered.filter(a => 
          a.name.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          a.tags.some(tag => tag.toLowerCase().includes(query))
        );
      }
      
      // 排序
      filtered.sort((a, b) => {
        switch (state.sortBy) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'points':
            return b.points - a.points;
          case 'difficulty': {
            const difficultyOrder = ['easy', 'normal', 'hard', 'legendary', 'mythical'];
            return difficultyOrder.indexOf(a.difficulty) - difficultyOrder.indexOf(b.difficulty);
          }
          case 'completion': {
            const aProgress = a.isCompleted ? 100 : 
              Object.values(a.progress || {}).reduce((sum, p) => sum + (p.currentValue / p.targetValue * 100), 0) / Object.keys(a.progress || {}).length;
            const bProgress = b.isCompleted ? 100 : 
              Object.values(b.progress || {}).reduce((sum, p) => sum + (p.currentValue / p.targetValue * 100), 0) / Object.keys(b.progress || {}).length;
            return bProgress - aProgress;
          }
          case 'date':
            if (a.completedAt && b.completedAt) {
              return b.completedAt.getTime() - a.completedAt.getTime();
            }
            return a.completedAt ? -1 : b.completedAt ? 1 : 0;
          default:
            return a.sortOrder - b.sortOrder;
        }
      });
      
      return filtered;
    },
    
    // 按分类获取成就
    getAchievementsByCategory: (category: string) => {
      const state = get();
      return state.achievements.filter(a => a.category === category);
    },
    
    // 获取分类进度
    getCategoryProgress: (category: string) => {
      const achievements = get().getAchievementsByCategory(category);
      const completed = achievements.filter(a => a.isCompleted).length;
      const total = achievements.length;
      const percentage = total > 0 ? (completed / total) * 100 : 0;
      
      return { completed, total, percentage };
    },
    
    // 获取最近成就
    getRecentAchievements: (limit = 5) => {
      const state = get();
      return state.achievements
        .filter(a => a.isCompleted && a.completedAt)
        .sort((a, b) => (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0))
        .slice(0, limit);
    },
    
    // 检查成就完成状态
    checkAchievementCompletion: (achievementId: string) => {
      const state = get();
      const achievement = state.achievements.find(a => a.id === achievementId);
      
      if (!achievement || achievement.isCompleted) return false;
      
      // 检查所有条件是否完成
      const allConditionsCompleted = achievement.conditions.every(condition => {
        const progressKey = `${achievementId}_${condition.id}`;
        const progress = state.playerProgress[progressKey];
        return progress && progress.isCompleted;
      });
      
      if (allConditionsCompleted) {
        get().completeAchievement(achievementId);
        return true;
      }
      
      return false;
    },
    
    // 计算玩家等级
    calculatePlayerLevel: () => {
      const state = get();
      const totalPoints = state.totalPoints;
      
      let currentLevel = 1;
      let nextLevelPoints = 0;
      
      for (let i = achievementLevels.length - 1; i >= 0; i--) {
        if (totalPoints >= achievementLevels[i].requiredPoints) {
          currentLevel = achievementLevels[i].level;
          nextLevelPoints = i < achievementLevels.length - 1 
            ? achievementLevels[i + 1].requiredPoints 
            : achievementLevels[i].requiredPoints;
          break;
        }
      }
      
      const currentLevelPoints = achievementLevels[currentLevel - 1]?.requiredPoints || 0;
      const progressToNextLevel = nextLevelPoints > currentLevelPoints 
        ? ((totalPoints - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100
        : 100;
      
      const completionRate = state.achievements.length > 0 
        ? (state.completedAchievements.length / state.achievements.length) * 100
        : 0;
      
      set({
        currentLevel,
        progressToNextLevel: Math.min(progressToNextLevel, 100),
        completionRate
      });
      
      return {
        level: currentLevel,
        progress: progressToNextLevel,
        nextLevelPoints
      };
    },
    
    // 追踪事件
    trackEvent: (eventType: string, eventData: any) => {
      const state = get();
      
      // 根据事件类型更新相关成就进度
      state.achievements.forEach(achievement => {
        achievement.conditions.forEach(condition => {
          if (condition.target === eventType) {
            const newValue = eventData.value || eventData.count || 1;
            get().updateProgress(achievement.id, condition.id, newValue);
          }
        });
      });
    },
    
    // 重置进度（开发用）
    resetProgress: () => {
      set({
        playerProgress: {},
        unlockedAchievements: [],
        completedAchievements: [],
        totalPoints: 0,
        currentLevel: 1,
        progressToNextLevel: 0,
        completionRate: 0,
        unclaimedRewards: [],
        recentlyCompleted: []
      });
      
      get().initializeAchievements();
    }
  }),
  {
    name: 'achievement-store',
    partialize: (state) => ({
      playerProgress: state.playerProgress,
      unlockedAchievements: state.unlockedAchievements,
      completedAchievements: state.completedAchievements,
      totalPoints: state.totalPoints,
      currentLevel: state.currentLevel,
      unclaimedRewards: state.unclaimedRewards,
      recentlyCompleted: state.recentlyCompleted
    })
  }
));

// 导出便捷的选择器
export const useAchievementSelectors = () => {
  const store = useAchievementStore();
  
  return {
    // 基础数据
    achievements: store.achievements,
    totalPoints: store.totalPoints,
    currentLevel: store.currentLevel,
    completionRate: store.completionRate,
    
    // 筛选后的数据
    filteredAchievements: store.getFilteredAchievements(),
    recentAchievements: store.getRecentAchievements(),
    
    // 分类数据
    categories: achievementCategories,
    categoryProgress: (category: string) => store.getCategoryProgress(category),
    
    // UI状态
    isLoading: store.isLoading,
    filters: store.filters,
    searchQuery: store.searchQuery,
    selectedCategory: store.selectedCategory,
    
    // 奖励相关
    unclaimedRewards: store.unclaimedRewards,
    hasUnclaimedRewards: store.unclaimedRewards.length > 0
  };
};

// 导出便捷的操作方法
export const useAchievementActions = () => {
  const store = useAchievementStore();
  
  return {
    initialize: store.initializeAchievements,
    updateProgress: store.updateProgress,
    claimReward: store.claimReward,
    setFilters: store.setFilters,
    setSortBy: store.setSortBy,
    setSearchQuery: store.setSearchQuery,
    setSelectedCategory: store.setSelectedCategory,
    trackEvent: store.trackEvent,
    resetProgress: store.resetProgress
  };
};