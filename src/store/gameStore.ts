import { create } from 'zustand'
import { Sect, SECTS } from '../types/sect'
import { Technique, BASIC_TECHNIQUES } from '../types/technique'
import { FiveElements } from '../types/elements'
import { Equipment, EquipmentSlot, BASIC_EQUIPMENTS, EquipmentAffix, EquipmentRarity } from '../types/equipment'
import { Quest, generateRandomQuest } from '../types/quest'
import { loadGame as loadSavedGame } from '../services/saveGameService'

interface Player {
  name: string
  level: number
  cultivation: number
  hp: number
  maxHp: number
  attack: number
  defense: number
  speed: number
  experience: number
  immortalBone: boolean
  currentSect: string | null
  element: FiveElements
  techniques: string[] // 已学功法的ID列表
  activeTechniques: string[] // 已激活的功法ID列表，最多可同时激活3个
  equippedItems: {
    [EquipmentSlot.Weapon]: string | null
    [EquipmentSlot.Armor]: string | null
    [EquipmentSlot.Accessory1]: string | null
    [EquipmentSlot.Accessory2]: string | null
  }
}

interface InventoryItem {
  id: string
  type: 'equipment' | 'consumable' | 'material'
  itemId: string
  quantity: number
}

export interface GameState {
  player: Player
  isAutoCultivating: boolean
  lastCultivationTime: number
  resources: {
    spiritStones: number
    herbs: number
    artifacts: number
  }
  inventory: InventoryItem[]
  sects: Sect[]
  availableTechniques: Technique[] // 所有可获得的功法
  availableEquipments: Equipment[] // 所有可获得的装备
  availableQuests: Quest[] // 可接取的任务
  activeQuests: Quest[] // 正在进行的任务
  completedQuests: Quest[] // 已完成的任务
  // Actions
  startAutoCultivation: () => void
  stopAutoCultivation: () => void
  cultivate: () => void
  addExperience: (amount: number) => void
  levelUp: () => void
  joinSect: (sectId: string) => void
  leaveSect: () => void
  // 功法相关操作
  learnTechnique: (techniqueId: string) => void
  activateTechnique: (techniqueId: string) => void
  deactivateTechnique: (techniqueId: string) => void
  practiceTechnique: (techniqueId: string) => void
  getTechniqueById: (techniqueId: string) => Technique | undefined
  getPlayerTechniques: () => Technique[]
  getActiveTechniques: () => Technique[]
  // 装备相关操作
  addItemToInventory: (itemType: 'equipment' | 'consumable' | 'material', itemId: string, quantity: number) => void
  removeItemFromInventory: (inventoryItemId: string, quantity: number) => void
  getInventoryItem: (inventoryItemId: string) => InventoryItem | undefined
  equipItem: (inventoryItemId: string) => void
  unequipItem: (slot: EquipmentSlot) => void
  getEquippedItems: () => (Equipment | null)[]
  getEquipmentById: (equipmentId: string) => Equipment | undefined
  getEquipmentBonus: () => {
    attack: number
    defense: number
    speed: number
    maxHp: number
    cultivationBoost: number
  }
  repairEquipment: (inventoryItemId: string) => void
  // 任务相关操作
  refreshQuests: () => void
  acceptQuest: (questId: string) => void
  abandonQuest: (questId: string) => void
  completeQuest: (questId: string) => void
  updateQuestProgress: (questId: string, progress: number) => void
  // 存档相关操作
  loadSavedGame: (saveId: string) => void
  resetGame: () => void
}

const initialPlayer: Player = {
  name: '凡人',
  level: 1,
  cultivation: 0,
  hp: 100,
  maxHp: 100,
  attack: 10,
  defense: 5,
  speed: 5,
  experience: 0,
  immortalBone: true,
  currentSect: null,
  element: FiveElements.Mu, // 默认为木属性
  techniques: ['jingliangxin'], // 初始拥有静心诀
  activeTechniques: ['jingliangxin'], // 初始激活静心诀
  equippedItems: {
    [EquipmentSlot.Weapon]: 'bronze_sword', // 初始装备铜剑
    [EquipmentSlot.Armor]: 'cloth_robe', // 初始装备布衣
    [EquipmentSlot.Accessory1]: null,
    [EquipmentSlot.Accessory2]: null
  }
}

export const useGameStore = create<GameState>((set, get) => ({
  player: initialPlayer,
  isAutoCultivating: false,
  lastCultivationTime: 0,
  resources: {
    spiritStones: 100, // 初始灵石增加到100
    herbs: 0,
    artifacts: 0
  },
  inventory: [
    // 初始装备
    {
      id: 'inv_1',
      type: 'equipment',
      itemId: 'bronze_sword',
      quantity: 1
    },
    {
      id: 'inv_2',
      type: 'equipment',
      itemId: 'cloth_robe',
      quantity: 1
    }
  ],
  sects: SECTS,
  availableTechniques: BASIC_TECHNIQUES,
  availableEquipments: BASIC_EQUIPMENTS,
  availableQuests: [],
  activeQuests: [],
  completedQuests: [],

  startAutoCultivation: () => {
    set({ isAutoCultivating: true })
    const autoCultivate = () => {
      if (get().isAutoCultivating) {
        get().cultivate()
        setTimeout(autoCultivate, 1000)
      }
    }
    autoCultivate()
  },

  stopAutoCultivation: () => {
    set({ isAutoCultivating: false })
  },

  cultivate: () => {
    const { player, sects } = get()
    let cultivationGain = Math.floor(Math.random() * 10) + 1
    
    // 应用门派加成
    if (player.currentSect) {
      const currentSect = sects.find(sect => sect.id === player.currentSect)
      if (currentSect) {
        cultivationGain = Math.floor(cultivationGain * currentSect.benefits.cultivationSpeed)
      }
    }

    // 应用功法加成
    const activeTechniques = get().getActiveTechniques()
    for (const technique of activeTechniques) {
      if (technique.cultivationBoost > 0) {
        cultivationGain = Math.floor(cultivationGain * technique.cultivationBoost)
      }
    }
    
    // 应用装备加成
    const equipmentBonus = get().getEquipmentBonus()
    if (equipmentBonus.cultivationBoost > 0) {
      cultivationGain = Math.floor(cultivationGain * (1 + equipmentBonus.cultivationBoost))
    }

    set({
      player: {
        ...player,
        cultivation: player.cultivation + cultivationGain
      }
    })
  },

  addExperience: (amount: number) => {
    const { player, sects } = get()
    let newExperience = amount

    // 应用门派加成
    if (player.currentSect) {
      const currentSect = sects.find(sect => sect.id === player.currentSect)
      if (currentSect) {
        newExperience = Math.floor(newExperience * currentSect.benefits.experienceGain)
      }
    }

    const totalExperience = player.experience + newExperience
    const experienceNeeded = player.level * 100

    if (totalExperience >= experienceNeeded) {
      get().levelUp()
    } else {
      set({
        player: {
          ...player,
          experience: totalExperience
        }
      })
    }
  },

  levelUp: () => {
    const { player } = get()
    
    // 获取激活的功法
    const activeTechniques = get().getActiveTechniques()
    
    // 基础属性提升
    let attackBoost = 5
    let defenseBoost = 2
    let speedBoost = 1
    let maxHpBoost = 20
    
    // 应用功法加成
    for (const technique of activeTechniques) {
      attackBoost += technique.attackBoost * 0.1
      defenseBoost += technique.defenseBoost * 0.1
      speedBoost += technique.speedBoost * 0.1
      maxHpBoost += technique.maxHpBoost * 0.1
    }
    
    set({
      player: {
        ...player,
        level: player.level + 1,
        experience: 0,
        maxHp: player.maxHp + maxHpBoost,
        hp: player.maxHp + maxHpBoost,
        attack: player.attack + attackBoost,
        defense: player.defense + defenseBoost,
        speed: player.speed + speedBoost
      }
    })
  },

  joinSect: (sectId: string) => {
    const { player, sects } = get()
    const sect = sects.find(s => s.id === sectId)
    
    if (!sect) return
    
    if (player.currentSect) {
      get().leaveSect()
    }

    if (player.level >= sect.requirements.level && 
        player.cultivation >= sect.requirements.cultivation) {
      set({
        player: {
          ...player,
          currentSect: sectId
        },
        sects: sects.map(s => 
          s.id === sectId 
            ? { ...s, disciples: s.disciples + 1 }
            : s
        )
      })
    }
  },

  leaveSect: () => {
    const { player, sects } = get()
    if (player.currentSect) {
      set({
        player: {
          ...player,
          currentSect: null
        },
        sects: sects.map(s => 
          s.id === player.currentSect 
            ? { ...s, disciples: s.disciples - 1 }
            : s
        )
      })
    }
  },

  // 功法相关方法
  getTechniqueById: (techniqueId: string) => {
    return get().availableTechniques.find(technique => technique.id === techniqueId)
  },

  getPlayerTechniques: () => {
    const { player, availableTechniques } = get()
    return player.techniques
      .map(id => availableTechniques.find(t => t.id === id))
      .filter(t => t !== undefined) as Technique[]
  },

  getActiveTechniques: () => {
    const { player, availableTechniques } = get()
    return player.activeTechniques
      .map(id => availableTechniques.find(t => t.id === id))
      .filter(t => t !== undefined) as Technique[]
  },

  learnTechnique: (techniqueId: string) => {
    const { player, availableTechniques } = get()
    
    // 检查功法是否存在
    const technique = availableTechniques.find(t => t.id === techniqueId)
    if (!technique) return
    
    // 检查玩家是否已学习该功法
    if (player.techniques.includes(techniqueId)) return
    
    // 检查玩家是否满足学习要求
    if (player.level < technique.requiredLevel || 
        player.cultivation < technique.requiredCultivation) return
    
    // 学习功法
    set({
      player: {
        ...player,
        techniques: [...player.techniques, techniqueId]
      }
    })
  },

  activateTechnique: (techniqueId: string) => {
    const { player } = get()
    
    // 检查功法是否已学习
    if (!player.techniques.includes(techniqueId)) return
    
    // 检查是否已激活
    if (player.activeTechniques.includes(techniqueId)) return
    
    // 检查激活功法数量是否已达上限
    if (player.activeTechniques.length >= 3) return
    
    // 激活功法
    set({
      player: {
        ...player,
        activeTechniques: [...player.activeTechniques, techniqueId]
      }
    })
  },

  deactivateTechnique: (techniqueId: string) => {
    const { player } = get()
    
    // 检查功法是否已激活
    if (!player.activeTechniques.includes(techniqueId)) return
    
    // 取消激活功法
    set({
      player: {
        ...player,
        activeTechniques: player.activeTechniques.filter(id => id !== techniqueId)
      }
    })
  },

  practiceTechnique: (techniqueId: string) => {
    const { player, availableTechniques } = get()
    
    // 检查功法是否已学习
    if (!player.techniques.includes(techniqueId)) return
    
    // 获取功法信息
    const techniqueIndex = availableTechniques.findIndex(t => t.id === techniqueId)
    if (techniqueIndex === -1) return
    
    const technique = availableTechniques[techniqueIndex]
    
    // 检查是否已达到最大经验值
    if (technique.experience >= technique.maxExperience) return
    
    // 增加功法经验
    const experienceGain = 10
    const newExperience = Math.min(technique.experience + experienceGain, technique.maxExperience)
    
    // 更新功法经验
    set({
      availableTechniques: availableTechniques.map((t, index) => 
        index === techniqueIndex
          ? { ...t, experience: newExperience }
          : t
      )
    })
    
    // 如果功法经验达到上限，给予玩家一些修为奖励
    if (newExperience === technique.maxExperience && technique.experience !== technique.maxExperience) {
      const cultivationReward = technique.level * 100
      set({
        player: {
          ...player,
          cultivation: player.cultivation + cultivationReward
        }
      })
    }
  },
  
  // 装备相关方法
  getEquipmentById: (equipmentId: string) => {
    return get().availableEquipments.find(e => e.id === equipmentId)
  },
  
  getInventoryItem: (inventoryItemId: string) => {
    return get().inventory.find(item => item.id === inventoryItemId)
  },
  
  addItemToInventory: (itemType: 'equipment' | 'consumable' | 'material', itemId: string, quantity: number = 1) => {
    const { inventory } = get()
    
    // 生成唯一ID
    const newId = `inv_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    
    // 添加新物品到背包
    set({
      inventory: [
        ...inventory,
        {
          id: newId,
          type: itemType,
          itemId: itemId,
          quantity: quantity
        }
      ]
    })
    
    return newId
  },
  
  removeItemFromInventory: (inventoryItemId: string, quantity: number = 1) => {
    const { inventory } = get()
    const item = inventory.find(i => i.id === inventoryItemId)
    
    if (!item) return
    
    if (item.quantity <= quantity) {
      // 移除整个物品
      set({
        inventory: inventory.filter(i => i.id !== inventoryItemId)
      })
    } else {
      // 减少数量
      set({
        inventory: inventory.map(i => 
          i.id === inventoryItemId
            ? { ...i, quantity: i.quantity - quantity }
            : i
        )
      })
    }
  },
  
  equipItem: (inventoryItemId: string) => {
    const { player, inventory, availableEquipments } = get()
    const invItem = inventory.find(i => i.id === inventoryItemId)
    
    if (!invItem || invItem.type !== 'equipment') return
    
    const equipment = availableEquipments.find(e => e.id === invItem.itemId)
    
    if (!equipment) return
    
    // 检查是否满足等级要求
    if (player.level < equipment.requiredLevel) return
    
    // 卸下当前装备的物品
    const currentEquippedId = player.equippedItems[equipment.slot]
    
    // 装备新物品
    set({
      player: {
        ...player,
        equippedItems: {
          ...player.equippedItems,
          [equipment.slot]: invItem.itemId
        }
      }
    })
    
    // 每次装备物品时扣除一点耐久度
    const equipmentIndex = availableEquipments.findIndex(e => e.id === invItem.itemId)
    if (equipmentIndex !== -1) {
      const currentEquipment = availableEquipments[equipmentIndex]
      if (currentEquipment.durability > 0) {
        set({
          availableEquipments: availableEquipments.map((e, index) => 
            index === equipmentIndex
              ? { ...e, durability: e.durability - 1 }
              : e
          )
        })
      }
    }
  },
  
  unequipItem: (slot: EquipmentSlot) => {
    const { player } = get()
    
    set({
      player: {
        ...player,
        equippedItems: {
          ...player.equippedItems,
          [slot]: null
        }
      }
    })
  },
  
  getEquippedItems: () => {
    const { player, availableEquipments } = get()
    
    return Object.values(player.equippedItems).map(itemId => {
      if (!itemId) return null
      return availableEquipments.find(e => e.id === itemId) || null
    })
  },
  
  getEquipmentBonus: () => {
    const { player, availableEquipments } = get()
    let attack = 0
    let defense = 0
    let speed = 0
    let maxHp = 0
    let cultivationBoost = 0
    
    // 计算所有已装备物品的基础属性加成
    Object.values(player.equippedItems).forEach(itemId => {
      if (!itemId) return
      
      const equipment = availableEquipments.find(e => e.id === itemId)
      if (!equipment || equipment.durability <= 0) return
      
      attack += equipment.baseAttack
      defense += equipment.baseDefense
      speed += equipment.baseSpeed
      maxHp += equipment.baseMaxHp
      
      // 计算词缀加成
      equipment.affixes.forEach(affix => {
        attack += affix.attackBoost || 0
        defense += affix.defenseBoost || 0
        speed += affix.speedBoost || 0
        maxHp += affix.maxHpBoost || 0
        cultivationBoost += affix.cultivationBoost || 0
      })
    })
    
    return { attack, defense, speed, maxHp, cultivationBoost }
  },
  
  repairEquipment: (inventoryItemId: string) => {
    const { inventory, availableEquipments, resources } = get()
    const invItem = inventory.find(i => i.id === inventoryItemId)
    
    if (!invItem || invItem.type !== 'equipment') return
    
    const equipmentIndex = availableEquipments.findIndex(e => e.id === invItem.itemId)
    if (equipmentIndex === -1) return
    
    const equipment = availableEquipments[equipmentIndex]
    
    // 如果耐久度已满，不需要修理
    if (equipment.durability >= equipment.maxDurability) return
    
    // 计算修理费用（与稀有度和等级相关）
    const repairCost = equipment.rarity * equipment.level * 10
    
    // 检查灵石是否足够
    if (resources.spiritStones < repairCost) return
    
    // 扣除灵石并修复耐久度
    set({
      resources: {
        ...resources,
        spiritStones: resources.spiritStones - repairCost
      },
      availableEquipments: availableEquipments.map((e, index) => 
        index === equipmentIndex
          ? { ...e, durability: e.maxDurability }
          : e
      )
    })
  },

  // 任务相关方法
  refreshQuests: () => {
    const { player, availableQuests } = get()
    
    // 最多显示5个可用任务
    const maxQuests = 5;
    
    // 移除过期任务（保留未过期和玩家等级适合的任务）
    const validQuests = availableQuests.filter(quest => 
      quest.requiredLevel <= player.level
    )
    
    // 计算需要生成的新任务数量
    const newQuestsCount = Math.max(0, maxQuests - validQuests.length)
    
    // 生成新任务
    const newQuests = Array.from({ length: newQuestsCount }, () => 
      generateRandomQuest(player.level)
    )
    
    set({
      availableQuests: [...validQuests, ...newQuests]
    })
  },
  
  acceptQuest: (questId: string) => {
    const { availableQuests, activeQuests } = get()
    
    // 限制最多同时进行3个任务
    if (activeQuests.length >= 3) return
    
    const questIndex = availableQuests.findIndex(q => q.id === questId)
    if (questIndex === -1) return
    
    const quest = {
      ...availableQuests[questIndex],
      inProgress: true,
      progress: 0
    }
    
    set({
      availableQuests: availableQuests.filter(q => q.id !== questId),
      activeQuests: [...activeQuests, quest]
    })
    
    // 启动任务进度定时器
    const interval = setInterval(() => {
      const { activeQuests } = get()
      const questIndex = activeQuests.findIndex(q => q.id === questId)
      
      if (questIndex === -1) {
        clearInterval(interval)
        return
      }
      
      const quest = activeQuests[questIndex]
      const progressIncrement = 100 / (quest.timeRequired / 2) // 每2秒更新一次，计算每次增加的进度
      
      if (quest.progress < 100) {
        get().updateQuestProgress(questId, Math.min(100, quest.progress + progressIncrement))
      } else {
        clearInterval(interval)
        get().completeQuest(questId)
      }
    }, 2000)
  },
  
  abandonQuest: (questId: string) => {
    const { activeQuests } = get()
    set({
      activeQuests: activeQuests.filter(q => q.id !== questId)
    })
  },
  
  completeQuest: (questId: string) => {
    const { activeQuests, resources, player } = get()
    const questIndex = activeQuests.findIndex(q => q.id === questId)
    
    if (questIndex === -1) return
    
    const quest = activeQuests[questIndex]
    
    // 只有进度达到100%的任务才能完成
    if (quest.progress < 100) return
    
    const completedQuest = {
      ...quest,
      completed: true,
      inProgress: false
    }
    
    // 更新资源和经验
    const updatedResources = {
      ...resources,
      spiritStones: resources.spiritStones + Math.round(quest.reward.spiritStones)
    }
    
    set({
      activeQuests: activeQuests.filter(q => q.id !== questId),
      completedQuests: [...get().completedQuests, completedQuest],
      resources: updatedResources
    })
    
    // 给予经验和修为奖励
    get().addExperience(Math.round(quest.reward.experience))
    set({
      player: {
        ...get().player,
        cultivation: player.cultivation + Math.round(quest.reward.cultivation)
      }
    })
    
    // 处理物品奖励
    if (quest.reward.itemType && quest.reward.itemId && quest.reward.itemQuantity) {
      get().addItemToInventory(
        quest.reward.itemType,
        quest.reward.itemId,
        quest.reward.itemQuantity
      )
    }
  },
  
  updateQuestProgress: (questId: string, progress: number) => {
    const { activeQuests } = get()
    
    set({
      activeQuests: activeQuests.map(quest => 
        quest.id === questId
          ? { ...quest, progress }
          : quest
      )
    })
  },

  // 存档相关方法
  loadSavedGame: (saveId: string) => {
    const savedGameState = loadSavedGame(saveId)
    if (!savedGameState) return
    
    // 使用保存的状态重置当前状态
    const {
      player,
      resources,
      inventory,
      sects,
      availableTechniques,
      availableEquipments,
      availableQuests,
      activeQuests,
      completedQuests
    } = savedGameState
    
    set({
      player,
      resources,
      inventory,
      sects,
      availableTechniques,
      availableEquipments,
      availableQuests,
      activeQuests,
      completedQuests,
      isAutoCultivating: false,
      lastCultivationTime: Date.now()
    })
  },
  
  resetGame: () => {
    set({
      player: initialPlayer,
      isAutoCultivating: false,
      lastCultivationTime: 0,
      resources: {
        spiritStones: 100,
        herbs: 0,
        artifacts: 0
      },
      inventory: [
        {
          id: 'inv_1',
          type: 'equipment',
          itemId: 'bronze_sword',
          quantity: 1
        },
        {
          id: 'inv_2',
          type: 'equipment',
          itemId: 'cloth_robe',
          quantity: 1
        }
      ],
      sects: SECTS,
      availableTechniques: BASIC_TECHNIQUES,
      availableEquipments: BASIC_EQUIPMENTS,
      availableQuests: [],
      activeQuests: [],
      completedQuests: []
    })
  }
})) 