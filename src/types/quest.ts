import { FiveElements } from './elements'
import { EquipmentRarity } from './equipment'

export enum QuestType {
  Cultivation = '修炼任务',
  Battle = '战斗任务',
  Collection = '收集任务',
  Exploration = '探索任务'
}

export enum QuestDifficulty {
  Easy = 1,
  Normal = 2,
  Hard = 3,
  VeryHard = 4,
  Extreme = 5
}

export interface QuestReward {
  spiritStones: number
  experience: number
  cultivation: number
  itemId?: string
  itemType?: 'equipment' | 'consumable' | 'material'
  itemQuantity?: number
}

export interface Quest {
  id: string
  title: string
  description: string
  type: QuestType
  difficulty: QuestDifficulty
  requiredLevel: number
  timeRequired: number // 以秒为单位
  element?: FiveElements // 部分任务可能与特定五行属性相关
  reward: QuestReward
  completed: boolean
  inProgress: boolean
  progress: number // 0-100
}

// 随机生成任务的工具函数
export const generateRandomQuest = (playerLevel: number): Quest => {
  // 任务类型
  const questTypes = Object.values(QuestType)
  const randomType = questTypes[Math.floor(Math.random() * questTypes.length)]
  
  // 任务难度，基于玩家等级随机选择
  const difficultyRange = Math.min(5, Math.ceil(playerLevel / 5))
  const randomDifficulty = Math.max(1, Math.floor(Math.random() * difficultyRange) + 1) as QuestDifficulty
  
  // 随机选择五行属性
  const elements = Object.values(FiveElements)
  const randomElement = elements[Math.floor(Math.random() * elements.length)]
  
  // 生成任务ID
  const questId = `quest_${Date.now()}_${Math.floor(Math.random() * 1000)}`
  
  // 基于类型和难度生成任务描述
  let title = ''
  let description = ''
  
  switch (randomType) {
    case QuestType.Cultivation:
      title = `${randomDifficulty >= 3 ? '高级' : ''}修炼心得`
      description = `通过${randomDifficulty >= 3 ? '高强度' : ''}修炼来提升修为，体悟天地之道。`
      break
    case QuestType.Battle:
      title = `讨伐${randomDifficulty >= 3 ? '凶险' : ''}妖兽`
      description = `前往${['幽暗森林', '荒芜山脉', '云雾峰', '碧水湖', '落日沙漠'][Math.floor(Math.random() * 5)]}讨伐作恶多端的妖兽。`
      break
    case QuestType.Collection:
      title = `采集${randomDifficulty >= 3 ? '珍稀' : ''}灵药`
      description = `前往${['幽谷', '悬崖', '深潭', '古洞', '雪山'][Math.floor(Math.random() * 5)]}采集${randomElement}属性灵药。`
      break
    case QuestType.Exploration:
      title = `探索${randomDifficulty >= 3 ? '神秘' : ''}遗迹`
      description = `探索传说中的远古${['洞府', '宗门', '秘境', '墓葬', '战场'][Math.floor(Math.random() * 5)]}，寻找机缘。`
      break
  }
  
  // 根据难度计算任务时间和奖励
  const baseTime = 30 // 基础时间30秒
  const timeRequired = baseTime * randomDifficulty
  
  const baseSpiritStones = 50
  const baseExperience = 20
  const baseCultivation = 30
  
  const reward: QuestReward = {
    spiritStones: baseSpiritStones * randomDifficulty * (0.8 + Math.random() * 0.4),
    experience: baseExperience * randomDifficulty * (0.8 + Math.random() * 0.4),
    cultivation: baseCultivation * randomDifficulty * (0.8 + Math.random() * 0.4)
  }
  
  // 难度较高的任务有几率给予物品奖励
  if (randomDifficulty >= 3 && Math.random() > 0.7) {
    // 70%几率获得材料，20%几率获得消耗品，10%几率获得装备
    const itemRoll = Math.random()
    if (itemRoll > 0.9) {
      reward.itemType = 'equipment'
      // 装备稀有度与难度挂钩
      const maxRarity = Math.min(randomDifficulty + 1, 5) as EquipmentRarity
      reward.itemId = `random_equipment_${maxRarity}`
    } else if (itemRoll > 0.7) {
      reward.itemType = 'consumable'
      reward.itemId = `random_potion`
      reward.itemQuantity = Math.floor(Math.random() * 3) + 1
    } else {
      reward.itemType = 'material'
      reward.itemId = `random_material`
      reward.itemQuantity = Math.floor(Math.random() * 5) + 1
    }
  }
  
  return {
    id: questId,
    title,
    description,
    type: randomType,
    difficulty: randomDifficulty,
    requiredLevel: Math.max(1, playerLevel - Math.floor(Math.random() * 3)),
    timeRequired,
    element: randomType === QuestType.Collection ? randomElement : undefined,
    reward,
    completed: false,
    inProgress: false,
    progress: 0
  }
} 