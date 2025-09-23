import React, { useState } from 'react'
import { useBodyCultivationStore } from '../../store/bodyCultivationStore'
import { useGameStore } from '../../store/gameStore'
import { BodyCultivationRealm, BodyAttributes, BodyCultivationResource } from '../../types/bodyCultivation'

const BodyCultivationInterface: React.FC = () => {
  const {
    state,
    isAutoTraining,
    availableTechniques,
    startAutoTraining,
    stopAutoTraining,
    trainBody,
    trainAttribute,
    learnTechnique,
    activateTechnique,
    deactivateTechnique,
    practiceTechnique,
    attemptBreakthrough,
    canBreakthrough,
    getBreakthroughRequirements,
    getTotalAttributes,
    getLearnedTechniques,
    getActiveTechniques,
    getRealmName,
    getProgressToNextRealm,
    getCultivationEfficiency,
    getTrainingCost,
    getUnlockedAchievements,
    getResourceCount
  } = useBodyCultivationStore()
  
  const { resources } = useGameStore()
  
  const [activeTab, setActiveTab] = useState<'overview' | 'training' | 'techniques' | 'achievements'>('overview')

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  
  const totalAttributes = getTotalAttributes()
  const learnedTechniques = getLearnedTechniques()
  const activeTechniques = getActiveTechniques()
  const unlockedAchievements = getUnlockedAchievements()
  const progressToNext = getProgressToNextRealm()
  const efficiency = getCultivationEfficiency()
  
  // 通知系统
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }
  
  // 获取境界颜色
  const getRealmColor = (realm: BodyCultivationRealm) => {
    const colors = {
      [BodyCultivationRealm.MortalBody]: 'text-gray-400',
      [BodyCultivationRealm.IronBody]: 'text-gray-500',
      [BodyCultivationRealm.CopperBody]: 'text-orange-400',
      [BodyCultivationRealm.SteelBody]: 'text-gray-600',
      [BodyCultivationRealm.SilverBody]: 'text-gray-300',
      [BodyCultivationRealm.GoldBody]: 'text-yellow-400',
      [BodyCultivationRealm.DiamondBody]: 'text-blue-300',
      [BodyCultivationRealm.CrystalBody]: 'text-purple-300',
      [BodyCultivationRealm.JadeBody]: 'text-green-300',
      [BodyCultivationRealm.DragonBody]: 'text-red-400',
      [BodyCultivationRealm.PhoenixBody]: 'text-orange-300',
      [BodyCultivationRealm.ImmortalBody]: 'text-cyan-300',
      [BodyCultivationRealm.DivinBody]: 'text-white'
    }
    return colors[realm] || 'text-gray-400'
  }
  
  // 获取属性图标
  const getAttributeIcon = (attribute: keyof BodyAttributes) => {
    const icons = {
      strength: '💪',
      constitution: '🛡️',
      agility: '⚡',
      endurance: '🏃',
      recovery: '💚',
      toughness: '🗿'
    }
    return icons[attribute] || '📊'
  }
  
  // 获取资源图标
  const getResourceIcon = (resource: BodyCultivationResource) => {
    const icons = {
      [BodyCultivationResource.Minerals]: '⛰️',
      [BodyCultivationResource.BodyMedicines]: '💊',
      [BodyCultivationResource.StrengthOres]: '⛏️',
      [BodyCultivationResource.ConstitutionHerbs]: '🌿',
      [BodyCultivationResource.AgilityElixirs]: '⚗️',
      [BodyCultivationResource.EnduranceStones]: '💎',
      [BodyCultivationResource.BodyTempering]: '🔥',
      [BodyCultivationResource.BoneStrengthening]: '🦴',
      [BodyCultivationResource.BloodRefining]: '🩸'
    }
    return icons[resource] || '📦'
  }
  
  // 获取资源名称
  const getResourceName = (resource: BodyCultivationResource) => {
    const names = {
      [BodyCultivationResource.Minerals]: '矿物',
      [BodyCultivationResource.BodyMedicines]: '体修丹药',
      [BodyCultivationResource.StrengthOres]: '力量矿石',
      [BodyCultivationResource.ConstitutionHerbs]: '体质草药',
      [BodyCultivationResource.AgilityElixirs]: '敏捷灵液',
      [BodyCultivationResource.EnduranceStones]: '耐力宝石',
      [BodyCultivationResource.BodyTempering]: '炼体材料',
      [BodyCultivationResource.BoneStrengthening]: '强骨材料',
      [BodyCultivationResource.BloodRefining]: '炼血材料'
    }
    return names[resource] || '未知资源'
  }
  
  // 处理修炼
  const handleTrain = () => {
    if (getResourceCount(BodyCultivationResource.BodyTempering) < 1) {
      showNotification('炼体材料不足！', 'error')
      return
    }
    trainBody()
    showNotification('修炼完成！', 'success')
  }
  
  // 处理属性训练
  const handleAttributeTraining = (attribute: keyof BodyAttributes) => {
    const cost = getTrainingCost(attribute)
    
    // 检查资源是否足够
    for (const [resource, amount] of Object.entries(cost)) {
      if (getResourceCount(resource as BodyCultivationResource) < amount) {
        showNotification(`${getResourceName(resource as BodyCultivationResource)}不足！`, 'error')
        return
      }
    }
    
    trainAttribute(attribute)
    const attributeNames = {
      strength: '力量',
      constitution: '体质',
      agility: '敏捷',
      endurance: '耐力',
      recovery: '恢复',
      toughness: '坚韧'
    }
    showNotification(`${attributeNames[attribute]}训练完成！`, 'success')
  }
  
  // 处理功法学习
  const handleLearnTechnique = (techniqueId: string) => {
    const success = learnTechnique(techniqueId)
    if (success) {
      showNotification('功法学习成功！', 'success')
    } else {
      showNotification('学习失败，请检查条件和资源！', 'error')
    }
  }
  
  // 处理功法激活/取消激活
  const handleToggleTechnique = (techniqueId: string) => {
    const isActive = activeTechniques.some(t => t.id === techniqueId)
    
    if (isActive) {
      deactivateTechnique(techniqueId)
      showNotification('功法已取消激活', 'info')
    } else {
      const success = activateTechnique(techniqueId)
      if (success) {
        showNotification('功法激活成功！', 'success')
      } else {
        showNotification('激活失败，最多只能同时激活2个体修功法！', 'error')
      }
    }
  }
  
  // 处理境界突破
  const handleBreakthrough = () => {
    if (!canBreakthrough()) {
      showNotification('突破条件不满足！', 'error')
      return
    }
    
    const success = attemptBreakthrough()
    if (success) {
      showNotification('境界突破成功！', 'success')
    } else {
      showNotification('突破失败！', 'error')
    }
  }
  
  // 切换自动修炼
  const handleToggleAutoTraining = () => {
    if (isAutoTraining) {
      stopAutoTraining()
      showNotification('自动修炼已停止', 'info')
    } else {
      if (getResourceCount(BodyCultivationResource.BodyTempering) < 1) {
        showNotification('炼体材料不足，无法开始自动修炼！', 'error')
        return
      }
      startAutoTraining()
      showNotification('自动修炼已开始', 'success')
    }
  }
  
  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen">
      {/* 通知组件 */}
      {notification && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
          notification.type === 'success' ? 'bg-green-600' :
          notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`}>
          {notification.message}
        </div>
      )}
      
      {/* 标题和基本信息 */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-4 text-center">体修系统</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* 境界信息 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">当前境界</h3>
            <div className={`text-2xl font-bold ${getRealmColor(state.realm)}`}>
              {getRealmName()}
            </div>
            <div className="mt-2">
              <div className="text-sm text-gray-400">修炼进度</div>
              <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressToNext}%` }}
                ></div>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {state.experience} / {state.experienceToNext} ({progressToNext}%)
              </div>
            </div>
          </div>
          
          {/* 修炼效率 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">修炼效率</h3>
            <div className="text-2xl font-bold text-green-400">
              {(efficiency * 100).toFixed(0)}%
            </div>
            <div className="text-sm text-gray-400 mt-2">
              总经验: {state.totalExperience}
            </div>
          </div>
          
          {/* 自动修炼控制 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">自动修炼</h3>
            <button
              onClick={handleToggleAutoTraining}
              className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
                isAutoTraining 
                  ? 'bg-red-600 hover:bg-red-700 text-white' 
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isAutoTraining ? '停止修炼' : '开始修炼'}
            </button>
            <div className="text-xs text-gray-400 mt-2">
              消耗: 炼体材料 x1
            </div>
          </div>
        </div>
      </div>
      
      {/* 标签页导航 */}
      <div className="flex space-x-1 mb-6 bg-gray-800 p-1 rounded-lg">
        {[
          { id: 'overview', label: '总览', icon: '📊' },
          { id: 'training', label: '修炼', icon: '🏋️' },
          { id: 'techniques', label: '功法', icon: '📜' },
          { id: 'achievements', label: '成就', icon: '🏆' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'overview' | 'training' | 'techniques' | 'achievements')}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* 标签页内容 */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 四大属性 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">四大属性</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(totalAttributes).map(([attr, value]) => (
                <div key={attr} className="bg-gray-700 p-4 rounded-lg text-center">
                  <div className="text-2xl mb-2">{getAttributeIcon(attr as keyof BodyAttributes)}</div>
                  <div className="text-sm text-gray-400 mb-1">
                    {attr === 'strength' ? '力量' : 
                     attr === 'constitution' ? '体质' : 
                     attr === 'agility' ? '敏捷' : 
                     attr === 'endurance' ? '耐力' :
                     attr === 'recovery' ? '恢复' : '坚韧'}
                  </div>
                  <div className="text-xl font-bold text-blue-400">{value}</div>
                  <div className="text-xs text-gray-500">
                    基础: {state.attributes[attr as keyof BodyAttributes]}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* 资源状态 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">修炼资源</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(resources).map(([resource, amount]) => (
                <div key={resource} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="text-xl mr-2">
                        {getResourceIcon(resource as BodyCultivationResource)}
                      </span>
                      <span className="text-sm">
                        {getResourceName(resource as BodyCultivationResource)}
                      </span>
                    </div>
                    <span className="text-lg font-bold text-green-400">{amount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* 激活的功法 */}
          {activeTechniques.length > 0 && (
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-xl font-semibold mb-4">激活功法</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeTechniques.map(technique => (
                  <div key={technique.id} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{technique.name}</h4>
                      <span className="text-xs bg-green-600 px-2 py-1 rounded">激活中</span>
                    </div>
                    <p className="text-sm text-gray-400 mb-2">{technique.description}</p>
                    {technique.attributeBonus && (
                      <div className="text-xs text-green-400">
                        属性加成: {Object.entries(technique.attributeBonus)
                          .filter(([, value]) => value > 0)
                          .map(([attr, value]) => `${attr === 'strength' ? '力量' : 
                                                    attr === 'constitution' ? '体质' : 
                                                    attr === 'agility' ? '敏捷' : '耐力'} +${value}`)
                          .join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'training' && (
        <div className="space-y-6">
          {/* 基础修炼 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">基础修炼</h3>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-gray-400">消耗炼体材料进行基础修炼，提升境界经验</p>
                <p className="text-sm text-gray-500">当前效率: {(efficiency * 100).toFixed(0)}%</p>
              </div>
              <button
                onClick={handleTrain}
                disabled={getResourceCount(BodyCultivationResource.BodyTempering) < 1}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
              >
                修炼 (消耗炼体材料 x1)
              </button>
            </div>
          </div>
          
          {/* 属性专项训练 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">属性专项训练</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(state.attributes).map(([attr, value]) => {
                const cost = getTrainingCost(attr as keyof BodyAttributes)
                const canAfford = Object.entries(cost).every(([resource, amount]) => 
                  getResourceCount(resource as BodyCultivationResource) >= amount
                )
                
                return (
                  <div key={attr} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <span className="text-xl mr-2">{getAttributeIcon(attr as keyof BodyAttributes)}</span>
                        <div>
                          <h4 className="font-semibold">
                            {attr === 'strength' ? '力量训练' : 
                             attr === 'constitution' ? '体质训练' : 
                             attr === 'agility' ? '敏捷训练' : '耐力训练'}
                          </h4>
                          <p className="text-sm text-gray-400">当前: {value}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleAttributeTraining(attr as keyof BodyAttributes)}
                        disabled={!canAfford}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded font-semibold transition-colors"
                      >
                        训练
                      </button>
                    </div>
                    <div className="text-xs text-gray-400">
                      消耗: {Object.entries(cost).map(([resource, amount]) => 
                        `${getResourceName(resource as BodyCultivationResource)} x${amount}`
                      ).join(', ')}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          
          {/* 境界突破 */}
          {canBreakthrough() && (
            <div className="bg-gray-800 p-6 rounded-lg border-2 border-yellow-500">
              <h3 className="text-xl font-semibold mb-4 text-yellow-400">境界突破</h3>
              <p className="text-gray-400 mb-4">恭喜！您已满足突破条件，可以尝试突破到下一境界。</p>
              <div className="mb-4">
                <h4 className="font-semibold mb-2">突破需求:</h4>
                <div className="text-sm text-gray-400">
                  {(() => {
                    const requirements = getBreakthroughRequirements()
                    return (
                      <div className="space-y-1">
                        <div>经验: {requirements.experienceRequired}</div>
                        <div>资源: {Object.entries(requirements.resourcesRequired).map(([resource, amount]) => 
                          `${getResourceName(resource as BodyCultivationResource)} x${amount}`
                        ).join(', ')}</div>
                        <div>属性: {Object.entries(requirements.attributeRequirements).map(([attr, required]) => 
                          `${attr === 'strength' ? '力量' : 
                           attr === 'constitution' ? '体质' : 
                           attr === 'agility' ? '敏捷' : '耐力'} ≥${required}`
                        ).join(', ')}</div>
                      </div>
                    )
                  })()
                  }
                </div>
              </div>
              <button
                onClick={handleBreakthrough}
                className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 rounded-lg font-semibold transition-colors"
              >
                尝试突破
              </button>
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'techniques' && (
        <div className="space-y-6">
          {/* 已学功法 */}
          {learnedTechniques.length > 0 && (
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-xl font-semibold mb-4">已学功法</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {learnedTechniques.map(technique => {
                  const isActive = activeTechniques.some(t => t.id === technique.id)
                  return (
                    <div key={technique.id} className="bg-gray-700 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{technique.name}</h4>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleToggleTechnique(technique.id)}
                            className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
                              isActive 
                                ? 'bg-red-600 hover:bg-red-700 text-white' 
                                : 'bg-green-600 hover:bg-green-700 text-white'
                            }`}
                          >
                            {isActive ? '取消激活' : '激活'}
                          </button>
                          <button
                            onClick={() => practiceTechnique(technique.id)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm font-semibold transition-colors"
                          >
                            修炼
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{technique.description}</p>
                      {technique.attributeBonus && (
                        <div className="text-xs text-green-400 mb-2">
                          属性加成: {Object.entries(technique.attributeBonus)
                            .filter(([, value]) => value > 0)
                            .map(([attr, value]) => `${attr === 'strength' ? '力量' : 
                                                      attr === 'constitution' ? '体质' : 
                                                      attr === 'agility' ? '敏捷' : '耐力'} +${value}`)
                            .join(', ')}
                        </div>
                      )}
                      {isActive && (
                        <span className="inline-block text-xs bg-green-600 px-2 py-1 rounded">激活中</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          
          {/* 可学功法 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">可学功法</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableTechniques
                .filter(technique => !learnedTechniques.some(learned => learned.id === technique.id))
                .map(technique => {
                  const canLearn = state.realm >= technique.requiredRealm &&
                    Object.entries(technique.requiredResources).every(([resource, amount]) =>
                      getResourceCount(resource as BodyCultivationResource) >= (amount as number)
                    )
                  
                  return (
                    <div key={technique.id} className="bg-gray-700 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{technique.name}</h4>
                        <button
                          onClick={() => handleLearnTechnique(technique.id)}
                          disabled={!canLearn}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded font-semibold transition-colors"
                        >
                          学习
                        </button>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{technique.description}</p>
                      <div className="text-xs text-gray-500 mb-2">
                        需求境界: {technique.requiredRealm >= state.realm ? 
                          <span className="text-red-400">境界不足</span> : 
                          <span className="text-green-400">✓</span>
                        }
                      </div>
                      <div className="text-xs text-gray-500">
                        消耗: {Object.entries(technique.requiredResources).map(([resource, amount]) => {
                          const hasEnough = getResourceCount(resource as BodyCultivationResource) >= (amount as number)
                          return (
                            <span key={resource} className={hasEnough ? 'text-green-400' : 'text-red-400'}>
                              {getResourceName(resource as BodyCultivationResource)} x{amount}
                            </span>
                          )
                        }).reduce((prev, curr, index) => index === 0 ? [curr] : [...prev, ', ', curr], [] as React.ReactNode[])}
                      </div>
                      {technique.attributeBonus && (
                        <div className="text-xs text-blue-400 mt-2">
                          属性加成: {Object.entries(technique.attributeBonus)
                            .filter(([, value]) => value > 0)
                            .map(([attr, value]) => `${attr === 'strength' ? '力量' : 
                                                      attr === 'constitution' ? '体质' : 
                                                      attr === 'agility' ? '敏捷' : '耐力'} +${value}`)
                            .join(', ')}
                        </div>
                      )}
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">体修成就</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unlockedAchievements.map(achievement => (
                <div key={achievement.id} className="bg-gray-700 p-4 rounded-lg border-l-4 border-yellow-500">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-yellow-400">{achievement.name}</h4>
                    <span className="text-2xl">🏆</span>
                  </div>
                  <p className="text-sm text-gray-400 mb-2">{achievement.description}</p>
                  <div className="text-xs text-green-400">
                    奖励: {Object.entries(achievement.reward).map(([type, value]) => 
                       `${type}: +${value}`
                     ).join(', ')}
                  </div>
                </div>
              ))}
            </div>
            
            {unlockedAchievements.length === 0 && (
              <div className="text-center text-gray-400 py-8">
                <span className="text-4xl mb-4 block">🏆</span>
                <p>暂无已解锁的成就</p>
                <p className="text-sm mt-2">通过修炼和突破来解锁更多成就！</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default BodyCultivationInterface