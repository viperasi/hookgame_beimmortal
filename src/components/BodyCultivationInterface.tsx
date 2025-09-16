import React, { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { BodyCultivationRealm } from '../types/bodyCultivation'
import AchievementInterface from './AchievementInterface'
import BalanceInterface from './BalanceInterface'

const BodyCultivationInterface: React.FC = () => {
  const {
    player,
    resources,
    isAutoBodyCultivating,
    startAutoBodyCultivation,
    stopAutoBodyCultivation,
    bodyCultivate,
    trainBodyAttribute,
    learnBodyTechnique,
    activateBodyTechnique,
    deactivateBodyTechnique,
    practiceBodyTechnique,
    attemptBodyBreakthrough,
    getPlayerBodyTechniques,
    getActiveBodyTechniques,
    getBodyAttributeBonus,
    availableBodyTechniques
  } = useGameStore()

  const [activeTab, setActiveTab] = useState<'cultivation' | 'techniques' | 'training' | 'achievements' | 'balance'>('cultivation')

  const bodyState = player.bodyCultivation
  const playerBodyTechniques = getPlayerBodyTechniques()
  const activeBodyTechniques = getActiveBodyTechniques()
  const attributeBonus = getBodyAttributeBonus()

  const getRealmName = (realm: number): string => {
    const realmNames = [
      '凡体', '铜皮', '铁骨', '银血', '金髓',
      '玉体', '琉璃身', '不坏体', '圣体', '神体'
    ]
    return realmNames[realm] || `第${realm + 1}重境界`
  }

  const getExpProgress = (): number => {
    const expNeeded = bodyState.realm * 100 + 50
    return Math.min((bodyState.experience / expNeeded) * 100, 100)
  }

  const canBreakthrough = (): boolean => {
    const expNeeded = bodyState.realm * 100 + 50
    const cost = bodyState.realm * 50 + 100
    return bodyState.experience >= expNeeded && resources.spiritStones >= cost
  }

  const handleBreakthrough = () => {
    const success = attemptBodyBreakthrough()
    if (success) {
      alert('突破成功！肉身境界提升！')
    } else {
      alert('突破失败，请继续修炼...')
    }
  }

  return (
    <div className="p-6 bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-3">
            体修系统
          </h1>
          <p className="text-lg text-amber-700 font-medium">锤炼肉身，铸就不朽之躯</p>
          <div className="w-24 h-1 bg-gradient-to-r from-amber-400 to-orange-500 mx-auto mt-3 rounded-full"></div>
        </div>
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm text-amber-600">
            灵石: {resources.spiritStones}
          </div>
        </div>

        {/* 标签页导航 */}
        <div className="flex flex-wrap gap-3 mb-8 bg-white/70 p-3 rounded-2xl backdrop-blur-md shadow-lg border border-white/20">
          <button
            onClick={() => setActiveTab('cultivation')}
            className={`flex-1 py-3 px-6 rounded-xl transition-all duration-300 font-semibold transform hover:scale-105 ${
              activeTab === 'cultivation'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xl shadow-amber-200'
                : 'text-amber-700 hover:bg-amber-100 hover:shadow-md'
            }`}
          >
            🧘 境界修炼
          </button>
          <button
            onClick={() => setActiveTab('techniques')}
            className={`flex-1 py-3 px-6 rounded-xl transition-all duration-300 font-semibold transform hover:scale-105 ${
              activeTab === 'techniques'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xl shadow-amber-200'
                : 'text-amber-700 hover:bg-amber-100 hover:shadow-md'
            }`}
          >
            📜 体修功法
          </button>
          <button
            onClick={() => setActiveTab('training')}
            className={`flex-1 py-3 px-6 rounded-xl transition-all duration-300 font-semibold transform hover:scale-105 ${
              activeTab === 'training'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xl shadow-amber-200'
                : 'text-amber-700 hover:bg-amber-100 hover:shadow-md'
            }`}
          >
            🏋️ 属性训练
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 py-3 px-6 rounded-xl transition-all duration-300 font-semibold transform hover:scale-105 ${
              activeTab === 'achievements'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xl shadow-purple-200'
                : 'text-purple-700 hover:bg-purple-100 hover:shadow-md'
            }`}
          >
            🏆 成就系统
          </button>
          <button
            onClick={() => setActiveTab('balance')}
            className={`flex-1 py-3 px-6 rounded-xl transition-all duration-300 font-semibold transform hover:scale-105 ${
              activeTab === 'balance'
                ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-xl shadow-indigo-200'
                : 'text-indigo-700 hover:bg-indigo-100 hover:shadow-md'
            }`}
          >
            ⚖️ 平衡机制
          </button>
        </div>

        {/* 境界修炼标签页 */}
        {activeTab === 'cultivation' && (
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/30">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 当前境界信息 */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl border border-amber-200 shadow-lg">
                <h3 className="text-2xl font-bold text-amber-800 mb-6 flex items-center">
                  💪 当前境界
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
                    <span className="text-amber-700 font-medium">境界：</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                      {getRealmName(bodyState.realm)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
                    <span className="text-amber-700 font-medium">重数：</span>
                    <span className="text-xl font-semibold text-amber-800">第{bodyState.realm + 1}重</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
                    <span className="text-amber-700 font-medium">经验：</span>
                    <span className="text-lg font-medium text-amber-800">
                      {bodyState.experience} / {bodyState.realm * 100 + 50}
                    </span>
                  </div>
                  <div className="w-full bg-amber-200 rounded-full h-4 shadow-inner">
                    <div 
                      className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 h-4 rounded-full transition-all duration-700 shadow-sm"
                      style={{ width: `${getExpProgress()}%` }}
                    ></div>
                  </div>
                  <div className="text-center text-sm text-amber-600 font-medium">
                    {Math.round(getExpProgress())}% 完成
                  </div>
                </div>
              </div>

              {/* 修炼控制 */}
              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-8 rounded-2xl border border-orange-200 shadow-lg">
                <h3 className="text-2xl font-bold text-orange-800 mb-6 flex items-center">
                  ⚡ 修炼控制
                </h3>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <button
                      onClick={bodyCultivate}
                      className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold"
                    >
                      🧘 修炼一次
                    </button>
                    <button
                      onClick={isAutoBodyCultivating ? stopAutoBodyCultivation : startAutoBodyCultivation}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                        isAutoBodyCultivating
                          ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-red-200'
                          : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-green-200'
                      }`}
                    >
                      {isAutoBodyCultivating ? '⏹️ 停止自动修炼' : '▶️ 开始自动修炼'}
                    </button>
                  </div>
                  
                  <button
                    onClick={handleBreakthrough}
                    disabled={!canBreakthrough()}
                    className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl ${
                      canBreakthrough()
                        ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700 shadow-purple-200'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-gray-200'
                    }`}
                  >
                    ⚡ 尝试突破 (消耗 {bodyState.realm * 10 + 20} 体修丹 + {bodyState.realm * 5 + 10} 炼体材料)
                  </button>
                  
                  {!canBreakthrough() && (
                    <div className="text-center text-sm text-orange-600 bg-orange-100 p-3 rounded-lg">
                      💡 需要达到 {bodyState.realm * 100 + 50} 经验和足够的资源才能突破
                    </div>
                  )}
                </div>
              </div>
          </div>

          {/* 激活的体修功法 */}
          {activeBodyTechniques.length > 0 && (
            <div className="bg-white p-4 rounded-lg border border-amber-200">
              <h3 className="text-lg font-semibold text-amber-800 mb-3">激活的体修功法</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeBodyTechniques.map((technique) => (
                  <div key={technique.id} className="bg-amber-50 p-3 rounded border">
                    <div className="font-medium text-amber-800">{technique.name}</div>
                    <div className="text-sm text-amber-600 mt-1">{technique.description}</div>
                    <div className="text-xs text-amber-500 mt-2">
                      修炼加成: +{Math.round((technique.cultivationBoost - 1) * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 体修功法标签页 */}
      {activeTab === 'techniques' && (
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/30">
          <div className="space-y-8">
            {/* 已学功法 */}
            {playerBodyTechniques.length > 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-8 rounded-2xl border border-purple-200 shadow-lg">
                <h3 className="text-2xl font-bold text-purple-800 mb-6 flex items-center">
                  📜 已学功法
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {playerBodyTechniques.map((technique) => {
                    const isActive = activeBodyTechniques.some(t => t.id === technique.id)
                    return (
                      <div key={technique.id} className="bg-white/70 backdrop-blur-sm border border-purple-200 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                        <div className="flex justify-between items-start mb-4">
                          <div className="text-xl font-bold text-purple-800">{technique.name}</div>
                          <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                            isActive ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-gray-100 text-gray-600 border border-gray-300'
                          }`}>
                            {isActive ? '✅ 已激活' : '⭕ 未激活'}
                          </span>
                        </div>
                        <div className="text-sm text-purple-600 mb-4 bg-purple-50 p-3 rounded-lg">{technique.description}</div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => practiceBodyTechnique(technique.id)}
                            disabled={resources.bodyTempering < 3}
                            className={`flex-1 py-2 px-4 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                              resources.bodyTempering >= 3
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-200'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            练习 (3炼体材料)
                          </button>
                          {isActive ? (
                            <button
                              onClick={() => deactivateBodyTechnique(technique.id)}
                              className="flex-1 py-2 px-4 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200"
                            >
                              取消激活
                            </button>
                          ) : (
                            <button
                              onClick={() => activateBodyTechnique(technique.id)}
                              disabled={activeBodyTechniques.length >= 2}
                              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                                activeBodyTechniques.length < 2
                                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-lg shadow-green-200'
                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              }`}
                            >
                              激活功法
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 可学功法 */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl border border-amber-200 shadow-lg">
              <h3 className="text-2xl font-bold text-amber-800 mb-6 flex items-center">
                📚 可学功法
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {availableBodyTechniques
                  .filter(technique => !bodyState.learnedTechniques.includes(technique.id))
                  .map((technique) => {
                    const canLearn = bodyState.realm >= technique.requiredRealm && 
                                     resources.bodyMedicines >= technique.cost
                    return (
                      <div key={technique.id} className="bg-white/70 backdrop-blur-sm border border-amber-200 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                        <div className="text-xl font-bold text-amber-800 mb-3">{technique.name}</div>
                        <div className="text-sm text-amber-600 mb-4 bg-amber-50 p-3 rounded-lg">{technique.description}</div>
                        <div className="text-sm text-amber-500 mb-4 p-3 bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg border border-amber-200">
                          <div className="flex items-center mb-2">
                            <span className="text-lg mr-2">🎯</span>
                            需求境界: {getRealmName(technique.requiredRealm)}
                          </div>
                          <div className="flex items-center">
                            <span className="text-lg mr-2">💊</span>
                            消耗: {technique.cost} 体修丹
                          </div>
                        </div>
                        <button
                          onClick={() => learnBodyTechnique(technique.id)}
                          disabled={!canLearn}
                          className={`w-full py-3 px-6 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                            canLearn
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-200'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {canLearn ? '学习功法' : '条件不足'}
                        </button>
                      </div>
                    )
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 属性训练标签页 */}
      {activeTab === 'training' && (
        <div className="space-y-6">
          {/* 当前属性 */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl border border-blue-200 shadow-lg">
            <h3 className="text-2xl font-bold text-blue-800 mb-6 flex items-center">
              💪 肉身属性
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-gradient-to-br from-red-100 to-red-200 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl mb-3">💪</div>
                <div className="text-lg font-bold text-red-700 bg-white/60 px-4 py-2 rounded-full mb-3">力量</div>
                <div className="text-4xl font-bold text-red-600 mb-4">
                  {bodyState.attributes.strength}
                  {attributeBonus.strength > 0 && (
                    <span className="text-green-600"> (+{attributeBonus.strength})</span>
                  )}
                </div>
                <button
                  onClick={() => trainBodyAttribute('strength')}
                  disabled={resources.strengthOres < 5 || resources.bodyTempering < 2}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    resources.strengthOres >= 5 && resources.bodyTempering >= 2
                      ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  训练 (5力量矿+2炼体材料)
                </button>
              </div>
              
              <div className="text-center p-6 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl mb-3">🛡️</div>
                <div className="text-lg font-bold text-blue-700 bg-white/60 px-4 py-2 rounded-full mb-3">体质</div>
                <div className="text-4xl font-bold text-blue-600 mb-4">
                  {bodyState.attributes.constitution}
                  {attributeBonus.constitution > 0 && (
                    <span className="text-green-600"> (+{attributeBonus.constitution})</span>
                  )}
                </div>
                <button
                  onClick={() => trainBodyAttribute('constitution')}
                  disabled={resources.constitutionHerbs < 5 || resources.bodyTempering < 2}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    resources.constitutionHerbs >= 5 && resources.bodyTempering >= 2
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  训练 (5体质草+2炼体材料)
                </button>
              </div>
              
              <div className="text-center p-6 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl mb-3">⚡</div>
                <div className="text-lg font-bold text-yellow-700 bg-white/60 px-4 py-2 rounded-full mb-3">敏捷</div>
                <div className="text-4xl font-bold text-yellow-600 mb-4">
                  {bodyState.attributes.agility}
                  {attributeBonus.agility > 0 && (
                    <span className="text-green-600"> (+{attributeBonus.agility})</span>
                  )}
                </div>
                <button
                  onClick={() => trainBodyAttribute('agility')}
                  disabled={resources.agilityElixirs < 5 || resources.bodyTempering < 2}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    resources.agilityElixirs >= 5 && resources.bodyTempering >= 2
                      ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700 shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  训练 (5敏捷药+2炼体材料)
                </button>
              </div>
              
              <div className="text-center p-6 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300">
                <div className="text-4xl mb-3">🏃</div>
                <div className="text-lg font-bold text-green-700 bg-white/60 px-4 py-2 rounded-full mb-3">耐力</div>
                <div className="text-4xl font-bold text-green-600 mb-4">
                  {bodyState.attributes.endurance}
                  {attributeBonus.endurance > 0 && (
                    <span className="text-green-600"> (+{attributeBonus.endurance})</span>
                  )}
                </div>
                <button
                  onClick={() => trainBodyAttribute('endurance')}
                  disabled={resources.enduranceStones < 5 || resources.bodyTempering < 2}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    resources.enduranceStones >= 5 && resources.bodyTempering >= 2
                      ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  训练 (5耐力石+2炼体材料)
                </button>
              </div>
            </div>
          </div>

          {/* 训练说明 */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl border border-amber-200 shadow-lg">
            <h4 className="text-2xl font-bold text-amber-800 mb-6 flex items-center">
              <span className="text-3xl mr-4">📚</span>
              训练说明
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-amber-700">
              <div className="flex items-start p-4 bg-white/60 rounded-xl shadow-md">
                <span className="text-2xl mr-4 mt-1">💪</span>
                <div>
                  <div className="font-semibold mb-1">力量训练</div>
                  <div>影响物理攻击力和负重能力，训练需消耗力量矿和炼体材料</div>
                </div>
              </div>
              <div className="flex items-start p-4 bg-white/60 rounded-xl shadow-md">
                <span className="text-2xl mr-4 mt-1">🛡️</span>
                <div>
                  <div className="font-semibold mb-1">体质训练</div>
                  <div>影响生命值和抗性，训练需消耗体质草和炼体材料</div>
                </div>
              </div>
              <div className="flex items-start p-4 bg-white/60 rounded-xl shadow-md">
                <span className="text-2xl mr-4 mt-1">⚡</span>
                <div>
                  <div className="font-semibold mb-1">敏捷训练</div>
                  <div>影响速度和闪避能力，训练需消耗敏捷药和炼体材料</div>
                </div>
              </div>
              <div className="flex items-start p-4 bg-white/60 rounded-xl shadow-md">
                <span className="text-2xl mr-4 mt-1">🏃</span>
                <div>
                  <div className="font-semibold mb-1">耐力训练</div>
                  <div>影响持续战斗能力和恢复速度，训练需消耗耐力石和炼体材料</div>
                </div>
              </div>
            </div>
            <div className="mt-6 p-4 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl border border-amber-300">
              <div className="text-amber-800 space-y-2">
                <p className="flex items-center"><span className="text-lg mr-2">🎯</span>每次训练随机提升1-3点属性，消耗对应的专门资源</p>
                <p className="flex items-center"><span className="text-lg mr-2">📜</span>体修功法可以提供额外的属性加成</p>
                <p className="flex items-center"><span className="text-lg mr-2">💊</span>学习功法需消耗体修丹，练习功法需消耗炼体材料</p>
                <p className="flex items-center"><span className="text-lg mr-2">⚡</span>境界突破需消耗体修丹和炼体材料，消耗量随境界提升</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 成就系统标签页 */}
      {activeTab === 'achievements' && (
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/30">
          <div className="space-y-8">
            {/* 已获得成就 */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl border border-green-200 shadow-lg">
              <h3 className="text-2xl font-bold text-green-800 mb-6 flex items-center">
                🏆 已获得成就
              </h3>
              {bodyState.achievements && bodyState.achievements.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🏆</div>
                  <p className="text-gray-500 text-lg">暂无已获得成就</p>
                  <p className="text-gray-400 text-sm mt-2">努力修炼来解锁成就</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {bodyState.achievements && bodyState.achievements.map((achievement) => (
                    <div key={achievement.id} className="bg-white/70 backdrop-blur-sm border border-green-200 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center mb-4">
                        <div className="text-4xl mr-4 bg-gradient-to-br from-green-100 to-emerald-100 p-3 rounded-full border border-green-200">
                          {achievement.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-green-800">{achievement.name}</h4>
                          <p className="text-sm text-green-600 mt-1">{achievement.description}</p>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-3 rounded-lg border border-green-200">
                        <div className="text-sm text-green-700 flex items-center">
                          <span className="text-lg mr-2">⏰</span>
                          获得时间: {achievement.unlockedAt ? new Date(achievement.unlockedAt).toLocaleString() : '未知'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* 平衡机制标签页 */}
        {activeTab === 'balance' && (
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/30">
            <BalanceInterface />
          </div>
        )}
      </div>
    </div>
  )
}

export default BodyCultivationInterface