import React, { useState, useEffect } from 'react';
import { useMoralityStore } from '../../store/moralityStore';
import { reputationTypes } from '../../data/moralityData';
import { ReputationType } from '../../types/morality';
import { Crown, Users, MapPin, Star, TrendingUp, TrendingDown, Award, Gift, Lock, CheckCircle } from 'lucide-react';

const ReputationSystem: React.FC = () => {
  const { 
    reputation, 
    goodness, 
    evil, 
    updateReputation,
    getMoralityLevel 
  } = useMoralityStore();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showRewards, setShowRewards] = useState<string | null>(null);

  // 获取声望等级名称
  const getReputationLevelName = (value: number) => {
    if (value >= 90) return '传奇';
    if (value >= 80) return '崇敬';
    if (value >= 70) return '尊敬';
    if (value >= 60) return '友善';
    if (value >= 40) return '中立';
    if (value >= 20) return '冷淡';
    if (value >= 0) return '敌视';
    return '仇恨';
  };

  // 获取声望等级颜色
  const getReputationColor = (value: number) => {
    if (value >= 90) return 'from-orange-500 to-yellow-400';
    if (value >= 80) return 'from-purple-500 to-pink-400';
    if (value >= 70) return 'from-blue-500 to-cyan-400';
    if (value >= 60) return 'from-green-500 to-emerald-400';
    if (value >= 40) return 'from-gray-500 to-slate-400';
    if (value >= 20) return 'from-yellow-600 to-orange-500';
    if (value >= 0) return 'from-red-600 to-orange-600';
    return 'from-red-800 to-red-600';
  };

  // 获取声望图标
  const getReputationIcon = (category: string) => {
    switch (category) {
      case 'sect':
        return <Crown className="w-5 h-5" />;
      case 'region':
        return <MapPin className="w-5 h-5" />;
      case 'faction':
        return <Users className="w-5 h-5" />;
      default:
        return <Star className="w-5 h-5" />;
    }
  };

  // 获取分类名称
  const getCategoryName = (category: string) => {
    switch (category) {
      case 'sect':
        return '门派';
      case 'region':
        return '地区';
      case 'faction':
        return '势力';
      default:
        return '全部';
    }
  };

  // 过滤声望类型
  const filteredReputations = reputationTypes.filter(rep => 
    selectedCategory === 'all' || rep.category === selectedCategory
  );

  // 获取声望值
  const getReputationValue = (id: string) => {
    return reputation[id] || 50; // 默认中立
  };

  // 计算下一等级所需声望
  const getNextLevelRequirement = (currentValue: number) => {
    const thresholds = [0, 20, 40, 60, 70, 80, 90, 100];
    const nextThreshold = thresholds.find(t => t > currentValue);
    return nextThreshold || 100;
  };

  // 获取声望奖励
  const getReputationRewards = (repType: ReputationType, level: number) => {
    const rewards = [];
    
    if (level >= 60) {
      rewards.push('商店折扣 10%');
      rewards.push('特殊任务解锁');
    }
    if (level >= 70) {
      rewards.push('高级装备购买权限');
      rewards.push('门派技能学习');
    }
    if (level >= 80) {
      rewards.push('稀有物品兑换');
      rewards.push('长老身份认可');
    }
    if (level >= 90) {
      rewards.push('传奇装备获取');
      rewards.push('门派核心机密');
    }
    
    return rewards;
  };

  // 模拟声望变化
  const simulateReputationChange = (id: string, change: number) => {
    updateReputation(id, change);
  };

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
          声望系统
        </h2>
        <p className="text-gray-400 mt-2">在江湖中建立你的名声与地位</p>
      </div>

      {/* 总体声望概览 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-400" />
          声望概览
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Crown className="w-6 h-6 text-purple-400" />
              <span className="text-white font-medium">门派声望</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {Math.round(Object.entries(reputation)
                .filter(([id]) => reputationTypes.find(r => r.id === id)?.category === 'sect')
                .reduce((sum, [, value]) => sum + value, 0) / 
                Math.max(1, reputationTypes.filter(r => r.category === 'sect').length))}
            </div>
            <div className="text-sm text-gray-400">平均等级</div>
          </div>
          
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="w-6 h-6 text-green-400" />
              <span className="text-white font-medium">地区声望</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {Math.round(Object.entries(reputation)
                .filter(([id]) => reputationTypes.find(r => r.id === id)?.category === 'region')
                .reduce((sum, [, value]) => sum + value, 0) / 
                Math.max(1, reputationTypes.filter(r => r.category === 'region').length))}
            </div>
            <div className="text-sm text-gray-400">平均等级</div>
          </div>
          
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-6 h-6 text-blue-400" />
              <span className="text-white font-medium">势力声望</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {Math.round(Object.entries(reputation)
                .filter(([id]) => reputationTypes.find(r => r.id === id)?.category === 'faction')
                .reduce((sum, [, value]) => sum + value, 0) / 
                Math.max(1, reputationTypes.filter(r => r.category === 'faction').length))}
            </div>
            <div className="text-sm text-gray-400">平均等级</div>
          </div>
        </div>
      </div>

      {/* 分类筛选 */}
      <div className="flex flex-wrap gap-2">
        {['all', 'sect', 'region', 'faction'].map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              selectedCategory === category
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {category !== 'all' && getReputationIcon(category)}
            {getCategoryName(category)}
          </button>
        ))}
      </div>

      {/* 声望列表 */}
      <div className="space-y-4">
        {filteredReputations.map((repType) => {
          const currentValue = getReputationValue(repType.id);
          const levelName = getReputationLevelName(currentValue);
          const nextLevel = getNextLevelRequirement(currentValue);
          const rewards = getReputationRewards(repType, currentValue);
          
          return (
            <div
              key={repType.id}
              className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${getReputationColor(currentValue)}`}>
                      {getReputationIcon(repType.category)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-white">{repType.name}</h4>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${getReputationColor(currentValue)} text-white`}>
                          {levelName}
                        </span>
                        <span className="px-2 py-1 rounded text-xs bg-gray-700 text-gray-300">
                          {getCategoryName(repType.category)}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm mb-3">{repType.description}</p>
                      
                      {/* 声望进度条 */}
                      <div className="mb-3">
                        <div className="flex justify-between text-sm text-gray-400 mb-1">
                          <span>当前: {currentValue}</span>
                          <span>下一级: {nextLevel}</span>
                        </div>
                        <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getReputationColor(currentValue)} transition-all duration-500`}
                            style={{ width: `${currentValue}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">{currentValue}</div>
                    <div className="text-sm text-gray-400">声望值</div>
                  </div>
                </div>
                
                {/* 操作按钮 */}
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => simulateReputationChange(repType.id, 5)}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition-colors flex items-center gap-1"
                  >
                    <TrendingUp className="w-3 h-3" />
                    +5
                  </button>
                  <button
                    onClick={() => simulateReputationChange(repType.id, -5)}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition-colors flex items-center gap-1"
                  >
                    <TrendingDown className="w-3 h-3" />
                    -5
                  </button>
                  <button
                    onClick={() => setShowRewards(showRewards === repType.id ? null : repType.id)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors flex items-center gap-1"
                  >
                    <Gift className="w-3 h-3" />
                    奖励
                  </button>
                </div>
                
                {/* 声望奖励展开 */}
                {showRewards === repType.id && (
                  <div className="bg-gray-700/50 rounded-lg p-4 border-t border-gray-600">
                    <h5 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                      <Gift className="w-4 h-4 text-purple-400" />
                      声望奖励
                    </h5>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* 当前奖励 */}
                      <div>
                        <h6 className="text-xs font-medium text-green-400 mb-2">已解锁奖励</h6>
                        <div className="space-y-1">
                          {rewards.map((reward, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs text-gray-300">
                              <CheckCircle className="w-3 h-3 text-green-400" />
                              <span>{reward}</span>
                            </div>
                          ))}
                          {rewards.length === 0 && (
                            <div className="text-xs text-gray-500">暂无已解锁奖励</div>
                          )}
                        </div>
                      </div>
                      
                      {/* 未来奖励 */}
                      <div>
                        <h6 className="text-xs font-medium text-yellow-400 mb-2">未解锁奖励</h6>
                        <div className="space-y-1">
                          {currentValue < 60 && (
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Lock className="w-3 h-3" />
                              <span>商店折扣 (需要友善)</span>
                            </div>
                          )}
                          {currentValue < 70 && (
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Lock className="w-3 h-3" />
                              <span>高级装备 (需要尊敬)</span>
                            </div>
                          )}
                          {currentValue < 80 && (
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Lock className="w-3 h-3" />
                              <span>稀有物品 (需要崇敬)</span>
                            </div>
                          )}
                          {currentValue < 90 && (
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Lock className="w-3 h-3" />
                              <span>传奇装备 (需要传奇)</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 声望提升指南 */}
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg p-6 border border-blue-700/50">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Star className="w-5 h-5 text-blue-400" />
          声望提升指南
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-white mb-2">提升方式</h4>
            <div className="space-y-1 text-sm text-gray-300">
              <p>• 完成门派任务和委托</p>
              <p>• 参与地区事件和活动</p>
              <p>• 做出符合势力价值观的选择</p>
              <p>• 捐献资源和物品</p>
              <p>• 击败敌对势力成员</p>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-white mb-2">声望等级</h4>
            <div className="space-y-1 text-sm text-gray-300">
              <p>• <span className="text-red-400">仇恨</span> (0-19): 被视为敌人</p>
              <p>• <span className="text-orange-400">敌视</span> (20-39): 关系紧张</p>
              <p>• <span className="text-gray-400">中立</span> (40-59): 普通关系</p>
              <p>• <span className="text-green-400">友善</span> (60-69): 受到欢迎</p>
              <p>• <span className="text-blue-400">尊敬</span> (70-79): 备受尊重</p>
              <p>• <span className="text-purple-400">崇敬</span> (80-89): 地位崇高</p>
              <p>• <span className="text-yellow-400">传奇</span> (90-100): 传奇地位</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReputationSystem;