import React from 'react';
import { Trophy, Star, Target, Award, TrendingUp, Calendar } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { AchievementRarity } from '../../types/achievement';

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  subtitle?: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, subtitle, color }) => (
  <div className={`bg-gradient-to-br ${color} rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105`}>
    <div className="flex items-center justify-between mb-4">
      <div className="text-3xl opacity-80">{icon}</div>
      <div className="text-right">
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <div className="text-sm opacity-80">{subtitle}</div>}
      </div>
    </div>
    <div className="text-sm font-medium opacity-90">{title}</div>
  </div>
);

interface RecentAchievementProps {
  achievement: {
    id: string;
    title: string;
    description: string;
    rarity: AchievementRarity;
    unlockedAt: Date;
    points: number;
  };
}

const RecentAchievement: React.FC<RecentAchievementProps> = ({ achievement }) => {
  const getRarityColor = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return 'text-yellow-400 bg-yellow-400/20';
      case 'epic': return 'text-purple-400 bg-purple-400/20';
      case 'rare': return 'text-blue-400 bg-blue-400/20';
      case 'common': return 'text-gray-400 bg-gray-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getRarityIcon = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return <Trophy className="w-5 h-5" />;
      case 'epic': return <Award className="w-5 h-5" />;
      case 'rare': return <Star className="w-5 h-5" />;
      case 'common': return <Target className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10 hover:border-white/20 transition-all duration-300">
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${getRarityColor(achievement.rarity)}`}>
          {getRarityIcon(achievement.rarity)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-white truncate">{achievement.title}</h4>
            <span className="text-xs text-yellow-400 font-medium">+{achievement.points}</span>
          </div>
          <p className="text-sm text-gray-300 mb-2 line-clamp-2">{achievement.description}</p>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Calendar className="w-3 h-3" />
            <span>{achievement.unlockedAt.toLocaleDateString('zh-CN')}</span>
            <span className={`px-2 py-1 rounded-full ${getRarityColor(achievement.rarity)} capitalize`}>
              {achievement.rarity}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const AchievementOverview: React.FC = () => {
  const { 
    playerProgress, 
    getUnlockedAchievements, 
    getTotalAchievements,
    getRecentAchievements,
    getTotalPoints 
  } = useAchievementStore();

  const unlockedCount = getUnlockedAchievements().length;
  const totalCount = getTotalAchievements().length;
  const completionRate = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  const totalPoints = getTotalPoints();
  const recentAchievements = getRecentAchievements(5);

  // 计算稀有度统计
  const rarityStats = getUnlockedAchievements().reduce((acc, achievement) => {
    acc[achievement.rarity] = (acc[achievement.rarity] || 0) + 1;
    return acc;
  }, {} as Record<AchievementRarity, number>);

  return (
    <div className="space-y-6">
      {/* 统计卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Trophy />}
          title="已解锁成就"
          value={unlockedCount}
          subtitle={`/ ${totalCount}`}
          color="from-yellow-500 to-orange-500"
        />
        <StatCard
          icon={<Target />}
          title="完成率"
          value={`${completionRate}%`}
          color="from-blue-500 to-cyan-500"
        />
        <StatCard
          icon={<Star />}
          title="成就点数"
          value={totalPoints}
          color="from-purple-500 to-pink-500"
        />
        <StatCard
          icon={<TrendingUp />}
          title="本周新增"
          value={recentAchievements.filter(a => {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return a.unlockedAt > weekAgo;
          }).length}
          color="from-green-500 to-emerald-500"
        />
      </div>

      {/* 稀有度分布 */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-purple-400" />
          稀有度分布
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { rarity: 'legendary' as AchievementRarity, label: '传说', color: 'text-yellow-400', bgColor: 'bg-yellow-400/20' },
            { rarity: 'epic' as AchievementRarity, label: '史诗', color: 'text-purple-400', bgColor: 'bg-purple-400/20' },
            { rarity: 'rare' as AchievementRarity, label: '稀有', color: 'text-blue-400', bgColor: 'bg-blue-400/20' },
            { rarity: 'common' as AchievementRarity, label: '普通', color: 'text-gray-400', bgColor: 'bg-gray-400/20' }
          ].map(({ rarity, label, color, bgColor }) => (
            <div key={rarity} className={`${bgColor} rounded-lg p-4 text-center`}>
              <div className={`text-2xl font-bold ${color} mb-1`}>
                {rarityStats[rarity] || 0}
              </div>
              <div className="text-sm text-gray-300">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 最近获得的成就 */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-400" />
          最近获得
        </h3>
        {recentAchievements.length > 0 ? (
          <div className="space-y-3">
            {recentAchievements.map((achievement) => (
              <RecentAchievement key={achievement.id} achievement={achievement} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无最近获得的成就</p>
            <p className="text-sm mt-1">继续努力，解锁更多成就吧！</p>
          </div>
        )}
      </div>

      {/* 进度提示 */}
      <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl p-6 border border-blue-400/30">
        <div className="flex items-center gap-3 mb-3">
          <TrendingUp className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">成就进度</h3>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-300">总体完成度</span>
            <span className="text-blue-400 font-medium">{completionRate}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <p className="text-sm text-gray-400 mt-2">
            还有 {totalCount - unlockedCount} 个成就等待解锁
          </p>
        </div>
      </div>
    </div>
  );
};

export default AchievementOverview;