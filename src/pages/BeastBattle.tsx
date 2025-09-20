import React, { useState, useEffect, useRef } from 'react'
import { Sword, Shield, Zap, Heart, Clock, Target, Award, RotateCcw, Play, Pause, FastForward, Volume2, VolumeX, Settings } from 'lucide-react'
import { useBeastStore } from '../stores/beastStore'
import { Beast, BattleAction, BattleResult, Skill } from '../types/beast'
import { BattleEngine, BattleAI } from '../utils/battleEngine'

// 战斗状态类型
type BattleState = 'preparation' | 'ongoing' | 'paused' | 'finished'

// 战斗模式
type BattleMode = 'pve' | 'pvp' | 'tournament' | 'training'

// 战斗设置
interface BattleSettings {
  autoPlay: boolean
  battleSpeed: number
  soundEnabled: boolean
  showDamageNumbers: boolean
  showSkillEffects: boolean
}

// 战斗日志条目
interface BattleLogEntry {
  id: string
  timestamp: number
  type: 'action' | 'damage' | 'heal' | 'status' | 'turn' | 'result'
  message: string
  data?: any
}

// 技能按钮组件
const SkillButton: React.FC<{
  skill: Skill
  beast: Beast
  disabled: boolean
  onUse: (skill: Skill) => void
}> = ({ skill, beast, disabled, onUse }) => {
  const canUse = beast.attributes.spirit >= skill.cost && !disabled
  
  const getElementColor = (element: string) => {
    const colors = {
      fire: 'from-red-500 to-orange-500',
      water: 'from-blue-500 to-cyan-500',
      earth: 'from-yellow-600 to-amber-600',
      air: 'from-gray-400 to-blue-300',
      light: 'from-yellow-300 to-white',
      dark: 'from-purple-600 to-black'
    }
    return colors[element as keyof typeof colors] || 'from-gray-400 to-gray-600'
  }

  return (
    <button
      onClick={() => canUse && onUse(skill)}
      disabled={!canUse}
      className={`relative p-4 rounded-lg border-2 transition-all transform hover:scale-105 ${
        canUse
          ? 'border-blue-300 bg-gradient-to-br ' + getElementColor(skill.element) + ' text-white shadow-lg'
          : 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed'
      }`}
    >
      <div className="text-center">
        <div className="font-bold text-lg">{skill.name}</div>
        <div className="text-sm opacity-90">{skill.element}</div>
        <div className="text-xs mt-1">
          威力: {skill.power} | 消耗: {skill.cost}
        </div>
        {skill.accuracy < 100 && (
          <div className="text-xs">命中: {skill.accuracy}%</div>
        )}
      </div>
      
      {/* 冷却指示器 */}
      {skill.cooldown && skill.cooldown > 0 && (
        <div className="absolute top-1 right-1 bg-red-500 text-white text-xs px-1 rounded">
          {skill.cooldown}
        </div>
      )}
    </button>
  )
}

// 神兽战斗卡片
const BeastBattleCard: React.FC<{
  beast: Beast
  isPlayer: boolean
  isActive: boolean
  showDamageNumbers: boolean
  damageNumber?: number
}> = ({ beast, isPlayer, isActive, showDamageNumbers, damageNumber }) => {
  const hpPercentage = (beast.attributes.hp / beast.attributes.maxHp) * 100
  const spiritPercentage = (beast.attributes.spirit / beast.attributes.maxSpirit) * 100
  
  return (
    <div className={`relative bg-white rounded-lg shadow-lg p-4 transition-all ${
      isActive ? 'ring-4 ring-blue-500 scale-105' : ''
    } ${isPlayer ? 'border-l-4 border-blue-500' : 'border-r-4 border-red-500'}`}>
      {/* 伤害数字动画 */}
      {showDamageNumbers && damageNumber && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <span className={`text-2xl font-bold ${
            damageNumber > 0 ? 'text-red-500' : 'text-green-500'
          }`}>
            {damageNumber > 0 ? `-${damageNumber}` : `+${Math.abs(damageNumber)}`}
          </span>
        </div>
      )}
      
      {/* 3D模型占位 */}
      <div className="w-32 h-32 mx-auto mb-4 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg flex items-center justify-center">
        <span className="text-4xl">{beast.element === 'fire' ? '🔥' : beast.element === 'water' ? '💧' : beast.element === 'earth' ? '🌍' : beast.element === 'air' ? '💨' : beast.element === 'light' ? '✨' : '🌙'}</span>
      </div>
      
      {/* 神兽信息 */}
      <div className="text-center mb-4">
        <h3 className="text-xl font-bold">{beast.name}</h3>
        <p className="text-gray-600">Lv.{beast.level} · {beast.element}</p>
      </div>
      
      {/* 生命值条 */}
      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1">
          <span>HP</span>
          <span>{beast.attributes.hp}/{beast.attributes.maxHp}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${
              hpPercentage > 60 ? 'bg-green-500' :
              hpPercentage > 30 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${hpPercentage}%` }}
          ></div>
        </div>
      </div>
      
      {/* 精神值条 */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span>SP</span>
          <span>{beast.attributes.spirit}/{beast.attributes.maxSpirit}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${spiritPercentage}%` }}
          ></div>
        </div>
      </div>
      
      {/* 状态效果 */}
      {beast.statusEffects && beast.statusEffects.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {beast.statusEffects.map((effect, index) => (
            <span
              key={index}
              className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded"
            >
              {effect.type}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// 战斗日志组件
const BattleLog: React.FC<{
  logs: BattleLogEntry[]
  maxHeight?: string
}> = ({ logs, maxHeight = 'h-64' }) => {
  const logRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [logs])
  
  const getLogColor = (type: string) => {
    switch (type) {
      case 'damage': return 'text-red-600'
      case 'heal': return 'text-green-600'
      case 'status': return 'text-purple-600'
      case 'turn': return 'text-blue-600'
      case 'result': return 'text-yellow-600'
      default: return 'text-gray-700'
    }
  }
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-bold mb-3 flex items-center">
        <Clock className="w-5 h-5 mr-2 text-blue-500" />
        战斗日志
      </h3>
      <div
        ref={logRef}
        className={`${maxHeight} overflow-y-auto space-y-1 text-sm border rounded p-2 bg-gray-50`}
      >
        {logs.map(log => (
          <div key={log.id} className={`${getLogColor(log.type)} leading-relaxed`}>
            <span className="text-gray-500 text-xs mr-2">
              {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            {log.message}
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-gray-500 text-center py-8">
            战斗尚未开始
          </div>
        )}
      </div>
    </div>
  )
}

// 战斗控制面板
const BattleControls: React.FC<{
  battleState: BattleState
  settings: BattleSettings
  onPause: () => void
  onResume: () => void
  onRestart: () => void
  onSettingsChange: (settings: Partial<BattleSettings>) => void
}> = ({ battleState, settings, onPause, onResume, onRestart, onSettingsChange }) => {
  const [showSettings, setShowSettings] = useState(false)
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-bold mb-3">战斗控制</h3>
      
      {/* 主要控制按钮 */}
      <div className="flex space-x-2 mb-4">
        {battleState === 'ongoing' ? (
          <button
            onClick={onPause}
            className="flex-1 bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition-colors flex items-center justify-center"
          >
            <Pause className="w-4 h-4 mr-1" />
            暂停
          </button>
        ) : battleState === 'paused' ? (
          <button
            onClick={onResume}
            className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors flex items-center justify-center"
          >
            <Play className="w-4 h-4 mr-1" />
            继续
          </button>
        ) : null}
        
        <button
          onClick={onRestart}
          className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors flex items-center justify-center"
        >
          <RotateCcw className="w-4 h-4 mr-1" />
          重新开始
        </button>
        
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
      
      {/* 设置面板 */}
      {showSettings && (
        <div className="border-t pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">自动战斗</span>
            <button
              onClick={() => onSettingsChange({ autoPlay: !settings.autoPlay })}
              className={`w-12 h-6 rounded-full transition-colors ${
                settings.autoPlay ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                settings.autoPlay ? 'translate-x-6' : 'translate-x-1'
              }`}></div>
            </button>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">战斗速度</span>
              <span className="text-sm text-gray-600">{settings.battleSpeed}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.5"
              value={settings.battleSpeed}
              onChange={(e) => onSettingsChange({ battleSpeed: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">音效</span>
            <button
              onClick={() => onSettingsChange({ soundEnabled: !settings.soundEnabled })}
              className={`p-1 rounded ${
                settings.soundEnabled ? 'text-blue-500' : 'text-gray-400'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">伤害数字</span>
            <button
              onClick={() => onSettingsChange({ showDamageNumbers: !settings.showDamageNumbers })}
              className={`w-12 h-6 rounded-full transition-colors ${
                settings.showDamageNumbers ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                settings.showDamageNumbers ? 'translate-x-6' : 'translate-x-1'
              }`}></div>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// 战斗结果面板
const BattleResultPanel: React.FC<{
  result: BattleResult
  onClose: () => void
  onRestart: () => void
}> = ({ result, onClose, onRestart }) => {
  const isVictory = result.winner === 'player'
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {/* 结果图标 */}
          <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
            isVictory ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isVictory ? (
              <Award className="w-10 h-10 text-green-500" />
            ) : (
              <Target className="w-10 h-10 text-red-500" />
            )}
          </div>
          
          {/* 结果标题 */}
          <h2 className={`text-3xl font-bold mb-4 ${
            isVictory ? 'text-green-600' : 'text-red-600'
          }`}>
            {isVictory ? '胜利！' : '失败！'}
          </h2>
          
          {/* 战斗统计 */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-3">战斗统计</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">回合数:</span>
                <div className="font-medium">{result.turns}</div>
              </div>
              <div>
                <span className="text-gray-600">持续时间:</span>
                <div className="font-medium">{Math.round(result.duration / 1000)}秒</div>
              </div>
              <div>
                <span className="text-gray-600">造成伤害:</span>
                <div className="font-medium">{result.playerDamageDealt}</div>
              </div>
              <div>
                <span className="text-gray-600">承受伤害:</span>
                <div className="font-medium">{result.playerDamageTaken}</div>
              </div>
            </div>
          </div>
          
          {/* 奖励 */}
          {isVictory && result.rewards && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-yellow-800 mb-2">战斗奖励</h3>
              <div className="text-sm space-y-1">
                {result.rewards.experience && (
                  <div>经验值: +{result.rewards.experience}</div>
                )}
                {result.rewards.gold && (
                  <div>金币: +{result.rewards.gold}</div>
                )}
                {result.rewards.items && result.rewards.items.length > 0 && (
                  <div>道具: {result.rewards.items.join(', ')}</div>
                )}
              </div>
            </div>
          )}
          
          {/* 按钮 */}
          <div className="flex space-x-3">
            <button
              onClick={onRestart}
              className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
            >
              再次挑战
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
            >
              返回
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// 主战斗页面
const BeastBattle: React.FC = () => {
  const { playerBeasts, wildBeasts, updateBeast } = useBeastStore()
  const [selectedPlayerBeast, setSelectedPlayerBeast] = useState<Beast | null>(null)
  const [selectedEnemyBeast, setSelectedEnemyBeast] = useState<Beast | null>(null)
  const [battleMode, setBattleMode] = useState<BattleMode>('pve')
  const [battleState, setBattleState] = useState<BattleState>('preparation')
  const [battleEngine, setBattleEngine] = useState<BattleEngine | null>(null)
  const [battleLogs, setBattleLogs] = useState<BattleLogEntry[]>([])
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null)
  const [currentTurn, setCurrentTurn] = useState(0)
  const [activePlayer, setActivePlayer] = useState<'player' | 'enemy'>('player')
  const [damageNumbers, setDamageNumbers] = useState<{player?: number, enemy?: number}>({})
  const [settings, setSettings] = useState<BattleSettings>({
    autoPlay: false,
    battleSpeed: 1.0,
    soundEnabled: true,
    showDamageNumbers: true,
    showSkillEffects: true
  })

  // 初始化选择
  useEffect(() => {
    if (playerBeasts.length > 0 && !selectedPlayerBeast) {
      setSelectedPlayerBeast(playerBeasts[0])
    }
    if (wildBeasts.length > 0 && !selectedEnemyBeast) {
      setSelectedEnemyBeast(wildBeasts[0])
    }
  }, [playerBeasts, wildBeasts, selectedPlayerBeast, selectedEnemyBeast])

  // 添加战斗日志
  const addBattleLog = (type: BattleLogEntry['type'], message: string, data?: any) => {
    const log: BattleLogEntry = {
      id: Date.now().toString() + Math.random(),
      timestamp: Date.now(),
      type,
      message,
      data
    }
    setBattleLogs(prev => [...prev, log])
  }

  // 开始战斗
  const startBattle = () => {
    if (!selectedPlayerBeast || !selectedEnemyBeast) return
    
    const engine = new BattleEngine(selectedPlayerBeast, selectedEnemyBeast)
    setBattleEngine(engine)
    setBattleState('ongoing')
    setBattleLogs([])
    setCurrentTurn(1)
    setActivePlayer('player')
    
    addBattleLog('turn', `战斗开始！${selectedPlayerBeast.name} VS ${selectedEnemyBeast.name}`)
  }

  // 执行玩家行动
  const executePlayerAction = (action: BattleAction) => {
    if (!battleEngine || battleState !== 'ongoing' || activePlayer !== 'player') return
    
    const result = battleEngine.executeTurn(action, null)
    
    // 更新伤害数字
    if (result.playerAction?.damage) {
      setDamageNumbers(prev => ({ ...prev, enemy: result.playerAction.damage }))
      setTimeout(() => setDamageNumbers(prev => ({ ...prev, enemy: undefined })), 2000)
    }
    
    // 添加日志
    if (result.playerAction) {
      addBattleLog('action', `${selectedPlayerBeast?.name} 使用了 ${result.playerAction.skill?.name || '攻击'}`)
      if (result.playerAction.damage > 0) {
        addBattleLog('damage', `对 ${selectedEnemyBeast?.name} 造成了 ${result.playerAction.damage} 点伤害`)
      }
    }
    
    // 检查战斗是否结束
    if (result.battleEnded) {
      setBattleResult(result.result!)
      setBattleState('finished')
      return
    }
    
    // 切换到敌方回合
    setActivePlayer('enemy')
    setCurrentTurn(prev => prev + 1)
    
    // 自动执行敌方行动
    setTimeout(() => {
      executeEnemyAction()
    }, 1000 / settings.battleSpeed)
  }

  // 执行敌方行动
  const executeEnemyAction = () => {
    if (!battleEngine || !selectedEnemyBeast) return
    
    const ai = new BattleAI(selectedEnemyBeast)
    const enemyAction = ai.decideAction(selectedPlayerBeast!, [])
    
    const result = battleEngine.executeTurn(null, enemyAction)
    
    // 更新伤害数字
    if (result.enemyAction?.damage) {
      setDamageNumbers(prev => ({ ...prev, player: result.enemyAction.damage }))
      setTimeout(() => setDamageNumbers(prev => ({ ...prev, player: undefined })), 2000)
    }
    
    // 添加日志
    if (result.enemyAction) {
      addBattleLog('action', `${selectedEnemyBeast.name} 使用了 ${result.enemyAction.skill?.name || '攻击'}`)
      if (result.enemyAction.damage > 0) {
        addBattleLog('damage', `对 ${selectedPlayerBeast?.name} 造成了 ${result.enemyAction.damage} 点伤害`)
      }
    }
    
    // 检查战斗是否结束
    if (result.battleEnded) {
      setBattleResult(result.result!)
      setBattleState('finished')
      return
    }
    
    // 切换回玩家回合
    setActivePlayer('player')
  }

  // 使用技能
  const useSkill = (skill: Skill) => {
    const action: BattleAction = {
      type: 'skill',
      skill,
      target: selectedEnemyBeast!
    }
    executePlayerAction(action)
  }

  // 普通攻击
  const useAttack = () => {
    const action: BattleAction = {
      type: 'attack',
      target: selectedEnemyBeast!
    }
    executePlayerAction(action)
  }

  // 暂停/继续战斗
  const pauseBattle = () => setBattleState('paused')
  const resumeBattle = () => setBattleState('ongoing')

  // 重新开始战斗
  const restartBattle = () => {
    setBattleState('preparation')
    setBattleEngine(null)
    setBattleLogs([])
    setBattleResult(null)
    setCurrentTurn(0)
    setActivePlayer('player')
    setDamageNumbers({})
    
    // 重置神兽状态
    if (selectedPlayerBeast) {
      const resetBeast = {
        ...selectedPlayerBeast,
        attributes: {
          ...selectedPlayerBeast.attributes,
          hp: selectedPlayerBeast.attributes.maxHp,
          spirit: selectedPlayerBeast.attributes.maxSpirit
        }
      }
      setSelectedPlayerBeast(resetBeast)
    }
    
    if (selectedEnemyBeast) {
      const resetBeast = {
        ...selectedEnemyBeast,
        attributes: {
          ...selectedEnemyBeast.attributes,
          hp: selectedEnemyBeast.attributes.maxHp,
          spirit: selectedEnemyBeast.attributes.maxSpirit
        }
      }
      setSelectedEnemyBeast(resetBeast)
    }
  }

  // 更新设置
  const updateSettings = (newSettings: Partial<BattleSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  if (playerBeasts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">暂无神兽</h1>
          <p className="text-gray-600">请先捕获神兽后再进行战斗</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">神兽战斗</h1>
          <p className="text-gray-600">策略对战，展现神兽的真正实力</p>
        </div>

        {/* 战斗模式选择 */}
        {battleState === 'preparation' && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">选择战斗模式</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { mode: 'pve' as BattleMode, name: 'PvE对战', desc: '与野生神兽战斗' },
                { mode: 'pvp' as BattleMode, name: 'PvP对战', desc: '与其他玩家战斗' },
                { mode: 'tournament' as BattleMode, name: '锦标赛', desc: '参加竞技比赛' },
                { mode: 'training' as BattleMode, name: '训练模式', desc: '练习战斗技巧' }
              ].map(({ mode, name, desc }) => (
                <div
                  key={mode}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    battleMode === mode
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setBattleMode(mode)}
                >
                  <div className="font-medium">{name}</div>
                  <div className="text-sm text-gray-600">{desc}</div>
                </div>
              ))}
            </div>

            {/* 神兽选择 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 玩家神兽选择 */}
              <div>
                <h3 className="text-lg font-bold mb-3">选择你的神兽</h3>
                <div className="grid grid-cols-2 gap-3">
                  {playerBeasts.map(beast => (
                    <div
                      key={beast.id}
                      className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                        selectedPlayerBeast?.id === beast.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedPlayerBeast(beast)}
                    >
                      <div className="text-center">
                        <div className="font-medium">{beast.name}</div>
                        <div className="text-sm text-gray-600">Lv.{beast.level}</div>
                        <div className="text-xs text-gray-500">{beast.element}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 敌方神兽选择 */}
              <div>
                <h3 className="text-lg font-bold mb-3">选择对手</h3>
                <div className="grid grid-cols-2 gap-3">
                  {wildBeasts.slice(0, 6).map(beast => (
                    <div
                      key={beast.id}
                      className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                        selectedEnemyBeast?.id === beast.id
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedEnemyBeast(beast)}
                    >
                      <div className="text-center">
                        <div className="font-medium">{beast.name}</div>
                        <div className="text-sm text-gray-600">Lv.{beast.level}</div>
                        <div className="text-xs text-gray-500">{beast.element}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 开始战斗按钮 */}
            <div className="text-center mt-6">
              <button
                onClick={startBattle}
                disabled={!selectedPlayerBeast || !selectedEnemyBeast}
                className={`px-8 py-3 rounded-lg font-bold text-lg transition-colors ${
                  selectedPlayerBeast && selectedEnemyBeast
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Sword className="w-5 h-5 inline mr-2" />
                开始战斗
              </button>
            </div>
          </div>
        )}

        {/* 战斗界面 */}
        {battleState !== 'preparation' && selectedPlayerBeast && selectedEnemyBeast && (
          <div className="space-y-6">
            {/* 战斗场景 */}
            <div className="bg-gradient-to-b from-sky-200 to-green-200 rounded-lg p-6 min-h-96">
              <div className="flex justify-between items-center mb-4">
                <div className="text-lg font-bold">回合 {currentTurn}</div>
                <div className="text-sm text-gray-600">
                  当前行动: {activePlayer === 'player' ? selectedPlayerBeast.name : selectedEnemyBeast.name}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                {/* 玩家神兽 */}
                <div className="order-1">
                  <BeastBattleCard
                    beast={selectedPlayerBeast}
                    isPlayer={true}
                    isActive={activePlayer === 'player'}
                    showDamageNumbers={settings.showDamageNumbers}
                    damageNumber={damageNumbers.player}
                  />
                </div>
                
                {/* 敌方神兽 */}
                <div className="order-2">
                  <BeastBattleCard
                    beast={selectedEnemyBeast}
                    isPlayer={false}
                    isActive={activePlayer === 'enemy'}
                    showDamageNumbers={settings.showDamageNumbers}
                    damageNumber={damageNumbers.enemy}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 技能面板 */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                    战斗行动
                  </h3>
                  
                  {activePlayer === 'player' && battleState === 'ongoing' ? (
                    <div className="space-y-4">
                      {/* 普通攻击 */}
                      <button
                        onClick={useAttack}
                        className="w-full bg-gray-500 text-white p-4 rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center"
                      >
                        <Sword className="w-5 h-5 mr-2" />
                        普通攻击
                      </button>
                      
                      {/* 技能列表 */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedPlayerBeast.skills.map(skill => (
                          <SkillButton
                            key={skill.id}
                            skill={skill}
                            beast={selectedPlayerBeast}
                            disabled={false}
                            onUse={useSkill}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      {battleState === 'paused' ? '战斗已暂停' : '等待对手行动...'}
                    </div>
                  )}
                </div>
              </div>

              {/* 右侧面板 */}
              <div className="space-y-6">
                {/* 战斗控制 */}
                <BattleControls
                  battleState={battleState}
                  settings={settings}
                  onPause={pauseBattle}
                  onResume={resumeBattle}
                  onRestart={restartBattle}
                  onSettingsChange={updateSettings}
                />
                
                {/* 战斗日志 */}
                <BattleLog logs={battleLogs} />
              </div>
            </div>
          </div>
        )}

        {/* 战斗结果弹窗 */}
        {battleResult && (
          <BattleResultPanel
            result={battleResult}
            onClose={() => setBattleResult(null)}
            onRestart={restartBattle}
          />
        )}
      </div>
    </div>
  )
}

export default BeastBattle