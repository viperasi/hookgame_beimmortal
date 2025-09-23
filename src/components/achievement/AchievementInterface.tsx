import React, { useState, useEffect } from 'react';
import { Trophy, Award, Gift, BarChart3, Share2, Search, Filter } from 'lucide-react';
import { useAchievementSelectors, useAchievementActions } from '../../store/achievementStore';
import { achievementCategories } from '../../data/achievementData';
import AchievementOverview from './AchievementOverview';
import AchievementList from './AchievementList';
import AchievementDetail from './AchievementDetail';
import RewardCenter from './RewardCenter';
import AchievementStatistics from './AchievementStatistics';
import SocialShare from './SocialShare';

type TabType = 'overview' | 'achievements' | 'rewards' | 'statistics' | 'social';

const AchievementInterface: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const {
    totalPoints,
    currentLevel,
    completionRate,
    isLoading,
    filters,
    searchQuery,
    unclaimedRewards,
    hasUnclaimedRewards
  } = useAchievementSelectors();
  
  const {
    initialize,
    setFilters,
    setSearchQuery,
    setSortBy
  } = useAchievementActions();
  
  // 初始化成就系统
  useEffect(() => {
    initialize();
  }, [initialize]);
  
  // 标签页配置
  const tabs = [
    {
      id: 'overview' as TabType,
      name: '总览',
      icon: Trophy,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/10',
      borderColor: 'border-yellow-400/30'
    },
    {
      id: 'achievements' as TabType,
      name: '成就列表',
      icon: Award,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
      borderColor: 'border-purple-400/30'
    },
    {
      id: 'rewards' as TabType,
      name: '奖励中心',
      icon: Gift,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
      borderColor: 'border-green-400/30',
      badge: hasUnclaimedRewards ? unclaimedRewards.length : undefined
    },
    {
      id: 'statistics' as TabType,
      name: '统计数据',
      icon: BarChart3,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      borderColor: 'border-blue-400/30'
    },
    {
      id: 'social' as TabType,
      name: '社交分享',
      icon: Share2,
      color: 'text-pink-400',
      bgColor: 'bg-pink-400/10',
      borderColor: 'border-pink-400/30'
    }
  ];
  
  // 处理成就选择
  const handleAchievementSelect = (achievementId: string) => {
    setSelectedAchievementId(achievementId);
  };
  
  // 处理搜索
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };
  
  // 处理筛选
  const handleFilterChange = (newFilters: Record<string, unknown>) => {
    setFilters(newFilters);
  };
  
  // 渲染标签页内容
  const renderTabContent = () => {
    if (selectedAchievementId) {
      return (
        <AchievementDetail
          achievementId={selectedAchievementId}
          onBack={() => setSelectedAchievementId(null)}
        />
      );
    }
    
    switch (activeTab) {
      case 'overview':
        return <AchievementOverview onAchievementSelect={handleAchievementSelect} />;
      case 'achievements':
        return <AchievementList onAchievementSelect={handleAchievementSelect} />;
      case 'rewards':
        return <RewardCenter />;
      case 'statistics':
        return <AchievementStatistics />;
      case 'social':
        return <SocialShare />;
      default:
        return <AchievementOverview onAchievementSelect={handleAchievementSelect} />;
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-white/70">加载成就系统中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* 头部信息栏 */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">成就系统</h1>
                  <p className="text-white/60">追求卓越，成就非凡</p>
                </div>
              </div>
              
              {/* 玩家等级信息 */}
              <div className="flex items-center space-x-4 bg-white/5 rounded-lg px-4 py-2">
                <div className="text-center">
                  <div className="text-lg font-bold text-yellow-400">Lv.{currentLevel}</div>
                  <div className="text-xs text-white/60">等级</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-400">{totalPoints}</div>
                  <div className="text-xs text-white/60">积分</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-400">{completionRate.toFixed(1)}%</div>
                  <div className="text-xs text-white/60">完成率</div>
                </div>
              </div>
            </div>
            
            {/* 搜索和筛选 */}
            {(activeTab === 'achievements' || activeTab === 'overview') && (
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                  <input
                    type="text"
                    placeholder="搜索成就..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-2 rounded-lg border transition-colors ${
                    showFilters
                      ? 'bg-purple-400/20 border-purple-400/50 text-purple-400'
                      : 'bg-white/10 border-white/20 text-white/60 hover:bg-white/20'
                  }`}
                >
                  <Filter className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
          
          {/* 筛选器面板 */}
          {showFilters && (activeTab === 'achievements' || activeTab === 'overview') && (
            <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* 分类筛选 */}
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">分类</label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange({ category: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="all">全部分类</option>
                    {achievementCategories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* 难度筛选 */}
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">难度</label>
                  <select
                    value={filters.difficulty}
                    onChange={(e) => handleFilterChange({ difficulty: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="all">全部难度</option>
                    <option value="easy">简单</option>
                    <option value="normal">普通</option>
                    <option value="hard">困难</option>
                    <option value="legendary">传说</option>
                    <option value="mythical">神话</option>
                  </select>
                </div>
                
                {/* 状态筛选 */}
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">状态</label>
                  <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange({ status: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="all">全部状态</option>
                    <option value="completed">已完成</option>
                    <option value="in_progress">进行中</option>
                    <option value="locked">未解锁</option>
                  </select>
                </div>
                
                {/* 排序方式 */}
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">排序</label>
                  <select
                    onChange={(e) => setSortBy(e.target.value as 'name' | 'points' | 'difficulty' | 'completion' | 'date')}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="name">名称</option>
                    <option value="points">积分</option>
                    <option value="difficulty">难度</option>
                    <option value="completion">完成度</option>
                    <option value="date">日期</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* 标签页导航 */}
      <div className="bg-black/10 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center space-x-2 px-6 py-4 font-medium transition-all duration-200 ${
                    isActive
                      ? `${tab.color} ${tab.bgColor} border-b-2 ${tab.borderColor}`
                      : 'text-white/60 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                  {tab.badge && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* 主要内容区域 */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AchievementInterface;