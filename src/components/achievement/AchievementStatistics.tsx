import React, { useState, useMemo } from 'react';
import { BarChart3, PieChart, TrendingUp, Calendar, Target, Trophy, Star, Award, Clock, Zap, Filter, RefreshCw } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { Achievement, AchievementCategory, AchievementRarity, AchievementDifficulty } from '../../types/achievement';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, color, trend }) => {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-xl p-4 border border-white/20`}>
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 bg-white/20 rounded-lg">
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${
            trend.isPositive ? 'text-green-400' : 'text-red-400'
          }`}>
            <TrendingUp className={`w-4 h-4 ${trend.isPositive ? '' : 'rotate-180'}`} />
            <span>{trend.isPositive ? '+' : ''}{trend.value}%</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-white/80">{title}</div>
      {subtitle && <div className="text-xs text-white/60 mt-1">{subtitle}</div>}
    </div>
  );
};

interface ProgressBarProps {
  label: string;
  current: number;
  total: number;
  color: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ label, current, total, color }) => {
  const percentage = total > 0 ? (current / total) * 100 : 0;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-300">{label}</span>
        <span className="text-white font-medium">{current}/{total}</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="text-right text-xs text-gray-400">
        {percentage.toFixed(1)}%
      </div>
    </div>
  );
};

interface ChartData {
  label: string;
  value: number;
  color: string;
}

interface PieChartProps {
  data: ChartData[];
  title: string;
}

const SimplePieChart: React.FC<PieChartProps> = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <PieChart className="w-5 h-5" />
        {title}
      </h3>
      
      <div className="space-y-3">
        {data.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          return (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${item.color}`} />
                <span className="text-sm text-gray-300">{item.label}</span>
              </div>
              <div className="text-right">
                <div className="text-white font-medium">{item.value}</div>
                <div className="text-xs text-gray-400">{percentage.toFixed(1)}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TimelineData {
  date: string;
  count: number;
}

interface TimelineChartProps {
  data: TimelineData[];
  title: string;
}

const TimelineChart: React.FC<TimelineChartProps> = ({ data, title }) => {
  const maxValue = Math.max(...data.map(d => d.count), 1);
  
  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5" />
        {title}
      </h3>
      
      <div className="space-y-2">
        {data.map((item, index) => {
          const height = (item.count / maxValue) * 100;
          return (
            <div key={index} className="flex items-center gap-3">
              <div className="w-16 text-xs text-gray-400">{item.date}</div>
              <div className="flex-1 bg-gray-700 rounded-full h-6 relative overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${height}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-medium">
                  {item.count}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

type TimeRange = '7d' | '30d' | '90d' | 'all';

const AchievementStatistics: React.FC = () => {
  const { 
    achievements, 
    playerProgress, 
    isAchievementUnlocked,
    getAchievementProgress 
  } = useAchievementStore();

  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | 'all'>('all');

  // 基础统计数据
  const basicStats = useMemo(() => {
    const unlockedAchievements = achievements.filter(a => isAchievementUnlocked(a.id));
    const totalPoints = unlockedAchievements.reduce((sum, a) => sum + a.points, 0);
    const totalPossiblePoints = achievements.reduce((sum, a) => sum + a.points, 0);
    
    // 计算平均完成时间（模拟数据）
    const avgCompletionTime = unlockedAchievements.length > 0 ? 
      Math.round(unlockedAchievements.length * 2.5) : 0;
    
    // 计算本周新增（模拟数据）
    const thisWeekNew = Math.floor(unlockedAchievements.length * 0.1);
    
    return {
      total: achievements.length,
      unlocked: unlockedAchievements.length,
      completionRate: achievements.length > 0 ? (unlockedAchievements.length / achievements.length) * 100 : 0,
      totalPoints,
      totalPossiblePoints,
      avgCompletionTime,
      thisWeekNew
    };
  }, [achievements, isAchievementUnlocked]);

  // 按稀有度统计
  const rarityStats = useMemo(() => {
    const stats = {
      common: { total: 0, unlocked: 0 },
      rare: { total: 0, unlocked: 0 },
      epic: { total: 0, unlocked: 0 },
      legendary: { total: 0, unlocked: 0 }
    };

    achievements.forEach(achievement => {
      stats[achievement.rarity].total++;
      if (isAchievementUnlocked(achievement.id)) {
        stats[achievement.rarity].unlocked++;
      }
    });

    return Object.entries(stats).map(([rarity, data]) => ({
      label: rarity === 'common' ? '普通' : 
             rarity === 'rare' ? '稀有' :
             rarity === 'epic' ? '史诗' : '传说',
      value: data.unlocked,
      total: data.total,
      color: rarity === 'common' ? 'bg-gray-400' :
             rarity === 'rare' ? 'bg-blue-400' :
             rarity === 'epic' ? 'bg-purple-400' : 'bg-yellow-400'
    }));
  }, [achievements, isAchievementUnlocked]);

  // 按难度统计
  const difficultyStats = useMemo(() => {
    const stats = {
      easy: { total: 0, unlocked: 0 },
      medium: { total: 0, unlocked: 0 },
      hard: { total: 0, unlocked: 0 },
      extreme: { total: 0, unlocked: 0 }
    };

    achievements.forEach(achievement => {
      stats[achievement.difficulty].total++;
      if (isAchievementUnlocked(achievement.id)) {
        stats[achievement.difficulty].unlocked++;
      }
    });

    return Object.entries(stats).map(([difficulty, data]) => ({
      label: difficulty === 'easy' ? '简单' :
             difficulty === 'medium' ? '中等' :
             difficulty === 'hard' ? '困难' : '极难',
      value: data.unlocked,
      total: data.total,
      color: difficulty === 'easy' ? 'bg-green-400' :
             difficulty === 'medium' ? 'bg-yellow-400' :
             difficulty === 'hard' ? 'bg-orange-400' : 'bg-red-400'
    }));
  }, [achievements, isAchievementUnlocked]);

  // 按分类统计
  const categoryStats = useMemo(() => {
    const stats: Record<AchievementCategory, { total: number; unlocked: number }> = {
      cultivation: { total: 0, unlocked: 0 },
      combat: { total: 0, unlocked: 0 },
      crafting: { total: 0, unlocked: 0 },
      exploration: { total: 0, unlocked: 0 },
      social: { total: 0, unlocked: 0 },
      special: { total: 0, unlocked: 0 }
    };

    achievements.forEach(achievement => {
      stats[achievement.category].total++;
      if (isAchievementUnlocked(achievement.id)) {
        stats[achievement.category].unlocked++;
      }
    });

    return Object.entries(stats).map(([category, data]) => ({
      label: category === 'cultivation' ? '修炼' :
             category === 'combat' ? '战斗' :
             category === 'crafting' ? '制作' :
             category === 'exploration' ? '探索' :
             category === 'social' ? '社交' : '特殊',
      value: data.unlocked,
      total: data.total,
      color: category === 'cultivation' ? 'bg-blue-400' :
             category === 'combat' ? 'bg-red-400' :
             category === 'crafting' ? 'bg-yellow-400' :
             category === 'exploration' ? 'bg-green-400' :
             category === 'social' ? 'bg-purple-400' : 'bg-pink-400'
    }));
  }, [achievements, isAchievementUnlocked]);

  // 时间线数据（模拟）
  const timelineData = useMemo(() => {
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
    const data: TimelineData[] = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = timeRange === '7d' || timeRange === '30d' ? 
        date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }) :
        date.toLocaleDateString('zh-CN', { month: 'short' });
      
      // 模拟数据：随机生成成就获得数量
      const count = Math.floor(Math.random() * 3);
      data.push({ date: dateStr, count });
    }
    
    return data;
  }, [timeRange]);

  const getTimeRangeLabel = (range: TimeRange) => {
    switch (range) {
      case '7d': return '最近7天';
      case '30d': return '最近30天';
      case '90d': return '最近90天';
      case 'all': return '全部时间';
    }
  };

  return (
    <div className="space-y-6">
      {/* 时间范围选择 */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">成就统计</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">时间范围:</span>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-blue-400"
          >
            <option value="7d">最近7天</option>
            <option value="30d">最近30天</option>
            <option value="90d">最近90天</option>
            <option value="all">全部时间</option>
          </select>
        </div>
      </div>

      {/* 基础统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="总成就数"
          value={basicStats.unlocked}
          subtitle={`/ ${basicStats.total}`}
          icon={<Trophy className="w-6 h-6 text-white" />}
          color="from-blue-500/20 to-cyan-500/20"
          trend={{ value: 12, isPositive: true }}
        />
        
        <StatCard
          title="完成率"
          value={`${basicStats.completionRate.toFixed(1)}%`}
          icon={<Target className="w-6 h-6 text-white" />}
          color="from-green-500/20 to-emerald-500/20"
          trend={{ value: 5, isPositive: true }}
        />
        
        <StatCard
          title="成就点数"
          value={basicStats.totalPoints}
          subtitle={`/ ${basicStats.totalPossiblePoints}`}
          icon={<Star className="w-6 h-6 text-white" />}
          color="from-yellow-500/20 to-orange-500/20"
          trend={{ value: 8, isPositive: true }}
        />
        
        <StatCard
          title="本周新增"
          value={basicStats.thisWeekNew}
          icon={<Calendar className="w-6 h-6 text-white" />}
          color="from-purple-500/20 to-pink-500/20"
          trend={{ value: 3, isPositive: true }}
        />
      </div>

      {/* 进度条统计 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 稀有度进度 */}
        <div className="bg-white/5 rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5" />
            稀有度进度
          </h3>
          <div className="space-y-4">
            {rarityStats.map((stat, index) => (
              <ProgressBar
                key={index}
                label={stat.label}
                current={stat.value}
                total={stat.total}
                color={stat.color}
              />
            ))}
          </div>
        </div>

        {/* 难度进度 */}
        <div className="bg-white/5 rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            难度进度
          </h3>
          <div className="space-y-4">
            {difficultyStats.map((stat, index) => (
              <ProgressBar
                key={index}
                label={stat.label}
                current={stat.value}
                total={stat.total}
                color={stat.color}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 分类分布 */}
        <SimplePieChart
          title="分类分布"
          data={categoryStats.map(stat => ({
            label: stat.label,
            value: stat.value,
            color: stat.color
          }))}
        />

        {/* 获得时间线 */}
        <TimelineChart
          title={`成就获得趋势 (${getTimeRangeLabel(timeRange)})`}
          data={timelineData}
        />
      </div>

      {/* 详细分析 */}
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          详细分析
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400 mb-2">
              {basicStats.avgCompletionTime}天
            </div>
            <div className="text-sm text-gray-400">平均完成时间</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400 mb-2">
              {Math.round(basicStats.totalPoints / Math.max(basicStats.unlocked, 1))}
            </div>
            <div className="text-sm text-gray-400">平均成就点数</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400 mb-2">
              {rarityStats.find(s => s.label === '传说')?.value || 0}
            </div>
            <div className="text-sm text-gray-400">传说成就数量</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AchievementStatistics;