import React, { useState, useMemo } from 'react';
import { Search, Filter, Trophy, Star, Target, Award, Lock, CheckCircle, Clock, SortAsc, SortDesc } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { Achievement, AchievementCategory, AchievementRarity, AchievementDifficulty } from '../../types/achievement';

interface FilterState {
  category: AchievementCategory | 'all';
  rarity: AchievementRarity | 'all';
  difficulty: AchievementDifficulty | 'all';
  status: 'all' | 'unlocked' | 'locked' | 'in_progress';
}

type SortField = 'title' | 'points' | 'rarity' | 'difficulty' | 'progress';
type SortOrder = 'asc' | 'desc';

interface AchievementCardProps {
  achievement: Achievement;
  progress?: number;
  isUnlocked: boolean;
  onClick: () => void;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ achievement, progress = 0, isUnlocked, onClick }) => {
  const getRarityColor = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return 'border-yellow-400 bg-yellow-400/10';
      case 'epic': return 'border-purple-400 bg-purple-400/10';
      case 'rare': return 'border-blue-400 bg-blue-400/10';
      case 'common': return 'border-gray-400 bg-gray-400/10';
      default: return 'border-gray-400 bg-gray-400/10';
    }
  };

  const getRarityIcon = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return <Trophy className="w-5 h-5 text-yellow-400" />;
      case 'epic': return <Award className="w-5 h-5 text-purple-400" />;
      case 'rare': return <Star className="w-5 h-5 text-blue-400" />;
      case 'common': return <Target className="w-5 h-5 text-gray-400" />;
      default: return <Target className="w-5 h-5 text-gray-400" />;
    }
  };

  const getDifficultyColor = (difficulty: AchievementDifficulty) => {
    switch (difficulty) {
      case 'legendary': return 'text-red-400';
      case 'hard': return 'text-orange-400';
      case 'medium': return 'text-yellow-400';
      case 'easy': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = () => {
    if (isUnlocked) {
      return <CheckCircle className="w-5 h-5 text-green-400" />;
    } else if (progress > 0) {
      return <Clock className="w-5 h-5 text-yellow-400" />;
    } else {
      return <Lock className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div 
      className={`relative bg-white/5 backdrop-blur-sm rounded-lg p-4 border-2 transition-all duration-300 cursor-pointer hover:bg-white/10 hover:scale-105 ${
        isUnlocked ? getRarityColor(achievement.rarity) : 'border-gray-600 bg-gray-600/10'
      } ${!isUnlocked ? 'opacity-75' : ''}`}
      onClick={onClick}
    >
      {/* 状态指示器 */}
      <div className="absolute top-3 right-3">
        {getStatusIcon()}
      </div>

      {/* 成就图标和稀有度 */}
      <div className="flex items-start gap-3 mb-3">
        <div className={`p-3 rounded-lg ${getRarityColor(achievement.rarity)}`}>
          {getRarityIcon(achievement.rarity)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-lg mb-1 ${isUnlocked ? 'text-white' : 'text-gray-400'}`}>
            {achievement.title}
          </h3>
          <p className={`text-sm mb-2 line-clamp-2 ${isUnlocked ? 'text-gray-300' : 'text-gray-500'}`}>
            {achievement.description}
          </p>
        </div>
      </div>

      {/* 进度条 */}
      {!isUnlocked && progress > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>进度</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* 成就信息 */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className={`px-2 py-1 rounded-full bg-white/10 ${getDifficultyColor(achievement.difficulty)} capitalize`}>
            {achievement.difficulty}
          </span>
          <span className="text-gray-400 capitalize">
            {achievement.category}
          </span>
        </div>
        <div className="flex items-center gap-1 text-yellow-400 font-medium">
          <Star className="w-3 h-3" />
          <span>{achievement.points}</span>
        </div>
      </div>
    </div>
  );
};

const AchievementList: React.FC = () => {
  const { 
    achievements, 
    isAchievementUnlocked,
    getAchievementProgress,
    setSelectedAchievement 
  } = useAchievementStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    category: 'all',
    rarity: 'all',
    difficulty: 'all',
    status: 'all'
  });
  const [sortField, setSortField] = useState<SortField>('points');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showFilters, setShowFilters] = useState(false);

  // 筛选和排序逻辑
  const filteredAndSortedAchievements = useMemo(() => {
    const filtered = achievements.filter(achievement => {
      // 搜索过滤
      if (searchTerm && !achievement.title.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !achievement.description.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      // 分类过滤
      if (filters.category !== 'all' && achievement.category !== filters.category) {
        return false;
      }

      // 稀有度过滤
      if (filters.rarity !== 'all' && achievement.rarity !== filters.rarity) {
        return false;
      }

      // 难度过滤
      if (filters.difficulty !== 'all' && achievement.difficulty !== filters.difficulty) {
        return false;
      }

      // 状态过滤
      const isUnlocked = isAchievementUnlocked(achievement.id);
      const progress = getAchievementProgress(achievement.id);
      
      if (filters.status === 'unlocked' && !isUnlocked) return false;
      if (filters.status === 'locked' && (isUnlocked || progress > 0)) return false;
      if (filters.status === 'in_progress' && (isUnlocked || progress === 0)) return false;

      return true;
    });

    // 排序
    return filtered.sort((a, b) => {
      let aValue: string | number, bValue: string | number;

      switch (sortField) {
        case 'title':
          aValue = a.title;
          bValue = b.title;
          break;
        case 'points':
          aValue = a.points;
          bValue = b.points;
          break;
        case 'rarity': {
          const rarityOrder = { 'common': 1, 'rare': 2, 'epic': 3, 'legendary': 4 };
          aValue = rarityOrder[a.rarity];
          bValue = rarityOrder[b.rarity];
          break;
        }
        case 'difficulty': {
          const difficultyOrder = { 'easy': 1, 'medium': 2, 'hard': 3, 'legendary': 4 };
          aValue = difficultyOrder[a.difficulty];
          bValue = difficultyOrder[b.difficulty];
          break;
        }
        case 'progress': {
          aValue = getAchievementProgress(a.id);
          bValue = getAchievementProgress(b.id);
          break;
        }
        default:
          return 0;
      }

      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      } else {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
    });
  }, [achievements, searchTerm, filters, sortField, sortOrder, isAchievementUnlocked, getAchievementProgress]);

  const handleAchievementClick = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
  };

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const resetFilters = () => {
    setFilters({
      category: 'all',
      rarity: 'all',
      difficulty: 'all',
      status: 'all'
    });
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      {/* 搜索和筛选栏 */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
        {/* 搜索框 */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索成就..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 transition-colors"
          />
        </div>

        {/* 筛选按钮 */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
          >
            <Filter className="w-4 h-4" />
            筛选
          </button>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">排序:</span>
            {(['title', 'points', 'rarity', 'difficulty', 'progress'] as SortField[]).map((field) => (
              <button
                key={field}
                onClick={() => handleSortChange(field)}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-colors ${
                  sortField === field 
                    ? 'bg-purple-500/20 text-purple-400' 
                    : 'bg-white/10 text-gray-400 hover:bg-white/20'
                }`}
              >
                {field === 'title' && '标题'}
                {field === 'points' && '点数'}
                {field === 'rarity' && '稀有度'}
                {field === 'difficulty' && '难度'}
                {field === 'progress' && '进度'}
                {sortField === field && (
                  sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 筛选选项 */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
            {/* 分类筛选 */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">分类</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value as AchievementCategory | 'all' }))}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="all">全部</option>
                <option value="cultivation">修炼</option>
                <option value="combat">战斗</option>
                <option value="crafting">制作</option>
                <option value="exploration">探索</option>
                <option value="social">社交</option>
                <option value="collection">收集</option>
                <option value="special">特殊</option>
              </select>
            </div>

            {/* 稀有度筛选 */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">稀有度</label>
              <select
                value={filters.rarity}
                onChange={(e) => setFilters(prev => ({ ...prev, rarity: e.target.value as AchievementRarity | 'all' }))}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="all">全部</option>
                <option value="common">普通</option>
                <option value="rare">稀有</option>
                <option value="epic">史诗</option>
                <option value="legendary">传说</option>
              </select>
            </div>

            {/* 难度筛选 */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">难度</label>
              <select
                value={filters.difficulty}
                onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value as AchievementDifficulty | 'all' }))}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="all">全部</option>
                <option value="easy">简单</option>
                <option value="medium">中等</option>
                <option value="hard">困难</option>
                <option value="legendary">传说</option>
              </select>
            </div>

            {/* 状态筛选 */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">状态</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as FilterState['status'] }))}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="all">全部</option>
                <option value="unlocked">已解锁</option>
                <option value="in_progress">进行中</option>
                <option value="locked">未解锁</option>
              </select>
            </div>

            {/* 重置按钮 */}
            <div className="md:col-span-4 flex justify-end">
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-gray-500/20 text-gray-400 rounded-lg hover:bg-gray-500/30 transition-colors"
              >
                重置筛选
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 结果统计 */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>显示 {filteredAndSortedAchievements.length} 个成就</span>
        <span>共 {achievements.length} 个成就</span>
      </div>

      {/* 成就网格 */}
      {filteredAndSortedAchievements.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSortedAchievements.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              progress={getAchievementProgress(achievement.id)}
              isUnlocked={isAchievementUnlocked(achievement.id)}
              onClick={() => handleAchievementClick(achievement)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">
          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">未找到匹配的成就</h3>
          <p className="text-sm">尝试调整搜索条件或筛选器</p>
        </div>
      )}
    </div>
  );
};

export default AchievementList;