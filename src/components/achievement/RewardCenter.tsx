import React, { useState, useMemo } from 'react';
import { Gift, Star, Trophy, CheckCircle, Clock, Package, Coins, Gem, Zap, Filter, SortAsc, SortDesc } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { Achievement, AchievementReward, AchievementRarity } from '../../types/achievement';

interface RewardItemProps {
  achievement: Achievement;
  reward: AchievementReward;
  canClaim: boolean;
  onClaim: () => void;
}

const RewardItem: React.FC<RewardItemProps> = ({ achievement, reward, canClaim, onClaim }) => {
  const getRewardIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'coins':
      case '金币':
        return <Coins className="w-6 h-6 text-yellow-400" />;
      case 'gems':
      case '灵石':
        return <Gem className="w-6 h-6 text-blue-400" />;
      case 'experience':
      case '经验':
        return <Zap className="w-6 h-6 text-green-400" />;
      case 'item':
      case '物品':
        return <Package className="w-6 h-6 text-purple-400" />;
      default:
        return <Gift className="w-6 h-6 text-gray-400" />;
    }
  };

  const getRarityColor = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return 'border-yellow-400 bg-yellow-400/10';
      case 'epic': return 'border-purple-400 bg-purple-400/10';
      case 'rare': return 'border-blue-400 bg-blue-400/10';
      case 'common': return 'border-gray-400 bg-gray-400/10';
      default: return 'border-gray-400 bg-gray-400/10';
    }
  };

  return (
    <div className={`bg-white/5 backdrop-blur-sm rounded-lg p-4 border-2 transition-all duration-300 ${
      canClaim ? getRarityColor(achievement.rarity) : 'border-gray-600 bg-gray-600/10'
    } ${canClaim ? 'hover:scale-105' : 'opacity-60'}`}>
      <div className="flex items-start gap-3">
        {/* 奖励图标 */}
        <div className={`p-3 rounded-lg ${canClaim ? getRarityColor(achievement.rarity) : 'bg-gray-600/20'}`}>
          {getRewardIcon(reward.type)}
        </div>
        
        {/* 奖励信息 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h4 className={`font-semibold ${canClaim ? 'text-white' : 'text-gray-400'}`}>
              {reward.type}
            </h4>
            <span className={`text-lg font-bold ${canClaim ? 'text-yellow-400' : 'text-gray-500'}`}>
              ×{reward.amount}
            </span>
          </div>
          
          <p className={`text-sm mb-2 ${canClaim ? 'text-gray-300' : 'text-gray-500'}`}>
            来自成就: {achievement.title}
          </p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                canClaim 
                  ? achievement.rarity === 'legendary' ? 'bg-yellow-400/20 text-yellow-400'
                    : achievement.rarity === 'epic' ? 'bg-purple-400/20 text-purple-400'
                    : achievement.rarity === 'rare' ? 'bg-blue-400/20 text-blue-400'
                    : 'bg-gray-400/20 text-gray-400'
                  : 'bg-gray-600/20 text-gray-500'
              }`}>
                {achievement.rarity}
              </span>
              <div className="flex items-center gap-1">
                <Star className={`w-3 h-3 ${canClaim ? 'text-yellow-400' : 'text-gray-500'}`} />
                <span className={`text-xs ${canClaim ? 'text-yellow-400' : 'text-gray-500'}`}>
                  {achievement.points}
                </span>
              </div>
            </div>
            
            {canClaim ? (
              <button
                onClick={onClaim}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105"
              >
                领取
              </button>
            ) : (
              <div className="flex items-center gap-1 text-gray-500 text-sm">
                <CheckCircle className="w-4 h-4" />
                <span>已领取</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface RewardSummaryProps {
  rewards: { type: string; amount: number }[];
}

const RewardSummary: React.FC<RewardSummaryProps> = ({ rewards }) => {
  const getRewardIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'coins':
      case '金币':
        return <Coins className="w-5 h-5 text-yellow-400" />;
      case 'gems':
      case '灵石':
        return <Gem className="w-5 h-5 text-blue-400" />;
      case 'experience':
      case '经验':
        return <Zap className="w-5 h-5 text-green-400" />;
      case 'item':
      case '物品':
        return <Package className="w-5 h-5 text-purple-400" />;
      default:
        return <Gift className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {rewards.map((reward, index) => (
        <div key={index} className="bg-white/5 rounded-lg p-3 border border-white/10 text-center">
          <div className="flex justify-center mb-2">
            {getRewardIcon(reward.type)}
          </div>
          <div className="text-sm text-gray-300 mb-1">{reward.type}</div>
          <div className="text-lg font-bold text-white">×{reward.amount}</div>
        </div>
      ))}
    </div>
  );
};

type FilterType = 'all' | 'claimable' | 'claimed';
type SortType = 'rarity' | 'points' | 'type' | 'amount';

const RewardCenter: React.FC = () => {
  const { 
    achievements, 
    playerProgress, 
    isAchievementUnlocked,
    claimReward 
  } = useAchievementStore();

  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('rarity');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);

  // 获取所有奖励项目
  const allRewards = useMemo(() => {
    const rewards: Array<{
      achievement: Achievement;
      reward: AchievementReward;
      canClaim: boolean;
    }> = [];

    achievements.forEach(achievement => {
      if (isAchievementUnlocked(achievement.id)) {
        const playerAchievement = playerProgress.achievements.find(a => a.achievementId === achievement.id);
        
        achievement.rewards.forEach(reward => {
          rewards.push({
            achievement,
            reward,
            canClaim: playerAchievement ? !playerAchievement.rewardClaimed : false
          });
        });
      }
    });

    return rewards;
  }, [achievements, playerProgress, isAchievementUnlocked]);

  // 筛选和排序
  const filteredAndSortedRewards = useMemo(() => {
    const filtered = allRewards.filter(item => {
      switch (filter) {
        case 'claimable':
          return item.canClaim;
        case 'claimed':
          return !item.canClaim;
        default:
          return true;
      }
    });

    // 排序
    return filtered.sort((a, b) => {
      let aValue: string | number, bValue: string | number;

      switch (sortBy) {
        case 'rarity': {
          const rarityOrder = { 'common': 1, 'rare': 2, 'epic': 3, 'legendary': 4 };
          aValue = rarityOrder[a.achievement.rarity];
          bValue = rarityOrder[b.achievement.rarity];
          break;
        }
        case 'points':
          aValue = a.achievement.points;
          bValue = b.achievement.points;
          break;
        case 'type':
          aValue = a.reward.type;
          bValue = b.reward.type;
          break;
        case 'amount':
          aValue = a.reward.amount;
          bValue = b.reward.amount;
          break;
        default:
          return 0;
      }

      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      } else {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
    });
  }, [allRewards, filter, sortBy, sortOrder]);

  // 统计信息
  const stats = useMemo(() => {
    const claimableRewards = allRewards.filter(item => item.canClaim);
    const claimedRewards = allRewards.filter(item => !item.canClaim);
    
    // 汇总可领取奖励
    const claimableSummary = claimableRewards.reduce((acc, item) => {
      const existing = acc.find(r => r.type === item.reward.type);
      if (existing) {
        existing.amount += item.reward.amount;
      } else {
        acc.push({ type: item.reward.type, amount: item.reward.amount });
      }
      return acc;
    }, [] as { type: string; amount: number }[]);

    return {
      total: allRewards.length,
      claimable: claimableRewards.length,
      claimed: claimedRewards.length,
      claimableSummary
    };
  }, [allRewards]);

  const handleClaimReward = (achievementId: string) => {
    claimReward(achievementId);
  };

  const handleClaimAll = () => {
    const claimableAchievements = allRewards
      .filter(item => item.canClaim)
      .map(item => item.achievement.id)
      .filter((id, index, arr) => arr.indexOf(id) === index); // 去重
    
    claimableAchievements.forEach(id => claimReward(id));
  };

  const handleSortChange = (newSortBy: SortType) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6">
      {/* 统计概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-400/30">
          <div className="flex items-center justify-between mb-2">
            <Gift className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold text-white">{stats.total}</span>
          </div>
          <div className="text-sm text-blue-400 font-medium">总奖励数</div>
        </div>
        
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-400/30">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-green-400" />
            <span className="text-2xl font-bold text-white">{stats.claimable}</span>
          </div>
          <div className="text-sm text-green-400 font-medium">可领取</div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-400/30">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold text-white">{stats.claimed}</span>
          </div>
          <div className="text-sm text-purple-400 font-medium">已领取</div>
        </div>
      </div>

      {/* 可领取奖励汇总 */}
      {stats.claimableSummary.length > 0 && (
        <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              可领取奖励汇总
            </h3>
            {stats.claimable > 0 && (
              <button
                onClick={handleClaimAll}
                className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all duration-300 transform hover:scale-105"
              >
                一键领取全部
              </button>
            )}
          </div>
          <RewardSummary rewards={stats.claimableSummary} />
        </div>
      )}

      {/* 筛选和排序 */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
          >
            <Filter className="w-4 h-4" />
            筛选选项
          </button>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">排序:</span>
            {(['rarity', 'points', 'type', 'amount'] as SortType[]).map((type) => (
              <button
                key={type}
                onClick={() => handleSortChange(type)}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm transition-colors ${
                  sortBy === type 
                    ? 'bg-purple-500/20 text-purple-400' 
                    : 'bg-white/10 text-gray-400 hover:bg-white/20'
                }`}
              >
                {type === 'rarity' && '稀有度'}
                {type === 'points' && '点数'}
                {type === 'type' && '类型'}
                {type === 'amount' && '数量'}
                {sortBy === type && (
                  sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
                )}
              </button>
            ))}
          </div>
        </div>

        {showFilters && (
          <div className="flex gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">状态筛选</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
                className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400"
              >
                <option value="all">全部</option>
                <option value="claimable">可领取</option>
                <option value="claimed">已领取</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 奖励列表 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">奖励列表</h3>
          <span className="text-sm text-gray-400">
            显示 {filteredAndSortedRewards.length} / {allRewards.length} 个奖励
          </span>
        </div>
        
        {filteredAndSortedRewards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAndSortedRewards.map((item, index) => (
              <RewardItem
                key={`${item.achievement.id}-${index}`}
                achievement={item.achievement}
                reward={item.reward}
                canClaim={item.canClaim}
                onClaim={() => handleClaimReward(item.achievement.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <Gift className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">暂无奖励</h3>
            <p className="text-sm">
              {filter === 'claimable' ? '暂无可领取的奖励' : 
               filter === 'claimed' ? '暂无已领取的奖励' : 
               '完成成就后即可获得奖励'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RewardCenter;