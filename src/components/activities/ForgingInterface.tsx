import React, { useState } from 'react'
import { useForgingStore } from '../../store/forgingStore'
import { useGameStore } from '../../store/gameStore'
import { useFireStore } from '../../store/fireStore'
import { Flame, CheckCircle, XCircle, Play, Pause } from 'lucide-react'

const ForgingInterface: React.FC = () => {
  const {
    availableRecipes,
    materials,
    selectRecipe,
    startCrafting,
    cancelCrafting,
    collectResult,
    upgradeFurnace,
    checkMaterialsForRecipe,
    getMaterialInfo,
    isCrafting,
    currentProgress,
    forgeLevel,
    smithLevel,
    selectedRecipe,
    craftingComplete
  } = useForgingStore()

  const { resources } = useGameStore()
  const fireStore = useFireStore()

  const [activeTab, setActiveTab] = useState<'overview' | 'recipes' | 'materials' | 'furnace'>('overview')
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [lastResult, setLastResult] = useState<{ success: boolean; itemId?: string; itemName?: string; quality?: string } | null>(null)
  const [showResult, setShowResult] = useState(false)

  // 通知系统
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  // 收集锻造结果
  const handleCollectResult = () => {
    const result = collectResult()
    if (result) {
      setLastResult(result)
      setShowResult(true)
      setTimeout(() => setShowResult(false), 3000)
    }
  }

  // 开始锻造
  const handleStartCrafting = () => {
    if (selectedRecipe && checkMaterialsForRecipe(selectedRecipe)) {
      startCrafting(selectedRecipe)
      showNotification('开始锻造', 'info')
    } else {
      showNotification('材料不足或未选择配方', 'error')
    }
  }

  // 获取选中的配方对象
  const getSelectedRecipe = () => {
    if (!selectedRecipe) return null
    return availableRecipes.find(recipe => recipe.id === selectedRecipe)
  }

  // 取消锻造
  const handleCancelCrafting = () => {
    cancelCrafting()
    showNotification('锻造已取消', 'info')
  }

  // 升级熔炉
  const handleUpgradeFurnace = () => {
    const cost = getFurnaceUpgradeCost()
    const canUpgrade = Object.entries(cost).every(([resource, amount]) => {
      return resources[resource as keyof typeof resources] >= amount
    })

    if (canUpgrade) {
      upgradeFurnace()
      showNotification('熔炉升级成功！', 'success')
    } else {
      showNotification('升级材料不足！', 'error')
    }
  }

  // 获取熔炉升级费用
  const getFurnaceUpgradeCost = () => {
    return {
      spiritStones: forgeLevel * 100,
      strengthOres: forgeLevel * 10,
      artifacts: forgeLevel * 5
    }
  }

  // 获取火焰加成信息
  const getFireBonus = () => {
    const bonus = fireStore.getForgingBonus()
    return {
      successRate: bonus * 100,
      craftTime: bonus * 50,
      quality: bonus * 30
    }
  }

  const fireBonus = getFireBonus()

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

      {/* 锻造结果弹窗 */}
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
                {lastResult.success ? '锻造成功!' : '锻造失败!'}
              </h3>
              
              {lastResult.success && lastResult.itemId && (
                <p className="text-gray-300 mb-4">
                  获得了 {lastResult.itemName} (品质: {lastResult.quality})
                </p>
              )}
              
              <button
                onClick={() => setShowResult(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 标题和基本信息 */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-4 text-center">锻造系统</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* 锻造状态 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">锻造状态</h3>
            <div className="text-sm">
              <div className={`font-semibold ${
                isCrafting ? 'text-orange-400' : 'text-gray-400'
              }`}>
                {isCrafting ? '锻造中' : '空闲'}
              </div>
              {isCrafting && (
                <div className="text-xs text-gray-400 mt-1">
                  进度: {Math.round(currentProgress?.progress || 0)}%
                </div>
              )}
            </div>
          </div>

          {/* 熔炉等级 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">熔炉等级</h3>
            <div className="text-2xl font-bold text-orange-400">{forgeLevel}</div>
            <div className="text-xs text-gray-400">效率加成: +{(forgeLevel - 1) * 10}%</div>
          </div>

          {/* 锻造经验 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">锻造经验</h3>
            <div className="text-2xl font-bold text-blue-400">{smithLevel.experience}</div>
            <div className="text-xs text-gray-400">等级: {smithLevel.level}</div>
          </div>

          {/* 火焰加成 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              火焰加成
            </h3>
            <div className="text-xs space-y-1">
              <div>成功率: +{fireBonus.successRate.toFixed(1)}%</div>
              <div>速度: +{fireBonus.craftTime.toFixed(1)}%</div>
              <div>品质: +{fireBonus.quality.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* 标签导航 */}
        <div className="flex space-x-4 mb-6">
          {[
            { id: 'overview', name: '概览' },
            { id: 'recipes', name: '配方' },
            { id: 'materials', name: '材料' },
            { id: 'furnace', name: '熔炉' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'overview' | 'recipes' | 'materials' | 'furnace')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* 标签内容 */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 锻造控制 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">锻造控制</h3>
            
            {getSelectedRecipe() && (
              <div className="mb-4 p-4 bg-gray-700 rounded-lg">
                <h4 className="font-semibold mb-2">选中配方: {getSelectedRecipe()!.name}</h4>
                <p className="text-sm text-gray-400 mb-2">{getSelectedRecipe()!.description}</p>
                <div className="text-xs text-gray-500">
                  锻造时间: {getSelectedRecipe()!.craftTime}秒 | 
                  成功率: {getSelectedRecipe()!.baseSuccessRate * 100}%
                </div>
              </div>
            )}
            
            <div className="flex space-x-4">
              {!isCrafting ? (
                <button
                  onClick={handleStartCrafting}
                  disabled={!getSelectedRecipe()}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  开始锻造
                </button>
              ) : (
                <button
                  onClick={handleCancelCrafting}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors flex items-center gap-2"
                >
                  <Pause className="w-4 h-4" />
                  取消锻造
                </button>
              )}
              
              {craftingComplete && (
                <button
                  onClick={handleCollectResult}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
                >
                  收集结果
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recipes' && (
        <div className="space-y-6">
          {/* 可用配方 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">锻造配方</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableRecipes.map(recipe => {
                const isSelected = selectedRecipe === recipe.id
                const canCraft = checkMaterialsForRecipe(recipe.id)
                
                return (
                  <div
                    key={recipe.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-orange-400 bg-orange-900/20'
                        : canCraft
                        ? 'border-green-600 bg-gray-700 hover:bg-gray-600'
                        : 'border-gray-600 bg-gray-700 opacity-75'
                    }`}
                    onClick={() => selectRecipe(recipe.id)}
                  >
                    <h4 className="font-semibold mb-2">{recipe.name}</h4>
                    <p className="text-sm text-gray-400 mb-3">{recipe.description}</p>
                    
                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">
                        锻造时间: {recipe.craftTime}秒
                      </div>
                      <div className="text-xs text-gray-500">
                        基础成功率: {(recipe.baseSuccessRate * 100).toFixed(0)}%
                      </div>
                      
                      <div className="text-xs">
                        <div className="font-semibold mb-1">所需材料:</div>
                        {recipe.materials.map(material => {
                          const materialInfo = getMaterialInfo(material.materialId)
                          const available = materials[material.materialId] || 0
                          const hasEnough = available >= material.quantity
                          
                          return (
                            <div key={material.materialId} className={`flex justify-between ${
                              hasEnough ? 'text-green-400' : 'text-red-400'
                            }`}>
                              <span>{materialInfo?.name}</span>
                              <span>{available}/{material.quantity}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="space-y-6">
          {/* 材料库存 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">材料库存</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Object.entries(materials).map(([materialId, quantity]) => {
                const material = getMaterialInfo(materialId)
                if (!material || quantity === 0) return null
                
                return (
                  <div key={materialId} className="bg-gray-700 p-3 rounded-lg text-center">
                    <div className="text-2xl mb-2">{material.icon}</div>
                    <div className="text-sm font-semibold">{material.name}</div>
                    <div className="text-lg font-bold text-blue-400">{quantity}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'furnace' && (
        <div className="space-y-6">
          {/* 熔炉信息 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">熔炉信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-lg font-semibold mb-2">当前熔炉</h4>
                <div className="space-y-2">
                  <div>等级: {forgeLevel}</div>
                  <div>效率加成: +{(forgeLevel - 1) * 10}%</div>
                  <div>品质加成: +{(forgeLevel - 1) * 5}%</div>
                </div>
              </div>
              
              <div>
                {forgeLevel < 10 ? (
                  <div>
                    <h4 className="text-lg font-semibold mb-2">升级熔炉</h4>
                    <div className="space-y-2 mb-4">
                      <div className="text-sm text-gray-400">升级费用:</div>
                      {Object.entries(getFurnaceUpgradeCost()).map(([resource, cost]) => (
                        <div key={resource} className="text-xs">
                          {resource}: {cost}
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={handleUpgradeFurnace}
                      className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition-colors"
                    >
                      升级熔炉
                    </button>
                  </div>
                ) : (
                  <div className="bg-gray-700 p-4 rounded-lg text-center text-gray-400">
                    已达到最高等级
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ForgingInterface