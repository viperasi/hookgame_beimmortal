import { Beast, BeastAttributes, TrainingType, BeastTemplate } from '../types/beast'

// AI行为决策系统
export class AIBehaviorSystem {
  // 行为权重配置
  private static behaviorWeights = {
    aggressive: { attack: 0.4, defense: 0.1, speed: 0.3, spirit: 0.2 },
    defensive: { attack: 0.1, defense: 0.4, speed: 0.2, spirit: 0.3 },
    balanced: { attack: 0.25, defense: 0.25, speed: 0.25, spirit: 0.25 },
    swift: { attack: 0.2, defense: 0.1, speed: 0.5, spirit: 0.2 },
    mystical: { attack: 0.1, defense: 0.2, speed: 0.2, spirit: 0.5 }
  }

  // 分析神兽性格倾向
  static analyzeBeastPersonality(beast: Beast): keyof typeof AIBehaviorSystem.behaviorWeights {
    const attrs = beast.attributes
    const total = attrs.attack + attrs.defense + attrs.speed + attrs.spirit
    
    const ratios = {
      attack: attrs.attack / total,
      defense: attrs.defense / total,
      speed: attrs.speed / total,
      spirit: attrs.spirit / total
    }

    // 根据属性比例确定性格
    if (ratios.attack > 0.35) return 'aggressive'
    if (ratios.defense > 0.35) return 'defensive'
    if (ratios.speed > 0.35) return 'swift'
    if (ratios.spirit > 0.35) return 'mystical'
    return 'balanced'
  }

  // AI战斗决策
  static makeBattleDecision(beast: Beast, enemy: Beast, availableSkills: string[]): {
    action: 'attack' | 'skill' | 'defend' | 'item'
    skillId?: string
    reasoning: string
  } {
    const personality = this.analyzeBeastPersonality(beast)
    const hpRatio = beast.attributes.hp / beast.attributes.maxHp
    const enemyHpRatio = enemy.attributes.hp / enemy.attributes.maxHp
    
    // 低血量时的保守策略
    if (hpRatio < 0.3) {
      if (Math.random() < 0.6) {
        return {
          action: 'defend',
          reasoning: '血量过低，选择防御'
        }
      }
    }

    // 敌人低血量时的激进策略
    if (enemyHpRatio < 0.2) {
      const attackSkills = availableSkills.filter(skill => 
        skill.includes('attack') || skill.includes('damage')
      )
      if (attackSkills.length > 0) {
        return {
          action: 'skill',
          skillId: attackSkills[Math.floor(Math.random() * attackSkills.length)],
          reasoning: '敌人血量低，使用攻击技能'
        }
      }
    }

    // 根据性格决策
    switch (personality) {
      case 'aggressive':
        if (Math.random() < 0.7 && availableSkills.length > 0) {
          return {
            action: 'skill',
            skillId: availableSkills[Math.floor(Math.random() * availableSkills.length)],
            reasoning: '激进性格，优先使用技能'
          }
        }
        return { action: 'attack', reasoning: '激进性格，选择攻击' }

      case 'defensive':
        if (hpRatio < 0.7 && Math.random() < 0.5) {
          return { action: 'defend', reasoning: '防御性格，血量不满时防御' }
        }
        break

      case 'swift':
        if (beast.attributes.speed > enemy.attributes.speed && Math.random() < 0.6) {
          return { action: 'attack', reasoning: '速度优势，快速攻击' }
        }
        break

      case 'mystical':
        if (availableSkills.length > 0 && Math.random() < 0.8) {
          return {
            action: 'skill',
            skillId: availableSkills[Math.floor(Math.random() * availableSkills.length)],
            reasoning: '神秘性格，偏好使用技能'
          }
        }
        break
    }

    // 默认攻击
    return { action: 'attack', reasoning: '标准攻击' }
  }

  // AI训练决策
  static recommendTraining(beast: Beast): {
    trainingType: TrainingType
    duration: number
    reasoning: string
  } {
    const attrs = beast.attributes
    const personality = this.analyzeBeastPersonality(beast)
    
    // 找出最弱的属性
    const weakestAttr = Object.entries({
      attack: attrs.attack,
      defense: attrs.defense,
      speed: attrs.speed,
      spirit: attrs.spirit
    }).sort(([,a], [,b]) => a - b)[0][0] as keyof BeastAttributes

    // 根据性格和弱点推荐训练
    const recommendations = {
      aggressive: ['attack', 'speed'],
      defensive: ['defense', 'hp'],
      swift: ['speed', 'attack'],
      mystical: ['spirit', 'defense'],
      balanced: [weakestAttr]
    }

    const preferredTraining = recommendations[personality]
    const trainingType = preferredTraining[Math.floor(Math.random() * preferredTraining.length)] as TrainingType
    
    // 根据等级和属性差距决定训练时长
    const baseDuration = 2 * 60 * 60 * 1000 // 2小时
    const levelMultiplier = 1 + (beast.level * 0.1)
    const duration = Math.floor(baseDuration * levelMultiplier)

    return {
      trainingType,
      duration,
      reasoning: `${personality}性格神兽，推荐强化${trainingType}属性`
    }
  }

  // AI自动行为执行
  static executeAutoBehavior(beast: Beast): {
    action: string
    result: string
    attributeChanges?: Partial<BeastAttributes>
  } {
    const personality = this.analyzeBeastPersonality(beast)
    const hpRatio = beast.attributes.hp / beast.attributes.maxHp
    
    // 自动恢复
    if (hpRatio < 0.5) {
      const healAmount = Math.floor(beast.attributes.maxHp * 0.1)
      return {
        action: 'auto_heal',
        result: `${beast.name}自动恢复了${healAmount}点生命值`,
        attributeChanges: {
          hp: Math.min(beast.attributes.maxHp, beast.attributes.hp + healAmount)
        }
      }
    }

    // 自动训练（低概率）
    if (Math.random() < 0.1) {
      const training = this.recommendTraining(beast)
      return {
        action: 'auto_training',
        result: `${beast.name}开始自主训练${training.trainingType}`,
      }
    }

    // 自动探索（获得少量经验）
    if (Math.random() < 0.2) {
      const expGain = Math.floor(beast.level * 2 + Math.random() * 10)
      return {
        action: 'auto_explore',
        result: `${beast.name}自主探索，获得了${expGain}点经验`
      }
    }

    return {
      action: 'idle',
      result: `${beast.name}正在休息`
    }
  }
}

// 成长算法系统
export class GrowthAlgorithm {
  // 经验值计算
  static calculateExpRequirement(level: number): number {
    return Math.floor(100 * Math.pow(1.2, level - 1))
  }

  // 等级提升
  static levelUp(beast: Beast): {
    newLevel: number
    attributeGains: BeastAttributes
    skillsLearned: string[]
  } {
    const newLevel = beast.level + 1
    const personality = AIBehaviorSystem.analyzeBeastPersonality(beast)
    const weights = AIBehaviorSystem.behaviorWeights[personality]
    
    // 基础属性增长
    const baseGrowth = {
      hp: 10 + Math.floor(Math.random() * 5),
      maxHp: 10 + Math.floor(Math.random() * 5),
      attack: 3 + Math.floor(Math.random() * 3),
      defense: 3 + Math.floor(Math.random() * 3),
      speed: 3 + Math.floor(Math.random() * 3),
      spirit: 3 + Math.floor(Math.random() * 3)
    }

    // 根据性格调整成长
    const attributeGains: BeastAttributes = {
      hp: Math.floor(baseGrowth.hp * (1 + weights.attack * 0.5)),
      maxHp: Math.floor(baseGrowth.maxHp * (1 + weights.attack * 0.5)),
      attack: Math.floor(baseGrowth.attack * (1 + weights.attack)),
      defense: Math.floor(baseGrowth.defense * (1 + weights.defense)),
      speed: Math.floor(baseGrowth.speed * (1 + weights.speed)),
      spirit: Math.floor(baseGrowth.spirit * (1 + weights.spirit))
    }

    // 技能学习（特定等级解锁）
    const skillsLearned: string[] = []
    const skillUnlockLevels = [5, 10, 15, 20, 25, 30]
    
    if (skillUnlockLevels.includes(newLevel)) {
      // 根据性格学习对应技能
      const skillsByPersonality = {
        aggressive: [`attack_boost_${newLevel}`, `fury_strike_${newLevel}`],
        defensive: [`shield_wall_${newLevel}`, `damage_reduction_${newLevel}`],
        swift: [`speed_boost_${newLevel}`, `quick_strike_${newLevel}`],
        mystical: [`mana_shield_${newLevel}`, `spirit_blast_${newLevel}`],
        balanced: [`balanced_strike_${newLevel}`, `adaptive_defense_${newLevel}`]
      }
      
      const availableSkills = skillsByPersonality[personality]
      skillsLearned.push(availableSkills[Math.floor(Math.random() * availableSkills.length)])
    }

    return {
      newLevel,
      attributeGains,
      skillsLearned
    }
  }

  // 训练效果计算
  static calculateTrainingEffect(
    beast: Beast,
    trainingType: TrainingType,
    duration: number,
    intensity: number = 1
  ): {
    attributeGains: Partial<BeastAttributes>
    experienceGain: number
    fatigueGain: number
  } {
    const baseDuration = 60 * 60 * 1000 // 1小时
    const durationMultiplier = duration / baseDuration
    const personality = AIBehaviorSystem.analyzeBeastPersonality(beast)
    
    // 基础训练效果
    const baseEffects = {
      attack: { attack: 2, experience: 10 },
      defense: { defense: 2, experience: 10 },
      speed: { speed: 2, experience: 10 },
      spirit: { spirit: 2, experience: 10 },
      hp: { hp: 5, maxHp: 5, experience: 8 },
      endurance: { hp: 3, defense: 1, experience: 12 }
    }

    const effect = baseEffects[trainingType] || baseEffects.endurance
    
    // 计算最终效果
    const attributeGains: Partial<BeastAttributes> = {}
    Object.entries(effect).forEach(([attr, value]) => {
      if (attr !== 'experience') {
        const personalityBonus = personality === 'balanced' ? 1.1 : 
          (AIBehaviorSystem.behaviorWeights[personality][attr as keyof BeastAttributes] || 0) + 1
        
        attributeGains[attr as keyof BeastAttributes] = Math.floor(
          value * durationMultiplier * intensity * personalityBonus
        )
      }
    })

    const experienceGain = Math.floor(
      effect.experience * durationMultiplier * intensity * (1 + beast.level * 0.05)
    )
    
    const fatigueGain = Math.floor(duration / (30 * 60 * 1000) * intensity) // 每30分钟1点疲劳

    return {
      attributeGains,
      experienceGain,
      fatigueGain
    }
  }

  // 自适应成长
  static adaptiveGrowth(beast: Beast, recentBattles: Array<{
    won: boolean
    enemyLevel: number
    damageDealt: number
    damageTaken: number
  }>): {
    recommendedTraining: TrainingType[]
    growthDirection: string
    reasoning: string
  } {
    if (recentBattles.length === 0) {
      return {
        recommendedTraining: ['endurance'],
        growthDirection: 'balanced',
        reasoning: '缺乏战斗数据，建议均衡发展'
      }
    }

    const winRate = recentBattles.filter(b => b.won).length / recentBattles.length
    const avgDamageDealt = recentBattles.reduce((sum, b) => sum + b.damageDealt, 0) / recentBattles.length
    const avgDamageTaken = recentBattles.reduce((sum, b) => sum + b.damageTaken, 0) / recentBattles.length
    const avgEnemyLevel = recentBattles.reduce((sum, b) => sum + b.enemyLevel, 0) / recentBattles.length
    
    let recommendedTraining: TrainingType[] = []
    let growthDirection = ''
    let reasoning = ''

    if (winRate < 0.4) {
      // 胜率低，需要全面提升
      if (avgDamageTaken > avgDamageDealt * 1.5) {
        recommendedTraining = ['defense', 'hp']
        growthDirection = 'defensive'
        reasoning = '受伤过多，建议提升防御和生命值'
      } else {
        recommendedTraining = ['attack', 'speed']
        growthDirection = 'offensive'
        reasoning = '输出不足，建议提升攻击和速度'
      }
    } else if (winRate > 0.8) {
      // 胜率高，可以专精发展
      const personality = AIBehaviorSystem.analyzeBeastPersonality(beast)
      const weights = AIBehaviorSystem.behaviorWeights[personality]
      
      const strongestAttr = Object.entries(weights)
        .sort(([,a], [,b]) => b - a)[0][0] as TrainingType
      
      recommendedTraining = [strongestAttr]
      growthDirection = 'specialization'
      reasoning = `胜率良好，建议专精发展${strongestAttr}属性`
    } else {
      // 胜率中等，根据战斗表现调整
      if (avgEnemyLevel > beast.level) {
        recommendedTraining = ['endurance', 'defense']
        growthDirection = 'survival'
        reasoning = '面对高等级敌人，建议提升生存能力'
      } else {
        recommendedTraining = ['attack', 'spirit']
        growthDirection = 'offensive'
        reasoning = '可以更激进地发展攻击能力'
      }
    }

    return {
      recommendedTraining,
      growthDirection,
      reasoning
    }
  }

  // 潜力评估
  static evaluatePotential(beast: Beast): {
    overallPotential: number
    strengthAreas: string[]
    weaknessAreas: string[]
    growthRecommendations: string[]
  } {
    const attrs = beast.attributes
    const level = beast.level
    const genes = beast.genes
    
    // 计算当前实力相对于等级的表现
    const expectedStats = {
      attack: 20 + level * 5,
      defense: 20 + level * 5,
      speed: 20 + level * 5,
      spirit: 20 + level * 5,
      hp: 100 + level * 10
    }

    const performance = {
      attack: attrs.attack / expectedStats.attack,
      defense: attrs.defense / expectedStats.defense,
      speed: attrs.speed / expectedStats.speed,
      spirit: attrs.spirit / expectedStats.spirit,
      hp: attrs.maxHp / expectedStats.hp
    }

    const overallPotential = Object.values(performance).reduce((sum, val) => sum + val, 0) / 5
    
    // 基因潜力加成
    let geneticBonus = 1
    if (genes) {
      const geneAverage = Object.values(genes).reduce((sum, val) => sum + val, 0) / Object.keys(genes).length
      geneticBonus = 0.5 + geneAverage
    }
    
    const finalPotential = overallPotential * geneticBonus

    // 分析强弱项
    const sortedPerformance = Object.entries(performance)
      .sort(([,a], [,b]) => b - a)
    
    const strengthAreas = sortedPerformance.slice(0, 2).map(([attr]) => attr)
    const weaknessAreas = sortedPerformance.slice(-2).map(([attr]) => attr)

    // 成长建议
    const growthRecommendations = []
    if (finalPotential > 1.2) {
      growthRecommendations.push('高潜力神兽，建议重点培养')
      growthRecommendations.push(`发挥${strengthAreas[0]}优势，专精发展`)
    } else if (finalPotential < 0.8) {
      growthRecommendations.push('潜力一般，建议均衡发展')
      growthRecommendations.push(`重点改善${weaknessAreas[0]}短板`)
    } else {
      growthRecommendations.push('潜力中等，可根据战斗需要调整')
      growthRecommendations.push('建议根据队伍配置决定发展方向')
    }

    return {
      overallPotential: finalPotential,
      strengthAreas,
      weaknessAreas,
      growthRecommendations
    }
  }
}

// 智能训练系统
export class IntelligentTrainingSystem {
  // 自动训练计划生成
  static generateTrainingPlan(
    beast: Beast,
    targetAttributes: Partial<BeastAttributes>,
    timeLimit: number
  ): {
    plan: Array<{
      trainingType: TrainingType
      duration: number
      expectedGains: Partial<BeastAttributes>
    }>
    totalTime: number
    efficiency: number
  } {
    const plan: Array<{
      trainingType: TrainingType
      duration: number
      expectedGains: Partial<BeastAttributes>
    }> = []
    
    let remainingTime = timeLimit
    const currentAttrs = { ...beast.attributes }
    
    // 计算需要提升的属性
    const gaps = Object.entries(targetAttributes).map(([attr, target]) => ({
      attribute: attr as keyof BeastAttributes,
      gap: (target || 0) - (currentAttrs[attr as keyof BeastAttributes] || 0),
      priority: (target || 0) / (currentAttrs[attr as keyof BeastAttributes] || 1)
    })).filter(item => item.gap > 0).sort((a, b) => b.priority - a.priority)

    // 为每个需要提升的属性安排训练
    for (const { attribute, gap } of gaps) {
      if (remainingTime <= 0) break
      
      const trainingType = attribute as TrainingType
      const sessionDuration = Math.min(remainingTime, 4 * 60 * 60 * 1000) // 最多4小时一次
      
      const effect = GrowthAlgorithm.calculateTrainingEffect(
        beast,
        trainingType,
        sessionDuration
      )
      
      plan.push({
        trainingType,
        duration: sessionDuration,
        expectedGains: effect.attributeGains
      })
      
      remainingTime -= sessionDuration
      
      // 更新当前属性（模拟训练效果）
      Object.entries(effect.attributeGains).forEach(([attr, gain]) => {
        if (currentAttrs[attr as keyof BeastAttributes] !== undefined) {
          currentAttrs[attr as keyof BeastAttributes] += gain || 0
        }
      })
    }

    const totalTime = timeLimit - remainingTime
    const efficiency = totalTime > 0 ? (plan.length / (totalTime / (60 * 60 * 1000))) : 0

    return {
      plan,
      totalTime,
      efficiency
    }
  }

  // 训练效果优化
  static optimizeTraining(
    beast: Beast,
    availableTime: number,
    priority: 'balanced' | 'attack' | 'defense' | 'speed' | 'spirit'
  ): {
    optimalSchedule: Array<{
      trainingType: TrainingType
      duration: number
      restPeriod: number
    }>
    expectedResults: BeastAttributes
  } {
    const personality = AIBehaviorSystem.analyzeBeastPersonality(beast)
    const weights = AIBehaviorSystem.behaviorWeights[personality]
    
    // 根据优先级调整权重
    let adjustedWeights = { ...weights }
    if (priority !== 'balanced') {
      adjustedWeights = {
        attack: priority === 'attack' ? 0.6 : 0.1,
        defense: priority === 'defense' ? 0.6 : 0.1,
        speed: priority === 'speed' ? 0.6 : 0.1,
        spirit: priority === 'spirit' ? 0.6 : 0.1
      }
    }

    const optimalSchedule: Array<{
      trainingType: TrainingType
      duration: number
      restPeriod: number
    }> = []
    
    let remainingTime = availableTime
    const sessionDuration = 2 * 60 * 60 * 1000 // 2小时训练
    const restDuration = 30 * 60 * 1000 // 30分钟休息
    
    // 按权重分配训练时间
    const trainingTypes: TrainingType[] = ['attack', 'defense', 'speed', 'spirit']
    const sortedTypes = trainingTypes.sort((a, b) => 
      adjustedWeights[b] - adjustedWeights[a]
    )
    
    for (const trainingType of sortedTypes) {
      const weight = adjustedWeights[trainingType]
      const allocatedTime = Math.floor(availableTime * weight)
      let typeRemainingTime = allocatedTime
      
      while (typeRemainingTime >= sessionDuration && remainingTime >= sessionDuration) {
        optimalSchedule.push({
          trainingType,
          duration: sessionDuration,
          restPeriod: restDuration
        })
        
        typeRemainingTime -= sessionDuration + restDuration
        remainingTime -= sessionDuration + restDuration
      }
    }

    // 计算预期结果
    const expectedResults = { ...beast.attributes }
    optimalSchedule.forEach(session => {
      const effect = GrowthAlgorithm.calculateTrainingEffect(
        beast,
        session.trainingType,
        session.duration
      )
      
      Object.entries(effect.attributeGains).forEach(([attr, gain]) => {
        if (expectedResults[attr as keyof BeastAttributes] !== undefined) {
          expectedResults[attr as keyof BeastAttributes] += gain || 0
        }
      })
    })

    return {
      optimalSchedule,
      expectedResults
    }
  }
}