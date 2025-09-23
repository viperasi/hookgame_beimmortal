import {
  Beast,
  BattleSession,
  BattleAction,
  BattleResult,
  SkillTemplate,
  BattleState,
  BattleEffect
} from '../types/beast'

// 战斗引擎类
export class BattleEngine {
  private session: BattleSession
  private skillTemplates: SkillTemplate[]

  constructor(session: BattleSession, skillTemplates: SkillTemplate[]) {
    this.session = session
    this.skillTemplates = skillTemplates
  }

  // 执行战斗回合
  executeTurn(action1: BattleAction, action2: BattleAction): BattleResult {
    const beast1 = this.session.beast1
    const beast2 = this.session.beast2

    // 计算行动顺序（速度决定）
    const actions = this.determineActionOrder([
      { action: action1, beast: beast1, target: beast2 },
      { action: action2, beast: beast2, target: beast1 }
    ])

    const turnResults: Record<string, unknown>[] = []

    // 执行每个行动
    for (const { action, beast, target } of actions) {
      if (beast.attributes.hp <= 0 || target.attributes.hp <= 0) {
        break // 战斗已结束
      }

      const actionResult = this.executeAction(action, beast, target)
      turnResults.push(actionResult)

      // 检查战斗是否结束
      if (target.attributes.hp <= 0) {
        break
      }
    }

    // 更新回合数
    this.session.currentTurn++

    // 检查战斗结果
    const battleResult = this.checkBattleEnd()
    
    return {
      turnResults,
      battleEnd: battleResult.isEnd,
      winner: battleResult.winner,
      currentTurn: this.session.currentTurn,
      beast1State: this.getBeastState(beast1),
      beast2State: this.getBeastState(beast2)
    }
  }

  // 确定行动顺序
  private determineActionOrder(actions: Array<{ action: BattleAction; beast: Beast; target: Beast }>) {
    return actions.sort((a, b) => {
      // 优先级：逃跑 > 使用道具 > 技能攻击
      const priorityOrder = { flee: 3, item: 2, skill: 1 }
      const aPriority = priorityOrder[a.action.type]
      const bPriority = priorityOrder[b.action.type]

      if (aPriority !== bPriority) {
        return bPriority - aPriority
      }

      // 相同优先级时，速度快的先行动
      return b.beast.attributes.speed - a.beast.attributes.speed
    })
  }

  // 执行单个行动
  private executeAction(action: BattleAction, attacker: Beast, target: Beast): Record<string, unknown> {
    switch (action.type) {
      case 'skill':
        return this.executeSkill(action.skillId!, attacker, target)
      case 'item':
        return this.executeItem(action.itemId!, attacker)
      case 'flee':
        return this.executeFlee(attacker)
      default:
        throw new Error(`未知的行动类型: ${action.type}`)
    }
  }

  // 执行技能
  private executeSkill(skillId: string, attacker: Beast, target: Beast): Record<string, unknown> {
    const skill = this.skillTemplates.find(s => s.id === skillId)
    if (!skill) {
      throw new Error(`技能不存在: ${skillId}`)
    }

    // 检查MP是否足够
    if (attacker.attributes.mp < skill.mpCost) {
      return {
        type: 'skill_failed',
        reason: 'insufficient_mp',
        attacker: attacker.name,
        skill: skill.name
      }
    }

    // 消耗MP
    attacker.attributes.mp -= skill.mpCost

    const results: Record<string, unknown>[] = []

    // 执行技能效果
    for (const effect of skill.effects) {
      const effectResult = this.applySkillEffect(effect, attacker, target)
      results.push(effectResult)
    }

    return {
      type: 'skill_used',
      attacker: attacker.name,
      target: target.name,
      skill: skill.name,
      effects: results
    }
  }

  // 应用技能效果
  private applySkillEffect(effect: BattleEffect, attacker: Beast, target: Beast): Record<string, unknown> {
    const effectTarget = effect.target === 'self' ? attacker : target
    
    // 检查命中率
    if (effect.probability && Math.random() > effect.probability) {
      return {
        type: 'miss',
        target: effectTarget.name,
        effect: effect.type
      }
    }

    switch (effect.type) {
      case 'damage':
        return this.applyDamage(effect.value, attacker, effectTarget)
      case 'heal':
        return this.applyHeal(effect.value, effectTarget)
      case 'buff':
        return this.applyBuff(effect, effectTarget)
      case 'debuff':
        return this.applyDebuff(effect, effectTarget)
      default:
        return {
          type: 'unknown_effect',
          effect: effect.type
        }
    }
  }

  // 应用伤害
  private applyDamage(baseDamage: number, attacker: Beast, target: Beast): Record<string, unknown> {
    // 计算最终伤害
    const damage = this.calculateDamage(baseDamage, attacker, target)
    
    // 应用伤害
    target.attributes.hp = Math.max(0, target.attributes.hp - damage)

    return {
      type: 'damage',
      attacker: attacker.name,
      target: target.name,
      damage,
      remainingHp: target.attributes.hp,
      isCritical: this.isCriticalHit(attacker, target)
    }
  }

  // 计算伤害
  private calculateDamage(baseDamage: number, attacker: Beast, target: Beast): number {
    // 基础伤害计算
    const attackPower = attacker.attributes.attack
    const defense = target.attributes.defense
    const level = attacker.level

    // 伤害公式：(基础伤害 + 攻击力) * 等级系数 - 防御力
    let damage = (baseDamage + attackPower) * (1 + level * 0.1) - defense * 0.5

    // 属性克制计算（简化版）
    const typeMultiplier = this.getTypeMultiplier()
    damage *= typeMultiplier

    // 暴击计算
    if (this.isCriticalHit(attacker, target)) {
      damage *= 1.5
    }

    // 随机波动 (90%-110%)
    damage *= 0.9 + Math.random() * 0.2

    return Math.floor(Math.max(1, damage))
  }

  // 判断是否暴击
  private isCriticalHit(attacker: Beast, target: Beast): boolean {
    const baseCritRate = 0.05 // 基础暴击率5%
    const speedDiff = attacker.attributes.speed - target.attributes.speed
    const critRate = baseCritRate + Math.max(0, speedDiff * 0.001)
    
    return Math.random() < critRate
  }

  // 获取属性克制倍率
  private getTypeMultiplier(): number {
    // 简化的属性克制系统
    // 实际游戏中可以根据技能类型和神兽类型进行更复杂的计算
    return 1.0
  }

  // 应用治疗
  private applyHeal(healAmount: number, target: Beast): Record<string, unknown> {
    const actualHeal = Math.min(healAmount, target.attributes.maxHp - target.attributes.hp)
    target.attributes.hp += actualHeal

    return {
      type: 'heal',
      target: target.name,
      healAmount: actualHeal,
      currentHp: target.attributes.hp
    }
  }

  // 应用增益效果
  private applyBuff(effect: BattleEffect, target: Beast): Record<string, unknown> {
    // 简化的增益系统
    return {
      type: 'buff',
      target: target.name,
      buff: effect.buffType,
      duration: effect.duration || 3
    }
  }

  // 应用减益效果
  private applyDebuff(effect: BattleEffect, target: Beast): Record<string, unknown> {
    // 简化的减益系统
    return {
      type: 'debuff',
      target: target.name,
      debuff: effect.debuffType,
      duration: effect.duration || 3
    }
  }

  // 执行道具使用
  private executeItem(itemId: string, user: Beast): Record<string, unknown> {
    // 简化的道具系统
    switch (itemId) {
      case 'health_potion': {
        const healAmount = Math.min(50, user.attributes.maxHp - user.attributes.hp)
        user.attributes.hp += healAmount
        return {
          type: 'item_used',
          user: user.name,
          item: '生命药水',
          effect: 'heal',
          value: healAmount
        }
      }
      case 'mana_potion': {
        const mpRestore = Math.min(30, user.attributes.maxMp - user.attributes.mp)
        user.attributes.mp += mpRestore
        return {
          type: 'item_used',
          user: user.name,
          item: '法力药水',
          effect: 'mp_restore',
          value: mpRestore
        }
      }
      default:
        return {
          type: 'item_failed',
          reason: 'unknown_item',
          item: itemId
        }
    }
  }

  // 执行逃跑
  private executeFlee(beast: Beast): Record<string, unknown> {
    // 逃跑成功率基于速度
    const fleeRate = Math.min(0.8, beast.attributes.speed / 100)
    const success = Math.random() < fleeRate

    return {
      type: 'flee',
      beast: beast.name,
      success
    }
  }

  // 检查战斗是否结束
  private checkBattleEnd(): { isEnd: boolean; winner?: Beast } {
    const beast1 = this.session.beast1
    const beast2 = this.session.beast2

    if (beast1.attributes.hp <= 0) {
      return { isEnd: true, winner: beast2 }
    }
    
    if (beast2.attributes.hp <= 0) {
      return { isEnd: true, winner: beast1 }
    }

    // 检查回合数限制（防止无限战斗）
    if (this.session.currentTurn >= 50) {
      // 平局，HP多的获胜
      const winner = beast1.attributes.hp > beast2.attributes.hp ? beast1 : beast2
      return { isEnd: true, winner }
    }

    return { isEnd: false }
  }

  // 获取神兽战斗状态
  private getBeastState(beast: Beast): BattleState {
    return {
      id: beast.id,
      name: beast.name,
      level: beast.level,
      hp: beast.attributes.hp,
      maxHp: beast.attributes.maxHp,
      mp: beast.attributes.mp,
      maxMp: beast.attributes.maxMp,
      attack: beast.attributes.attack,
      defense: beast.attributes.defense,
      speed: beast.attributes.speed,
      spirit: beast.attributes.spirit,
      status: beast.status,
      buffs: [],
      debuffs: []
    }
  }

  // 获取当前战斗会话
  getSession(): BattleSession {
    return this.session
  }

  // 更新战斗会话
  updateSession(updates: Partial<BattleSession>): void {
    Object.assign(this.session, updates)
  }
}

// 战斗引擎工厂函数
export function createBattleEngine(
  beast1: Beast,
  beast2: Beast,
  skillTemplates: SkillTemplate[]
): BattleEngine {
  const session: BattleSession = {
    id: `battle_${Date.now()}`,
    beast1: { ...beast1 }, // 创建副本避免修改原始数据
    beast2: { ...beast2 },
    currentTurn: 1,
    status: 'active',
    history: [],
    createdAt: Date.now()
  }

  return new BattleEngine(session, skillTemplates)
}

// 战斗AI决策
export class BattleAI {
  private beast: Beast
  private opponent: Beast
  private skillTemplates: SkillTemplate[]

  constructor(beast: Beast, opponent: Beast, skillTemplates: SkillTemplate[]) {
    this.beast = beast
    this.opponent = opponent
    this.skillTemplates = skillTemplates
  }

  // 决定下一步行动
  decideAction(): BattleAction {
    // 简单的AI决策逻辑
    
    // 如果HP过低，尝试治疗
    if (this.beast.attributes.hp < this.beast.attributes.maxHp * 0.3) {
      const healSkill = this.findHealSkill()
      if (healSkill && this.beast.attributes.mp >= healSkill.mpCost) {
        return { type: 'skill', skillId: healSkill.id }
      }
    }

    // 如果MP不足，使用基础攻击或道具
    if (this.beast.attributes.mp < 10) {
      return { type: 'item', itemId: 'mana_potion' }
    }

    // 选择最佳攻击技能
    const attackSkill = this.findBestAttackSkill()
    if (attackSkill) {
      return { type: 'skill', skillId: attackSkill.id }
    }

    // 默认使用基础攻击
    const basicSkill = this.skillTemplates.find(s => s.id === 'basic_attack')
    return { type: 'skill', skillId: basicSkill?.id || 'fire_ball' }
  }

  // 寻找治疗技能
  private findHealSkill(): SkillTemplate | undefined {
    return this.skillTemplates.find(skill => 
      this.beast.skills.includes(skill.id) &&
      skill.type === 'support' &&
      skill.effects.some(effect => effect.type === 'heal')
    )
  }

  // 寻找最佳攻击技能
  private findBestAttackSkill(): SkillTemplate | undefined {
    const attackSkills = this.skillTemplates.filter(skill =>
      this.beast.skills.includes(skill.id) &&
      skill.type === 'attack' &&
      this.beast.attributes.mp >= skill.mpCost
    )

    if (attackSkills.length === 0) return undefined

    // 选择伤害最高的技能
    return attackSkills.reduce((best, current) => {
      const bestDamage = this.estimateSkillDamage(best)
      const currentDamage = this.estimateSkillDamage(current)
      return currentDamage > bestDamage ? current : best
    })
  }

  // 估算技能伤害
  private estimateSkillDamage(skill: SkillTemplate): number {
    const damageEffect = skill.effects.find(effect => effect.type === 'damage')
    if (!damageEffect) return 0

    // 简化的伤害估算
    return damageEffect.value + this.beast.attributes.attack * 0.5
  }
}

// 导出工具函数
export const BattleUtils = {
  // 计算战斗力
  calculatePower(beast: Beast): number {
    const attrs = beast.attributes
    return Math.floor(
      attrs.hp * 0.3 +
      attrs.attack * 2 +
      attrs.defense * 1.5 +
      attrs.speed * 1.2 +
      attrs.spirit * 1.8 +
      beast.level * 10
    )
  },

  // 预测战斗结果
  predictBattleOutcome(beast1: Beast, beast2: Beast): {
    winProbability: number
    powerDifference: number
  } {
    const power1 = this.calculatePower(beast1)
    const power2 = this.calculatePower(beast2)
    const powerDifference = power1 - power2
    
    // 基于战斗力差异计算胜率
    let winProbability = 0.5
    if (powerDifference > 0) {
      winProbability = 0.5 + Math.min(0.4, powerDifference / 1000)
    } else {
      winProbability = 0.5 - Math.min(0.4, Math.abs(powerDifference) / 1000)
    }

    return {
      winProbability,
      powerDifference
    }
  },

  // 生成战斗报告
  generateBattleReport(session: BattleSession, winner: Beast): string {
    const loser = winner.id === session.beast1.id ? session.beast2 : session.beast1
    const duration = Date.now() - session.createdAt
    const minutes = Math.floor(duration / 60000)
    const seconds = Math.floor((duration % 60000) / 1000)

    return `战斗结束！${winner.name} 击败了 ${loser.name}！\n` +
           `战斗持续时间：${minutes}分${seconds}秒\n` +
           `总回合数：${session.currentTurn}\n` +
           `胜者剩余HP：${winner.attributes.hp}/${winner.attributes.maxHp}`
  }
}