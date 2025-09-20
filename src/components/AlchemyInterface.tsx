import React, { useState, useEffect } from 'react'
import { useAlchemyStore } from '../store/alchemyStore'
import {
  PillQuality,
  AlchemyStatus,
  AlchemyResult
} from '../types/alchemy'
import {
  BASIC_PILLS,
  ALCHEMY_MATERIALS,
  getPillById,
  getMaterialById
} from '../data/alchemyData'
import { Flame, Beaker, Star, CheckCircle, XCircle, Play, Pause } from 'lucide-react'

const AlchemyInterface: React.FC = () => {
  const {
    selectedRecipe,
    materials,
    pills,
    currentProgress,
    alchemistLevel,

    autoMode,
    selectRecipe,
    getKnownRecipes,
    getSelectedRecipe,
    checkMaterialsForRecipe,
    startCrafting,
    cancelCrafting,
    collectResult,
    toggleAutoMode,
    calculateSuccessRate,
    calculateCraftTime,
    getFurnaceInfo
  } = useAlchemyStore()

  const [lastResult, setLastResult] = useState<AlchemyResult | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [craftTimes, setCraftTimes] = useState<{[key: string]: number}>({})
  const [successRates, setSuccessRates] = useState<{[key: string]: number}>({})

  // 收集炼制结果
  const handleCollectResult = async () => {
    const result = await collectResult()
    if (result) {
      setLastResult(result)
      setShowResult(true)
      setTimeout(() => setShowResult(false), 3000)
    }
  }

  // 开始炼制
  const handleStartCrafting = () => {
    if (selectedRecipe && checkMaterialsForRecipe(selectedRecipe)) {
      startCrafting(selectedRecipe)
    }
  }

  // 获取品质颜色
  const getQualityColor = (quality: PillQuality) => {
    switch (quality) {
      case PillQuality.Common: return 'text-gray-400'
      case PillQuality.Uncommon: return 'text-green-400'
      case PillQuality.Rare: return 'text-blue-400'
      case PillQuality.Epic: return 'text-purple-400'
      case PillQuality.Legendary: return 'text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  // 获取品质星级
  const getQualityStars = (quality: PillQuality) => {
    const starCount = {
      [PillQuality.Common]: 1,
      [PillQuality.Uncommon]: 2,
      [PillQuality.Rare]: 3,
      [PillQuality.Epic]: 4,
      [PillQuality.Legendary]: 5
    }[quality]

    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${i < starCount ? getQualityColor(quality) + ' fill-current' : 'text-gray-600'}`}
      />
    ))
  }

  const currentRecipe = getSelectedRecipe()
  const knownRecipesList = getKnownRecipes()
  const furnaceInfo = getFurnaceInfo()

  // 预计算所有配方的时间和成功率
  useEffect(() => {
    const loadCalculations = async () => {
      const times: {[key: string]: number} = {}
      const rates: {[key: string]: number} = {}
      
      for (const recipe of knownRecipesList) {
        try {
          times[recipe.id] = await calculateCraftTime(recipe.id)
          rates[recipe.id] = await calculateSuccessRate(recipe.id)
        } catch (error) {
          times[recipe.id] = 0
          rates[recipe.id] = 0
        }
      }
      
      setCraftTimes(times)
      setSuccessRates(rates)
    }
    
    if (knownRecipesList.length > 0) {
      loadCalculations()
    }
  }, [knownRecipesList, calculateCraftTime, calculateSuccessRate])

  return (
    <div className="p-6 bg-gradient-to-br from-orange-900/20 to-red-900/20 rounded-lg border border-orange-500/30">
      {/* 标题和炼丹师信息 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Flame className="w-8 h-8 text-orange-400" />
          <div>
            <h2 className="text-2xl font-bold text-orange-300">炼丹系统</h2>
            <p className="text-sm text-orange-200/70">
              炼丹师等级: {alchemistLevel.level} | 经验: {alchemistLevel.experience}/{alchemistLevel.maxExperience}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* 丹炉信息 */}
          <div className="text-right">
            <p className="text-sm text-orange-300">{furnaceInfo.name}</p>
            <p className="text-xs text-orange-200/70">等级 {furnaceInfo.level}</p>
          </div>
          
          {/* 自动炼丹开关 */}
          <button
            onClick={toggleAutoMode}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              autoMode
                ? 'bg-green-600 text-white'
                : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
            }`}
          >
            {autoMode ? '自动炼丹' : '手动炼丹'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 配方选择 */}
        <div className="bg-black/30 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-orange-300 mb-3 flex items-center gap-2">
            <Beaker className="w-5 h-5" />
            丹药配方
          </h3>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {knownRecipesList.map((recipe) => {
              const pill = getPillById(recipe.pillId)
              const canCraft = checkMaterialsForRecipe(recipe.id)
              const isSelected = selectedRecipe === recipe.id
              
              return (
                <div
                  key={recipe.id}
                  onClick={() => selectRecipe(recipe.id)}
                  className={`p-3 rounded cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-orange-600/50 border border-orange-400'
                      : canCraft
                      ? 'bg-gray-700/50 hover:bg-gray-600/50 border border-gray-600'
                      : 'bg-gray-800/50 border border-gray-700 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{pill?.name}</p>
                      <p className="text-xs text-gray-400">{recipe.description}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {getQualityStars(PillQuality.Common)}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">等级 {recipe.level}</p>
                      <p className="text-xs text-gray-400">{craftTimes[recipe.id] || 0}秒</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 炼制区域 */}
        <div className="bg-black/30 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-orange-300 mb-3 flex items-center gap-2">
            <Flame className="w-5 h-5" />
            炼制区域
          </h3>
          
          {currentRecipe ? (
            <div className="space-y-4">
              {/* 选中的配方信息 */}
              <div className="bg-gray-800/50 rounded p-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-white">{getPillById(currentRecipe.pillId)?.name}</h4>
                  <span className="text-sm text-gray-400">成功率: {Math.round((successRates[currentRecipe.id] || 0) * 100)}%</span>
                </div>
                
                {/* 所需材料 */}
                <div className="space-y-1">
                  <p className="text-sm text-gray-400">所需材料:</p>
                  {currentRecipe.materials.map((material) => {
                    const materialInfo = getMaterialById(material.materialId)
                    const available = materials[material.materialId] || 0
                    const hasEnough = available >= material.quantity
                    
                    return (
                      <div key={material.materialId} className="flex items-center justify-between text-sm">
                        <span className={hasEnough ? 'text-green-400' : 'text-red-400'}>
                          {materialInfo?.name}
                        </span>
                        <span className={hasEnough ? 'text-green-400' : 'text-red-400'}>
                          {available}/{material.quantity}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
              
              {/* 炼制进度 */}
              {currentProgress ? (
                <div className="bg-gray-800/50 rounded p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">炼制进度</span>
                    <span className="text-sm text-gray-400">
                      {Math.round(currentProgress.progress * 100)}%
                    </span>
                  </div>
                  
                  <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
                    <div
                      className="bg-orange-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${currentProgress.progress * 100}%` }}
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    {currentProgress.status === AlchemyStatus.Crafting && (
                      <button
                        onClick={cancelCrafting}
                        className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors flex items-center justify-center gap-2"
                      >
                        <Pause className="w-4 h-4" />
                        取消炼制
                      </button>
                    )}
                    
                    {currentProgress.status === AlchemyStatus.Completed && (
                      <button
                        onClick={handleCollectResult}
                        className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        收集结果
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* 开始炼制按钮 */
                <button
                  onClick={handleStartCrafting}
                  disabled={!checkMaterialsForRecipe(currentRecipe.id)}
                  className="w-full px-4 py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded transition-colors flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  开始炼制
                </button>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-8">
              <Beaker className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>请选择一个配方开始炼制</p>
            </div>
          )}
        </div>

        {/* 材料和丹药库存 */}
        <div className="bg-black/30 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-orange-300 mb-3">库存</h3>
          
          {/* 材料库存 */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2">炼丹材料</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {ALCHEMY_MATERIALS.map((material) => {
                const count = materials[material.id] || 0
                return (
                  <div key={material.id} className="flex items-center justify-between text-sm">
                    <span className={`${count > 0 ? 'text-white' : 'text-gray-500'}`}>
                      {material.name}
                    </span>
                    <span className={`${count > 0 ? 'text-green-400' : 'text-gray-500'}`}>
                      {count}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
          
          {/* 丹药库存 */}
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">丹药库存</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {BASIC_PILLS.map((pill) => {
                const count = pills[pill.id] || 0
                return (
                  <div key={pill.id} className="flex items-center justify-between text-sm">
                    <span className={`${count > 0 ? 'text-white' : 'text-gray-500'}`}>
                      {pill.name}
                    </span>
                    <span className={`${count > 0 ? 'text-blue-400' : 'text-gray-500'}`}>
                      {count}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      
      {/* 炼制结果弹窗 */}
      {showResult && lastResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center">
              {lastResult.success ? (
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
              ) : (
                <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
              )}
              
              <h3 className="text-xl font-bold text-white mb-2">
                {lastResult.success ? '炼制成功!' : '炼制失败!'}
              </h3>
              
              {lastResult.success && lastResult.pillId && (
                <div className="mb-4">
                  <p className="text-gray-300 mb-2">
                    获得: {getPillById(lastResult.pillId)?.name} x{lastResult.quantity}
                  </p>
                  <div className="flex items-center justify-center gap-1">
                    {getQualityStars(lastResult.quality)}
                  </div>
                  <p className={`text-sm ${getQualityColor(lastResult.quality)}`}>
                    {lastResult.quality}
                  </p>
                </div>
              )}
              
              <p className="text-sm text-gray-400">
                获得经验: +{lastResult.experienceGained}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AlchemyInterface