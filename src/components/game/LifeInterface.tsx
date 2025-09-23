import React, { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { LifeRecoveryMethod, LifeSkillType } from '../../types/life'

const LifeInterface: React.FC = () => {
  const {
    player,
    resources,
    isAutoLifeRecovering,
    availableLifeSkills,
    availableHealingItems,
    startAutoLifeRecovery,
    stopAutoLifeRecovery,
    naturalLifeRecovery,
    useHealingItem: executeHealingItem,
    takeDamage,
    increaseMaxLife,
    learnLifeSkill,
    activateLifeSkill,
    deactivateLifeSkill,
    practiceLifeSkill,
    getPlayerLifeSkills,
    getActiveLifeSkills,
    getLifeRecoveryBonus
  } = useGameStore()

  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'healing' | 'training'>('overview')

  const playerLifeSkills = getPlayerLifeSkills()
  const activeLifeSkills = getActiveLifeSkills()
  const lifeRecoveryBonus = getLifeRecoveryBonus()

  // 生命值百分比
  const hpPercentage = (player.hp / player.maxHp) * 100

  // 获取生命值颜色
  const getHpColor = () => {
    if (hpPercentage >= 80) return 'text-green-400'
    if (hpPercentage >= 50) return 'text-yellow-400'
    if (hpPercentage >= 20) return 'text-orange-400'
    return 'text-red-400'
  }

  // 获取生命值背景颜色
  const getHpBgColor = () => {
    if (hpPercentage >= 80) return 'bg-green-500'
    if (hpPercentage >= 50) return 'bg-yellow-500'
    if (hpPercentage >= 20) return 'bg-orange-500'
    return 'bg-red-500'
  }

  // 获取技能类型图标
  const getSkillTypeIcon = (type: LifeSkillType) => {
    switch (type) {
      case LifeSkillType.Recovery:
        return '🌿'
      case LifeSkillType.Vitality:
        return '💪'
      case LifeSkillType.Regeneration:
        return '🔄'
      case LifeSkillType.Longevity:
        return '🛡️'
      default:
        return '❤️'
    }
  }

  // 获取恢复方式图标
  const getRecoveryMethodIcon = (method: LifeRecoveryMethod) => {
    switch (method) {
      case LifeRecoveryMethod.Natural:
        return '🌱'
      case LifeRecoveryMethod.Meditation:
        return '🧘'
      case LifeRecoveryMethod.Medicine:
        return '💊'
      case LifeRecoveryMethod.Technique:
        return '🧘'
      default:
        return '❤️'
    }
  }

  return (
    <div className="p-6 bg-gradient-to-br from-red-50 to-pink-50 min-h-screen">
      {/* 标题 */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-red-800 mb-2">❤️ 生命系统 ❤️</h1>
        <p className="text-red-600">掌控生命之力，延续修仙之路</p>
      </div>

      {/* 生命值总览 */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-red-700">💖 生命状态</h2>
          <div className="flex gap-2">
            <button
              onClick={isAutoLifeRecovering ? stopAutoLifeRecovery : startAutoLifeRecovery}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isAutoLifeRecovering
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-green-500 text-white hover:bg-green-600'
              }`}
            >
              {isAutoLifeRecovering ? '⏸️ 停止自动恢复' : '▶️ 开启自动恢复'}
            </button>
            <button
              onClick={naturalLifeRecovery}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              🌿 自然恢复
            </button>
          </div>
        </div>

        {/* 生命值条 */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-lg font-medium text-gray-700">生命值</span>
            <span className={`text-lg font-bold ${getHpColor()}`}>
              {player.hp} / {player.maxHp}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className={`h-4 rounded-full transition-all duration-300 ${getHpBgColor()}`}
              style={{ width: `${hpPercentage}%` }}
            ></div>
          </div>
          <div className="text-center mt-1">
            <span className={`text-sm font-medium ${getHpColor()}`}>
              {hpPercentage.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* 生命加成信息 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-sm text-green-600 mb-1">恢复速率加成</div>
            <div className="text-lg font-bold text-green-700">
              +{((lifeRecoveryBonus.recoveryRate - 1) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-red-50 p-3 rounded-lg">
            <div className="text-sm text-red-600 mb-1">最大生命加成</div>
            <div className="text-lg font-bold text-red-700">
              +{lifeRecoveryBonus.maxLifeBonus}
            </div>
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="flex bg-white rounded-xl shadow-lg mb-6 overflow-hidden">
        {[
          { id: 'overview', name: '📊 总览', icon: '📊' },
          { id: 'skills', name: '🎯 生命技能', icon: '🎯' },
          { id: 'healing', name: '💊 治疗物品', icon: '💊' },
          { id: 'training', name: '🏃 生命训练', icon: '🏃' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'overview' | 'skills' | 'training')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-red-500 text-white'
                : 'text-red-600 hover:bg-red-50'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* 标签页内容 */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        {activeTab === 'overview' && (
          <div>
            <h3 className="text-xl font-bold text-red-700 mb-4">📊 生命系统总览</h3>
            
            {/* 当前状态 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gradient-to-r from-red-50 to-pink-50 p-4 rounded-lg">
                <h4 className="font-bold text-red-700 mb-3">💖 当前状态</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>当前生命值:</span>
                    <span className={`font-bold ${getHpColor()}`}>{player.hp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>最大生命值:</span>
                    <span className="font-bold text-red-600">{player.maxHp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>生命百分比:</span>
                    <span className={`font-bold ${getHpColor()}`}>{hpPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>自动恢复:</span>
                    <span className={`font-bold ${isAutoLifeRecovering ? 'text-green-600' : 'text-gray-500'}`}>
                      {isAutoLifeRecovering ? '✅ 开启' : '❌ 关闭'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
                <h4 className="font-bold text-green-700 mb-3">🌿 恢复加成</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>恢复速率:</span>
                    <span className="font-bold text-green-600">
                      {(lifeRecoveryBonus.recoveryRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>最大生命加成:</span>
                    <span className="font-bold text-green-600">+{lifeRecoveryBonus.maxLifeBonus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>激活技能数:</span>
                    <span className="font-bold text-blue-600">{activeLifeSkills.length}/3</span>
                  </div>
                  <div className="flex justify-between">
                    <span>已学技能数:</span>
                    <span className="font-bold text-purple-600">{playerLifeSkills.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 三修平衡机制 */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg">
              <h4 className="font-bold text-purple-700 mb-3">⚖️ 三修平衡机制</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl mb-2">💪</div>
                  <div className="font-bold text-orange-600">体修助力</div>
                  <div className="text-sm text-gray-600">体质影响生命恢复速度</div>
                  <div className="text-sm text-orange-500">每点体质 +1% 恢复</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl mb-2">⚡</div>
                  <div className="font-bold text-blue-600">内力反哺</div>
                  <div className="text-sm text-gray-600">内力等级提升恢复效率</div>
                  <div className="text-sm text-blue-500">每级 +2% 恢复</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl mb-2">🌟</div>
                  <div className="font-bold text-green-600">气修协调</div>
                  <div className="text-sm text-gray-600">修为境界影响生命上限</div>
                  <div className="text-sm text-green-500">境界越高生命越强</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div>
            <h3 className="text-xl font-bold text-red-700 mb-4">🎯 生命技能</h3>
            
            {/* 已学技能 */}
            <div className="mb-6">
              <h4 className="font-bold text-gray-700 mb-3">已学技能 ({playerLifeSkills.length})</h4>
              {playerLifeSkills.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {playerLifeSkills.map((skill) => {
                    const isActive = activeLifeSkills.some(s => s.id === skill.id)
                    return (
                      <div key={skill.id} className={`p-4 rounded-lg border-2 ${
                        isActive ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getSkillTypeIcon(skill.type)}</span>
                            <span className="font-bold">{skill.name}</span>
                            <span className="text-sm bg-blue-100 text-blue-600 px-2 py-1 rounded">
                              Lv.{skill.level}
                            </span>
                          </div>
                          <button
                            onClick={() => isActive ? deactivateLifeSkill(skill.id) : activateLifeSkill(skill.id)}
                            className={`px-3 py-1 rounded text-sm font-medium ${
                              isActive
                                ? 'bg-red-500 text-white hover:bg-red-600'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                          >
                            {isActive ? '停用' : '激活'}
                          </button>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{skill.description}</p>
                        <div className="flex justify-between items-center">
                          <div className="text-sm">
                            <span className="text-gray-500">经验: </span>
                            <span className="font-medium">{skill.experience}/{skill.level * 50}</span>
                          </div>
                          <button
                            onClick={() => practiceLifeSkill(skill.id)}
                            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                            disabled={resources.healingHerbs < 1}
                          >
                            修炼 (消耗1草药)
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📚</div>
                  <p>还未学习任何生命技能</p>
                </div>
              )}
            </div>

            {/* 可学技能 */}
            <div>
              <h4 className="font-bold text-gray-700 mb-3">可学技能</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableLifeSkills
                  .filter(skill => !playerLifeSkills.some(learned => learned.id === skill.id))
                  .map((skill) => (
                    <div key={skill.id} className="p-4 border-2 border-gray-200 rounded-lg bg-white">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">{getSkillTypeIcon(skill.type)}</span>
                        <span className="font-bold">{skill.name}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{skill.description}</p>
                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-500">
                          需求: 修为{skill.requirements.cultivation} | 消耗: {skill.cost.healingHerbs}草药
                        </div>
                        <button
                          onClick={() => learnLifeSkill(skill.id)}
                          className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600"
                          disabled={player.cultivation < skill.requirements.cultivation || resources.healingHerbs < skill.cost.healingHerbs}
                        >
                          学习
                        </button>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}

        {activeTab === 'healing' && (
          <div>
            <h3 className="text-xl font-bold text-red-700 mb-4">💊 治疗物品</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableHealingItems.map((item) => {
                const canUse = resources.healingHerbs >= item.cost.herbs && player.hp < player.maxHp
                return (
                  <div key={item.id} className="p-4 border-2 border-gray-200 rounded-lg bg-white">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">{getRecoveryMethodIcon(item.method)}</span>
                      <span className="font-bold">{item.name}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                    <div className="space-y-2 mb-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">治疗量:</span>
                        <span className="font-medium text-green-600">+{item.healAmount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">消耗:</span>
                        <span className="font-medium text-red-600">{item.cost.herbs} 草药</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">冷却:</span>
                        <span className="font-medium text-blue-600">{item.cooldown}秒</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (canUse) {
                          executeHealingItem(item.id)
                        }
                      }}
                      className={`w-full py-2 rounded font-medium ${
                        canUse
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      disabled={!canUse}
                    >
                      {player.hp >= player.maxHp ? '生命已满' : canUse ? '使用' : '资源不足'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'training' && (
          <div>
            <h3 className="text-xl font-bold text-red-700 mb-4">🏃 生命训练</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 测试功能 */}
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-bold text-yellow-700 mb-3">⚠️ 测试功能</h4>
                <div className="space-y-3">
                  <button
                    onClick={() => takeDamage(20)}
                    className="w-full py-2 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    🗡️ 受到伤害 (-20)
                  </button>
                  <button
                    onClick={() => increaseMaxLife(10)}
                    className="w-full py-2 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    💪 提升生命上限 (+10)
                  </button>
                  <button
                    onClick={naturalLifeRecovery}
                    className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    🌿 立即恢复
                  </button>
                </div>
              </div>

              {/* 训练说明 */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-bold text-blue-700 mb-3">📖 训练说明</h4>
                <div className="space-y-2 text-sm">
                  <p>• 生命技能可以通过修炼提升等级</p>
                  <p>• 体修的体质属性影响生命恢复速度</p>
                  <p>• 内力等级提供生命恢复加成</p>
                  <p>• 自动恢复每3秒触发一次</p>
                  <p>• 治疗物品有冷却时间限制</p>
                  <p>• 最多同时激活3个生命技能</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LifeInterface