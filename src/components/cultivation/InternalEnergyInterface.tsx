import React from 'react'
import { useGameStore } from '../../store/gameStore'
import { Meridian } from '../../types/internalEnergy'

const InternalEnergyInterface: React.FC = () => {
  const {
    player,
    resources,
    availableInternalTechniques,
    internalCultivate,
    openMeridian,
    learnInternalTechnique,
    practiceInternalTechnique,
    isAutoInternalCultivating,
    startAutoInternalCultivation,
    stopAutoInternalCultivation
  } = useGameStore()

  const { internalEnergy } = player
  const availableTechniques = availableInternalTechniques.filter(
    technique => !player.internalEnergy.techniques.some(t => t.id === technique.id)
  )

  const getEnergyPercentage = () => {
    return player.internalEnergy.maxEnergy > 0 ? (player.internalEnergy.currentEnergy / player.internalEnergy.maxEnergy) * 100 : 0
  }

  const getExperiencePercentage = () => {
    return player.internalEnergy.experienceToNext > 0 ? (player.internalEnergy.experience / player.internalEnergy.experienceToNext) * 100 : 0
  }

  const getMeridianStatusIcon = (meridian: Meridian) => {
    return meridian.isUnlocked ? '🔓' : '🔒'
  }

  const getMeridianStatusText = (meridian: Meridian) => {
    return meridian.isUnlocked ? '已开启' : '未开启'
  }

  const canOpenMeridian = (meridian: Meridian) => {
    return !meridian.isUnlocked && 
           resources.meridianStones >= meridian.unlockCost.meridianStones &&
           resources.energyCrystals >= meridian.unlockCost.energyCrystals
  }

  const canLearnTechnique = (technique: { requiredLevel: number; cost: { spiritStones: number; energyCrystals: number } }) => {
    return internalEnergy.energyLevel >= technique.requiredLevel &&
           resources.spiritStones >= technique.cost.spiritStones &&
           resources.energyCrystals >= technique.cost.energyCrystals
  }

  const canPracticeTechnique = (technique: { id: string; energyCost: number }) => {
    return internalEnergy.techniques.some(pt => pt.id === technique.id) &&
           internalEnergy.currentEnergy >= technique.energyCost
  }

  return (
    <div className="p-6 bg-gradient-to-br from-purple-50 to-indigo-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* 标题 */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-800 mb-2">⚡ 内力系统</h1>
          <p className="text-purple-600">修炼内功，开启经脉，提升内力修为</p>
        </div>

        {/* 内力状态面板 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center">
            🔮 内力状态
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 内力等级 */}
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-sm text-purple-600 mb-1">内力等级</div>
              <div className="text-2xl font-bold text-purple-800">{player.internalEnergy.energyLevel}</div>
            </div>
            
            {/* 当前内力 */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-sm text-blue-600 mb-1">当前内力</div>
              <div className="text-lg font-semibold text-blue-800">
                {player.internalEnergy.currentEnergy} / {player.internalEnergy.maxEnergy}
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getEnergyPercentage()}%` }}
                ></div>
              </div>
            </div>
            
            {/* 修炼经验 */}
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-sm text-green-600 mb-1">修炼经验</div>
              <div className="text-lg font-semibold text-green-800">
                {player.internalEnergy.experience} / {player.internalEnergy.experienceToNext}
              </div>
              <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getExperiencePercentage()}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* 修炼控制 */}
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={internalCultivate}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              🧘 修炼内力
            </button>
            
            <button
              onClick={isAutoInternalCultivating ? stopAutoInternalCultivation : startAutoInternalCultivation}
              className={`px-6 py-2 rounded-lg transition-colors ${
                isAutoInternalCultivating
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isAutoInternalCultivating ? '⏹️ 停止自动修炼' : '▶️ 开始自动修炼'}
            </button>
          </div>
        </div>

        {/* 经脉系统 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center">
            🌐 经脉系统
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {player.internalEnergy.meridians.map((meridian) => (
              <div key={meridian.id} className="bg-gray-50 rounded-lg p-4 border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{meridian.name}</h3>
                  <span className="text-2xl">{getMeridianStatusIcon(meridian)}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{meridian.description}</p>
                <div className="text-sm text-gray-700 mb-3">
                  状态: <span className={meridian.isUnlocked ? 'text-green-600' : 'text-red-600'}>
                    {getMeridianStatusText(meridian)}
                  </span>
                </div>
                
                {!meridian.isUnlocked && (
                  <div className="space-y-2">
                    <div className="text-xs text-gray-600">
                      开启消耗: {meridian.unlockCost.meridianStones} 经脉石, {meridian.unlockCost.energyCrystals} 能量水晶
                    </div>
                    <button
                      onClick={() => openMeridian(meridian.id)}
                      disabled={!canOpenMeridian(meridian)}
                      className={`w-full px-3 py-1 rounded text-sm transition-colors ${
                        canOpenMeridian(meridian)
                          ? 'bg-purple-600 text-white hover:bg-purple-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      🔓 开启经脉
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 内功心法 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 已学内功 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center">
              📚 已学内功
            </h2>
            <div className="space-y-3">
              {player.internalEnergy.techniques.length === 0 ? (
                <p className="text-gray-500 text-center py-4">暂无已学内功</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {player.internalEnergy.techniques.map(practicedTechnique => {
                    const technique = availableInternalTechniques.find(t => t.id === practicedTechnique.id)
                    if (!technique) return null
                    
                    return (
                      <div key={technique.id} className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-semibold text-purple-800">{technique.name}</h5>
                          <span className="text-xs bg-purple-200 text-purple-700 px-2 py-1 rounded">
                            Lv.{practicedTechnique.level}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{technique.description}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            消耗: {technique.energyCost} 内力
                          </span>
                          <button
                            onClick={() => practiceInternalTechnique(technique.id)}
                            disabled={!canPracticeTechnique(technique)}
                            className={`px-3 py-1 rounded text-sm transition-colors ${
                              canPracticeTechnique(technique)
                                ? 'bg-purple-600 text-white hover:bg-purple-700'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            🧘 修炼
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 可学内功 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center">
              🎯 可学内功
            </h2>
            <div className="space-y-3">
              {availableTechniques.length === 0 ? (
                <p className="text-gray-500 text-center py-4">暂无可学内功</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availableTechniques.map(technique => (
                    <div key={technique.id} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-semibold text-blue-800">{technique.name}</h5>
                        <span className="text-xs bg-blue-200 text-blue-700 px-2 py-1 rounded">
                          {technique.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{technique.description}</p>
                      <div className="text-xs text-gray-500 mb-3">
                        需求等级: {technique.requiredLevel} | 消耗: {technique.cost.spiritStones} 灵石, {technique.cost.energyCrystals} 能量水晶
                      </div>
                      <button
                        onClick={() => learnInternalTechnique(technique.id)}
                        disabled={!canLearnTechnique(technique)}
                        className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                          canLearnTechnique(technique)
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        📚 学习
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 资源状态 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-purple-700 mb-4 flex items-center">
            💎 内力资源
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">💊</div>
              <div className="text-sm text-purple-600">内力丹药</div>
              <div className="text-lg font-semibold text-purple-800">{resources.internalElixirs}</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">💎</div>
              <div className="text-sm text-blue-600">经脉宝石</div>
              <div className="text-lg font-semibold text-blue-800">{resources.meridianStones}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">💠</div>
              <div className="text-sm text-green-600">能量水晶</div>
              <div className="text-lg font-semibold text-green-800">{resources.energyCrystals}</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">📜</div>
              <div className="text-sm text-yellow-600">修炼手册</div>
              <div className="text-lg font-semibold text-yellow-800">{resources.cultivationManuals}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InternalEnergyInterface