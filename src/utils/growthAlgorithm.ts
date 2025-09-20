import { Beast, BeastAttributes, TrainingType, TrainingIntensity } from '../types/beast'

export interface TrainingEffect {
  attributeGains: Partial<BeastAttributes>
  experienceGain: number
  fatigueGain: number
}

export interface PotentialEvaluation {
  overallPotential: number
  strengthAreas: string[]
  weaknessAreas: string[]
  growthRecommendations: string[]
}

export class GrowthAlgorithm {
  /**
   * 计算训练效果
   */
  static calculateTrainingEffect(
    beast: Beast,
    trainingType: TrainingType,
    duration: number, // 毫秒
    intensity: TrainingIntensity
  ): TrainingEffect {
    const baseGain = Math.floor(duration / (1000 * 60)) // 每分钟的基础收益
    const intensityMultiplier = this.getIntensityMultiplier(intensity)
    const levelMultiplier = 1 + (beast.level * 0.1) // 等级越高，收益越大
    
    const finalGain = Math.floor(baseGain * intensityMultiplier * levelMultiplier)
    
    const attributeGains: Partial<BeastAttributes> = {}
    
    // 根据训练类型分配属性收益
    switch (trainingType) {
      case 'strength':
        attributeGains.attack = finalGain
        break
      case 'defense':
        attributeGains.defense = finalGain
        break
      case 'speed':
        attributeGains.speed = finalGain
        break
      case 'health':
        attributeGains.health = finalGain * 2 // 生命值收益更高
        break
    }
    
    const experienceGain = Math.floor(finalGain * 10)
    const fatigueGain = this.getFatigueGain(intensity, duration)
    
    return {
      attributeGains,
      experienceGain,
      fatigueGain
    }
  }
  
  /**
   * 评估神兽潜力
   */
  static evaluatePotential(beast: Beast): PotentialEvaluation {
    const attrs = beast.attributes
    const total = attrs.attack + attrs.defense + attrs.speed + attrs.health
    const average = total / 4
    
    // 计算综合潜力（基于当前属性和等级）
    const levelFactor = beast.level / 100
    const attributeFactor = total / 1000
    const overallPotential = Math.min(1, (levelFactor + attributeFactor) / 2)
    
    // 找出优势和劣势领域
    const attributeMap = {
      attack: '攻击',
      defense: '防御', 
      speed: '速度',
      health: '生命'
    }
    
    const strengthAreas: string[] = []
    const weaknessAreas: string[] = []
    
    Object.entries(attrs).forEach(([key, value]) => {
      if (value > average * 1.2) {
        strengthAreas.push(attributeMap[key as keyof BeastAttributes])
      } else if (value < average * 0.8) {
        weaknessAreas.push(attributeMap[key as keyof BeastAttributes])
      }
    })
    
    // 生成成长建议
    const growthRecommendations: string[] = []
    
    if (weaknessAreas.length > 0) {
      growthRecommendations.push(`重点提升${weaknessAreas.join('、')}属性`)
    }
    
    if (strengthAreas.length > 0) {
      growthRecommendations.push(`继续强化${strengthAreas.join('、')}优势`)
    }
    
    if (beast.fatigue > 60) {
      growthRecommendations.push('注意控制训练强度，避免过度疲劳')
    }
    
    if (beast.level < 10) {
      growthRecommendations.push('当前等级较低，建议多进行基础训练')
    }
    
    return {
      overallPotential,
      strengthAreas,
      weaknessAreas,
      growthRecommendations
    }
  }
  
  /**
   * 获取强度倍数
   */
  private static getIntensityMultiplier(intensity: TrainingIntensity): number {
    switch (intensity) {
      case 'light': return 1.0
      case 'moderate': return 1.5
      case 'intense': return 2.0
      default: return 1.0
    }
  }
  
  /**
   * 计算疲劳度增加
   */
  private static getFatigueGain(intensity: TrainingIntensity, duration: number): number {
    const baseFatigue = Math.floor(duration / (1000 * 60 * 10)) // 每10分钟增加基础疲劳
    
    switch (intensity) {
      case 'light': return baseFatigue * 1
      case 'moderate': return baseFatigue * 2
      case 'intense': return baseFatigue * 3
      default: return baseFatigue
    }
  }
}