import React from 'react';
import { X, Trophy, Star, Target, Award, CheckCircle, Lock, Clock, Calendar, Gift, Users, Share2 } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { Achievement, AchievementRarity, AchievementDifficulty } from '../../types/achievement';

interface AchievementDetailProps {
  achievement: Achievement | null;
  onClose: () => void;
}

const AchievementDetail: React.FC<AchievementDetailProps> = ({ achievement, onClose }) => {
  const { 
    isAchievementUnlocked, 
    getAchievementProgress, 
    claimReward,
    playerProgress 
  } = useAchievementStore();

  if (!achievement) return null;

  const isUnlocked = isAchievementUnlocked(achievement.id);
  const progress = getAchievementProgress(achievement.id);
  const playerAchievement = playerProgress.achievements.find(a => a.achievementId === achievement.id);
  const canClaimReward = isUnlocked && playerAchievement && !playerAchievement.rewardClaimed;

  const getRarityColor = (rarity: AchievementRarity) => {
    switch (rarity) {
      case 'legendary': return {
        bg: 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20',
        border: 'border-yellow-400',
        text: 'text-yellow-400',
        icon: 'text-yellow-400'
      };
      case 'epic': return {
        bg: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20',
        border: 'border-purple-400',
        text: 'text-purple-400',
        icon: 'text-purple-400'
      };
      case 'rare': return {
        bg: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
        border: 'border-blue-400',
        text: 'text-blue-400',
        icon: 'text-blue-400'
      };
      case 'common': return {
        bg: 'bg-gradient-to-br from-gray-500/20 to-gray-600/20',
        border: 'border-gray-400',
        text: 'text-gray-400',
        icon: 'text-gray-400'
      };
      default: return {
        bg: 'bg-gradient-to-br from-gray-500/20 to-gray-600/20',
        border: 'border-gray-400',
        text: 'text-gray-400',
        icon: 'text-gray-400'
      };
    }
  };

  const getRarityIcon = (rarity: AchievementRarity) => {
    const colors = getRarityColor(rarity);
    switch (rarity) {
      case 'legendary': return <Trophy className={`w-8 h-8 ${colors.icon}`} />;
      case 'epic': return <Award className={`w-8 h-8 ${colors.icon}`} />;
      case 'rare': return <Star className={`w-8 h-8 ${colors.icon}`} />;
      case 'common': return <Target className={`w-8 h-8 ${colors.icon}`} />;
      default: return <Target className={`w-8 h-8 ${colors.icon}`} />;
    }
  };

  const getDifficultyColor = (difficulty: AchievementDifficulty) => {
    switch (difficulty) {
      case 'legendary': return 'text-red-400 bg-red-400/20';
      case 'hard': return 'text-orange-400 bg-orange-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'easy': return 'text-green-400 bg-green-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getStatusInfo = () => {
    if (isUnlocked) {
      return {
        icon: <CheckCircle className="w-6 h-6 text-green-400" />,
        text: '已解锁',
        color: 'text-green-400',
        bgColor: 'bg-green-400/20'
      };
    } else if (progress > 0) {
      return {
        icon: <Clock className="w-6 h-6 text-yellow-400" />,
        text: '进行中',
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-400/20'
      };
    } else {
      return {
        icon: <Lock className="w-6 h-6 text-gray-400" />,
        text: '未解锁',
        color: 'text-gray-400',
        bgColor: 'bg-gray-400/20'
      };
    }
  };

  const handleClaimReward = () => {
    if (canClaimReward) {
      claimReward(achievement.id);
    }
  };

  const handleShare = () => {
    // 分享功能实现
    const shareText = `我在《成仙之路》中获得了成就：${achievement.title}！`;
    if (navigator.share) {
      navigator.share({
        title: '成就分享',
        text: shareText,
        url: window.location.href
      });
    } else {
      // 复制到剪贴板
      navigator.clipboard.writeText(shareText);
      // 这里可以添加提示消息
    }
  };

  const rarityColors = getRarityColor(achievement.rarity);
  const statusInfo = getStatusInfo();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900/95 backdrop-blur-md rounded-2xl border border-white/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className={`relative p-6 ${rarityColors.bg} border-b border-white/10`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
          
          <div className="flex items-start gap-4">
            {/* 成就图标 */}
            <div className={`p-4 rounded-xl ${rarityColors.bg} border-2 ${rarityColors.border}`}>
              {getRarityIcon(achievement.rarity)}
            </div>
            
            {/* 成就基本信息 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-white">{achievement.title}</h2>
                <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${statusInfo.bgColor}`}>
                  {statusInfo.icon}
                  <span className={`text-sm font-medium ${statusInfo.color}`}>{statusInfo.text}</span>
                </div>
              </div>
              
              <p className="text-gray-300 mb-4">{achievement.description}</p>
              
              {/* 标签 */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${rarityColors.text} ${rarityColors.bg} border ${rarityColors.border}`}>
                  {achievement.rarity}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getDifficultyColor(achievement.difficulty)}`}>
                  {achievement.difficulty}
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-medium text-gray-400 bg-gray-400/20 capitalize">
                  {achievement.category}
                </span>
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-400/20 text-yellow-400">
                  <Star className="w-4 h-4" />
                  <span className="text-sm font-medium">{achievement.points} 点</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="p-6 space-y-6">
          {/* 进度信息 */}
          {!isUnlocked && (
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-400" />
                完成进度
              </h3>
              
              {achievement.conditions.map((condition, index) => {
                const conditionProgress = Math.min(progress, 1); // 简化处理，实际应该根据具体条件计算
                return (
                  <div key={index} className="mb-3 last:mb-0">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">{condition.description}</span>
                      <span className="text-blue-400">
                        {Math.round(conditionProgress * condition.target)} / {condition.target}
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${conditionProgress * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 奖励信息 */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Gift className="w-5 h-5 text-green-400" />
              奖励内容
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {achievement.rewards.map((reward, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
                  <div className="w-10 h-10 bg-green-400/20 rounded-lg flex items-center justify-center">
                    <Gift className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-medium">{reward.type}</div>
                    <div className="text-sm text-gray-400">数量: {reward.amount}</div>
                  </div>
                </div>
              ))}
            </div>
            
            {canClaimReward && (
              <button
                onClick={handleClaimReward}
                className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105"
              >
                领取奖励
              </button>
            )}
          </div>

          {/* 解锁信息 */}
          {isUnlocked && playerAchievement && (
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-400" />
                解锁信息
              </h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">解锁时间:</span>
                  <span className="text-white">
                    {playerAchievement.unlockedAt?.toLocaleString('zh-CN') || '未知'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">奖励状态:</span>
                  <span className={playerAchievement.rewardClaimed ? 'text-green-400' : 'text-yellow-400'}>
                    {playerAchievement.rewardClaimed ? '已领取' : '待领取'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 相关成就 */}
          {achievement.prerequisites && achievement.prerequisites.length > 0 && (
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-400" />
                前置成就
              </h3>
              
              <div className="space-y-2">
                {achievement.prerequisites.map((prereqId, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    {isAchievementUnlocked(prereqId) ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <Lock className="w-4 h-4 text-gray-400" />
                    )}
                    <span className={isAchievementUnlocked(prereqId) ? 'text-green-400' : 'text-gray-400'}>
                      {prereqId} {/* 实际应该显示成就名称 */}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-3">
            {isUnlocked && (
              <button
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
              >
                <Share2 className="w-5 h-5" />
                分享成就
              </button>
            )}
            
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-500/20 text-gray-400 rounded-lg hover:bg-gray-500/30 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AchievementDetail;