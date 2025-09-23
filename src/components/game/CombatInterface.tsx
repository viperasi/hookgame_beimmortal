import React, { useState } from 'react'
import { useCombatStore } from '../../store/combatStore'
import { useGameStore } from '../../store/gameStore'
import { 
    BASIC_ENEMIES 
} from '../../types/combat'
import { Sword, Heart, Zap, Target, ArrowRight } from 'lucide-react'

const CombatInterface: React.FC = () => {
  const { 
    combatState, 
    startCombat, 
    endCombat, 
    isPlayerTurn,
    canUseSkill,
    useSkill: executeSkill
  } = useCombatStore()
  
  const { player } = useGameStore()
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null)
  const [showCombatLog, setShowCombatLog] = useState(false)

  // 如果没有战斗状态，显示战斗准备界面
  if (!combatState) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-900 to-black text-white p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8 text-red-400">
            战斗系统
          </h1>
          
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-4 text-yellow-400">
              选择对手
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {BASIC_ENEMIES.map(enemy => (
                <div 
                  key={enemy.id}
                  className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors cursor-pointer border border-gray-600"
                  onClick={() => startCombat([enemy])}
                >
                  <h3 className="text-lg font-semibold text-red-300 mb-2">
                    {enemy.name}
                  </h3>
                  <p className="text-gray-300 text-sm mb-3">
                    {enemy.description}
                  </p>
                  
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-yellow-400">
                      等级 {enemy.level}
                    </span>
                    <span className="text-green-400">
                      {enemy.type}
                    </span>
                  </div>
                  
                  <div className="mt-2 flex justify-between text-xs text-gray-400">
                    <span>生命: {enemy.maxHp}</span>
                    <span>攻击: {enemy.attack}</span>
                    <span>防御: {enemy.defense}</span>
                  </div>
                  
                  <div className="mt-2 text-xs text-blue-400">
                    奖励: {enemy.experienceReward}经验 + {enemy.spiritStoneReward}灵石
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-blue-400">
              玩家状态
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">
                  {player.hp}
                </div>
                <div className="text-sm text-gray-400">生命值</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400">
                  {player.attack || 10}
                </div>
                <div className="text-sm text-gray-400">攻击力</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {player.defense || 5}
                </div>
                <div className="text-sm text-gray-400">防御力</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">
                  {player.speed || 8}
                </div>
                <div className="text-sm text-gray-400">速度</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 战斗结束界面
  if (!combatState.isActive) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-900 to-black text-white p-6 flex items-center justify-center">
        <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full text-center">
          <h1 className="text-3xl font-bold mb-6">
            {combatState.isVictory ? (
              <span className="text-green-400">胜利！</span>
            ) : (
              <span className="text-red-400">失败！</span>
            )}
          </h1>
          
          {combatState.isVictory && (
            <div className="mb-6 space-y-2">
              <div className="text-yellow-400">
                获得经验: {combatState.experienceGained}
              </div>
              <div className="text-blue-400">
                获得灵石: {combatState.spiritStonesGained}
              </div>
              
              {combatState.itemsDropped && combatState.itemsDropped.length > 0 && (
                <div className="text-green-400">
                  <div>获得物品:</div>
                  {combatState.itemsDropped.map((item, index) => (
                    <div key={index} className="text-sm">
                      {item.itemId} x{item.quantity}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          <button
            onClick={() => {
              useCombatStore.setState({ combatState: null })
            }}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    )
  }

  // 主战斗界面
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 to-black text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* 战斗信息栏 */}
        <div className="bg-gray-800 rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center">
            <div className="text-lg font-semibold">
              回合 {combatState.turnNumber} - {combatState.phase}
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={() => setShowCombatLog(!showCombatLog)}
                className="bg-gray-600 hover:bg-gray-700 px-3 py-1 rounded text-sm transition-colors"
              >
                {showCombatLog ? '隐藏' : '显示'}战斗记录
              </button>
              
              <button
                onClick={() => endCombat(false)}
                className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition-colors"
              >
                逃跑
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 玩家区域 */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-blue-400 flex items-center gap-2">
              <Heart className="w-5 h-5" />
              {combatState.player.name}
            </h2>
            
            {/* 玩家生命值 */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span>生命值</span>
                <span>{combatState.player.currentHp}/{combatState.player.maxHp}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-green-500 h-3 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${(combatState.player.currentHp / combatState.player.maxHp) * 100}%` 
                  }}
                />
              </div>
            </div>
            
            {/* 玩家属性 */}
            <div className="grid grid-cols-2 gap-2 text-sm mb-4">
              <div>攻击: {combatState.player.attack}</div>
              <div>防御: {combatState.player.defense}</div>
              <div>速度: {combatState.player.speed}</div>
              <div>命中: {combatState.player.accuracy}%</div>
            </div>
            
            {/* 玩家状态效果 */}
            {combatState.player.statusEffects.length > 0 && (
              <div className="mb-4">
                <div className="text-sm font-semibold mb-2">状态效果:</div>
                <div className="space-y-1">
                  {combatState.player.statusEffects.map((effect, index) => (
                    <div key={index} className="text-xs bg-gray-700 rounded px-2 py-1">
                      {effect.name} ({effect.duration}回合)
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 战斗区域 */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-red-400 flex items-center gap-2">
              <Sword className="w-5 h-5" />
              敌人
            </h2>
            
            <div className="space-y-4">
              {combatState.enemies.map((enemy) => (
                <div 
                  key={enemy.id}
                  className={`border rounded-lg p-3 transition-all cursor-pointer ${
                    selectedTarget === enemy.id 
                      ? 'border-yellow-400 bg-yellow-900/20' 
                      : 'border-gray-600 hover:border-gray-500'
                  } ${enemy.currentHp <= 0 ? 'opacity-50' : ''}`}
                  onClick={() => {
                    if (enemy.currentHp > 0 && isPlayerTurn()) {
                      setSelectedTarget(enemy.id)
                    }
                  }}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">{enemy.name}</span>
                    {selectedTarget === enemy.id && (
                      <Target className="w-4 h-4 text-yellow-400" />
                    )}
                  </div>
                  
                  {/* 敌人生命值 */}
                  <div className="mb-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span>HP</span>
                      <span>{enemy.currentHp}/{enemy.maxHp}</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${(enemy.currentHp / enemy.maxHp) * 100}%` 
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* 敌人状态效果 */}
                  {enemy.statusEffects.length > 0 && (
                    <div className="text-xs space-y-1">
                      {enemy.statusEffects.map((effect, effectIndex) => (
                        <div key={effectIndex} className="bg-gray-700 rounded px-1 py-0.5">
                          {effect.name} ({effect.duration})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 技能和动作区域 */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-yellow-400 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              技能
            </h2>
            
            {isPlayerTurn() ? (
              <div className="space-y-3">
                {/* 技能列表 */}
                <div className="space-y-2">
                  {combatState.player.skills.map(skill => (
                    <button
                      key={skill.id}
                      onClick={() => setSelectedSkill(skill.id)}
                      disabled={!canUseSkill(skill.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        selectedSkill === skill.id
                          ? 'border-yellow-400 bg-yellow-900/20'
                          : 'border-gray-600 hover:border-gray-500'
                      } ${!canUseSkill(skill.id) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold">{skill.name}</span>
                        {skill.manaCost > 0 && (
                          <span className="text-blue-400 text-sm">
                            {skill.manaCost} MP
                          </span>
                        )}
                      </div>
                      
                      <div className="text-xs text-gray-400">
                        {skill.description}
                      </div>
                      
                      {skill.currentCooldown > 0 && (
                        <div className="text-xs text-red-400 mt-1">
                          冷却: {skill.currentCooldown}回合
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                
                {/* 执行按钮 */}
                {selectedSkill && selectedTarget && (
                  <button
                    onClick={() => {
                      const skillToUse = selectedSkill
                      const targetToAttack = selectedTarget
                      setSelectedSkill(null)
                      setSelectedTarget(null)
                      // 使用战斗系统执行技能
                      if (skillToUse && targetToAttack) {
                      executeSkill(skillToUse, targetToAttack);
                    }
                    }}
                    className="w-full bg-green-600 hover:bg-green-700 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    执行技能
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                
                {selectedSkill && !selectedTarget && (
                  <div className="text-center text-yellow-400 text-sm">
                    请选择目标
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-400">
                等待敌人行动...
              </div>
            )}
          </div>
        </div>

        {/* 战斗记录 */}
        {showCombatLog && (
          <div className="bg-gray-800 rounded-lg p-4 mt-4">
            <h3 className="text-lg font-semibold mb-3">战斗记录</h3>
            <div className="max-h-40 overflow-y-auto space-y-1">
              {combatState.combatLog.slice(-10).map((action, index) => (
                <div key={action.id} className="text-sm text-gray-300">
                  <span className="text-yellow-400">#{combatState.combatLog.length - 10 + index + 1}</span>
                  {' '}{action.description}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CombatInterface