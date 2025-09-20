import { create } from 'zustand'
import { 
  CombatState, 
  CombatParticipant, 
  CombatAction, 
  CombatActionType, 
  CombatPhase, 
  CombatSkill, 
  CombatStatus, 
  Enemy, 
  BASIC_COMBAT_SKILLS,
  CombatSkillType
} from '../types/combat'
import { useGameStore } from './gameStore'
import { useBodyCultivationStore } from './bodyCultivationStore'

interface CombatStore {
  // 战斗状态
  combatState: CombatState | null
  
  // 战斗操作
  startCombat: (enemies: Enemy[]) => void
  endCombat: (isVictory: boolean) => void
  executePlayerAction: (action: CombatAction) => void
  executeEnemyTurn: () => void
  nextTurn: () => void
  
  // 技能和状态效果
  useSkill: (skillId: string, targetId: string) => void
  applyStatusEffect: (targetId: string, status: CombatStatus) => void
  updateStatusEffects: () => void
  
  // 伤害计算
  calculateDamage: (attacker: CombatParticipant, target: CombatParticipant, skill: CombatSkill) => number
  calculateElementalModifier: (targetResistance: number) => number
  
  // 辅助函数
  getParticipantById: (id: string) => CombatParticipant | null
  isPlayerTurn: () => boolean
  canUseSkill: (skillId: string) => boolean
  getAvailableTargets: (skillTargetType: string) => CombatParticipant[]
}

export const useCombatStore = create<CombatStore>((set, get) => ({
  combatState: null,

  startCombat: (enemies: Enemy[]) => {
    const gameStore = useGameStore.getState()
    const bodyStore = useBodyCultivationStore.getState()
    
    if (enemies.length === 0) return
    
    // 计算装备属性加成
    const equipmentBonus = gameStore.getEquipmentBonus()
    
    // 计算体修属性加成
    const bodyAttributes = bodyStore.state.attributes
    
    // 获取已学习的功法技能
    const learnedTechniques = gameStore.player.techniques || []
    const playerSkills = [
      ...BASIC_COMBAT_SKILLS.filter(skill => skill.id === 'basic_attack'), // 基础攻击
      ...BASIC_COMBAT_SKILLS.filter(skill => 
        learnedTechniques.some(tech => tech === skill.id)
      )
    ]
    
    // 创建玩家战斗参与者（包含装备加成和体修加成）
    const playerParticipant: CombatParticipant = {
      id: 'player',
      name: gameStore.player.name,
      // level: gameStore.player.level, // 暂时注释，CombatParticipant接口中没有level属性
      maxHp: gameStore.player.maxHp + equipmentBonus.maxHp + (bodyAttributes.constitution * 5), // 体质增加生命值
      currentHp: gameStore.player.hp,
      attack: gameStore.player.attack + equipmentBonus.attack + Math.floor(bodyAttributes.strength * 0.8), // 力量增加攻击力
      defense: gameStore.player.defense + equipmentBonus.defense + Math.floor(bodyAttributes.constitution * 0.6), // 体质增加防御力
      speed: gameStore.player.speed + equipmentBonus.speed + Math.floor(bodyAttributes.agility * 0.7), // 敏捷增加速度
      accuracy: 0.9 + (bodyAttributes.agility * 0.001), // 敏捷提升命中率
      evasion: 0.1 + (bodyAttributes.agility * 0.001), // 敏捷提升闪避率
      criticalChance: 0.1 + (bodyAttributes.strength * 0.001), // 力量提升暴击率
      criticalMultiplier: 1.5 + (bodyAttributes.endurance * 0.01), // 耐力提升暴击倍数
      skills: playerSkills,
      statusEffects: [],
      isPlayer: true
    }
    
    // 创建敌人战斗参与者
    const enemyParticipants: CombatParticipant[] = enemies.map(enemy => ({
      id: enemy.id,
      name: enemy.name,
      maxHp: enemy.maxHp,
      currentHp: enemy.currentHp,
      attack: enemy.attack,
      defense: enemy.defense,
      speed: enemy.speed,
      accuracy: enemy.accuracy,
      evasion: enemy.evasion,
      criticalChance: enemy.criticalChance,
      criticalMultiplier: enemy.criticalMultiplier,
      skills: enemy.skills,
      statusEffects: [],
      isPlayer: false
    }))
    
    // 计算行动顺序（按速度排序）
    const allParticipants = [playerParticipant, ...enemyParticipants]
    const turnOrder = allParticipants
      .sort((a, b) => b.speed - a.speed)
      .map(p => p.id)
    
    set({
      combatState: {
        id: `combat_${Date.now()}`,
        isActive: true,
        phase: CombatPhase.Preparation,
        turnNumber: 1,
        currentTurn: 0,
        player: playerParticipant,
        enemies: enemyParticipants,
        combatLog: [],
        turnOrder: turnOrder,
        turns: [],
        canEscape: true,
        autoMode: false
      }
    })
    
    // 开始第一回合
    setTimeout(() => {
      get().nextTurn()
    }, 1000)
  },

  endCombat: (isVictory: boolean) => {
    const state = get().combatState
    if (!state) return
    
    const gameStore = useGameStore.getState()
    
    if (isVictory) {
      // 计算奖励
      let totalExp = 0
      let totalSpiritStones = 0
      const droppedItems: any[] = []
      
      state.enemies.forEach(enemy => {
          // 基础奖励（临时简化）
          totalExp += enemy.maxHp * 2 // 根据敌人血量计算经验
          totalSpiritStones += Math.floor(enemy.maxHp / 10) // 根据敌人血量计算灵石
          
          // TODO: 实现掉落系统
        })
      
      // 应用奖励
      gameStore.addExperience(totalExp)
      gameStore.addSpiritStones(totalSpiritStones)
      
      // 添加掉落物品到背包（暂时都添加为材料）
      // TODO: 实现具体的资源添加方法
      if (droppedItems.length > 0) {
        droppedItems.forEach(item => {
          // 优先添加到仓库，如果仓库满了则添加到背包
          const warehouseResult = gameStore.addItemToWarehouse(item.type, item.itemId, item.quantity)
          if (!warehouseResult.success) {
            gameStore.addItemToInventory(item.type, item.itemId, item.quantity)
          }
        })
      }
      
      // 额外的修炼经验奖励
      // 修炼经验加成已在下方处理
      
      // 根据使用的技能类型给予相应的修炼经验
      const combatLog = state.combatLog.filter(action => action.actorId === 'player')
      let qiExpGain = 0
      let bodyExpGain = 0
      
      combatLog.forEach(action => {
        if (action.skillId) {
          const skill = state.player.skills.find(s => s.id === action.skillId)
          if (skill?.element) {
            qiExpGain += Math.floor(Math.random() * 3) + 2 // 使用元素技能获得气修经验
          } else if (skill?.type === CombatSkillType.Attack) {
            bodyExpGain += Math.floor(Math.random() * 3) + 2 // 使用物理攻击获得体修经验
          }
        }
      })
      
      // 应用修炼经验
      if (qiExpGain > 0) {
        gameStore.addExperience(qiExpGain)
      }
      if (bodyExpGain > 0) {
        // 通过gameStore的方法增加体修经验
        // 这里暂时使用普通经验，实际应该有专门的体修经验方法
        gameStore.addExperience(bodyExpGain)
      }
      
      set({
        combatState: {
          ...state,
          isActive: false,
          phase: CombatPhase.Victory,
          isVictory: true,
          experienceGained: totalExp,
          spiritStonesGained: totalSpiritStones,
          itemsDropped: droppedItems
        }
      })

      // 触发成就检查
      import('./achievementStore').then(({ useAchievementStore }) => {
        const achievementStore = useAchievementStore.getState()
      
      // 更新战斗相关成就进度
      achievementStore.updateAchievementProgress('combat_win_1', 1) // 胜利1次
      achievementStore.updateAchievementProgress('combat_win_10', 1) // 胜利10次
      achievementStore.updateAchievementProgress('combat_win_100', 1) // 胜利100次
      
      // 检查是否是连胜
      const gameStore = useGameStore.getState()
      // 这里可以添加连胜逻辑，需要在gameStore中维护连胜计数
      
      // 检查击败的敌人类型
      state.enemies.forEach(enemy => {
        if (enemy.currentHp <= 0) {
          achievementStore.updateAchievementProgress('enemy_defeat_total', 1)
          
          // 根据敌人类型更新特定成就
          if (enemy.name.includes('妖兽')) {
            achievementStore.updateAchievementProgress('defeat_beast', 1)
          }
          if (enemy.name.includes('修士')) {
            achievementStore.updateAchievementProgress('defeat_cultivator', 1)
          }
        }
      })
      })
    } else {
      set({
        combatState: {
          ...state,
          isActive: false,
          phase: CombatPhase.Defeat,
          isVictory: false
        }
      })
    }
  },

  executePlayerAction: (action: CombatAction) => {
    const state = get().combatState
    if (!state || !state.isActive) return
    
    // 执行玩家动作
    const updatedLog = [...state.combatLog, action]
    
    set({
      combatState: {
        ...state,
        combatLog: updatedLog
      }
    })
    
    // 检查战斗是否结束
    const allEnemiesDead = state.enemies.every(enemy => enemy.currentHp <= 0)
    if (allEnemiesDead) {
      get().endCombat(true)
      return
    }
    
    // 进入下一回合
    setTimeout(() => {
      get().nextTurn()
    }, 1000)
  },

  executeEnemyTurn: () => {
    const state = get().combatState
    if (!state || !state.isActive) return
    
    const currentParticipantId = state.turnOrder[state.currentTurn]
    const enemy = state.enemies.find(e => e.id === currentParticipantId)
    
    if (!enemy || enemy.currentHp <= 0) {
      get().nextTurn()
      return
    }
    
    // 简单的AI：随机选择技能攻击玩家
    const availableSkills = enemy.skills.filter(skill => skill.currentCooldown === 0)
    const selectedSkill = availableSkills[Math.floor(Math.random() * availableSkills.length)]
    
    if (selectedSkill) {
      const damage = get().calculateDamage(enemy, state.player, selectedSkill)
      const isHit = Math.random() * 100 < selectedSkill.accuracy
      const isCritical = isHit && Math.random() * 100 < selectedSkill.criticalChance
      
      const finalDamage = isHit ? (isCritical ? damage * selectedSkill.criticalMultiplier : damage) : 0
      
      // 应用伤害
      const updatedPlayer = {
        ...state.player,
        currentHp: Math.max(0, state.player.currentHp - finalDamage)
      }
      
      const action: CombatAction = {
        id: `action_${Date.now()}`,
        type: CombatActionType.Skill,
        actorId: enemy.id,
        targetId: 'player',
        skillId: selectedSkill.id,
        damage: finalDamage,
        isCritical,
        isHit,
        description: `${enemy.name}使用${selectedSkill.name}${isHit ? `造成${finalDamage}点伤害` : '但是没有命中'}`
      }
      
      set({
        combatState: {
          ...state,
          player: updatedPlayer,
          combatLog: [...state.combatLog, action]
        }
      })
      
      // 检查玩家是否死亡
      if (updatedPlayer.currentHp <= 0) {
        get().endCombat(false)
        return
      }
    }
    
    // 进入下一回合
    setTimeout(() => {
      get().nextTurn()
    }, 1500)
  },

  nextTurn: () => {
    const state = get().combatState
    if (!state || !state.isActive) return
    
    // 更新状态效果
    get().updateStatusEffects()
    
    // 移动到下一个参与者
    const nextTurnIndex = (state.currentTurn + 1) % state.turnOrder.length
    const isNewRound = nextTurnIndex === 0
    
    const newTurnNumber = isNewRound ? state.turnNumber + 1 : state.turnNumber
    const currentParticipantId = state.turnOrder[nextTurnIndex]
    
    // 确定当前阶段
    let newPhase = CombatPhase.PlayerTurn
    if (currentParticipantId !== 'player') {
      newPhase = CombatPhase.EnemyTurn
    }
    
    set({
      combatState: {
        ...state,
        currentTurn: nextTurnIndex,
        turnNumber: newTurnNumber,
        phase: newPhase
      }
    })
    
    // 如果是敌人回合，自动执行
    if (currentParticipantId !== 'player') {
      setTimeout(() => {
        get().executeEnemyTurn()
      }, 500)
    }
  },

  useSkill: (skillId: string, targetId: string) => {
    const state = get().combatState
    if (!state || !state.isActive || !get().isPlayerTurn()) return
    
    const skill = state.player.skills.find(s => s.id === skillId)
    const target = get().getParticipantById(targetId)
    
    if (!skill || !target || !get().canUseSkill(skillId)) return
    
    let action: CombatAction
    
    if (skill.type === CombatSkillType.Attack) {
      const damage = get().calculateDamage(state.player, target, skill)
      const isHit = Math.random() * 100 < skill.accuracy
      const isCritical = isHit && Math.random() * 100 < skill.criticalChance
      
      const finalDamage = isHit ? (isCritical ? damage * skill.criticalMultiplier : damage) : 0
      
      // 应用伤害
      if (target.isPlayer) {
        set({
          combatState: {
            ...state,
            player: {
              ...state.player,
              currentHp: Math.max(0, state.player.currentHp - finalDamage)
            }
          }
        })
      } else {
        const updatedEnemies = state.enemies.map(enemy => 
          enemy.id === targetId 
            ? { ...enemy, currentHp: Math.max(0, enemy.currentHp - finalDamage) }
            : enemy
        )
        
        set({
          combatState: {
            ...state,
            enemies: updatedEnemies
          }
        })
      }
      
      action = {
        id: `action_${Date.now()}`,
        type: CombatActionType.Skill,
        actorId: 'player',
        targetId,
        skillId,
        damage: finalDamage,
        isCritical,
        isHit,
        description: `使用${skill.name}${isHit ? `造成${finalDamage}点伤害` : '但是没有命中'}`
      }
    } else {
      // 处理其他类型的技能（治疗、增益等）
      action = {
        id: `action_${Date.now()}`,
        type: CombatActionType.Skill,
        actorId: 'player',
        targetId,
        skillId,
        description: `使用${skill.name}`
      }
    }
    
    get().executePlayerAction(action)
  },

  applyStatusEffect: (targetId: string, status: CombatStatus) => {
    const state = get().combatState
    if (!state) return
    
    if (targetId === 'player') {
      const existingEffect = state.player.statusEffects.find(s => s.type === status.type)
      
      if (existingEffect && status.stackable) {
        existingEffect.stacks = Math.min(existingEffect.maxStacks, existingEffect.stacks + 1)
      } else if (!existingEffect) {
        set({
          combatState: {
            ...state,
            player: {
              ...state.player,
              statusEffects: [...state.player.statusEffects, { ...status }]
            }
          }
        })
      }
    } else {
      const updatedEnemies = state.enemies.map(enemy => {
        if (enemy.id === targetId) {
          const existingEffect = enemy.statusEffects.find(s => s.type === status.type)
          
          if (existingEffect && status.stackable) {
            existingEffect.stacks = Math.min(existingEffect.maxStacks, existingEffect.stacks + 1)
            return enemy
          } else if (!existingEffect) {
            return {
              ...enemy,
              statusEffects: [...enemy.statusEffects, { ...status }]
            }
          }
        }
        return enemy
      })
      
      set({
        combatState: {
          ...state,
          enemies: updatedEnemies
        }
      })
    }
  },

  updateStatusEffects: () => {
    const state = get().combatState
    if (!state) return
    
    // 更新玩家状态效果
    const updatedPlayerEffects = state.player.statusEffects
      .map(effect => ({ ...effect, duration: effect.duration - 1 }))
      .filter(effect => effect.duration > 0)
    
    // 更新敌人状态效果
    const updatedEnemies = state.enemies.map(enemy => ({
      ...enemy,
      statusEffects: enemy.statusEffects
        .map(effect => ({ ...effect, duration: effect.duration - 1 }))
        .filter(effect => effect.duration > 0)
    }))
    
    set({
      combatState: {
        ...state,
        player: {
          ...state.player,
          statusEffects: updatedPlayerEffects
        },
        enemies: updatedEnemies
      }
    })
  },

  calculateDamage: (attacker: CombatParticipant, target: CombatParticipant, skill: CombatSkill) => {
    // 基础伤害 = 攻击者攻击力 + 技能伤害
    let baseDamage = attacker.attack + (skill.damage || 0)
    
    // 如果是玩家攻击，考虑修炼等级加成
    if (attacker.isPlayer) {
      const gameStore = useGameStore.getState()
      const bodyStore = useBodyCultivationStore.getState()
      const player = gameStore.player
      
      // 气修等级加成（增加法术伤害）
      if (skill.element && player.cultivation > 0) {
        const qiBonus = Math.floor(player.cultivation / 100) * 2
        baseDamage += qiBonus
      }
      
      // 体修属性加成（使用体修store的属性计算）
      const bodyAttributes = bodyStore.getTotalAttributes()
      if (skill.type === CombatSkillType.Attack) {
        // 力量直接增加物理攻击伤害
        baseDamage += bodyAttributes.strength * 0.8
        
        // 体质增加生命值相关的伤害加成
        const constitutionBonus = bodyAttributes.constitution * 0.3
        baseDamage += constitutionBonus
      }
      
      // 体修境界加成
      const realmBonus = bodyStore.state.realm * 2
      baseDamage += realmBonus
      
      // 内力加成
      const innerPowerBonus = Math.floor(player.internalEnergy.currentEnergy / 100)
      baseDamage += innerPowerBonus
    }
    
    // 防御减免
    const defenseReduction = target.defense * 0.5
    const damageAfterDefense = Math.max(1, baseDamage - defenseReduction)
    
    // 元素克制（如果目标有元素抗性）
    let elementalModifier = 1.0
    if (!target.isPlayer && skill.element) {
      // 这里需要从原始敌人数据获取元素抗性
      elementalModifier = get().calculateElementalModifier(0)
    }
    
    // 随机浮动 (90% - 110%)
    const randomModifier = 0.9 + Math.random() * 0.2
    
    return Math.floor(damageAfterDefense * elementalModifier * randomModifier)
  },

  calculateElementalModifier: (targetResistance: number) => {
    // 基础元素克制计算
    const baseModifier = 1.0 - (targetResistance / 100)
    return Math.max(0.1, baseModifier) // 最少造成10%伤害
  },

  getParticipantById: (id: string) => {
    const state = get().combatState
    if (!state) return null
    
    if (id === 'player') return state.player
    return state.enemies.find(enemy => enemy.id === id) || null
  },

  isPlayerTurn: () => {
    const state = get().combatState
    if (!state) return false
    
    const currentParticipantId = state.turnOrder[state.currentTurn]
    return currentParticipantId === 'player'
  },

  canUseSkill: (skillId: string) => {
    const state = get().combatState
    if (!state) return false
    
    const skill = state.player.skills.find(s => s.id === skillId)
    if (!skill) return false
    
    // 检查冷却时间
    if (skill.currentCooldown > 0) return false
    
    // 检查法力消耗（这里需要从游戏状态获取玩家当前法力值）
    const gameStore = useGameStore.getState()
    if (skill.manaCost > gameStore.player.internalEnergy.currentEnergy) return false
    
    return true
  },

  getAvailableTargets: (skillTargetType: string) => {
    const state = get().combatState
    if (!state) return []
    
    switch (skillTargetType) {
      case 'self':
        return [state.player]
      case 'enemy':
        return state.enemies.filter(enemy => enemy.currentHp > 0)
      case 'all_enemies':
        return state.enemies.filter(enemy => enemy.currentHp > 0)
      case 'all_allies':
        return [state.player]
      default:
        return []
    }
  }
}))

// 导出一些辅助函数供外部使用
export const combatUtils = {
  createBasicAttackAction: (actorId: string, targetId: string, damage: number): CombatAction => ({
    id: `action_${Date.now()}`,
    type: CombatActionType.Attack,
    actorId,
    targetId,
    damage,
    description: `普通攻击造成${damage}点伤害`
  }),
  
  createDefendAction: (actorId: string): CombatAction => ({
    id: `action_${Date.now()}`,
    type: CombatActionType.Defend,
    actorId,
    description: '进入防御姿态'
  })
}