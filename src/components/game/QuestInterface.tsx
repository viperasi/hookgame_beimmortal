import React, { useEffect, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { Quest, QuestDifficulty } from '../../types/quest'

export const QuestInterface: React.FC = () => {
  const { 
    player, 
    availableQuests, 
    activeQuests, 
    completedQuests,
    refreshQuests,
    acceptQuest,
    abandonQuest,
    completeQuest
  } = useGameStore()
  
  const [activeTab, setActiveTab] = useState<'available' | 'active' | 'completed'>('available')
  
  // 初始加载和每10秒刷新一次任务
  useEffect(() => {
    refreshQuests()
    const interval = setInterval(() => {
      refreshQuests()
    }, 10000)
    
    return () => clearInterval(interval)
  }, [refreshQuests])
  
  // 获取任务难度对应的显示颜色
  const getDifficultyColor = (difficulty: QuestDifficulty) => {
    switch (difficulty) {
      case QuestDifficulty.Easy:
        return 'text-green-500'
      case QuestDifficulty.Normal:
        return 'text-blue-500'
      case QuestDifficulty.Hard:
        return 'text-yellow-500'
      case QuestDifficulty.VeryHard:
        return 'text-orange-500'
      case QuestDifficulty.Extreme:
        return 'text-red-500'
      default:
        return 'text-white'
    }
  }
  
  // 获取任务难度对应的文字
  const getDifficultyText = (difficulty: QuestDifficulty) => {
    switch (difficulty) {
      case QuestDifficulty.Easy:
        return '简单'
      case QuestDifficulty.Normal:
        return '普通'
      case QuestDifficulty.Hard:
        return '困难'
      case QuestDifficulty.VeryHard:
        return '极难'
      case QuestDifficulty.Extreme:
        return '噩梦'
      default:
        return '未知'
    }
  }
  
  // 根据任务显示其奖励信息
  const renderQuestRewards = (quest: Quest) => {
    return (
      <div className="space-y-1 text-sm">
        <p>
          <span className="text-yellow-400">灵石: </span>
          {Math.round(quest.reward.spiritStones)}
        </p>
        <p>
          <span className="text-blue-400">经验: </span>
          {Math.round(quest.reward.experience)}
        </p>
        <p>
          <span className="text-purple-400">修为: </span>
          {Math.round(quest.reward.cultivation)}
        </p>
        {quest.reward.itemType && quest.reward.itemQuantity && (
          <p>
            <span className="text-green-400">物品: </span>
            {quest.reward.itemQuantity}个
            {quest.reward.itemType === 'equipment' ? '装备' : 
             quest.reward.itemType === 'consumable' ? '消耗品' : '材料'}
          </p>
        )}
      </div>
    )
  }
  
  // 渲染任务卡片
  const renderQuestCard = (quest: Quest, type: 'available' | 'active' | 'completed') => {
    return (
      <div 
        key={quest.id} 
        className="bg-gray-800 p-3 rounded-lg mb-3 relative"
      >
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold">{quest.title}</h3>
          <span 
            className={`px-2 py-0.5 text-xs rounded ${getDifficultyColor(quest.difficulty)}`}
          >
            {getDifficultyText(quest.difficulty)}
          </span>
        </div>
        
        <p className="text-sm text-gray-300 mt-1 mb-2">{quest.description}</p>
        
        {type === 'active' && (
          <div className="mb-3">
            <div className="w-full bg-gray-700 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full" 
                style={{ width: `${quest.progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-right mt-1 text-gray-400">
              {Math.floor(quest.progress)}%
            </p>
          </div>
        )}
        
        <div className="flex justify-between items-end">
          <div>
            {renderQuestRewards(quest)}
          </div>
          
          {type === 'available' && (
            <button
              onClick={() => acceptQuest(quest.id)}
              disabled={player.level < quest.requiredLevel || activeQuests.length >= 3}
              className={`px-3 py-1 rounded text-sm ${
                player.level < quest.requiredLevel
                  ? 'bg-gray-600 cursor-not-allowed'
                  : activeQuests.length >= 3
                  ? 'bg-red-800 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {player.level < quest.requiredLevel
                ? `需要等级 ${quest.requiredLevel}`
                : activeQuests.length >= 3
                ? '任务已满'
                : '接受任务'}
            </button>
          )}
          
          {type === 'active' && (
            <div className="space-x-2">
              <button
                onClick={() => abandonQuest(quest.id)}
                className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
              >
                放弃
              </button>
              
              {quest.progress >= 100 && (
                <button
                  onClick={() => completeQuest(quest.id)}
                  className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm"
                >
                  完成
                </button>
              )}
            </div>
          )}
          
          {type === 'completed' && (
            <span className="text-green-500 text-sm">已完成</span>
          )}
        </div>
        
        {type === 'available' && (
          <div className="absolute bottom-3 right-3 text-xs text-gray-400">
            预计用时: {Math.floor(quest.timeRequired)}秒
          </div>
        )}
      </div>
    )
  }
  
  return (
    <section className="bg-gray-800 p-4 rounded-lg">
      <h2 className="text-xl mb-4">任务</h2>
      
      <div className="mb-4 grid grid-cols-3 gap-2">
        <button
          onClick={() => setActiveTab('available')}
          className={`py-2 rounded-lg text-center ${
            activeTab === 'available'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          可接任务
        </button>
        <button
          onClick={() => setActiveTab('active')}
          className={`py-2 rounded-lg text-center ${
            activeTab === 'active'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          进行中 ({activeQuests.length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`py-2 rounded-lg text-center ${
            activeTab === 'completed'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          已完成 ({completedQuests.length})
        </button>
      </div>
      
      <div className="mt-4">
        {activeTab === 'available' && (
          <>
            {availableQuests.length > 0 ? (
              availableQuests.map(quest => renderQuestCard(quest, 'available'))
            ) : (
              <p className="text-center text-gray-400 py-6">
                暂无可接任务，请稍后再来
              </p>
            )}
          </>
        )}
        
        {activeTab === 'active' && (
          <>
            {activeQuests.length > 0 ? (
              activeQuests.map(quest => renderQuestCard(quest, 'active'))
            ) : (
              <p className="text-center text-gray-400 py-6">
                你当前没有进行中的任务
              </p>
            )}
          </>
        )}
        
        {activeTab === 'completed' && (
          <>
            {completedQuests.length > 0 ? (
              completedQuests.map(quest => renderQuestCard(quest, 'completed'))
            ) : (
              <p className="text-center text-gray-400 py-6">
                你还没有完成任何任务
              </p>
            )}
          </>
        )}
      </div>
    </section>
  )
}