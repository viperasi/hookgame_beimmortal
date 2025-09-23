import React, { useState, useEffect } from 'react'
import { useBeastStore } from "../store/beastStore";
import { Beast, BeastAttributes, TrainingType, TrainingIntensity } from '../types/beast'
import { GrowthAlgorithm } from '../utils/growthAlgorithm'
import { Zap, Heart, Shield, Sword, Award, Play, Pause, Square, Target, Brain } from 'lucide-react'

// 训练类型配置
const TRAINING_TYPES: { type: TrainingType; name: string; icon: React.ReactNode; description: string; color: string }[] = [
  {
    type: 'strength',
    name: '力量训练',
    icon: <Sword className="w-5 h-5" />,
    description: '提升攻击力和物理伤害',
    color: 'text-red-500'
  },
  {
    type: 'defense',
    name: '防御训练',
    icon: <Shield className="w-5 h-5" />,
    description: '增强防御力和抗性',
    color: 'text-blue-500'
  },
  {
    type: 'speed',
    name: '敏捷训练',
    icon: <Zap className="w-5 h-5" />,
    description: '提升速度和闪避能力',
    color: 'text-yellow-500'
  },
  {
    type: 'health',
    name: '体质训练',
    icon: <Heart className="w-5 h-5" />,
    description: '增加生命值和耐力',
    color: 'text-green-500'
  }
]

// 训练强度选项
const INTENSITY_OPTIONS: { intensity: TrainingIntensity; name: string; multiplier: number; fatigue: number; description: string }[] = [
  {
    intensity: 'light',
    name: '轻度训练',
    multiplier: 1.0,
    fatigue: 10,
    description: '温和的训练方式，疲劳度较低'
  },
  {
    intensity: 'moderate',
    name: '中等训练',
    multiplier: 1.5,
    fatigue: 25,
    description: '平衡的训练强度，效果适中'
  },
  {
    intensity: 'intense',
    name: '高强度训练',
    multiplier: 2.0,
    fatigue: 40,
    description: '高效的训练方式，但疲劳度较高'
  }
]

// 神兽状态卡片
const BeastStatusCard: React.FC<{ beast: Beast }> = ({ beast }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-500'
      case 'tired': return 'text-yellow-500'
      case 'exhausted': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'healthy': return '健康'
      case 'tired': return '疲劳'
      case 'exhausted': return '精疲力竭'
      default: return '未知'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold">{beast.name}</h3>
        <span className={`text-sm font-medium ${getStatusColor(beast.status)}`}>
          {getStatusText(beast.status)}
        </span>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <span>等级</span>
          <span className="font-bold">Lv.{beast.level}</span>
        </div>
        
        <div className="flex justify-between">
          <span>经验值</span>
          <span>{beast.experience}</span>
        </div>
        
        <div className="flex justify-between">
          <span>疲劳度</span>
          <span className={beast.fatigue > 70 ? 'text-red-500' : beast.fatigue > 40 ? 'text-yellow-500' : 'text-green-500'}>
            {beast.fatigue}%
          </span>
        </div>
        
        <div className="border-t pt-3 mt-3">
          <h4 className="font-medium mb-2">属性</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span>攻击力</span>
              <span>{beast.attributes.attack}</span>
            </div>
            <div className="flex justify-between">
              <span>防御力</span>
              <span>{beast.attributes.defense}</span>
            </div>
            <div className="flex justify-between">
              <span>速度</span>
              <span>{beast.attributes.speed}</span>
            </div>
            <div className="flex justify-between">
              <span>生命值</span>
              <span>{beast.attributes.health}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 训练配置面板
const TrainingConfigPanel: React.FC<{
  beast: Beast
  onStartTraining: (type: TrainingType, intensity: TrainingIntensity, duration: number) => void
  disabled: boolean
}> = ({ beast, onStartTraining, disabled }) => {
  const [selectedType, setSelectedType] = useState<TrainingType>('strength')
  const [selectedIntensity, setSelectedIntensity] = useState<TrainingIntensity>('moderate')
  const [duration, setDuration] = useState(30) // 分钟

  const handleStartTraining = () => {
    if (beast.fatigue >= 80) {
      alert('神兽过于疲劳，请先让它休息')
      return
    }
    onStartTraining(selectedType, selectedIntensity, duration * 60 * 1000) // 转换为毫秒
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold mb-4">训练配置</h3>
      
      {/* 训练类型选择 */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">训练类型</h4>
        <div className="grid grid-cols-2 gap-3">
          {TRAINING_TYPES.map(({ type, name, icon, description, color }) => (
            <div
              key={type}
              className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                selectedType === type
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedType(type)}
            >
              <div className={`flex items-center mb-2 ${color}`}>
                {icon}
                <span className="ml-2 font-medium">{name}</span>
              </div>
              <p className="text-xs text-gray-600">{description}</p>
            </div>
          ))}
        </div>
      </div>
      
      {/* 训练强度选择 */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">训练强度</h4>
        <div className="space-y-2">
          {INTENSITY_OPTIONS.map(({ intensity, name, multiplier, fatigue, description }) => (
            <div
              key={intensity}
              className={`border rounded-lg p-3 cursor-pointer transition-all ${
                selectedIntensity === intensity
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedIntensity(intensity)}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-medium">{name}</span>
                <span className="text-sm text-gray-600">效果 ×{multiplier}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-600">{description}</span>
                <span className="text-xs text-red-500">疲劳 +{fatigue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 训练时长 */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">训练时长</h4>
        <div className="flex items-center space-x-4">
          <input
            type="range"
            min="10"
            max="120"
            step="10"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="flex-1"
          />
          <span className="font-medium">{duration} 分钟</span>
        </div>
      </div>
      
      {/* 开始训练按钮 */}
      <button
        onClick={handleStartTraining}
        disabled={disabled || beast.fatigue >= 80}
        className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {disabled ? '训练进行中...' : beast.fatigue >= 80 ? '神兽过于疲劳' : '开始训练'}
      </button>
    </div>
  )
}

// 训练进度面板
const TrainingProgressPanel: React.FC<{
  training: {
    beast: Beast
    type: TrainingType
    intensity: TrainingIntensity
    duration: number
    startTime: number
    isPaused: boolean
    pausedTime: number
  }
  onPause: () => void
  onResume: () => void
  onStop: () => void
}> = ({ training, onPause, onResume, onStop }) => {
  const [progress, setProgress] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      if (!training.isPaused) {
        const elapsed = Date.now() - training.startTime
        const progressPercent = Math.min((elapsed / training.duration) * 100, 100)
        const remaining = Math.max(training.duration - elapsed, 0)
        
        setProgress(progressPercent)
        setTimeRemaining(remaining)
        
        if (progressPercent >= 100) {
          onStop()
        }
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [training, onStop])

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const trainingTypeConfig = TRAINING_TYPES.find(t => t.type === training.type)
  const intensityConfig = INTENSITY_OPTIONS.find(i => i.intensity === training.intensity)

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold mb-4">训练进度</h3>
      
      <div className="space-y-4">
        {/* 训练信息 */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center mb-2">
            {trainingTypeConfig?.icon}
            <span className="ml-2 font-medium">{trainingTypeConfig?.name}</span>
            <span className="ml-auto text-sm text-gray-600">{intensityConfig?.name}</span>
          </div>
          <div className="text-sm text-gray-600">
            训练神兽: {training.beast.name}
          </div>
        </div>
        
        {/* 进度条 */}
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium">进度</span>
            <span className="text-sm text-gray-600">{progress.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-500 h-3 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        
        {/* 剩余时间 */}
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">剩余时间</span>
          <span className="text-lg font-bold">{formatTime(timeRemaining)}</span>
        </div>
        
        {/* 控制按钮 */}
        <div className="flex space-x-3">
          {training.isPaused ? (
            <button
              onClick={onResume}
              className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center justify-center"
            >
              <Play className="w-4 h-4 mr-2" />
              继续
            </button>
          ) : (
            <button
              onClick={onPause}
              className="flex-1 bg-yellow-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-yellow-600 transition-colors flex items-center justify-center"
            >
              <Pause className="w-4 h-4 mr-2" />
              暂停
            </button>
          )}
          
          <button
            onClick={onStop}
            className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center justify-center"
          >
            <Square className="w-4 h-4 mr-2" />
            停止
          </button>
        </div>
      </div>
    </div>
  )
}

// 智能训练计划
interface TrainingPlan {
  goal: 'balanced' | 'attack' | 'defense' | 'speed'
  preference: 'efficiency' | 'safety'
  timeLimit: number
  sessions: Array<{
    type: string
    intensity: string
    duration: number
  }>
}

const SmartTrainingPlan: React.FC<{
  beast: Beast
  onApplyPlan: (plan: TrainingPlan) => void
}> = ({ onApplyPlan }) => {
  const [goal, setGoal] = useState<'balanced' | 'attack' | 'defense' | 'speed'>('balanced')
  const [preference, setPreference] = useState<'efficiency' | 'safety'>('efficiency')
  const [timeLimit, setTimeLimit] = useState(60) // 分钟
  const [generatedPlan, setGeneratedPlan] = useState<TrainingPlan | null>(null)

  const generatePlan = () => {
    // 这里可以实现智能训练计划生成算法
    const plan: TrainingPlan = {
      goal,
      preference,
      timeLimit,
      sessions: [
        {
          type: goal === 'balanced' ? 'strength' : goal === 'attack' ? 'strength' : goal,
          intensity: preference === 'efficiency' ? 'intense' : 'moderate',
          duration: timeLimit / 3
        },
        {
          type: goal === 'balanced' ? 'defense' : goal === 'attack' ? 'strength' : goal,
          intensity: preference === 'efficiency' ? 'moderate' : 'light',
          duration: timeLimit / 3
        },
        {
          type: goal === 'balanced' ? 'speed' : goal === 'attack' ? 'strength' : goal,
          intensity: 'light',
          duration: timeLimit / 3
        }
      ]
    }
    setGeneratedPlan(plan)
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center">
        <Brain className="w-5 h-5 mr-2 text-purple-500" />
        智能训练计划
      </h3>
      
      <div className="space-y-4">
        {/* 训练目标 */}
        <div>
          <h4 className="font-medium mb-2">训练目标</h4>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'balanced', label: '均衡发展' },
              { value: 'attack', label: '攻击特化' },
              { value: 'defense', label: '防御特化' },
              { value: 'speed', label: '速度特化' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => setGoal(option.value as 'balanced' | 'attack' | 'defense' | 'speed')}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  goal === option.value
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* 训练偏好 */}
        <div>
          <h4 className="font-medium mb-2">训练偏好</h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPreference('efficiency')}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                preference === 'efficiency'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              高效优先
            </button>
            <button
              onClick={() => setPreference('safety')}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                preference === 'safety'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              安全优先
            </button>
          </div>
        </div>
        
        {/* 时间限制 */}
        <div>
          <h4 className="font-medium mb-2">总时间限制</h4>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              min="30"
              max="180"
              step="15"
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              className="flex-1"
            />
            <span className="font-medium">{timeLimit} 分钟</span>
          </div>
        </div>
        
        {/* 生成计划按钮 */}
        <button
          onClick={generatePlan}
          className="w-full bg-purple-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-purple-600 transition-colors flex items-center justify-center"
        >
          <Target className="w-4 h-4 mr-2" />
          生成训练计划
        </button>
        
        {/* 生成的计划 */}
        {generatedPlan && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h5 className="font-medium mb-3">推荐训练计划</h5>
            <div className="space-y-2">
              {generatedPlan.sessions.map((session, index: number) => (
                <div key={index} className="flex justify-between items-center bg-white rounded p-2">
                  <span className="text-sm">
                    {TRAINING_TYPES.find(t => t.type === session.type)?.name}
                  </span>
                  <span className="text-sm text-gray-600">
                    {INTENSITY_OPTIONS.find(i => i.intensity === session.intensity)?.name}
                  </span>
                  <span className="text-sm font-medium">
                    {Math.round(session.duration)}分钟
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={() => onApplyPlan(generatedPlan)}
              className="w-full mt-3 bg-green-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-600 transition-colors"
            >
              应用此计划
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const BeastTraining: React.FC = () => {
  const { playerBeasts, updateBeast } = useBeastStore()
  const [selectedBeast, setSelectedBeast] = useState<Beast | null>(null)
  const [activeTraining, setActiveTraining] = useState<{
    beast: Beast
    type: TrainingType
    intensity: TrainingIntensity
    duration: number
    startTime: number
    isPaused: boolean
    pausedTime: number
  } | null>(null)

  // 选择第一个神兽作为默认选择
  useEffect(() => {
    if (playerBeasts.length > 0 && !selectedBeast) {
      setSelectedBeast(playerBeasts[0])
    }
  }, [playerBeasts, selectedBeast])

  const startTraining = (type: TrainingType, intensity: TrainingIntensity, duration: number) => {
    if (!selectedBeast) return
    
    setActiveTraining({
      beast: selectedBeast,
      type,
      intensity,
      duration,
      startTime: Date.now(),
      isPaused: false,
      pausedTime: 0
    })
  }

  const pauseTraining = () => {
    if (activeTraining) {
      setActiveTraining({
        ...activeTraining,
        isPaused: true,
        pausedTime: Date.now()
      })
    }
  }

  const resumeTraining = () => {
    if (activeTraining) {
      const pauseDuration = Date.now() - activeTraining.pausedTime
      setActiveTraining({
        ...activeTraining,
        isPaused: false,
        startTime: activeTraining.startTime + pauseDuration,
        pausedTime: 0
      })
    }
  }

  const stopTraining = () => {
    if (activeTraining) {
      // 计算实际训练时间
      const actualDuration = activeTraining.isPaused 
        ? activeTraining.pausedTime - activeTraining.startTime
        : Date.now() - activeTraining.startTime
      
      // 应用训练效果
      const effect = GrowthAlgorithm.calculateTrainingEffect(
        activeTraining.beast,
        activeTraining.type,
        actualDuration,
        activeTraining.intensity
      )
      
      const updatedBeast = {
        ...activeTraining.beast,
        attributes: {
          ...activeTraining.beast.attributes,
          ...Object.fromEntries(
            Object.entries(effect.attributeGains).map(([attr, gain]) => [
              attr,
              (activeTraining.beast.attributes[attr as keyof BeastAttributes] || 0) + (gain || 0)
            ])
          )
        },
        experience: activeTraining.beast.experience + effect.experienceGain,
        fatigue: Math.min(100, (activeTraining.beast.fatigue || 0) + effect.fatigueGain),
        lastTraining: new Date()
      }
      
      updateBeast(updatedBeast.id, updatedBeast)
      setSelectedBeast(updatedBeast)
      setActiveTraining(null)
    }
  }

  const applyTrainingPlan = () => {
    // 这里可以实现自动执行训练计划的逻辑
    alert('训练计划功能将在后续版本中实现')
  }

  if (playerBeasts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">暂无神兽</h1>
          <p className="text-gray-600">请先捕获神兽后再进行培养</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">神兽培养</h1>
          <p className="text-gray-600">通过科学训练，提升神兽的各项能力</p>
        </div>

        {/* 神兽选择 */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <h2 className="text-xl font-bold mb-4">选择神兽</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {playerBeasts.map(beast => (
              <div
                key={beast.id}
                className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                  selectedBeast?.id === beast.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedBeast(beast)}
              >
                <div className="text-center">
                  <div className="font-medium">{beast.name}</div>
                  <div className="text-sm text-gray-600">Lv.{beast.level}</div>
                  <div className="text-xs text-gray-500 capitalize">{beast.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedBeast && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左侧：神兽状态 */}
            <div className="space-y-6">
              <BeastStatusCard beast={selectedBeast} />
              
              {/* 潜力评估 */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <Award className="w-5 h-5 mr-2 text-yellow-500" />
                  潜力评估
                </h3>
                {(() => {
                  const potential = GrowthAlgorithm.evaluatePotential(selectedBeast)
                  return (
                    <div>
                      <div className="mb-4">
                        <div className="flex justify-between mb-2">
                          <span>综合潜力</span>
                          <span className="font-bold">{(potential.overallPotential * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-3 rounded-full"
                            style={{ width: `${Math.min(potential.overallPotential * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-green-600">优势领域:</span>
                          <span className="ml-2">{potential.strengthAreas.join(', ')}</span>
                        </div>
                        <div>
                          <span className="font-medium text-red-600">薄弱环节:</span>
                          <span className="ml-2">{potential.weaknessAreas.join(', ')}</span>
                        </div>
                        <div className="mt-3">
                          <span className="font-medium">成长建议:</span>
                          <ul className="mt-1 space-y-1">
                            {potential.growthRecommendations.map((rec, index) => (
                              <li key={index} className="text-gray-600">
                                • {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )
                })()
                }
              </div>
            </div>

            {/* 中间：训练配置 */}
            <div className="space-y-6">
              <TrainingConfigPanel
                beast={selectedBeast}
                onStartTraining={startTraining}
                disabled={!!activeTraining}
              />
              
              <SmartTrainingPlan
                beast={selectedBeast}
                onApplyPlan={applyTrainingPlan}
              />
            </div>

            {/* 右侧：训练进度 */}
            <div className="space-y-6">
              {activeTraining ? (
                <TrainingProgressPanel
                  training={activeTraining}
                  onPause={pauseTraining}
                  onResume={resumeTraining}
                  onStop={stopTraining}
                />
              ) : (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4">训练状态</h3>
                  <p className="text-gray-600">当前没有进行中的训练</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BeastTraining