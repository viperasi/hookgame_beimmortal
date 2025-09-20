import React, { useState, useEffect } from 'react'
import { Search, MapPin, Zap, Heart, Shield, Wind, Sparkles, Target, Timer, Trophy } from 'lucide-react'
import { useBeastStore } from '../stores/beastStore'
import { Beast, BeastRarity, BeastElement, CaptureAttempt } from '../types/beast'
import { BattleEngine } from '../utils/battleEngine'

// 探索区域配置
const EXPLORATION_AREAS = [
  {
    id: 'forest',
    name: '神秘森林',
    description: '古老的森林中栖息着各种自然系神兽',
    elements: ['nature', 'earth'] as BeastElement[],
    rarityWeights: { common: 0.6, uncommon: 0.25, rare: 0.12, epic: 0.03, legendary: 0.001 },
    explorationTime: 5 * 60 * 1000, // 5分钟
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=mystical_ancient_forest_with_magical_creatures_fantasy_art_style&image_size=landscape_4_3'
  },
  {
    id: 'volcano',
    name: '火焰山脉',
    description: '炽热的火山地带，火系神兽的栖息地',
    elements: ['fire', 'earth'] as BeastElement[],
    rarityWeights: { common: 0.5, uncommon: 0.3, rare: 0.15, epic: 0.05, legendary: 0.002 },
    explorationTime: 8 * 60 * 1000, // 8分钟
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=volcanic_mountain_range_with_fire_creatures_lava_flows_fantasy_landscape&image_size=landscape_4_3'
  },
  {
    id: 'ocean',
    name: '深海秘境',
    description: '神秘的海洋深处，水系神兽的家园',
    elements: ['water', 'ice'] as BeastElement[],
    rarityWeights: { common: 0.55, uncommon: 0.28, rare: 0.13, epic: 0.04, legendary: 0.001 },
    explorationTime: 6 * 60 * 1000, // 6分钟
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=deep_ocean_underwater_realm_with_sea_creatures_coral_reefs_fantasy_art&image_size=landscape_4_3'
  },
  {
    id: 'sky',
    name: '云端天域',
    description: '漂浮在云端的神秘领域，风系神兽翱翔之地',
    elements: ['air', 'light'] as BeastElement[],
    rarityWeights: { common: 0.45, uncommon: 0.32, rare: 0.18, epic: 0.05, legendary: 0.003 },
    explorationTime: 10 * 60 * 1000, // 10分钟
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=floating_sky_realm_clouds_flying_creatures_celestial_fantasy_landscape&image_size=landscape_4_3'
  },
  {
    id: 'shadow',
    name: '暗影虚空',
    description: '充满未知力量的暗影空间，稀有神兽的隐秘之所',
    elements: ['dark', 'spirit'] as BeastElement[],
    rarityWeights: { common: 0.3, uncommon: 0.35, rare: 0.25, epic: 0.09, legendary: 0.01 },
    explorationTime: 15 * 60 * 1000, // 15分钟
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=dark_shadow_void_realm_mysterious_creatures_purple_energy_fantasy_art&image_size=landscape_4_3'
  }
]

// 捕获道具
const CAPTURE_ITEMS = [
  {
    id: 'basic_ball',
    name: '基础捕获球',
    description: '最基本的捕获工具',
    successRate: 0.3,
    cost: 10,
    icon: '🔵'
  },
  {
    id: 'advanced_ball',
    name: '高级捕获球',
    description: '提升捕获成功率的改良版本',
    successRate: 0.5,
    cost: 25,
    icon: '🟢'
  },
  {
    id: 'master_ball',
    name: '大师球',
    description: '几乎100%成功的终极捕获工具',
    successRate: 0.95,
    cost: 100,
    icon: '🟡'
  }
]

// 野生神兽卡片组件
const WildBeastCard: React.FC<{
  beast: Beast
  onCapture: (beast: Beast) => void
  onBattle: (beast: Beast) => void
}> = ({ beast, onCapture, onBattle }) => {
  const rarityColors = {
    common: 'border-gray-400 bg-gray-50',
    uncommon: 'border-green-400 bg-green-50',
    rare: 'border-blue-400 bg-blue-50',
    epic: 'border-purple-400 bg-purple-50',
    legendary: 'border-yellow-400 bg-yellow-50'
  }

  const elementIcons = {
    fire: '🔥',
    water: '💧',
    earth: '🌍',
    air: '💨',
    nature: '🌿',
    ice: '❄️',
    light: '✨',
    dark: '🌑',
    spirit: '👻'
  }

  return (
    <div className={`border-2 rounded-lg p-4 ${rarityColors[beast.rarity]} hover:shadow-lg transition-shadow`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{elementIcons[beast.element]}</span>
          <div>
            <h3 className="font-bold text-lg">{beast.name}</h3>
            <p className="text-sm text-gray-600 capitalize">{beast.rarity} · Lv.{beast.level}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">战斗力</div>
          <div className="font-bold text-lg">{beast.attributes.attack + beast.attributes.defense + beast.attributes.speed + beast.attributes.spirit}</div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
        <div className="flex items-center space-x-1">
          <Zap className="w-4 h-4 text-red-500" />
          <span>攻击: {beast.attributes.attack}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Shield className="w-4 h-4 text-blue-500" />
          <span>防御: {beast.attributes.defense}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Wind className="w-4 h-4 text-green-500" />
          <span>速度: {beast.attributes.speed}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <span>精神: {beast.attributes.spirit}</span>
        </div>
      </div>
      
      <div className="flex space-x-2">
        <button
          onClick={() => onBattle(beast)}
          className="flex-1 bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition-colors text-sm font-medium"
        >
          战斗捕获
        </button>
        <button
          onClick={() => onCapture(beast)}
          className="flex-1 bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 transition-colors text-sm font-medium"
        >
          直接捕获
        </button>
      </div>
    </div>
  )
}

// 捕获界面组件
const CaptureInterface: React.FC<{
  beast: Beast
  onSuccess: (beast: Beast) => void
  onFail: () => void
  onCancel: () => void
}> = ({ beast, onSuccess, onFail, onCancel }) => {
  const [selectedItem, setSelectedItem] = useState(CAPTURE_ITEMS[0])
  const [isCapturing, setIsCapturing] = useState(false)
  const [captureProgress, setCaptureProgress] = useState(0)
  const { playerBeasts, gold, updateGold } = useBeastStore()

  const handleCapture = async () => {
    if (gold < selectedItem.cost) {
      alert('金币不足！')
      return
    }

    setIsCapturing(true)
    setCaptureProgress(0)
    
    // 扣除金币
    updateGold(-selectedItem.cost)
    
    // 模拟捕获过程
    const progressInterval = setInterval(() => {
      setCaptureProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          
          // 计算捕获成功率
          let successRate = selectedItem.successRate
          
          // 根据神兽稀有度调整成功率
          const rarityModifier = {
            common: 1.0,
            uncommon: 0.8,
            rare: 0.6,
            epic: 0.4,
            legendary: 0.2
          }
          successRate *= rarityModifier[beast.rarity]
          
          // 根据等级差调整成功率
          const playerLevel = Math.max(...playerBeasts.map(b => b.level), 1)
          const levelDiff = beast.level - playerLevel
          if (levelDiff > 0) {
            successRate *= Math.pow(0.9, levelDiff)
          }
          
          // 判断捕获结果
          const success = Math.random() < successRate
          
          setTimeout(() => {
            setIsCapturing(false)
            if (success) {
              onSuccess(beast)
            } else {
              onFail()
            }
          }, 1000)
          
          return 100
        }
        return prev + 2
      })
    }, 50)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold mb-2">捕获神兽</h2>
          <div className="text-lg font-semibold text-blue-600">{beast.name}</div>
          <div className="text-sm text-gray-500 capitalize">Lv.{beast.level} · {beast.rarity}</div>
        </div>
        
        {!isCapturing ? (
          <>
            <div className="mb-6">
              <h3 className="font-semibold mb-3">选择捕获道具</h3>
              <div className="space-y-2">
                {CAPTURE_ITEMS.map(item => (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedItem.id === item.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">{item.icon}</span>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">成功率</div>
                        <div className="font-bold">{Math.round(item.successRate * 100)}%</div>
                        <div className="text-sm text-yellow-600">{item.cost} 金币</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={onCancel}
                className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleCapture}
                disabled={gold < selectedItem.cost}
                className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                捕获 ({selectedItem.cost} 金币)
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="mb-4">
              <div className="text-lg font-semibold mb-2">正在捕获...</div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-blue-500 h-4 rounded-full transition-all duration-100"
                  style={{ width: `${captureProgress}%` }}
                ></div>
              </div>
              <div className="text-sm text-gray-500 mt-1">{captureProgress}%</div>
            </div>
            <div className="animate-bounce text-4xl mb-2">{selectedItem.icon}</div>
            <div className="text-sm text-gray-600">神兽正在挣扎...</div>
          </div>
        )}
      </div>
    </div>
  )
}

// 主捕获页面组件
const BeastCapture: React.FC = () => {
  const [selectedArea, setSelectedArea] = useState(EXPLORATION_AREAS[0])
  const [isExploring, setIsExploring] = useState(false)
  const [explorationProgress, setExplorationProgress] = useState(0)
  const [discoveredBeasts, setDiscoveredBeasts] = useState<Beast[]>([])
  const [captureTarget, setCaptureTarget] = useState<Beast | null>(null)
  const [battleTarget, setBattleTarget] = useState<Beast | null>(null)
  const [showCaptureResult, setShowCaptureResult] = useState<{
    success: boolean
    beast?: Beast
    message: string
  } | null>(null)
  
  const { beastTemplates, addBeast, playerBeasts, gold } = useBeastStore()

  // 生成野生神兽
  const generateWildBeast = (area: typeof EXPLORATION_AREAS[0]): Beast => {
    // 根据区域权重随机选择稀有度
    const rand = Math.random()
    let rarity: BeastRarity = 'common'
    let cumulative = 0
    
    for (const [r, weight] of Object.entries(area.rarityWeights)) {
      cumulative += weight
      if (rand <= cumulative) {
        rarity = r as BeastRarity
        break
      }
    }
    
    // 随机选择元素
    const element = area.elements[Math.floor(Math.random() * area.elements.length)]
    
    // 从模板中选择对应元素的神兽
    const availableTemplates = beastTemplates.filter(t => t.element === element)
    const template = availableTemplates[Math.floor(Math.random() * availableTemplates.length)] || beastTemplates[0]
    
    // 生成等级（根据稀有度）
    const levelRanges = {
      common: [1, 10],
      uncommon: [8, 18],
      rare: [15, 25],
      epic: [20, 35],
      legendary: [30, 50]
    }
    const [minLevel, maxLevel] = levelRanges[rarity]
    const level = Math.floor(Math.random() * (maxLevel - minLevel + 1)) + minLevel
    
    // 生成属性（基于模板和等级）
    const baseMultiplier = {
      common: 1.0,
      uncommon: 1.2,
      rare: 1.5,
      epic: 2.0,
      legendary: 3.0
    }[rarity]
    
    const attributes = {
      hp: Math.floor((template.baseAttributes.hp + level * 10) * baseMultiplier),
      maxHp: Math.floor((template.baseAttributes.hp + level * 10) * baseMultiplier),
      attack: Math.floor((template.baseAttributes.attack + level * 3) * baseMultiplier),
      defense: Math.floor((template.baseAttributes.defense + level * 3) * baseMultiplier),
      speed: Math.floor((template.baseAttributes.speed + level * 3) * baseMultiplier),
      spirit: Math.floor((template.baseAttributes.spirit + level * 3) * baseMultiplier)
    }
    
    return {
      id: `wild_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      templateId: template.id,
      name: `野生${template.name}`,
      level,
      experience: 0,
      attributes,
      element,
      rarity,
      skills: template.skills.slice(0, Math.min(3, Math.floor(level / 5) + 1)),
      status: 'healthy',
      capturedAt: new Date(),
      lastTraining: null,
      fatigue: 0,
      happiness: 50,
      loyalty: 0
    }
  }

  // 开始探索
  const startExploration = () => {
    setIsExploring(true)
    setExplorationProgress(0)
    setDiscoveredBeasts([])
    
    const progressInterval = setInterval(() => {
      setExplorationProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          
          // 生成发现的神兽（1-3只）
          const beastCount = Math.floor(Math.random() * 3) + 1
          const newBeasts = Array.from({ length: beastCount }, () => generateWildBeast(selectedArea))
          
          setDiscoveredBeasts(newBeasts)
          setIsExploring(false)
          return 100
        }
        return prev + (100 / (selectedArea.explorationTime / 100))
      })
    }, 100)
  }

  // 处理捕获
  const handleCapture = (beast: Beast) => {
    setCaptureTarget(beast)
  }

  // 处理战斗
  const handleBattle = (beast: Beast) => {
    setBattleTarget(beast)
    // 这里应该跳转到战斗界面，暂时简化处理
    alert('战斗功能将在战斗界面中实现')
  }

  // 捕获成功
  const handleCaptureSuccess = (beast: Beast) => {
    const capturedBeast = {
      ...beast,
      id: `captured_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: beast.name.replace('野生', ''),
      loyalty: 30,
      happiness: 70
    }
    
    addBeast(capturedBeast)
    setCaptureTarget(null)
    setShowCaptureResult({
      success: true,
      beast: capturedBeast,
      message: `成功捕获了 ${capturedBeast.name}！`
    })
    
    // 从发现列表中移除
    setDiscoveredBeasts(prev => prev.filter(b => b.id !== beast.id))
  }

  // 捕获失败
  const handleCaptureFail = () => {
    setCaptureTarget(null)
    setShowCaptureResult({
      success: false,
      message: '捕获失败！神兽逃跑了...'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">神兽捕获</h1>
          <p className="text-gray-600">探索神秘世界，发现并捕获强大的神兽伙伴</p>
        </div>
        
        {/* 玩家状态 */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold">金币: {gold}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Heart className="w-5 h-5 text-red-500" />
                <span className="font-semibold">神兽数量: {playerBeasts.length}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* 探索区域选择 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center">
            <MapPin className="w-6 h-6 mr-2 text-blue-500" />
            选择探索区域
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {EXPLORATION_AREAS.map(area => (
              <div
                key={area.id}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg ${
                  selectedArea.id === area.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedArea(area)}
              >
                <img
                  src={area.image}
                  alt={area.name}
                  className="w-full h-32 object-cover rounded-lg mb-3"
                />
                <h3 className="font-bold text-lg mb-2">{area.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{area.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1">
                    <Timer className="w-4 h-4 text-gray-500" />
                    <span>{Math.floor(area.explorationTime / 60000)}分钟</span>
                  </div>
                  <div className="flex space-x-1">
                    {area.elements.map(element => (
                      <span key={element} className="px-2 py-1 bg-gray-100 rounded text-xs capitalize">
                        {element}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* 探索按钮和进度 */}
          <div className="text-center">
            {!isExploring ? (
              <button
                onClick={startExploration}
                className="bg-green-500 text-white px-8 py-3 rounded-lg hover:bg-green-600 transition-colors font-semibold text-lg"
              >
                开始探索 {selectedArea.name}
              </button>
            ) : (
              <div className="max-w-md mx-auto">
                <div className="text-lg font-semibold mb-2">探索中...</div>
                <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                  <div
                    className="bg-green-500 h-4 rounded-full transition-all duration-100"
                    style={{ width: `${explorationProgress}%` }}
                  ></div>
                </div>
                <div className="text-sm text-gray-600">{Math.round(explorationProgress)}%</div>
              </div>
            )}
          </div>
        </div>
        
        {/* 发现的神兽 */}
        {discoveredBeasts.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <Target className="w-6 h-6 mr-2 text-green-500" />
              发现的神兽
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {discoveredBeasts.map(beast => (
                <WildBeastCard
                  key={beast.id}
                  beast={beast}
                  onCapture={handleCapture}
                  onBattle={handleBattle}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* 捕获界面 */}
        {captureTarget && (
          <CaptureInterface
            beast={captureTarget}
            onSuccess={handleCaptureSuccess}
            onFail={handleCaptureFail}
            onCancel={() => setCaptureTarget(null)}
          />
        )}
        
        {/* 捕获结果 */}
        {showCaptureResult && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 text-center">
              <div className={`text-6xl mb-4 ${
                showCaptureResult.success ? 'animate-bounce' : 'animate-pulse'
              }`}>
                {showCaptureResult.success ? '🎉' : '😢'}
              </div>
              <h2 className={`text-2xl font-bold mb-2 ${
                showCaptureResult.success ? 'text-green-600' : 'text-red-600'
              }`}>
                {showCaptureResult.success ? '捕获成功！' : '捕获失败'}
              </h2>
              <p className="text-gray-600 mb-4">{showCaptureResult.message}</p>
              {showCaptureResult.beast && (
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="font-semibold">{showCaptureResult.beast.name}</div>
                  <div className="text-sm text-gray-500 capitalize">
                    Lv.{showCaptureResult.beast.level} · {showCaptureResult.beast.rarity}
                  </div>
                </div>
              )}
              <button
                onClick={() => setShowCaptureResult(null)}
                className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BeastCapture