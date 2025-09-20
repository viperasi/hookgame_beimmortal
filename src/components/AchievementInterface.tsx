import React from 'react'
import { useGameStore } from '../store/gameStore'
import { BODY_CULTIVATION_ACHIEVEMENTS } from '../types/bodyCultivation'
import { Trophy, Star, Crown, Award } from 'lucide-react'

const AchievementInterface: React.FC = () => {
  const {
    player,
    getUnlockedAchievements,
    getAchievementProgress,
    setTitle,
    getAvailableTitles
  } = useGameStore()

  const unlockedAchievements = getUnlockedAchievements()
  const availableTitles = getAvailableTitles()

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400'
      case 'rare': return 'text-blue-400'
      case 'epic': return 'text-purple-400'
      case 'legendary': return 'text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  const getRarityBg = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100'
      case 'rare': return 'bg-blue-100'
      case 'epic': return 'bg-purple-100'
      case 'legendary': return 'bg-yellow-100'
      default: return 'bg-gray-100'
    }
  }

  const isAchievementUnlocked = (achievementId: string) => {
    return unlockedAchievements.some(a => a.id === achievementId)
  }

  const getProgressBar = (progress: number) => {
    return (
      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
        <div 
          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    )
  }

  return (
    <div className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-8 h-8 text-yellow-600" />
        <h2 className="text-2xl font-bold text-gray-800">体修成就</h2>
      </div>

      {/* 称号选择区域 */}
      {availableTitles.length > 0 && (
        <div className="mb-8 p-4 bg-white rounded-lg shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-800">称号管理</h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">当前称号：</span>
            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
              {player.currentTitle || '无'}
            </span>
          </div>
          <div className="mt-3">
            <span className="text-sm text-gray-600 block mb-2">可用称号：</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setTitle(null)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  !player.currentTitle 
                    ? 'bg-gray-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                无称号
              </button>
              {availableTitles.map((title) => (
                <button
                  key={title}
                  onClick={() => setTitle(title)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    player.currentTitle === title 
                      ? 'bg-purple-500 text-white' 
                      : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                  }`}
                >
                  {title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 成就统计 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm text-center">
          <div className="text-2xl font-bold text-green-600">
            {unlockedAchievements.length}
          </div>
          <div className="text-sm text-gray-600">已解锁</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm text-center">
          <div className="text-2xl font-bold text-blue-600">
            {BODY_CULTIVATION_ACHIEVEMENTS.length}
          </div>
          <div className="text-sm text-gray-600">总成就</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm text-center">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round((unlockedAchievements.length / BODY_CULTIVATION_ACHIEVEMENTS.length) * 100)}%
          </div>
          <div className="text-sm text-gray-600">完成度</div>
        </div>
      </div>

      {/* 成就列表 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Award className="w-5 h-5" />
          成就列表
        </h3>
        
        <div className="grid gap-4">
          {BODY_CULTIVATION_ACHIEVEMENTS.map((achievement) => {
            const isUnlocked = isAchievementUnlocked(achievement.id)
            const progress = getAchievementProgress(achievement.id)
            const unlockedData = unlockedAchievements.find(a => a.id === achievement.id)
            
            return (
              <div
                key={achievement.id}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isUnlocked 
                    ? `${getRarityBg(achievement.rarity)} border-green-300 shadow-md` 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className={`w-5 h-5 ${
                        isUnlocked ? getRarityColor(achievement.rarity) : 'text-gray-400'
                      }`} />
                      <h4 className={`font-semibold ${
                        isUnlocked ? 'text-gray-800' : 'text-gray-500'
                      }`}>
                        {achievement.name}
                      </h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        isUnlocked ? getRarityColor(achievement.rarity) : 'text-gray-400'
                      }`}>
                        {achievement.rarity}
                      </span>
                    </div>
                    
                    <p className={`text-sm mb-2 ${
                      isUnlocked ? 'text-gray-700' : 'text-gray-500'
                    }`}>
                      {achievement.description}
                    </p>
                    
                    {/* 奖励信息 */}
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      {achievement.reward.spiritStones && (
                        <span>奖励: {achievement.reward.spiritStones} 灵石</span>
                      )}
                      {achievement.reward.title && (
                        <span>称号: {achievement.reward.title}</span>
                      )}
                    </div>
                    
                    {/* 解锁时间 */}
                    {isUnlocked && unlockedData && (
                      <div className="text-xs text-green-600 mt-1">
                        解锁时间: {unlockedData.completedAt ? new Date(unlockedData.completedAt).toLocaleString() : '未知'}
                      </div>
                    )}
                  </div>
                  
                  <div className="ml-4 text-right">
                    {isUnlocked ? (
                      <div className="text-green-600 font-bold">✓ 已完成</div>
                    ) : (
                      <div className="text-gray-500">
                        <div className="text-sm font-medium">{progress}%</div>
                        {getProgressBar(progress)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default AchievementInterface