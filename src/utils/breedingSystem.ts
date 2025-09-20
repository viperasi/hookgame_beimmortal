import { Beast, BeastTemplate, BeastGenes, BreedingResult, BeastAttributes } from '../types/beast'

// 基因系统
export class GeneticSystem {
  // 生成随机基因
  static generateRandomGenes(): BeastGenes {
    return {
      attack: Math.random(),
      defense: Math.random(),
      speed: Math.random(),
      spirit: Math.random(),
      hp: Math.random(),
      rarity: Math.random(),
      special: Math.random()
    }
  }

  // 从属性计算基因
  static attributesToGenes(attributes: BeastAttributes, maxValues: BeastAttributes): BeastGenes {
    return {
      attack: attributes.attack / maxValues.attack,
      defense: attributes.defense / maxValues.defense,
      speed: attributes.speed / maxValues.speed,
      spirit: attributes.spirit / maxValues.spirit,
      hp: attributes.maxHp / maxValues.maxHp,
      rarity: Math.random(), // 稀有度基因随机
      special: Math.random() // 特殊基因随机
    }
  }

  // 基因交叉（遗传）
  static crossoverGenes(parent1: BeastGenes, parent2: BeastGenes): BeastGenes {
    const offspring: BeastGenes = {
      attack: 0,
      defense: 0,
      speed: 0,
      spirit: 0,
      hp: 0,
      rarity: 0,
      special: 0
    }

    // 对每个基因进行交叉
    Object.keys(offspring).forEach(key => {
      const geneKey = key as keyof BeastGenes
      const crossoverPoint = Math.random()
      
      if (crossoverPoint < 0.45) {
        // 45% 概率继承父亲基因
        offspring[geneKey] = parent1[geneKey]
      } else if (crossoverPoint < 0.9) {
        // 45% 概率继承母亲基因
        offspring[geneKey] = parent2[geneKey]
      } else {
        // 10% 概率基因融合
        offspring[geneKey] = (parent1[geneKey] + parent2[geneKey]) / 2
      }
    })

    return offspring
  }

  // 基因突变
  static mutateGenes(genes: BeastGenes, mutationRate: number = 0.1): BeastGenes {
    const mutated = { ...genes }
    
    Object.keys(mutated).forEach(key => {
      const geneKey = key as keyof BeastGenes
      if (Math.random() < mutationRate) {
        // 突变：在原值基础上增减 ±20%
        const mutationStrength = (Math.random() - 0.5) * 0.4
        mutated[geneKey] = Math.max(0, Math.min(1, mutated[geneKey] + mutationStrength))
      }
    })

    return mutated
  }

  // 基因转换为属性
  static genesToAttributes(genes: BeastGenes, baseTemplate: BeastTemplate): BeastAttributes {
    const baseAttrs = baseTemplate.baseAttributes
    
    return {
      hp: Math.floor(baseAttrs.hp * (0.8 + genes.hp * 0.4)),
      maxHp: Math.floor(baseAttrs.maxHp * (0.8 + genes.hp * 0.4)),
      attack: Math.floor(baseAttrs.attack * (0.8 + genes.attack * 0.4)),
      defense: Math.floor(baseAttrs.defense * (0.8 + genes.defense * 0.4)),
      speed: Math.floor(baseAttrs.speed * (0.8 + genes.speed * 0.4)),
      spirit: Math.floor(baseAttrs.spirit * (0.8 + genes.spirit * 0.4))
    }
  }

  // 计算基因品质分数
  static calculateGeneQuality(genes: BeastGenes): number {
    const weights = {
      attack: 0.2,
      defense: 0.2,
      speed: 0.15,
      spirit: 0.15,
      hp: 0.15,
      rarity: 0.1,
      special: 0.05
    }

    let totalScore = 0
    Object.entries(weights).forEach(([key, weight]) => {
      totalScore += genes[key as keyof BeastGenes] * weight
    })

    return totalScore
  }
}

// 繁殖系统
export class BreedingSystem {
  // 检查繁殖兼容性
  static checkBreedingCompatibility(parent1: Beast, parent2: Beast): {
    compatible: boolean
    reason?: string
    successRate: number
  } {
    // 基本检查
    if (parent1.id === parent2.id) {
      return { compatible: false, reason: '不能自我繁殖', successRate: 0 }
    }

    if (parent1.status !== 'idle' || parent2.status !== 'idle') {
      return { compatible: false, reason: '神兽必须处于空闲状态', successRate: 0 }
    }

    if (parent1.level < 10 || parent2.level < 10) {
      return { compatible: false, reason: '神兽等级必须达到10级', successRate: 0 }
    }

    // 计算成功率
    let successRate = 0.6 // 基础成功率
    
    // 等级影响
    const avgLevel = (parent1.level + parent2.level) / 2
    successRate += Math.min(0.3, avgLevel * 0.01)
    
    // 稀有度影响
    const rarityBonus = {
      common: 0,
      rare: 0.05,
      epic: 0.1,
      legendary: 0.15,
      mythical: 0.2
    }
    successRate += (rarityBonus[parent1.rarity] + rarityBonus[parent2.rarity]) / 2
    
    // 亲密度影响（模拟）
    successRate += 0.1
    
    return {
      compatible: true,
      successRate: Math.min(0.95, successRate)
    }
  }

  // 执行繁殖
  static async performBreeding(
    parent1: Beast,
    parent2: Beast,
    templates: BeastTemplate[]
  ): Promise<BreedingResult> {
    const compatibility = this.checkBreedingCompatibility(parent1, parent2)
    
    if (!compatibility.compatible) {
      return {
        success: false,
        reason: compatibility.reason || '繁殖失败',
        offspring: null,
        cost: { gold: 0, items: [] }
      }
    }

    // 繁殖成本
    const cost = this.calculateBreedingCost(parent1, parent2)
    
    // 成功率检查
    const success = Math.random() < compatibility.successRate
    
    if (!success) {
      return {
        success: false,
        reason: '繁殖失败，请稍后再试',
        offspring: null,
        cost
      }
    }

    // 生成后代
    const offspring = this.generateOffspring(parent1, parent2, templates)
    
    return {
      success: true,
      offspring,
      cost,
      parents: [parent1.id, parent2.id]
    }
  }

  // 生成后代
  private static generateOffspring(
    parent1: Beast,
    parent2: Beast,
    templates: BeastTemplate[]
  ): Beast {
    // 选择模板（优先选择父母的模板，有小概率突变为新模板）
    let selectedTemplate: BeastTemplate
    const mutationChance = 0.05
    
    if (Math.random() < mutationChance) {
      // 突变：随机选择模板
      selectedTemplate = templates[Math.floor(Math.random() * templates.length)]
    } else {
      // 继承：随机选择父母之一的模板
      const parentTemplates = templates.filter(t => 
        t.id === parent1.templateId || t.id === parent2.templateId
      )
      selectedTemplate = parentTemplates[Math.floor(Math.random() * parentTemplates.length)]
    }

    // 基因遗传
    const parent1Genes = parent1.genes || GeneticSystem.attributesToGenes(
      parent1.attributes,
      selectedTemplate.baseAttributes
    )
    const parent2Genes = parent2.genes || GeneticSystem.attributesToGenes(
      parent2.attributes,
      selectedTemplate.baseAttributes
    )
    
    let offspringGenes = GeneticSystem.crossoverGenes(parent1Genes, parent2Genes)
    offspringGenes = GeneticSystem.mutateGenes(offspringGenes, 0.15)
    
    // 生成属性
    const attributes = GeneticSystem.genesToAttributes(offspringGenes, selectedTemplate)
    
    // 确定稀有度
    const rarity = this.determineOffspringRarity(parent1, parent2, offspringGenes)
    
    // 生成技能（继承父母技能的组合）
    const inheritedSkills = this.inheritSkills(parent1, parent2)
    
    // 创建后代神兽
    const offspring: Beast = {
      id: `beast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: this.generateOffspringName(parent1, parent2),
      templateId: selectedTemplate.id,
      level: 1,
      experience: 0,
      attributes,
      skills: inheritedSkills,
      status: 'idle',
      rarity,
      genes: offspringGenes,
      ownerId: parent1.ownerId,
      capturedAt: new Date(),
      lastActive: new Date(),
      training: {
        isTraining: false,
        trainingType: null,
        startTime: null,
        endTime: null,
        progress: 0
      },
      breeding: {
        canBreed: false,
        breedingCooldown: null,
        offspringCount: 0
      },
      equipment: [],
      battleStats: {
        battlesWon: 0,
        battlesLost: 0,
        totalDamageDealt: 0,
        totalDamageTaken: 0
      }
    }

    return offspring
  }

  // 确定后代稀有度
  private static determineOffspringRarity(
    parent1: Beast,
    parent2: Beast,
    genes: BeastGenes
  ): Beast['rarity'] {
    const rarityValues = {
      common: 1,
      rare: 2,
      epic: 3,
      legendary: 4,
      mythical: 5
    }
    
    const parent1Value = rarityValues[parent1.rarity]
    const parent2Value = rarityValues[parent2.rarity]
    const avgParentRarity = (parent1Value + parent2Value) / 2
    
    // 基因品质影响稀有度
    const geneQuality = GeneticSystem.calculateGeneQuality(genes)
    const rarityBonus = geneQuality * 2 // 最高可提升2个等级
    
    const finalRarity = Math.min(5, Math.max(1, Math.round(avgParentRarity + rarityBonus)))
    
    const rarityNames: Beast['rarity'][] = ['common', 'rare', 'epic', 'legendary', 'mythical']
    return rarityNames[finalRarity - 1]
  }

  // 技能继承
  private static inheritSkills(parent1: Beast, parent2: Beast): string[] {
    const allParentSkills = [...new Set([...parent1.skills, ...parent2.skills])]
    const inheritedSkills: string[] = []
    
    // 每个技能有50%概率被继承
    allParentSkills.forEach(skill => {
      if (Math.random() < 0.5) {
        inheritedSkills.push(skill)
      }
    })
    
    // 确保至少继承一个技能
    if (inheritedSkills.length === 0 && allParentSkills.length > 0) {
      inheritedSkills.push(allParentSkills[Math.floor(Math.random() * allParentSkills.length)])
    }
    
    return inheritedSkills.slice(0, 4) // 最多4个技能
  }

  // 生成后代名称
  private static generateOffspringName(parent1: Beast, parent2: Beast): string {
    const prefixes = ['小', '幼', '新生', '初代']
    const suffixes = ['之子', '之女', '后裔', '传承']
    
    const usePrefix = Math.random() < 0.5
    
    if (usePrefix) {
      const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
      const parentName = Math.random() < 0.5 ? parent1.name : parent2.name
      return `${prefix}${parentName}`
    } else {
      const suffix = suffixes[Math.floor(Math.random() * suffixes.length)]
      const parentName = Math.random() < 0.5 ? parent1.name : parent2.name
      return `${parentName}${suffix}`
    }
  }

  // 计算繁殖成本
  private static calculateBreedingCost(parent1: Beast, parent2: Beast): {
    gold: number
    items: Array<{ id: string; quantity: number }>
  } {
    const baseCost = 1000
    const levelMultiplier = (parent1.level + parent2.level) / 2
    const rarityMultiplier = {
      common: 1,
      rare: 1.5,
      epic: 2,
      legendary: 3,
      mythical: 5
    }
    
    const parent1Multiplier = rarityMultiplier[parent1.rarity]
    const parent2Multiplier = rarityMultiplier[parent2.rarity]
    const avgRarityMultiplier = (parent1Multiplier + parent2Multiplier) / 2
    
    const totalCost = Math.floor(baseCost * levelMultiplier * avgRarityMultiplier)
    
    return {
      gold: totalCost,
      items: [
        { id: 'breeding_essence', quantity: 1 },
        { id: 'love_potion', quantity: Math.floor(avgRarityMultiplier) }
      ]
    }
  }

  // 预测繁殖结果
  static predictBreedingOutcome(
    parent1: Beast,
    parent2: Beast
  ): {
    successRate: number
    estimatedRarity: Beast['rarity']
    estimatedAttributes: Partial<BeastAttributes>
    cost: { gold: number; items: Array<{ id: string; quantity: number }> }
  } {
    const compatibility = this.checkBreedingCompatibility(parent1, parent2)
    const cost = this.calculateBreedingCost(parent1, parent2)
    
    // 模拟基因交叉来预测结果
    const parent1Genes = parent1.genes || GeneticSystem.generateRandomGenes()
    const parent2Genes = parent2.genes || GeneticSystem.generateRandomGenes()
    const predictedGenes = GeneticSystem.crossoverGenes(parent1Genes, parent2Genes)
    
    const estimatedRarity = this.determineOffspringRarity(parent1, parent2, predictedGenes)
    
    // 估算属性范围
    const estimatedAttributes = {
      attack: Math.floor((parent1.attributes.attack + parent2.attributes.attack) / 2 * (0.8 + predictedGenes.attack * 0.4)),
      defense: Math.floor((parent1.attributes.defense + parent2.attributes.defense) / 2 * (0.8 + predictedGenes.defense * 0.4)),
      speed: Math.floor((parent1.attributes.speed + parent2.attributes.speed) / 2 * (0.8 + predictedGenes.speed * 0.4)),
      spirit: Math.floor((parent1.attributes.spirit + parent2.attributes.spirit) / 2 * (0.8 + predictedGenes.spirit * 0.4))
    }
    
    return {
      successRate: compatibility.successRate,
      estimatedRarity,
      estimatedAttributes,
      cost
    }
  }
}

// 繁殖管理器
export class BreedingManager {
  private static breedingQueue: Map<string, {
    parent1Id: string
    parent2Id: string
    startTime: Date
    endTime: Date
    status: 'pending' | 'in_progress' | 'completed' | 'failed'
  }> = new Map()

  // 开始繁殖过程
  static startBreeding(
    parent1: Beast,
    parent2: Beast,
    duration: number = 24 * 60 * 60 * 1000 // 24小时
  ): string {
    const breedingId = `breeding_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const startTime = new Date()
    const endTime = new Date(startTime.getTime() + duration)
    
    this.breedingQueue.set(breedingId, {
      parent1Id: parent1.id,
      parent2Id: parent2.id,
      startTime,
      endTime,
      status: 'in_progress'
    })
    
    return breedingId
  }

  // 检查繁殖进度
  static checkBreedingProgress(breedingId: string): {
    status: 'pending' | 'in_progress' | 'completed' | 'failed'
    progress: number
    timeRemaining: number
  } | null {
    const breeding = this.breedingQueue.get(breedingId)
    if (!breeding) return null
    
    const now = new Date()
    const totalTime = breeding.endTime.getTime() - breeding.startTime.getTime()
    const elapsedTime = now.getTime() - breeding.startTime.getTime()
    const progress = Math.min(1, elapsedTime / totalTime)
    const timeRemaining = Math.max(0, breeding.endTime.getTime() - now.getTime())
    
    return {
      status: breeding.status,
      progress,
      timeRemaining
    }
  }

  // 完成繁殖
  static completeBreeding(breedingId: string): boolean {
    const breeding = this.breedingQueue.get(breedingId)
    if (!breeding) return false
    
    const now = new Date()
    if (now < breeding.endTime) return false
    
    breeding.status = 'completed'
    return true
  }

  // 获取所有繁殖记录
  static getAllBreedingRecords(): Array<{
    id: string
    parent1Id: string
    parent2Id: string
    startTime: Date
    endTime: Date
    status: string
  }> {
    return Array.from(this.breedingQueue.entries()).map(([id, breeding]) => ({
      id,
      ...breeding
    }))
  }
}