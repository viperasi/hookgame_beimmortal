import React, { useState, useEffect } from 'react';
import { useMoralityStore } from '../../store/moralityStore';
import { redemptionQuests } from '../../data/moralityData';
import { RedemptionQuest } from '../../types/morality';
import { Heart, RefreshCw, Flame, Shield, Clock, CheckCircle, XCircle, Star, Gift, AlertTriangle, Sparkles } from 'lucide-react';

const RedemptionSystem: React.FC = () => {
  const { 
    goodness, 
    evil, 
    karma, 
    innerDemons,
    completedRedemptions,
    addCompletedRedemption,
    updateGoodness,
    updateEvil,
    updateKarma,
    removeInnerDemon,
    getMoralityLevel 
  } = useMoralityStore();
  
  const [selectedQuest, setSelectedQuest] = useState<RedemptionQuest | null>(null);
  const [showConfession, setShowConfession] = useState(false);
  const [confessionText, setConfessionText] = useState('');
  const [redemptionProgress, setRedemptionProgress] = useState<{[key: string]: number}>({});
  const [showRedemptionResult, setShowRedemptionResult] = useState<string | null>(null);

  // 检查救赎任务是否可用
  const isQuestAvailable = (quest: RedemptionQuest) => {
    // 检查是否已完成
    if (completedRedemptions.includes(quest.id)) return false;
    
    // 检查前置条件
    return quest.requirements.every(req => {
      switch (req.type) {
        case 'evil':
          return evil >= req.value;
        case 'karma':
          return karma <= req.value; // 负业力
        case 'innerDemons':
          return innerDemons.length >= req.value;
        default:
          return true;
      }
    });
  };

  // 获取救赎难度颜色
  const getDifficultyColor = (difficulty: 'easy' | 'medium' | 'hard' | 'extreme') => {
    switch (difficulty) {
      case 'easy':
        return 'from-green-500 to-emerald-400';
      case 'medium':
        return 'from-yellow-500 to-orange-400';
      case 'hard':
        return 'from-red-500 to-pink-400';
      case 'extreme':
        return 'from-purple-500 to-red-500';
      default:
        return 'from-gray-500 to-slate-400';
    }
  };

  // 获取难度名称
  const getDifficultyName = (difficulty: 'easy' | 'medium' | 'hard' | 'extreme') => {
    switch (difficulty) {
      case 'easy':
        return '简单';
      case 'medium':
        return '中等';
      case 'hard':
        return '困难';
      case 'extreme':
        return '极难';
      default:
        return '未知';
    }
  };

  // 开始救赎任务
  const startRedemptionQuest = (quest: RedemptionQuest) => {
    setSelectedQuest(quest);
    setRedemptionProgress(prev => ({ ...prev, [quest.id]: 0 }));
  };

  // 完成救赎任务
  const completeRedemptionQuest = (quest: RedemptionQuest) => {
    // 应用奖励
    quest.rewards.forEach(reward => {
      switch (reward.type) {
        case 'goodness':
          updateGoodness(reward.value);
          break;
        case 'evil':
          updateEvil(-Math.abs(reward.value)); // 减少恶值
          break;
        case 'karma':
          updateKarma(reward.value);
          break;
        case 'removeInnerDemon':
          if (innerDemons.length > 0) {
            removeInnerDemon(innerDemons[0].id);
          }
          break;
      }
    });
    
    addCompletedRedemption(quest.id);
    setSelectedQuest(null);
    setShowRedemptionResult(quest.id);
    
    // 3秒后隐藏结果
    setTimeout(() => setShowRedemptionResult(null), 3000);
  };

  // 忏悔功能
  const performConfession = () => {
    if (confessionText.trim().length < 10) {
      alert('忏悔内容太短，请认真反思你的行为');
      return;
    }
    
    // 根据忏悔内容长度和诚意给予奖励
    const sincerity = Math.min(confessionText.length / 100, 1);
    const goodnessGain = Math.floor(sincerity * 10);
    const evilReduction = Math.floor(sincerity * 5);
    
    updateGoodness(goodnessGain);
    updateEvil(-evilReduction);
    updateKarma(Math.floor(sincerity * 15));
    
    setConfessionText('');
    setShowConfession(false);
    
    alert(`忏悔完成！获得善值 +${goodnessGain}，恶值 -${evilReduction}，业力 +${Math.floor(sincerity * 15)}`);
  };

  // 模拟救赎进度
  const advanceQuestProgress = (questId: string) => {
    setRedemptionProgress(prev => {
      const newProgress = Math.min((prev[questId] || 0) + 10, 100);
      return { ...prev, [questId]: newProgress };
    });
  };

  // 获取救赎状态统计
  const getRedemptionStats = () => {
    const totalQuests = redemptionQuests.length;
    const completedCount = completedRedemptions.length;
    const availableCount = redemptionQuests.filter(isQuestAvailable).length;
    
    return { totalQuests, completedCount, availableCount };
  };

  const stats = getRedemptionStats();

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
          救赎系统
        </h2>
        <p className="text-gray-400 mt-2">洗涤罪孽，重塑心灵，踏上救赎之路</p>
      </div>

      {/* 救赎状态概览 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-400" />
          救赎状态
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Flame className="w-6 h-6 text-red-400" />
              <span className="text-white font-medium">罪孽程度</span>
            </div>
            <div className="text-2xl font-bold text-red-400">{evil}</div>
            <div className="text-sm text-gray-400">需要救赎</div>
          </div>
          
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-6 h-6 text-blue-400" />
              <span className="text-white font-medium">善行积累</span>
            </div>
            <div className="text-2xl font-bold text-blue-400">{goodness}</div>
            <div className="text-sm text-gray-400">救赎之光</div>
          </div>
          
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <span className="text-white font-medium">已完成</span>
            </div>
            <div className="text-2xl font-bold text-green-400">{stats.completedCount}</div>
            <div className="text-sm text-gray-400">救赎任务</div>
          </div>
          
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Star className="w-6 h-6 text-yellow-400" />
              <span className="text-white font-medium">可接取</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">{stats.availableCount}</div>
            <div className="text-sm text-gray-400">救赎任务</div>
          </div>
        </div>
        
        {/* 忏悔按钮 */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowConfession(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium transition-all duration-200 hover:scale-[1.02] flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            进行忏悔
          </button>
          
          {innerDemons.length > 0 && (
            <div className="px-4 py-3 bg-red-900/30 border border-red-700/50 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-red-400 text-sm">心魔缠身 ({innerDemons.length}个)</span>
            </div>
          )}
        </div>
      </div>

      {/* 救赎任务列表 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          救赎任务
        </h3>
        
        <div className="grid grid-cols-1 gap-4">
          {redemptionQuests.map((quest) => {
            const isAvailable = isQuestAvailable(quest);
            const isCompleted = completedRedemptions.includes(quest.id);
            const isInProgress = selectedQuest?.id === quest.id;
            const progress = redemptionProgress[quest.id] || 0;
            
            return (
              <div
                key={quest.id}
                className={`rounded-lg border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'border-green-500 bg-green-900/20'
                    : isInProgress
                    ? 'border-blue-500 bg-blue-900/20'
                    : isAvailable
                    ? 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    : 'border-gray-700 bg-gray-800/30 opacity-50'
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-white">{quest.title}</h4>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${getDifficultyColor(quest.difficulty)} text-white`}>
                          {getDifficultyName(quest.difficulty)}
                        </span>
                        {isCompleted && (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-green-600 text-white">
                            已完成
                          </span>
                        )}
                        {isInProgress && (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-blue-600 text-white">
                            进行中
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm mb-3">{quest.description}</p>
                      
                      {/* 任务要求 */}
                      <div className="mb-4">
                        <h5 className="text-sm font-medium text-white mb-2">救赎条件:</h5>
                        <div className="space-y-1">
                          {quest.requirements.map((req, index) => {
                            const isMet = (() => {
                              switch (req.type) {
                                case 'evil':
                                  return evil >= req.value;
                                case 'karma':
                                  return karma <= req.value;
                                case 'innerDemons':
                                  return innerDemons.length >= req.value;
                                default:
                                  return true;
                              }
                            })();
                            
                            return (
                              <div key={index} className={`flex items-center gap-2 text-xs ${
                                isMet ? 'text-green-400' : 'text-red-400'
                              }`}>
                                {isMet ? (
                                  <CheckCircle className="w-3 h-3" />
                                ) : (
                                  <XCircle className="w-3 h-3" />
                                )}
                                <span>
                                  {req.type === 'evil' && `恶值 ≥ ${req.value}`}
                                  {req.type === 'karma' && `业力 ≤ ${req.value}`}
                                  {req.type === 'innerDemons' && `心魔数量 ≥ ${req.value}`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* 救赎奖励 */}
                      <div className="mb-4">
                        <h5 className="text-sm font-medium text-white mb-2">救赎奖励:</h5>
                        <div className="space-y-1">
                          {quest.rewards.map((reward, index) => (
                            <div key={index} className="flex items-center gap-2 text-xs text-gray-300">
                              <Gift className="w-3 h-3 text-yellow-400" />
                              <span>
                                {reward.type === 'goodness' && `善值 +${reward.value}`}
                                {reward.type === 'evil' && `恶值 -${Math.abs(reward.value)}`}
                                {reward.type === 'karma' && `业力 +${reward.value}`}
                                {reward.type === 'removeInnerDemon' && '移除一个心魔'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right ml-4">
                      <div className="text-lg font-bold text-white">
                        {quest.duration}天
                      </div>
                      <div className="text-sm text-gray-400">救赎期限</div>
                    </div>
                  </div>
                  
                  {/* 进度条 (进行中的任务) */}
                  {isInProgress && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-400 mb-2">
                        <span>救赎进度</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    {isAvailable && !isCompleted && !isInProgress && (
                      <button
                        onClick={() => startRedemptionQuest(quest)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 bg-gradient-to-r ${getDifficultyColor(quest.difficulty)} text-white hover:scale-[1.02]`}
                      >
                        开始救赎
                      </button>
                    )}
                    
                    {isInProgress && (
                      <>
                        <button
                          onClick={() => advanceQuestProgress(quest.id)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                          disabled={progress >= 100}
                        >
                          推进救赎 (+10%)
                        </button>
                        
                        {progress >= 100 && (
                          <button
                            onClick={() => completeRedemptionQuest(quest)}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            完成救赎
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 忏悔对话框 */}
      {showConfession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-purple-400" />
              真诚忏悔
            </h3>
            
            <p className="text-gray-300 text-sm mb-4">
              请真诚地反思你的过错，写下你的忏悔。真诚的忏悔将帮助你获得救赎。
            </p>
            
            <textarea
              value={confessionText}
              onChange={(e) => setConfessionText(e.target.value)}
              placeholder="请写下你的忏悔内容..."
              className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 resize-none focus:outline-none focus:border-purple-500"
            />
            
            <div className="flex gap-3 mt-4">
              <button
                onClick={performConfession}
                disabled={confessionText.trim().length < 10}
                className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
              >
                完成忏悔
              </button>
              <button
                onClick={() => {
                  setShowConfession(false);
                  setConfessionText('');
                }}
                className="flex-1 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 救赎完成提示 */}
      {showRedemptionResult && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          <span>救赎任务完成！获得心灵净化</span>
        </div>
      )}

      {/* 救赎指南 */}
      <div className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-lg p-6 border border-purple-700/50">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-400" />
          救赎指南
        </h3>
        
        <div className="space-y-2 text-sm text-gray-300">
          <p>• <strong>忏悔机制：</strong>通过真诚的忏悔可以获得少量善值和业力</p>
          <p>• <strong>救赎任务：</strong>完成特定任务来大幅减少恶值和移除心魔</p>
          <p>• <strong>救赎条件：</strong>需要达到一定的恶值或心魔数量才能接取救赎任务</p>
          <p>• <strong>救赎奖励：</strong>成功救赎将获得善值、减少恶值、增加业力或移除心魔</p>
          <p>• <strong>救赎之路：</strong>救赎是一个持续的过程，需要时间和真诚的努力</p>
        </div>
      </div>
    </div>
  );
};

export default RedemptionSystem;