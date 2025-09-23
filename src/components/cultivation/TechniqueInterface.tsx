import React from 'react'
import { useGameStore } from '../../store/gameStore'
import { Technique, TechniqueType } from '../../types/technique'
import { elementColors, FiveElements } from '../../types/elements'

export const TechniqueInterface: React.FC = () => {
  const { 
    player, 
    availableTechniques, 
    learnTechnique, 
    activateTechnique, 
    deactivateTechnique, 
    practiceTechnique,
    getPlayerTechniques,
    getActiveTechniques
  } = useGameStore()

  const playerTechniques = getPlayerTechniques()
  const activeTechniques = getActiveTechniques()
  
  // 过滤出玩家可学习的功法（满足要求且尚未学习的）
  const learnableTechniques = availableTechniques.filter(technique => 
    !playerTechniques.some(t => t.id === technique.id) && 
    player.level >= technique.requiredLevel && 
    player.cultivation >= technique.requiredCultivation
  )

  // 渲染技能类型对应的标识颜色
  const getTypeColor = (type: TechniqueType) => {
    switch (type) {
      case TechniqueType.Attack:
        return 'text-red-500'
      case TechniqueType.Defense:
        return 'text-blue-500'
      case TechniqueType.Cultivation:
        return 'text-green-500'
      case TechniqueType.Movement:
        return 'text-yellow-500'
      case TechniqueType.Control:
        return 'text-purple-500'
      case TechniqueType.Healing:
        return 'text-pink-500'
      default:
        return 'text-gray-500'
    }
  }

  // 渲染功法等级标识
  const renderLevelIndicator = (level: number) => {
    const levels = []
    for (let i = 0; i < level; i++) {
      levels.push(<span key={i} className="text-yellow-400">★</span>)
    }
    for (let i = level; i < 11; i++) {
      levels.push(<span key={i + 100} className="text-gray-600">☆</span>)
    }
    return levels
  }

  // 获取元素对应的颜色
  const getElementColor = (element: FiveElements) => {
    return elementColors[element] || '#FFFFFF'
  }

  // 渲染功法项
  const renderTechniqueItem = (technique: Technique, status: 'active' | 'learned' | 'learnable') => {
    const isActive = status === 'active'
    const isLearned = status === 'learned'
    const isLearnable = status === 'learnable'
    
    return (
      <div 
        key={technique.id} 
        className={`mb-3 p-3 rounded-lg ${
          isActive ? 'bg-gray-700 border-2 border-yellow-500' : 
          isLearned ? 'bg-gray-700' : 'bg-gray-800'
        }`}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold">
            <span style={{ color: getElementColor(technique.element) }}>【{technique.element}】</span>
            {technique.name}
          </h3>
          <span className={getTypeColor(technique.type)}>{technique.type}</span>
        </div>
        <p className="text-sm text-gray-300 my-1">{technique.description}</p>
        <div className="mt-1 text-sm">
          <div className="flex justify-between">
            <div>等级: {renderLevelIndicator(technique.level)}</div>
            {!isLearnable && (
              <div>
                经验: {technique.experience}/{technique.maxExperience}
                <div className="w-24 bg-gray-600 rounded-full h-1.5 mt-1">
                  <div 
                    className="bg-blue-500 h-1.5 rounded-full" 
                    style={{ width: `${(technique.experience / technique.maxExperience) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
          {technique.attackBoost > 0 && <div>攻击加成: +{technique.attackBoost}</div>}
          {technique.defenseBoost > 0 && <div>防御加成: +{technique.defenseBoost}</div>}
          {technique.speedBoost > 0 && <div>速度加成: +{technique.speedBoost}</div>}
          {technique.maxHpBoost > 0 && <div>生命加成: +{technique.maxHpBoost}</div>}
          {technique.cultivationBoost > 1 && (
            <div>修炼加成: +{((technique.cultivationBoost - 1) * 100).toFixed(0)}%</div>
          )}
        </div>
        
        <div className="mt-3 flex justify-between">
          {isLearnable && (
            <button
              onClick={() => learnTechnique(technique.id)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded text-sm"
            >
              学习
            </button>
          )}
          
          {isLearned && !isActive && (
            <button
              onClick={() => activateTechnique(technique.id)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded text-sm"
              disabled={activeTechniques.length >= 3}
            >
              激活
            </button>
          )}
          
          {isActive && (
            <button
              onClick={() => deactivateTechnique(technique.id)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded text-sm"
            >
              取消激活
            </button>
          )}
          
          {(isLearned || isActive) && (
            <button
              onClick={() => practiceTechnique(technique.id)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-1 rounded text-sm"
              disabled={technique.experience >= technique.maxExperience}
            >
              修炼
            </button>
          )}
        </div>
        
        {isLearnable && (
          <div className="mt-2 text-xs text-gray-400">
            要求: 等级 {technique.requiredLevel}，修为 {technique.requiredCultivation}
          </div>
        )}
      </div>
    )
  }

  return (
    <section className="bg-gray-800 p-4 rounded-lg">
      <h2 className="text-xl mb-4">功法</h2>
      
      {activeTechniques.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2">已激活功法 ({activeTechniques.length}/3)</h3>
          <div className="space-y-2">
            {activeTechniques.map(technique => renderTechniqueItem(technique, 'active'))}
          </div>
        </div>
      )}
      
      {playerTechniques.length > activeTechniques.length && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2">已学功法</h3>
          <div className="space-y-2">
            {playerTechniques
              .filter(technique => !activeTechniques.some(t => t.id === technique.id))
              .map(technique => renderTechniqueItem(technique, 'learned'))}
          </div>
        </div>
      )}
      
      {learnableTechniques.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-2">可学功法</h3>
          <div className="space-y-2">
            {learnableTechniques.map(technique => renderTechniqueItem(technique, 'learnable'))}
          </div>
        </div>
      )}
      
      {playerTechniques.length === 0 && learnableTechniques.length === 0 && (
        <p className="text-gray-400 text-center py-4">
          尚未发现任何可学习的功法，请提升修为和等级
        </p>
      )}
    </section>
  )
}