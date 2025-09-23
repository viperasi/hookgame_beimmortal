import { create } from 'zustand'
import { Sect, SECTS } from '../types/sect'
import { Technique, BASIC_TECHNIQUES } from '../types/technique'
import { FiveElements } from '../types/elements'
import { Equipment, EquipmentSlot, BASIC_EQUIPMENTS } from '../types/equipment'
import { Quest, generateRandomQuest } from '../types/quest'
import { loadGame as loadSavedGame } from '../services/saveGameService'
import { 
  WarehouseState, 
  WarehouseFilter, 
  WarehouseItemDetail, 
  WarehouseCategory,
  WarehouseSortType,

  DEFAULT_WAREHOUSE_STATE,
  WAREHOUSE_EXPANSIONS,
  WarehouseOperationType,
  BatchOperationConfig,
  WarehouseOperationResult
} from '../types/warehouse'
import { useAlchemyStore } from './alchemyStore'
import { useForgingStore } from './forgingStore'
import {
  BodyCultivationState,
  BodyCultivationRealm,
  BodyAttributes,
  BodyTechnique,
  DEFAULT_BODY_CULTIVATION_STATE
} from '../types/bodyCultivation'
import {
  PlayerAchievement,
  DEFAULT_ACHIEVEMENT_STATE
} from '../types/achievement'
import {
  BODY_CULTIVATION_ACHIEVEMENTS
} from '../types/bodyCultivation'
import {
  InternalEnergyState,
  InternalTechnique
} from '../types/internalEnergy'
import {
  LifeState,
  LifeSkill,

  HealingItem,
  DEFAULT_LIFE_STATE,
  BASIC_LIFE_SKILLS,
  BASIC_HEALING_ITEMS
} from '../types/life'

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
  // 体修相关属性
  bodyCultivation: BodyCultivationState
  // 内力相关属性
  internalEnergy: InternalEnergyState
  // 生命系统相关属性
  life: LifeState
  // 成就相关属性
  achievements: {
    playerAchievements: PlayerAchievement[]
    unclaimedCount: number
  }
  titles: string[] // 已获得的称号列表
  currentTitle: string | null // 当前使用的称号
}

export interface InventoryItem {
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
    minerals: number // 矿物
    // 体修专用资源
    bodyMedicines: number // 体修丹药
    strengthOres: number // 力量矿石
    constitutionHerbs: number // 体质草药
    agilityElixirs: number // 敏捷灵液
    enduranceStones: number // 耐力宝石
    bodyTempering: number // 炼体材料
    boneStrengthening: number // 强骨丹
    bloodRefining: number // 炼血丹
    // 内力专用资源
    internalElixirs: number // 内力丹药
    meridianStones: number // 经脉宝石
    energyCrystals: number // 能量水晶
    cultivationManuals: number // 修炼手册
    // 生命系统专用资源
    healingHerbs: number // 治疗草药
    lifeEssence: number // 生命精华
    // 生火系统专用资源
    wood: number // 木材
    coal: number // 煤炭
    charcoal: number // 木炭
    spiritualWood: number // 灵木
    fireStones: number // 火石
    oilFuel: number // 燃油
    spiritualCoal: number // 灵煤
    dragonFire: number // 龙火精华
    // 锻造系统专用资源
    iron_ore: number // 铁矿石
    leather: number // 皮革
  }
  inventory: InventoryItem[]
  warehouse: WarehouseState
  warehouseItems: InventoryItem[]
  sects: Sect[]
  availableTechniques: Technique[] // 所有可获得的功法
  availableEquipments: Equipment[] // 所有可获得的装备
  availableQuests: Quest[] // 可接取的任务
  activeQuests: Quest[] // 正在进行的任务
  completedQuests: Quest[] // 已完成的任务
  // 体修相关状态
  availableBodyTechniques: BodyTechnique[] // 所有可获得的体修功法
  isAutoBodyCultivating: boolean // 是否自动体修
  // 内力相关状态
  availableInternalTechniques: InternalTechnique[] // 所有可获得的内功
  isAutoInternalCultivating: boolean // 是否自动内力修炼
  // 生命系统相关状态
  availableLifeSkills: LifeSkill[] // 所有可获得的生命技能
  availableHealingItems: HealingItem[] // 所有可获得的治疗物品
  isAutoLifeRecovering: boolean // 是否自动生命恢复
  // Actions
  startAutoCultivation: () => void
  stopAutoCultivation: () => void
  cultivate: () => void
  addExperience: (amount: number) => void
  addSpiritStones: (amount: number) => void
  // 生火系统燃料管理方法
  addFuel: (fuelType: keyof Pick<GameState['resources'], 'wood' | 'coal' | 'charcoal' | 'spiritualWood' | 'fireStones' | 'oilFuel' | 'spiritualCoal' | 'dragonFire'>, amount: number) => void
  consumeFuel: (fuelType: keyof Pick<GameState['resources'], 'wood' | 'coal' | 'charcoal' | 'spiritualWood' | 'fireStones' | 'oilFuel' | 'spiritualCoal' | 'dragonFire'>, amount: number) => boolean
  getFuelAmount: (fuelType: keyof Pick<GameState['resources'], 'wood' | 'coal' | 'charcoal' | 'spiritualWood' | 'fireStones' | 'oilFuel' | 'spiritualCoal' | 'dragonFire'>) => number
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
  // 仓库相关操作
  getWarehouseItems: () => WarehouseItemDetail[]
  getFilteredWarehouseItems: () => WarehouseItemDetail[]
  storeItemToWarehouse: (inventoryItemId: string, quantity?: number) => WarehouseOperationResult
  addItemToWarehouse: (type: string, itemId: string, quantity: number) => WarehouseOperationResult
  retrieveItemFromWarehouse: (warehouseItemId: string, quantity?: number) => WarehouseOperationResult
  updateWarehouseFilter: (filter: Partial<WarehouseFilter>) => void
  expandWarehouse: () => WarehouseOperationResult
  getWarehouseCapacity: () => { used: number, total: number }
  selectWarehouseItems: (itemIds: string[]) => void
  sortWarehouseItems: () => void
  // 新增高级功能
  batchOperation: (config: BatchOperationConfig) => WarehouseOperationResult
  autoStackItems: () => WarehouseOperationResult
  autoSortItems: () => void
  toggleFavoriteItem: (itemId: string) => void
  updateWarehouseStats: () => void
  searchWarehouseItems: (query: string) => WarehouseItemDetail[]
  getWarehouseItemsByCategory: (category: WarehouseCategory) => WarehouseItemDetail[]
  getWarehouseItemsByRarity: (rarity: string) => WarehouseItemDetail[]
  setWarehouseViewMode: (mode: 'grid' | 'list') => void
  setWarehousePage: (page: number) => void
  // 辅助方法
  getInventoryItemCount: (itemId: string) => number
  getWarehouseItemCount: (type: string, itemId: string) => number
  getWarehouseItemId: (type: string, itemId: string) => string | null
  getInventoryItemId: (itemId: string) => string | null
  // 任务相关操作
  refreshQuests: () => void
  acceptQuest: (questId: string) => void
  abandonQuest: (questId: string) => void
  completeQuest: (questId: string) => void
  updateQuestProgress: (questId: string, progress: number) => void
  // 存档相关操作
  loadSavedGame: (saveId: string) => void
  resetGame: () => void
  addTestItems: () => void
  // 体修相关操作
  startAutoBodyCultivation: () => void
  stopAutoBodyCultivation: () => void
  bodyCultivate: () => void
  trainBodyAttribute: (attribute: keyof BodyAttributes) => void
  learnBodyTechnique: (techniqueId: string) => void
  activateBodyTechnique: (techniqueId: string) => void
  deactivateBodyTechnique: (techniqueId: string) => void
  practiceBodyTechnique: (techniqueId: string) => void
  attemptBodyBreakthrough: () => boolean
  getBodyTechniqueById: (techniqueId: string) => BodyTechnique | undefined
  getPlayerBodyTechniques: () => BodyTechnique[]
  getActiveBodyTechniques: () => BodyTechnique[]
  getBodyAttributeBonus: () => BodyAttributes
  // 内力相关操作
  startAutoInternalCultivation: () => void
  stopAutoInternalCultivation: () => void
  internalCultivate: () => void
  openMeridian: (meridianId: string) => void
  learnInternalTechnique: (techniqueId: string) => void
  activateInternalTechnique: (techniqueId: string) => void
  deactivateInternalTechnique: (techniqueId: string) => void
  practiceInternalTechnique: (techniqueId: string) => void
  getInternalTechniqueById: (techniqueId: string) => InternalTechnique | undefined
  getPlayerInternalTechniques: () => InternalTechnique[]
  getActiveInternalTechniques: () => InternalTechnique[]
  getInternalEnergyBonus: () => { cultivationSpeed: number, energyRecovery: number }
  // 成就相关操作
  checkAchievements: () => void
  unlockAchievement: (achievementId: string) => void
  getUnlockedAchievements: () => PlayerAchievement[]
  getAchievementProgress: (achievementId: string) => number
  setTitle: (title: string | null) => void
  getAvailableTitles: () => string[]
  // 生命系统相关操作
  startAutoLifeRecovery: () => void
  stopAutoLifeRecovery: () => void
  naturalLifeRecovery: () => void
  useHealingItem: (itemId: string) => boolean
  takeDamage: (damage: number) => void
  increaseMaxLife: (amount: number) => void
  learnLifeSkill: (skillId: string) => void
  activateLifeSkill: (skillId: string) => void
  deactivateLifeSkill: (skillId: string) => void
  practiceLifeSkill: (skillId: string) => void
  getLifeSkillById: (skillId: string) => LifeSkill | undefined
  getPlayerLifeSkills: () => LifeSkill[]
  getActiveLifeSkills: () => LifeSkill[]
  getLifeRecoveryBonus: () => { recoveryRate: number, maxLifeBonus: number }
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
  },
  // 体修相关初始状态
  bodyCultivation: {
    ...DEFAULT_BODY_CULTIVATION_STATE
  },
  // 内力相关初始状态
  internalEnergy: {
    currentEnergy: 100,
    maxEnergy: 100,
    energyLevel: 1,
    experience: 0,
    experienceToNext: 100,
    meridians: [],
    unlockedMeridians: [],
    techniques: [],
    activeTechnique: null,
    isCultivating: false,
    cultivationMethod: null,
    cultivationStartTime: null,
    cultivationProgress: 0,
    cultivationEfficiency: 1.0,
    energyRegeneration: 1.0,
    qiCultivationBonus: 0,
    bodyCultivationBonus: 0
  },
  // 生命系统相关初始状态
  life: {
    ...DEFAULT_LIFE_STATE
  },
  // 成就相关初始状态
  achievements: DEFAULT_ACHIEVEMENT_STATE,
  titles: [], // 初始无称号
  currentTitle: null // 初始无当前称号
}

export const useGameStore = create<GameState>((set, get) => ({
  player: initialPlayer,
  isAutoCultivating: false,
  lastCultivationTime: 0,
  resources: {
    spiritStones: 100, // 初始灵石增加到100
    herbs: 0,
    artifacts: 0,
    minerals: 20, // 初始矿物
    // 体修专用资源初始值
    bodyMedicines: 10, // 初始体修丹药
    strengthOres: 5, // 初始力量矿石
    constitutionHerbs: 5, // 初始体质草药
    agilityElixirs: 5, // 初始敏捷灵液
    enduranceStones: 5, // 初始耐力宝石
    bodyTempering: 20, // 初始炼体材料
    boneStrengthening: 5, // 初始强骨丹
    bloodRefining: 5, // 初始炼血丹
    // 内力专用资源初始值
    internalElixirs: 15, // 初始内力丹药
    meridianStones: 8, // 初始经脉宝石
    energyCrystals: 10, // 初始能量水晶
    cultivationManuals: 3, // 初始修炼手册
    // 生命系统专用资源初始值
    healingHerbs: 20, // 初始治疗草药
    lifeEssence: 10, // 初始生命精华
    // 生火系统专用资源初始值
    wood: 50, // 初始木材
    coal: 20, // 初始煤炭
    charcoal: 10, // 初始木炭
    spiritualWood: 5, // 初始灵木
    fireStones: 15, // 初始火石
    oilFuel: 8, // 初始燃油
    spiritualCoal: 3, // 初始灵煤
    dragonFire: 1, // 初始龙火精华
    // 锻造系统专用资源初始值
    iron_ore: 15, // 初始铁矿石
    leather: 8 // 初始皮革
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
  warehouse: DEFAULT_WAREHOUSE_STATE,
  warehouseItems: [],
  sects: SECTS,
  availableTechniques: BASIC_TECHNIQUES,
  availableEquipments: BASIC_EQUIPMENTS,
  availableQuests: [],
  activeQuests: [],
  completedQuests: [],
  // 体修相关初始状态
  availableBodyTechniques: [],
  isAutoBodyCultivating: false,
  // 内力相关初始状态
  availableInternalTechniques: [],
  isAutoInternalCultivating: false,
  // 生命系统相关初始状态
  availableLifeSkills: BASIC_LIFE_SKILLS,
  availableHealingItems: BASIC_HEALING_ITEMS,
  isAutoLifeRecovering: false,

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

    // 体修与气修平衡机制：体修境界为气修提供加成
    const bodyRealm = player.bodyCultivation.realm
    const bodyCultivationBonus = 1 + (bodyRealm - 1) * 0.05 // 每个体修境界提供5%加成
    cultivationGain = Math.floor(cultivationGain * bodyCultivationBonus)

    // 内力与气修平衡机制：内力等级为气修提供加成
    const internalEnergyLevel = player.internalEnergy.energyLevel
    const internalEnergyBonus = 1 + (internalEnergyLevel - 1) * 0.04 // 每个内力等级提供4%加成
    cultivationGain = Math.floor(cultivationGain * internalEnergyBonus)

    // 开通的经脉为气修提供额外加成
    const openMeridians = player.internalEnergy.meridians.filter(m => m.isUnlocked).length
    const meridianBonus = 1 + (openMeridians * 0.02) // 每条经脉提供2%加成
    cultivationGain = Math.floor(cultivationGain * meridianBonus)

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

  // 生火系统燃料管理方法
  addFuel: (fuelType: keyof Pick<GameState['resources'], 'wood' | 'coal' | 'charcoal' | 'spiritualWood' | 'fireStones' | 'oilFuel' | 'spiritualCoal' | 'dragonFire'>, amount: number) => {
    const { resources } = get()
    set({
      resources: {
        ...resources,
        [fuelType]: resources[fuelType] + amount
      }
    })
  },

  consumeFuel: (fuelType: keyof Pick<GameState['resources'], 'wood' | 'coal' | 'charcoal' | 'spiritualWood' | 'fireStones' | 'oilFuel' | 'spiritualCoal' | 'dragonFire'>, amount: number): boolean => {
    const { resources } = get()
    if (resources[fuelType] >= amount) {
      set({
        resources: {
          ...resources,
          [fuelType]: resources[fuelType] - amount
        }
      })
      return true
    }
    return false
  },

  getFuelAmount: (fuelType: keyof Pick<GameState['resources'], 'wood' | 'coal' | 'charcoal' | 'spiritualWood' | 'fireStones' | 'oilFuel' | 'spiritualCoal' | 'dragonFire'>): number => {
    return get().resources[fuelType]
  },

  addSpiritStones: (amount: number) => {
    const { resources } = get()
    set({
      resources: {
        ...resources,
        spiritStones: resources.spiritStones + amount
      }
    })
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
    
    // 体修与气修平衡机制：体修属性为升级提供额外加成
    const bodyAttributeBonus = get().getBodyAttributeBonus()
    attackBoost += Math.floor(bodyAttributeBonus.strength * 0.1) // 力量影响攻击力
    defenseBoost += Math.floor(bodyAttributeBonus.constitution * 0.1) // 体质影响防御力
    speedBoost += Math.floor(bodyAttributeBonus.agility * 0.1) // 敏捷影响速度
    maxHpBoost += Math.floor(bodyAttributeBonus.endurance * 0.5) // 耐力影响生命值
    
    // 内力系统为升级提供额外加成
    const internalEnergyLevel = player.internalEnergy.energyLevel
    const internalEnergyBonus = (internalEnergyLevel - 1) * 0.5 // 每个内力等级提供0.5点属性加成
    attackBoost += internalEnergyBonus
    defenseBoost += internalEnergyBonus
    speedBoost += Math.floor(internalEnergyBonus * 0.5)
    maxHpBoost += internalEnergyBonus * 2
    
    // 经脉开通数量为升级提供额外加成
    const openMeridians = player.internalEnergy.meridians.filter(m => m.isUnlocked).length
    const meridianBonus = openMeridians * 0.3 // 每条经脉提供0.3点属性加成
    attackBoost += meridianBonus
    defenseBoost += meridianBonus
    speedBoost += Math.floor(meridianBonus * 0.5)
    maxHpBoost += meridianBonus * 1.5
    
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
    
    // 卸下当前装备的物品（如果有的话）
    const currentEquippedId = player.equippedItems[equipment.slot]
    if (currentEquippedId) {
      get().unequipItem(equipment.slot)
    }
    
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
    
    // 从背包中移除装备
    get().removeItemFromInventory(inventoryItemId, 1)
    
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
    const equippedItemId = player.equippedItems[slot]
    
    if (equippedItemId) {
      // 将装备添加回背包
      get().addItemToInventory('equipment', equippedItemId, 1)
    }
    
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
    
    // 体修与气修平衡机制：体修属性为装备效果提供加成
    const bodyAttributeBonus = get().getBodyAttributeBonus()
    const bodyBonusMultiplier = 1 + (bodyAttributeBonus.strength + bodyAttributeBonus.constitution + 
                                     bodyAttributeBonus.agility + bodyAttributeBonus.endurance) / 2000
    
    return { 
      attack: Math.floor(attack * bodyBonusMultiplier), 
      defense: Math.floor(defense * bodyBonusMultiplier), 
      speed: Math.floor(speed * bodyBonusMultiplier), 
      maxHp: Math.floor(maxHp * bodyBonusMultiplier), 
      cultivationBoost 
    }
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

    // 触发成就检查
    import('./achievementStore').then(({ useAchievementStore }) => {
      const achievementStore = useAchievementStore.getState()
      
      // 更新任务相关成就进度
      achievementStore.updateAchievementProgress('quest_complete_1', 1) // 完成1个任务
      achievementStore.updateAchievementProgress('quest_complete_10', 1) // 完成10个任务
      achievementStore.updateAchievementProgress('quest_complete_50', 1) // 完成50个任务
      
      // 根据任务难度更新成就
      if (quest.difficulty === 'hard') {
        achievementStore.updateAchievementProgress('quest_hard_complete', 1)
      }
      if (quest.difficulty === 'nightmare') {
        achievementStore.updateAchievementProgress('quest_nightmare_complete', 1)
      }
    })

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

  // 仓库相关方法
  getWarehouseItems: () => {
    const { warehouseItems, availableEquipments } = get()
    return warehouseItems.map(item => {
      let itemData: Equipment | null = null
      let name = '未知物品'
      let description = ''
      let rarity = 1
      
      if (item.type === 'equipment') {
        itemData = availableEquipments.find(eq => eq.id === item.itemId)
        if (itemData) {
          name = itemData.name
          description = itemData.description
          // 将字符串稀有度转换为数字
          const rarityMap: { [key: string]: number } = {
            'common': 1,
            'uncommon': 2, 
            'rare': 3,
            'epic': 4,
            'legendary': 5
          }
          rarity = rarityMap[itemData.rarity] || 1
        }
      }
      
      return {
        id: item.id,
        inventoryItem: item,
        name,
        description,
        icon: '📦',
        rarity: rarity.toString(),
        quantity: item.quantity,
        type: item.type as WarehouseCategory,
        category: item.type as WarehouseCategory,
        maxStack: 999,
        value: 1,
        tradeable: true,
        consumable: item.type === 'consumable',
        stackable: true,
        sellable: true
      } as WarehouseItemDetail
    })
  },

  getFilteredWarehouseItems: () => {
    const { warehouse } = get()
    const allItems = get().getWarehouseItems()
    
    let filteredItems = allItems
    
    // 分类筛选
    if (warehouse.filter.category !== 'all') {
      filteredItems = filteredItems.filter(item => {
        if (warehouse.filter.category === 'equipment') return item.inventoryItem?.type === 'equipment'
        if (warehouse.filter.category === 'consumable') return item.inventoryItem?.type === 'consumable'
        if (warehouse.filter.category === 'material') return item.inventoryItem?.type === 'material'
        return true
      })
    }
    
    // 稀有度筛选
    if (warehouse.filter.rarity && warehouse.filter.rarity.length > 0) {
      filteredItems = filteredItems.filter(item => 
        warehouse.filter.rarity!.includes(item.rarity || 'common')
      )
    }
    
    // 搜索筛选
    if (warehouse.filter.search) {
      const searchText = warehouse.filter.search.toLowerCase()
      filteredItems = filteredItems.filter(item => 
        item.name.toLowerCase().includes(searchText) ||
        item.description.toLowerCase().includes(searchText)
      )
    }
    
    // 排序
    filteredItems.sort((a, b) => {
      let comparison = 0
      
      switch (warehouse.filter.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'type':
          comparison = (a.inventoryItem?.type || '').localeCompare(b.inventoryItem?.type || '')
          break
        case 'quantity':
          comparison = (a.inventoryItem?.quantity || 0) - (b.inventoryItem?.quantity || 0)
          break
        case 'rarity': {
          const rarityOrder = { 'common': 0, 'uncommon': 1, 'rare': 2, 'epic': 3, 'legendary': 4 }
          const aRarity = rarityOrder[a.rarity as keyof typeof rarityOrder] || 0
          const bRarity = rarityOrder[b.rarity as keyof typeof rarityOrder] || 0
          comparison = aRarity - bRarity
          break
        }
        default:
          comparison = 0
      }
      
      return warehouse.filter.sortOrder === 'desc' ? -comparison : comparison
    })
    
    return filteredItems
  },

  storeItemToWarehouse: (inventoryItemId: string, quantity?: number): WarehouseOperationResult => {
    const { inventory, warehouse } = get()
    const inventoryItem = inventory.find(item => item.id === inventoryItemId)
    
    if (!inventoryItem) {
      return { success: false, message: '物品不存在' }
    }
    
    const storeQuantity = quantity || inventoryItem.quantity
    if (storeQuantity > inventoryItem.quantity) {
      return { success: false, message: '存储数量超过拥有数量' }
    }
    
    // 检查仓库容量
    const currentCapacity = get().getWarehouseCapacity()
    if (currentCapacity.used >= currentCapacity.total) {
      return { success: false, message: '仓库容量不足' }
    }
    
    // 查找仓库中是否已有相同物品
    const existingWarehouseItem = warehouse.items.find(item => 
      item.inventoryItem && item.inventoryItem.type === inventoryItem.type && item.inventoryItem.itemId === inventoryItem.itemId
    )
    
    if (existingWarehouseItem) {
      // 增加数量
      set({
        warehouse: {
          ...warehouse,
          items: warehouse.items.map(item => 
            item.id === existingWarehouseItem.id
              ? { ...item, quantity: item.quantity + storeQuantity }
              : item
          ),
          lastUpdated: Date.now()
        }
      })
    } else {
      // 添加新物品
      const newWarehouseItem: WarehouseItemDetail = {
        id: `warehouse_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: inventoryItem.itemId || '未知物品',
        type: 'material' as const,
        category: 'material' as const,
        rarity: 'common',
        quantity: storeQuantity,
        maxStack: 999,
        description: '',
        value: 1,
        tradeable: true,
        consumable: false,
        stackable: true,
        sellable: true,
        inventoryItem: inventoryItem,
        equipment: inventoryItem.type === 'equipment' ? inventoryItem as Equipment : undefined
      }
      
      set({
        warehouse: {
          ...warehouse,
          items: [...warehouse.items, newWarehouseItem],
          usedSlots: warehouse.usedSlots + 1,
          lastUpdated: Date.now()
        }
      })
    }
    
    // 从背包中移除物品
    get().removeItemFromInventory(inventoryItemId, storeQuantity)
    
    // 更新统计信息
    get().updateWarehouseStats()
    
    return { 
      success: true, 
      message: `成功存储 ${storeQuantity} 个 ${inventoryItem.itemId || '物品'}`
    }
  },

  addItemToWarehouse: (type: string, itemId: string, quantity: number): WarehouseOperationResult => {
    const { warehouse } = get()
    
    // 检查仓库容量
    const currentCapacity = get().getWarehouseCapacity()
    if (currentCapacity.used >= currentCapacity.total) {
      return { success: false, message: '仓库容量不足' }
    }
    
    // 查找仓库中是否已有相同物品
    const existingWarehouseItem = warehouse.items.find(item => 
      item.inventoryItem && item.inventoryItem.type === type && item.inventoryItem.itemId === itemId
    )
    
    if (existingWarehouseItem) {
      // 增加数量
      set({
        warehouse: {
          ...warehouse,
          items: warehouse.items.map(item => 
            item.id === existingWarehouseItem.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
          lastUpdated: Date.now()
        }
      })
    } else {
      // 创建新的仓库物品
      const newInventoryItem = {
        id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        itemId,
        name: itemId, // 简化处理，实际应该从物品数据库获取
        quantity: 1,
        stackable: true
      }
      
      const newWarehouseItem: WarehouseItemDetail = {
        id: `warehouse_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: itemId,
        type: 'material' as WarehouseCategory,
        category: 'material' as WarehouseCategory,
        rarity: 'common',
        quantity: quantity,
        maxStack: 999,
        description: '',
        value: 1,
        tradeable: true,
        consumable: false,
        stackable: true,
        sellable: true,
        inventoryItem: newInventoryItem as InventoryItem
      }
      
      set({
        warehouse: {
          ...warehouse,
          items: [...warehouse.items, newWarehouseItem],
          usedSlots: warehouse.usedSlots + 1,
          lastUpdated: Date.now()
        }
      })
    }
    
    // 更新统计信息
    get().updateWarehouseStats()
    
    return { 
      success: true, 
      message: `成功添加 ${quantity} 个 ${itemId} 到仓库`
    }
  },

  retrieveItemFromWarehouse: (warehouseItemId: string, quantity?: number): WarehouseOperationResult => {
    const { warehouse } = get()
    const warehouseItem = warehouse.items.find(item => item.id === warehouseItemId)
    
    if (!warehouseItem) {
      return { success: false, message: '仓库中未找到该物品' }
    }
    
    const retrieveQuantity = quantity || warehouseItem.quantity
    if (retrieveQuantity > warehouseItem.quantity) {
      return { success: false, message: '取出数量超过仓库存储数量' }
    }
    
    // 检查背包空间
    const { inventory } = get()
    if (inventory.length >= 50) { // 假设背包容量为50
      return { success: false, message: '背包空间不足' }
    }
    
    // 添加到背包
    if (warehouseItem.inventoryItem) {
      get().addItemToInventory(warehouseItem.inventoryItem.type, warehouseItem.inventoryItem.itemId, retrieveQuantity)
    }
    
    // 从仓库中移除
    if (retrieveQuantity >= warehouseItem.quantity) {
      set({
        warehouse: {
          ...warehouse,
          items: warehouse.items.filter(item => item.id !== warehouseItemId),
          usedSlots: warehouse.usedSlots - 1,
          lastUpdated: Date.now()
        }
      })
    } else {
      set({
        warehouse: {
          ...warehouse,
          items: warehouse.items.map(item => 
            item.id === warehouseItemId
              ? { ...item, quantity: item.quantity - retrieveQuantity }
              : item
          ),
          lastUpdated: Date.now()
        }
      })
    }
    
    // 更新统计信息
    get().updateWarehouseStats()
    
    return { 
      success: true, 
      message: `成功取出 ${retrieveQuantity} 个 ${warehouseItem.inventoryItem?.itemId || '物品'}`
    }
  },

  updateWarehouseFilter: (filter: Partial<WarehouseFilter>) => {
    const { warehouse } = get()
    set({
      warehouse: {
        ...warehouse,
        filter: {
          ...warehouse.filter,
          ...filter
        }
      }
    })
  },

  expandWarehouse: (): WarehouseOperationResult => {
    const { warehouse, resources } = get()
    const currentLevel = WAREHOUSE_EXPANSIONS.findIndex(exp => exp.capacity === warehouse.capacity) + 1
    const nextExpansion = WAREHOUSE_EXPANSIONS.find(exp => exp.level === currentLevel + 1)
    
    if (!nextExpansion) {
      return { success: false, message: '仓库已达到最大容量' }
    }
    
    if (resources.spiritStones < nextExpansion.cost) {
      return { 
        success: false, 
        message: `灵石不足，需要 ${nextExpansion.cost} 灵石`
      }
    }
    
    set({
      warehouse: {
        ...warehouse,
        capacity: nextExpansion.capacity,
        lastUpdated: Date.now()
      },
      resources: {
        ...resources,
        spiritStones: resources.spiritStones - nextExpansion.cost
      }
    })
    
    return { 
      success: true, 
      message: `仓库扩展成功！容量提升至 ${nextExpansion.capacity}`
    }
  },

  getWarehouseCapacity: () => {
    const { warehouse, warehouseItems } = get()
    const used = warehouseItems.reduce((total, item) => total + item.quantity, 0)
    return {
      used,
      total: warehouse.capacity
    }
  },

  selectWarehouseItems: (itemIds: string[]) => {
    const { warehouse } = get()
    set({
      warehouse: {
        ...warehouse,
        selectedItems: itemIds
      }
    })
  },

  sortWarehouseItems: () => {
    // 这个方法主要用于触发重新排序，实际排序逻辑在 getFilteredWarehouseItems 中
    const { warehouse } = get()
    set({ warehouse: { ...warehouse, lastUpdated: Date.now() } })
  },

  // 批量操作
  batchOperation: (config: BatchOperationConfig): WarehouseOperationResult => {
    const { warehouse } = get()
    const { type, itemIds } = config
    
    let successCount = 0
    let failureCount = 0
    const errors: string[] = []
    
    for (const itemId of itemIds) {
      try {
        switch (type) {
          case WarehouseOperationType.Store: {
            const storeResult = get().storeItemToWarehouse(itemId, 1)
            if (storeResult.success) successCount++
            else { failureCount++; errors.push(storeResult.message) }
            break
          }
          case WarehouseOperationType.Retrieve: {
            const retrieveResult = get().retrieveItemFromWarehouse(itemId, 1)
            if (retrieveResult.success) successCount++
            else { failureCount++; errors.push(retrieveResult.message) }
            break
          }
          case WarehouseOperationType.Sell: {
            // 删除物品逻辑
            const itemToDelete = warehouse.items.find(item => item.id === itemId)
            if (itemToDelete) {
              set({
                warehouse: {
                  ...warehouse,
                  items: warehouse.items.filter(item => item.id !== itemId),
                  usedSlots: warehouse.usedSlots - 1,
                  lastUpdated: Date.now()
                }
              })
              successCount++
            } else {
              failureCount++
              errors.push('物品不存在')
            }
            break
          }
        }
      } catch (error) {
        failureCount++
        errors.push('操作失败')
      }
    }
    
    get().updateWarehouseStats()
    
    return {
      success: successCount > 0,
      message: `批量操作完成：成功 ${successCount} 个，失败 ${failureCount} 个`,
      data: { successCount, failureCount, errors }
    }
  },

  // 自动堆叠物品
  autoStackItems: (): WarehouseOperationResult => {
    const { warehouse } = get()
    const stackableItems = new Map<string, WarehouseItemDetail[]>()
    
    // 按物品类型和ID分组
    warehouse.items.forEach(item => {
      if (item.inventoryItem && item.stackable) {
        const key = `${item.inventoryItem.type}_${item.inventoryItem.itemId}`
        if (!stackableItems.has(key)) {
          stackableItems.set(key, [])
        }
        stackableItems.get(key)!.push(item)
      }
    })
    
    let stackedCount = 0
    const newItems: WarehouseItemDetail[] = []
    
    // 处理每组可堆叠物品
    stackableItems.forEach((items) => {
      if (items.length > 1) {
        // 合并为一个物品
        const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)
        const mergedItem = {
          ...items[0],
          quantity: totalQuantity
        }
        newItems.push(mergedItem)
        stackedCount += items.length - 1
      } else {
        newItems.push(items[0])
      }
    })
    
    // 添加不可堆叠的物品
    warehouse.items.forEach(item => {
      if (item.inventoryItem && !item.stackable) {
        newItems.push(item)
      }
    })
    
    set({
      warehouse: {
        ...warehouse,
        items: newItems,
        usedSlots: newItems.length,
        lastUpdated: Date.now()
      }
    })
    
    get().updateWarehouseStats()
    
    return {
      success: true,
      message: `自动堆叠完成，合并了 ${stackedCount} 个物品`
    }
  },

  // 自动排序
  autoSortItems: () => {
    const { warehouse } = get()
    if (!warehouse.autoSort) return
    
    const sortedItems = [...warehouse.items].sort((a, b) => {
      // 按分类排序
      const categoryA = a.inventoryItem?.type || ''
      const categoryB = b.inventoryItem?.type || ''
      const categoryComparison = categoryA.localeCompare(categoryB)
      if (categoryComparison !== 0) return categoryComparison
      
      // 按稀有度排序
      const rarityA = a.rarity || 'common'
      const rarityB = b.rarity || 'common'
      const rarityComparison = rarityA.localeCompare(rarityB)
      if (rarityComparison !== 0) return rarityComparison
      
      // 按物品ID排序
      return a.inventoryItem?.itemId.localeCompare(b.inventoryItem?.itemId || '') || 0
    })
    
    set({
      warehouse: {
        ...warehouse,
        items: sortedItems,
        lastUpdated: Date.now()
      }
    })
  },

  // 切换收藏状态
  toggleFavoriteItem: (itemId: string) => {
    const { warehouse } = get()
    const favorites = warehouse.favorites || []
    const isFavorite = favorites.includes(itemId)
    
    set({
      warehouse: {
        ...warehouse,
        favorites: isFavorite 
          ? favorites.filter(id => id !== itemId)
          : [...favorites, itemId]
      }
    })
  },

  // 更新仓库统计信息
  updateWarehouseStats: () => {
    const { warehouse } = get()
    const stats = {
      totalValue: 0,
      totalWeight: 0,
      itemsByCategory: {} as Record<WarehouseCategory, number>,
      itemsByRarity: {} as Record<string, number>
    }
    
    warehouse.items.forEach(item => {
      if (item.inventoryItem) {
        // 简化统计，只计算基本信息
        stats.totalValue += item.quantity * 10 // 默认价值
        stats.totalWeight += item.quantity * 1 // 默认重量
        
        const category = item.inventoryItem.type as WarehouseCategory
        stats.itemsByCategory[category] = (stats.itemsByCategory[category] || 0) + item.quantity
        
        const rarity = item.rarity || 'common'
        stats.itemsByRarity[rarity] = (stats.itemsByRarity[rarity] || 0) + item.quantity
      }
    })
    
    set({
      warehouse: {
        ...warehouse,
        stats
      }
    })
  },

  // 搜索仓库物品
  searchWarehouseItems: (query: string): WarehouseItemDetail[] => {
    const { warehouse } = get()
    const searchLower = query.toLowerCase()
    
    return warehouse.items.filter(item => 
      item.inventoryItem && item.inventoryItem.itemId.toLowerCase().includes(searchLower)
    )
  },

  // 按分类获取物品
  getWarehouseItemsByCategory: (category: WarehouseCategory): WarehouseItemDetail[] => {
    const { warehouse } = get()
    return warehouse.items.filter(item => item.inventoryItem && item.inventoryItem.type === category)
  },

  // 按稀有度获取物品
  getWarehouseItemsByRarity: (rarity: string): WarehouseItemDetail[] => {
    const { warehouse } = get()
    return warehouse.items.filter(item => item.inventoryItem && item.rarity === rarity)
  },

  // 设置视图模式
  setWarehouseViewMode: (mode: 'grid' | 'list') => {
    const { warehouse } = get()
    set({
      warehouse: {
        ...warehouse,
        viewMode: mode
      }
    })
  },

  // 设置页码
  setWarehousePage: (page: number) => {
    const { warehouse } = get()
    const totalItems = get().getFilteredWarehouseItems().length
    const totalPages = Math.ceil(totalItems / warehouse.itemsPerPage)
    
    if (page >= 1 && page <= totalPages) {
      set({
        warehouse: {
          ...warehouse,
          currentPage: page,
          totalPages
        }
      })
    }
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
      player: {
        name: '修仙者',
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
        element: FiveElements.Mu,
        techniques: ['jingliangxin'],
        activeTechniques: ['jingliangxin'],
        equippedItems: {
          [EquipmentSlot.Weapon]: 'bronze_sword',
          [EquipmentSlot.Armor]: 'cloth_robe',
          [EquipmentSlot.Accessory1]: null,
          [EquipmentSlot.Accessory2]: null
        },
        bodyCultivation: {
          realm: BodyCultivationRealm.MortalBody,
          experience: 0,
          maxExperience: 1000,
          experienceToNext: 1000,
          totalExperience: 0,
          attributes: {
            strength: 10,
            constitution: 10,
            agility: 10,
            endurance: 10,
            recovery: 10,
            toughness: 10
          },
          techniques: ['iron_body_technique'],
          activeTechniques: [],
          resources: {
            minerals: 0,
            bodyTempering: 0,
            boneStrengthening: 0,
            bloodRefining: 0,
            strengthOres: 0,
            constitutionHerbs: 0,
            agilityElixirs: 0,
            enduranceStones: 0,
            bodyMedicines: 0
          },
          achievements: [],
          unlockedAchievements: [],
          isTraining: false,
          lastTrainingTime: 0
        },
        internalEnergy: {
          currentEnergy: 100,
          maxEnergy: 100,
          energyLevel: 1,
          experience: 0,
          experienceToNext: 100,
          meridians: [],
          unlockedMeridians: [],
          techniques: [],
          activeTechnique: null,
          isCultivating: false,
          cultivationMethod: null,
          cultivationStartTime: null,
          cultivationProgress: 0,
          cultivationEfficiency: 1.0,
          energyRegeneration: 1.0,
          qiCultivationBonus: 0,
          bodyCultivationBonus: 0
        },
        life: {
          currentHealth: 100,
          maxHealth: 100,
          baseMaxHealth: 100,
          healthRegenRate: 0.1,
          recoveryRate: 1,
          lastRegenTime: Date.now(),
          isInjured: false,
          injuryLevel: 0,
          lifeSkills: [],
          activeLifeSkill: null,
          isRecovering: false,
          recoveryMethod: null,
          lifeForce: 1,
          lifeExperience: 0,
          lifeExperienceToNext: 100,
          longevity: 100,
          age: 18,
          skills: [],
          activeSkills: []
        },
        achievements: {
          playerAchievements: [],
          unclaimedCount: 0
        },
        titles: [],
        currentTitle: null
      },
      resources: {
        spiritStones: 100,
        herbs: 50,
        artifacts: 0,
        minerals: 20,
        bodyMedicines: 10,
        strengthOres: 5,
        constitutionHerbs: 5,
        agilityElixirs: 5,
        enduranceStones: 5,
        bodyTempering: 10,
        boneStrengthening: 5,
        bloodRefining: 5,
        internalElixirs: 10,
        meridianStones: 5,
        energyCrystals: 5,
        cultivationManuals: 3,
        healingHerbs: 20,
        lifeEssence: 10,
        // 燃料资源
        wood: 20,
        coal: 10,
        charcoal: 5,
        spiritualWood: 2,
        fireStones: 15,
        oilFuel: 8,
        spiritualCoal: 3,
        dragonFire: 1,
        // 锻造材料
        iron_ore: 15,
        leather: 8
      },
      inventory: [],
      warehouse: {
    items: [],
    capacity: 20,
    usedSlots: 0,
    filter: {
      category: WarehouseCategory.All,
      rarity: [],
      search: '',
      minLevel: undefined,
      maxLevel: undefined,
      minGrade: undefined,
      maxGrade: undefined,
      minQuality: undefined,
      maxQuality: undefined,
      tags: [],
      sortBy: WarehouseSortType.Name,
      sortOrder: 'asc',
      showOnlyStackable: false,
      showOnlyTradeable: false,
      showOnlyConsumable: false,
      showOnlyEquipment: false,
      showOnlyEnhanceable: false,
      showOnlyRepairable: false,
      hasEffects: false,
      hasSockets: false,
      source: [],
      dateRange: undefined
    },
    selectedItems: [],
    isLoading: false,
    error: undefined,
    lastUpdated: Date.now(),
    viewMode: 'grid',
    itemsPerPage: 20,
    currentPage: 1,
    totalPages: 1,
    autoSort: true,
    autoStack: true,
    showTooltips: true,
    compactMode: false,
    batchMode: false,
    batchOperations: {
      sell: false,
      enhance: false,
      repair: false,
      stack: false
    },
    favorites: [],
    recentlyUsed: [],
    stats: {
      totalValue: 0,
      totalWeight: 0,
      itemsByCategory: {} as Record<WarehouseCategory, number>,
      itemsByRarity: {}
    }
  },
  warehouseItems: [],
      sects: SECTS,
      availableTechniques: BASIC_TECHNIQUES,
      availableEquipments: BASIC_EQUIPMENTS,
      availableQuests: [],
      activeQuests: [],
      completedQuests: [],
      availableBodyTechniques: [],
      isAutoCultivating: false,
      isAutoBodyCultivating: false
    })
  },

  // 添加测试数据到背包
  addTestItems: () => {
    const { addItemToInventory } = get()
    
    // 添加一些装备
    addItemToInventory('equipment', 'iron_sword', 1)
    addItemToInventory('equipment', 'leather_armor', 1)
    addItemToInventory('equipment', 'spirit_pearl', 2)
    
    // 添加一些消耗品（模拟）
    addItemToInventory('consumable', 'healing_pill', 5)
    addItemToInventory('consumable', 'qi_pill', 3)
    
    // 添加一些材料（模拟）
    addItemToInventory('material', 'iron_ore', 10)
    addItemToInventory('material', 'spirit_herb', 8)
    addItemToInventory('material', 'beast_core', 2)
  },

  // 体修相关方法实现
  startAutoBodyCultivation: () => {
    set({ isAutoBodyCultivating: true })
    const autoBodyCultivate = () => {
      if (get().isAutoBodyCultivating) {
        get().bodyCultivate()
        setTimeout(autoBodyCultivate, 2000) // 体修比气修慢一些
      }
    }
    autoBodyCultivate()
  },

  stopAutoBodyCultivation: () => {
    set({ isAutoBodyCultivating: false })
  },

  bodyCultivate: () => {
    const { player } = get()
    let bodyExpGain = Math.floor(Math.random() * 5) + 1
    
    // 应用体修功法加成
    const activeBodyTechniques = get().getActiveBodyTechniques()
    if (activeBodyTechniques.length > 0) {
      bodyExpGain = Math.floor(bodyExpGain * 1.2) // 激活功法提供20%加成
    }
    
    // 体修与气修平衡机制：气修境界为体修提供加成
    const cultivationLevel = Math.floor(player.cultivation / 100) // 每100修为算作一个等级
    const cultivationBonus = 1 + cultivationLevel * 0.03 // 每个气修等级提供3%加成
    bodyExpGain = Math.floor(bodyExpGain * cultivationBonus)
    
    // 内力与体修平衡机制：内力等级为体修提供加成
    const internalEnergyLevel = player.internalEnergy.energyLevel
    const internalEnergyBonus = 1 + (internalEnergyLevel - 1) * 0.035 // 每个内力等级提供3.5%加成
    bodyExpGain = Math.floor(bodyExpGain * internalEnergyBonus)
    
    // 内力充盈度为体修提供额外加成
    const energyRatio = player.internalEnergy.currentEnergy / player.internalEnergy.maxEnergy
    const energyBonus = 1 + (energyRatio * 0.15) // 内力充盈时最多提供15%加成
    bodyExpGain = Math.floor(bodyExpGain * energyBonus)
    
    const newBodyExp = player.bodyCultivation.experience + bodyExpGain
    // const expNeeded = player.bodyCultivation.realm * 100 + 50
    
    set({
      player: {
        ...player,
        bodyCultivation: {
          ...player.bodyCultivation,
          experience: newBodyExp
        }
      }
    })
  },

  trainBodyAttribute: (attribute: keyof BodyAttributes) => {
    const { player, resources } = get()
    
    // 根据属性类型消耗不同资源
    let canTrain = false
    const newResources = { ...resources }
    
    switch (attribute) {
      case 'strength':
        if (resources.strengthOres >= 1 && resources.bodyTempering >= 2) {
          newResources.strengthOres -= 1
          newResources.bodyTempering -= 2
          canTrain = true
        }
        break
      case 'constitution':
        if (resources.constitutionHerbs >= 1 && resources.bodyTempering >= 2) {
          newResources.constitutionHerbs -= 1
          newResources.bodyTempering -= 2
          canTrain = true
        }
        break
      case 'agility':
        if (resources.agilityElixirs >= 1 && resources.bodyTempering >= 2) {
          newResources.agilityElixirs -= 1
          newResources.bodyTempering -= 2
          canTrain = true
        }
        break
      case 'endurance':
        if (resources.enduranceStones >= 1 && resources.bodyTempering >= 2) {
          newResources.enduranceStones -= 1
          newResources.bodyTempering -= 2
          canTrain = true
        }
        break
    }
    
    if (!canTrain) return
    
    // 随机提升1-3点属性，气修等级和内力提供额外加成
    const cultivationLevel = Math.floor(player.cultivation / 100)
    const baseGain = Math.floor(Math.random() * 3) + 1
    const bonusGain = Math.floor(cultivationLevel * 0.1) // 气修等级提供小幅加成
    
    // 内力对体修属性训练的加成
    const internalEnergyLevel = player.internalEnergy.energyLevel
    const internalBonus = Math.floor(internalEnergyLevel * 0.08) // 内力等级提供属性加成
    
    // 经脉开通数量提供额外加成
    const openMeridians = player.internalEnergy.meridians.filter(m => m.isUnlocked).length
    const meridianBonus = Math.floor(openMeridians * 0.05) // 每条经脉提供0.05点属性加成
    
    const attributeGain = baseGain + bonusGain + internalBonus + meridianBonus
    
    set({
      player: {
        ...player,
        bodyCultivation: {
          ...player.bodyCultivation,
          attributes: {
            ...player.bodyCultivation.attributes,
            [attribute]: (player.bodyCultivation.attributes as Record<string, number>)[attribute] + attributeGain
          }
        }
      },
      resources: newResources
    })
    
    // 检查成就
    get().checkAchievements()
  },

  learnBodyTechnique: (techniqueId: string) => {
    const { player, availableBodyTechniques, resources } = get()
    
    const technique = availableBodyTechniques.find(t => t.id === techniqueId)
    if (!technique) return
    
    if (player.bodyCultivation.techniques.includes(techniqueId)) return
    
    // 体修功法需要消耗体修丹药
    const medicineCost = Math.floor(technique.requiredResources.spiritStones / 10) // 转换为体修丹药消耗
    if (player.bodyCultivation.realm < technique.realm || 
        resources.bodyMedicines < medicineCost) return
    
    set({
      player: {
        ...player,
        bodyCultivation: {
          ...player.bodyCultivation,
          techniques: [...player.bodyCultivation.techniques, techniqueId]
        }
      },
      resources: {
        ...resources,
        bodyMedicines: resources.bodyMedicines - medicineCost
      }
    })
    
    // 检查成就
    get().checkAchievements()
  },

  activateBodyTechnique: (techniqueId: string) => {
    const { player } = get()
    
    if (!player.bodyCultivation.techniques.includes(techniqueId)) return
    if (player.bodyCultivation.activeTechniques.includes(techniqueId)) return
    if (player.bodyCultivation.activeTechniques.length >= 2) return // 最多激活2个体修功法
    
    set({
      player: {
        ...player,
        bodyCultivation: {
          ...player.bodyCultivation,
          activeTechniques: [...player.bodyCultivation.activeTechniques, techniqueId]
        }
      }
    })
  },

  deactivateBodyTechnique: (techniqueId: string) => {
    const { player } = get()
    
    if (!player.bodyCultivation.activeTechniques.includes(techniqueId)) return
    
    set({
      player: {
        ...player,
        bodyCultivation: {
          ...player.bodyCultivation,
          activeTechniques: player.bodyCultivation.activeTechniques.filter(id => id !== techniqueId)
        }
      }
    })
  },

  practiceBodyTechnique: (techniqueId: string) => {
    const { player, resources } = get()
    const technique = get().getBodyTechniqueById(techniqueId)
    
    if (!technique || !player.bodyCultivation.techniques.includes(techniqueId)) return
    if (resources.bodyTempering < 3) return // 练习消耗3炼体材料
    
    const expGain = Math.floor(Math.random() * 10) + 5
    
    set({
      player: {
        ...player,
        bodyCultivation: {
          ...player.bodyCultivation,
          experience: player.bodyCultivation.experience + expGain
        }
      },
      resources: {
        ...resources,
        bodyTempering: resources.bodyTempering - 3
      }
    })
    
    // 检查成就
    get().checkAchievements()
  },

  attemptBodyBreakthrough: () => {
    const { player, resources } = get()
    const currentRealm = player.bodyCultivation.realm
    const expNeeded = currentRealm * 100 + 50
    const medicineCost = currentRealm * 5 + 10 // 体修丹药消耗
    const temperingCost = currentRealm * 10 + 20 // 炼体材料消耗
    
    if (player.bodyCultivation.experience < expNeeded || 
        resources.bodyMedicines < medicineCost || 
        resources.bodyTempering < temperingCost) {
      return false
    }
    
    // 突破成功率基于当前境界，气修等级和内力提供成功率加成
    const cultivationLevel = Math.floor(player.cultivation / 100)
    const baseSuccessRate = Math.max(0.3, 1 - currentRealm * 0.1)
    const cultivationBonus = Math.min(0.2, cultivationLevel * 0.02) // 最多20%加成
    
    // 内力对体修突破的成功率加成
    const internalEnergyLevel = player.internalEnergy.energyLevel
    const internalBonus = Math.min(0.15, internalEnergyLevel * 0.015) // 最多15%加成
    
    // 经脉开通数量提供突破成功率加成
    const openMeridians = player.internalEnergy.meridians.filter(m => m.isUnlocked).length
    const meridianBonus = Math.min(0.1, openMeridians * 0.01) // 最多10%加成
    
    const successRate = Math.min(0.95, baseSuccessRate + cultivationBonus + internalBonus + meridianBonus) // 最高95%成功率
    const success = Math.random() < successRate
    
    if (success) {
      set({
        player: {
          ...player,
          bodyCultivation: {
            ...player.bodyCultivation,
            realm: currentRealm + 1,
            experience: 0
          }
        },
        resources: {
          ...resources,
          bodyMedicines: resources.bodyMedicines - medicineCost,
          bodyTempering: resources.bodyTempering - temperingCost
        }
      })
      
      // 检查成就
      get().checkAchievements()
      
      // 触发成就检查
      import('./achievementStore').then(({ useAchievementStore }) => {
        const achievementStore = useAchievementStore.getState()
        
        // 更新修炼相关成就进度
        achievementStore.updateAchievementProgress('cultivation_breakthrough_1', 1) // 突破1次
        achievementStore.updateAchievementProgress('cultivation_breakthrough_10', 1) // 突破10次
        achievementStore.updateAchievementProgress('cultivation_breakthrough_50', 1) // 突破50次
        
        // 根据突破的境界更新特定成就
        const newRealm = currentRealm + 1
        if (newRealm >= 3) {
          achievementStore.updateAchievementProgress('reach_high_realm', 1)
        }
        if (newRealm >= 5) {
          achievementStore.updateAchievementProgress('reach_master_realm', 1)
        }
      })
      
      return true
    } else {
      // 失败也消耗一半资源
      set({
        resources: {
          ...resources,
          bodyMedicines: resources.bodyMedicines - Math.floor(medicineCost / 2),
          bodyTempering: resources.bodyTempering - Math.floor(temperingCost / 2)
        }
      })
      return false
    }
  },

  getBodyTechniqueById: (techniqueId: string) => {
    return get().availableBodyTechniques.find(technique => technique.id === techniqueId)
  },

  getPlayerBodyTechniques: () => {
      const { player, availableBodyTechniques } = get()
      return player.bodyCultivation.techniques
        .map(id => availableBodyTechniques.find(t => t.id === id))
        .filter(t => t !== undefined) as BodyTechnique[]
    },

    getActiveBodyTechniques: () => {
      const { player, availableBodyTechniques } = get()
      return player.bodyCultivation.activeTechniques
        .map(id => availableBodyTechniques.find(t => t.id === id))
        .filter(t => t !== undefined) as BodyTechnique[]
    },



  getBodyAttributeBonus: () => {
    const activeBodyTechniques = get().getActiveBodyTechniques()
    
    const bonus: BodyAttributes = {
      strength: 0,
      constitution: 0,
      agility: 0,
      endurance: 0,
      recovery: 0,
      toughness: 0
    }
    
    // 应用体修功法加成
    for (const technique of activeBodyTechniques) {
      bonus.strength += technique.attributeBonus.strength || 0
      bonus.constitution += technique.attributeBonus.constitution || 0
      bonus.agility += technique.attributeBonus.agility || 0
      bonus.endurance += technique.attributeBonus.endurance || 0
      bonus.recovery += technique.attributeBonus.recovery || 0
      bonus.toughness += technique.attributeBonus.toughness || 0
    }
    
    return bonus
  },

  // 内力相关操作实现
  startAutoInternalCultivation: () => {
    set({ isAutoInternalCultivating: true })
    const autoInternalCultivate = () => {
      if (get().isAutoInternalCultivating) {
        get().internalCultivate()
        setTimeout(autoInternalCultivate, 1500) // 内力修炼稍慢一些
      }
    }
    autoInternalCultivate()
  },

  stopAutoInternalCultivation: () => {
    set({ isAutoInternalCultivating: false })
  },

  internalCultivate: () => {
    const { player } = get()
    let energyGain = Math.floor(Math.random() * 8) + 2 // 基础内力增长2-10
    
    // 应用内功加成
    const activeInternalTechniques = get().getActiveInternalTechniques()
    for (const technique of activeInternalTechniques) {
      energyGain = Math.floor(energyGain * technique.effects.energyRegeneration)
    }
    
    // 应用经脉加成
    const openMeridians = player.internalEnergy.meridians.filter(m => m.isUnlocked).length
    const meridianBonus = 1 + (openMeridians * 0.1) // 每条经脉提供10%加成
    energyGain = Math.floor(energyGain * meridianBonus)
    
    // 体修与内力的相互促进：体修境界为内力提供加成
    const bodyRealm = player.bodyCultivation.realm
    const bodyBonus = 1 + (bodyRealm - 1) * 0.03 // 每个体修境界提供3%加成
    energyGain = Math.floor(energyGain * bodyBonus)
    
    // 气修与内力的相互促进：修为为内力提供加成
    const cultivationBonus = 1 + (player.cultivation / 1000) * 0.05 // 每1000修为提供5%加成
    energyGain = Math.floor(energyGain * cultivationBonus)
    
    set({
      player: {
        ...player,
        internalEnergy: {
          ...player.internalEnergy,
          currentEnergy: Math.min(
            player.internalEnergy.maxEnergy,
            player.internalEnergy.currentEnergy + energyGain
          ),
          experience: player.internalEnergy.experience + energyGain
        }
      }
    })
    
    // 检查是否可以突破境界
    const newPlayer = get().player
    const experienceNeeded = newPlayer.internalEnergy.energyLevel * 200
    if (newPlayer.internalEnergy.experience >= experienceNeeded) {
      set({
        player: {
          ...newPlayer,
          internalEnergy: {
            ...newPlayer.internalEnergy,
            energyLevel: newPlayer.internalEnergy.energyLevel + 1,
            experience: newPlayer.internalEnergy.experience - experienceNeeded,
            maxEnergy: newPlayer.internalEnergy.maxEnergy + 50
          }
        }
      })
    }
  },

  openMeridian: (meridianId: string) => {
    const { player, resources } = get()
    const meridian = player.internalEnergy.meridians.find(m => m.id === meridianId)
    
    if (!meridian || meridian.isUnlocked) return
    
    const cost = {
      spiritStones: 200,
      internalElixirs: 1
    }
    if (resources.spiritStones >= cost.spiritStones && 
          resources.internalElixirs >= cost.internalElixirs) {
        
        set({
          player: {
            ...player,
            internalEnergy: {
              ...player.internalEnergy,
              meridians: player.internalEnergy.meridians.map(m => 
                m.id === meridianId ? { ...m, isUnlocked: true } : m
              )
            }
          },
          resources: {
            ...resources,
            spiritStones: resources.spiritStones - cost.spiritStones,
            internalElixirs: resources.internalElixirs - cost.internalElixirs
          }
        })
      }
  },

  learnInternalTechnique: (techniqueId: string) => {
    const { player, resources } = get()
    const technique = get().getInternalTechniqueById(techniqueId)
    
    if (!technique || player.internalEnergy.techniques.some(t => t.id === techniqueId)) {
      return
    }
    
    const cost = {
      spiritStones: 100,
      cultivationManuals: 1
    }
    if (resources.spiritStones >= cost.spiritStones && 
        resources.cultivationManuals >= cost.cultivationManuals &&
        player.internalEnergy.energyLevel >= technique.requirements.minLevel) {
      
      set({
        player: {
          ...player,
          internalEnergy: {
            ...player.internalEnergy,
            techniques: [...player.internalEnergy.techniques, technique]
          }
        },
        resources: {
          ...resources,
          spiritStones: resources.spiritStones - cost.spiritStones,
          cultivationManuals: resources.cultivationManuals - cost.cultivationManuals
        }
      })
    }
  },

  activateInternalTechnique: (techniqueId: string) => {
    const { player } = get()
    
    if (!player.internalEnergy.techniques.some(t => t.id === techniqueId) ||
        player.internalEnergy.activeTechnique === techniqueId) {
      return
    }
    
    set({
      player: {
        ...player,
        internalEnergy: {
          ...player.internalEnergy,
          activeTechnique: techniqueId
        }
      }
    })
  },

  deactivateInternalTechnique: (techniqueId: string) => {
    const { player } = get()
    
    set({
      player: {
        ...player,
        internalEnergy: {
          ...player.internalEnergy,
          activeTechnique: player.internalEnergy.activeTechnique === techniqueId ? null : player.internalEnergy.activeTechnique
        }
      }
    })
  },

  practiceInternalTechnique: (techniqueId: string) => {
    const { player, resources } = get()
    const technique = get().getInternalTechniqueById(techniqueId)
    
    if (!technique || !player.internalEnergy.techniques.some(t => t.id === techniqueId)) {
      return
    }

    const cost = {
      internalElixirs: 1,
      spiritStones: 10
    }
    if (resources.internalElixirs >= cost.internalElixirs) {
      const experienceGain = Math.floor(Math.random() * 20) + 10
      
      set({
        player: {
          ...player,
          internalEnergy: {
            ...player.internalEnergy,
            experience: player.internalEnergy.experience + experienceGain
          }
        },
        resources: {
          ...resources,
          internalElixirs: resources.internalElixirs - cost.internalElixirs
        }
      })
    }
  },

  getInternalTechniqueById: (techniqueId: string) => {
    return get().availableInternalTechniques.find(technique => technique.id === techniqueId)
  },

  getPlayerInternalTechniques: () => {
    const { player } = get()
    return player.internalEnergy.techniques
  },

  getActiveInternalTechniques: () => {
    const { player } = get()
    return player.internalEnergy.techniques.filter((technique: InternalTechnique) => 
      technique.id === player.internalEnergy.activeTechnique
    )
  },

  getInternalEnergyBonus: () => {
    const activeInternalTechniques = get().getActiveInternalTechniques()
    
    let cultivationSpeed = 1
    let energyRecovery = 1
    
    for (const technique of activeInternalTechniques) {
      cultivationSpeed *= technique.cultivationSpeed
      energyRecovery *= technique.effects.energyRegeneration
    }
    
    return { cultivationSpeed, energyRecovery }
  },

  // 成就相关操作实现
  checkAchievements: () => {
    const { player } = get()
    
    for (const achievement of BODY_CULTIVATION_ACHIEVEMENTS) {
      if (player.achievements.playerAchievements.some(a => a.id === achievement.id && a.completed)) {
        continue // 已解锁的成就跳过
      }
      
      let shouldUnlock = false
      
      switch (achievement.id) {
        case 'first_body_cultivation':
          shouldUnlock = player.bodyCultivation.experience > 0
          break
        case 'body_realm_breakthrough':
          shouldUnlock = player.bodyCultivation.realm >= 2
          break
        case 'strength_master':
          shouldUnlock = player.bodyCultivation.attributes.strength >= 50
          break
        case 'constitution_master':
          shouldUnlock = player.bodyCultivation.attributes.constitution >= 50
          break
        case 'agility_master':
          shouldUnlock = player.bodyCultivation.attributes.agility >= 50
          break
        case 'endurance_master':
          shouldUnlock = player.bodyCultivation.attributes.endurance >= 50
          break
        case 'body_technique_collector':
          shouldUnlock = player.bodyCultivation.techniques.length >= 5
          break
        case 'body_cultivation_expert':
          shouldUnlock = player.bodyCultivation.realm >= 5
          break
        case 'perfect_body': {
          const attrs = player.bodyCultivation.attributes
          shouldUnlock = attrs.strength >= 100 && attrs.constitution >= 100 && 
                        attrs.agility >= 100 && attrs.endurance >= 100
          break
        }
        case 'body_cultivation_master':
          shouldUnlock = player.bodyCultivation.realm >= 10
          break
      }
      
      if (shouldUnlock) {
        get().unlockAchievement(achievement.id)
      }
    }
  },

  unlockAchievement: (achievementId: string) => {
    const { player } = get()
    const achievement = BODY_CULTIVATION_ACHIEVEMENTS.find(a => a.id === achievementId)
    
    if (!achievement || player.achievements.playerAchievements.some(a => a.id === achievementId && a.completed)) {
      return
    }
    
    const newTitles = [...player.titles]
    if (achievement.reward.title && !newTitles.includes(achievement.reward.title)) {
      newTitles.push(achievement.reward.title)
    }
    
    const updatedPlayerAchievements = player.achievements.playerAchievements.map(a => {
      if (a.id === achievementId) {
        return {
          ...a,
          progress: 100,
          completed: true,
          completedAt: Date.now()
        }
      }
      return a
    })
    
    set({
      player: {
        ...player,
        achievements: {
          ...player.achievements,
          playerAchievements: updatedPlayerAchievements,
          unclaimedCount: player.achievements.unclaimedCount + 1
        },
        titles: newTitles
      }
    })
    
    // 应用成就奖励
    if (achievement.reward.spiritStones) {
      const { resources } = get()
      set({
        resources: {
          ...resources,
          spiritStones: resources.spiritStones + achievement.reward.spiritStones
        }
      })
    }
  },

  getUnlockedAchievements: () => {
    return get().player.achievements.playerAchievements.filter(a => a.completed)
  },

  getAchievementProgress: (achievementId: string) => {
    const { player } = get()
    const playerAchievement = player.achievements.playerAchievements.find(a => a.id === achievementId)
    
    if (playerAchievement && playerAchievement.completed) {
      return 100
    }
    
    // 计算进度
    switch (achievementId) {
      case 'first_body_cultivation':
        return player.bodyCultivation.experience > 0 ? 100 : 0
      case 'body_realm_breakthrough':
        return player.bodyCultivation.realm >= 2 ? 100 : Math.min(50, player.bodyCultivation.realm * 50)
      case 'strength_master':
        return Math.min(100, (player.bodyCultivation.attributes.strength / 50) * 100)
      case 'constitution_master':
        return Math.min(100, (player.bodyCultivation.attributes.constitution / 50) * 100)
      case 'agility_master':
        return Math.min(100, (player.bodyCultivation.attributes.agility / 50) * 100)
      case 'endurance_master':
        return Math.min(100, (player.bodyCultivation.attributes.endurance / 50) * 100)
      case 'body_technique_collector':
        return Math.min(100, (player.bodyCultivation.techniques.length / 5) * 100)
      case 'body_cultivation_expert':
        return Math.min(100, (player.bodyCultivation.realm / 5) * 100)
      case 'perfect_body': {
        const attrs = player.bodyCultivation.attributes
        const minAttr = Math.min(attrs.strength, attrs.constitution, attrs.agility, attrs.endurance)
        return Math.min(100, (minAttr / 100) * 100)
      }
      case 'body_cultivation_master':
        return Math.min(100, (player.bodyCultivation.realm / 10) * 100)
      default:
        return 0
    }
  },

  setTitle: (title: string | null) => {
    const { player } = get()
    
    if (title && !player.titles.includes(title)) {
      return // 称号不存在
    }
    
    set({
      player: {
        ...player,
        currentTitle: title
      }
    })
  },

  getAvailableTitles: () => {
    return get().player.titles
  },

  // 生命系统相关操作实现
  startAutoLifeRecovery: () => {
    set({ isAutoLifeRecovering: true })
    const autoRecover = () => {
      if (get().isAutoLifeRecovering) {
        get().naturalLifeRecovery()
        setTimeout(autoRecover, 3000) // 每3秒自动恢复一次
      }
    }
    autoRecover()
  },

  stopAutoLifeRecovery: () => {
    set({ isAutoLifeRecovering: false })
  },

  naturalLifeRecovery: () => {
    const { player } = get()
    
    if (player.hp >= player.maxHp) return
    
    // 基础恢复量
    let recoveryAmount = Math.floor(player.maxHp * 0.02) // 基础恢复2%最大生命值
    
    // 应用生命技能加成
    const lifeRecoveryBonus = get().getLifeRecoveryBonus()
    recoveryAmount = Math.floor(recoveryAmount * lifeRecoveryBonus.recoveryRate)
    
    // 应用体修加成：体质影响生命恢复
    const bodyAttributeBonus = get().getBodyAttributeBonus()
    const constitutionBonus = 1 + (bodyAttributeBonus.constitution * 0.01) // 每点体质提供1%恢复加成
    recoveryAmount = Math.floor(recoveryAmount * constitutionBonus)
    
    // 应用内力加成：内力等级影响生命恢复
    const internalEnergyLevel = player.internalEnergy.energyLevel
    const internalEnergyBonus = 1 + (internalEnergyLevel - 1) * 0.02 // 每个内力等级提供2%恢复加成
    recoveryAmount = Math.floor(recoveryAmount * internalEnergyBonus)
    
    const newHp = Math.min(player.maxHp, player.hp + recoveryAmount)
    
    set({
      player: {
        ...player,
        hp: newHp
      }
    })
  },

  useHealingItem: (itemId: string) => {
    const { player, resources } = get()
    const healingItem = get().availableHealingItems.find(item => item.id === itemId)
    
    if (!healingItem) return false
    
    // 检查资源是否足够
    if (resources.healingHerbs < 1) return false
    
    // 计算治疗量
    let healAmount = healingItem.healingPower
    
    // 应用生命技能加成
    const lifeRecoveryBonus = get().getLifeRecoveryBonus()
    healAmount = Math.floor(healAmount * lifeRecoveryBonus.recoveryRate)
    
    const newHp = Math.min(player.maxHp, player.hp + healAmount)
    
    set({
      player: {
        ...player,
        hp: newHp
      },
      resources: {
        ...resources,
        healingHerbs: resources.healingHerbs - 1
      }
    })
    
    return true
  },

  takeDamage: (damage: number) => {
    const { player } = get()
    
    // 应用防御减伤
    const actualDamage = Math.max(1, damage - player.defense)
    const newHp = Math.max(0, player.hp - actualDamage)
    
    set({
      player: {
        ...player,
        hp: newHp
      }
    })
  },

  increaseMaxLife: (amount: number) => {
    const { player } = get()
    
    set({
      player: {
        ...player,
        maxHp: player.maxHp + amount,
        hp: player.hp + amount // 同时增加当前生命值
      }
    })
  },

  learnLifeSkill: (skillId: string) => {
    const { player, resources } = get()
    const skill = get().availableLifeSkills.find(s => s.id === skillId)
    
    if (!skill || player.life.skills.some(s => s.id === skillId)) return
    
    // 检查学习条件
    if (player.cultivation < skill.requirements.cultivation) return
    if (resources.healingHerbs < skill.cost.healingHerbs) return
    
    const newSkill = {
      ...skill,
      experience: 0,
      level: 1
    }
    
    set({
      player: {
        ...player,
        life: {
          ...player.life,
          skills: [...player.life.skills, newSkill]
        }
      },
      resources: {
        ...resources,
        healingHerbs: resources.healingHerbs - skill.cost.healingHerbs
      }
    })
  },

  // 采矿技能集成
  addMiningExperience: (amount: number) => {
    const { player } = get()
    const miningSkillIndex = player.life.skills.findIndex(s => s.id === 'mining')
    
    if (miningSkillIndex === -1) {
      // 如果还没有采矿技能，自动添加
      const miningSkill = {
        id: 'mining',
        name: '采矿',
        description: '挖掘各种矿物的技能',
        experience: amount,
        level: 1,
        requirements: { cultivation: 0 },
        cost: { healingHerbs: 0 },
        effects: {
          miningSpeed: 0.1,
          miningYield: 0.05
        }
      }
      
      set({
        player: {
          ...player,
          life: {
            ...player.life,
            skills: [...player.life.skills, miningSkill]
          }
        }
      })
    } else {
      // 增加采矿经验
      const skill = player.life.skills[miningSkillIndex]
      const newExperience = skill.experience + amount
      const experienceToNext = skill.level * 100
      
      let newLevel = skill.level
      let finalExperience = newExperience
      
      if (newExperience >= experienceToNext && skill.level < 100) {
        newLevel += 1
        finalExperience = newExperience - experienceToNext
      }
      
      const updatedSkills = [...player.life.skills]
      updatedSkills[miningSkillIndex] = {
        ...skill,
        experience: finalExperience,
        level: newLevel,
        effects: {
          miningSpeed: newLevel * 0.1,
          miningYield: newLevel * 0.05
        }
      }
      
      set({
        player: {
          ...player,
          life: {
            ...player.life,
            skills: updatedSkills
          }
        }
      })
    }
  },

  getMiningSkillLevel: () => {
    const { player } = get()
    const miningSkill = player.life.skills.find(s => s.id === 'mining')
    return miningSkill ? miningSkill.level : 0
  },

  getMiningSkillBonus: () => {
    const { player } = get()
    const miningSkill = player.life.skills.find(s => s.id === 'mining')
    if (!miningSkill) return { speedBonus: 0, yieldBonus: 0 }
    
    return {
      speedBonus: miningSkill.effects.miningSpeed || 0,
      yieldBonus: miningSkill.effects.miningYield || 0
    }
  },

  activateLifeSkill: (skillId: string) => {
    const { player } = get()
    const skill = player.life.skills.find(s => s.id === skillId)
    
    if (!skill || player.life.activeSkills.includes(skillId)) return
    
    // 最多同时激活3个生命技能
    if (player.life.activeSkills.length >= 3) return
    
    set({
      player: {
        ...player,
        life: {
          ...player.life,
          activeSkills: [...player.life.activeSkills, skillId]
        }
      }
    })
  },

  deactivateLifeSkill: (skillId: string) => {
    const { player } = get()
    
    set({
      player: {
        ...player,
        life: {
          ...player.life,
          activeSkills: player.life.activeSkills.filter(id => id !== skillId)
        }
      }
    })
  },

  practiceLifeSkill: (skillId: string) => {
    const { player, resources } = get()
    const skillIndex = player.life.skills.findIndex(s => s.id === skillId)
    
    if (skillIndex === -1) return
    
    const skill = player.life.skills[skillIndex]
    const practiceGain = Math.floor(Math.random() * 10) + 5
    
    // 检查修炼资源
    if (resources.healingHerbs < 1) return
    
    const newExperience = skill.experience + practiceGain
    const experienceToNext = skill.level * 50
    
    let newLevel = skill.level
    let finalExperience = newExperience
    
    if (newExperience >= experienceToNext) {
      newLevel += 1
      finalExperience = newExperience - experienceToNext
    }
    
    const updatedSkills = [...player.life.skills]
    updatedSkills[skillIndex] = {
      ...skill,
      experience: finalExperience,
      level: newLevel
    }
    
    set({
      player: {
        ...player,
        life: {
          ...player.life,
          skills: updatedSkills
        }
      },
      resources: {
        ...resources,
        healingHerbs: resources.healingHerbs - 1
      }
    })
  },

  getLifeSkillById: (skillId: string) => {
    return get().availableLifeSkills.find(skill => skill.id === skillId)
  },

  getPlayerLifeSkills: () => {
    return get().player.life.skills
  },

  getActiveLifeSkills: () => {
    const { player } = get()
    return player.life.skills.filter(skill => 
      player.life.activeSkills.includes(skill.id)
    )
  },

  getLifeRecoveryBonus: () => {
    const activeLifeSkills = get().getActiveLifeSkills()
    
    let recoveryRate = 1
    let maxLifeBonus = 0
    
    for (const skill of activeLifeSkills) {
      if (skill.effects.recoveryRate) {
        recoveryRate *= (1 + skill.effects.recoveryRate * skill.level * 0.1)
      }
      if (skill.effects.maxLifeBonus) {
        maxLifeBonus += skill.effects.maxLifeBonus * skill.level
      }
    }
    
    return { recoveryRate, maxLifeBonus }
  },

  // 种植技能相关方法
  gainLifeSkillExperience: (skillType: string, amount: number) => {
    const { player } = get()
    const skillIndex = player.life.skills.findIndex(s => s.id === skillType)
    
    if (skillIndex === -1) return
    
    const skill = player.life.skills[skillIndex]
    const newExperience = skill.experience + amount
    const experienceToNext = skill.level * 50
    
    let newLevel = skill.level
    let finalExperience = newExperience
    
    if (newExperience >= experienceToNext) {
      newLevel += 1
      finalExperience = newExperience - experienceToNext
    }
    
    const updatedSkills = [...player.life.skills]
    updatedSkills[skillIndex] = {
      ...skill,
      experience: finalExperience,
      level: newLevel
    }
    
    set({
      player: {
        ...player,
        life: {
          ...player.life,
          skills: updatedSkills
        }
      }
    })
  },

  levelUpLifeSkill: (skillType: string) => {
    const { player } = get()
    const skillIndex = player.life.skills.findIndex(s => s.id === skillType)
    
    if (skillIndex === -1) return
    
    const skill = player.life.skills[skillIndex]
    const updatedSkills = [...player.life.skills]
    updatedSkills[skillIndex] = {
      ...skill,
      level: skill.level + 1,
      experience: 0
    }
    
    set({
      player: {
        ...player,
        life: {
          ...player.life,
          skills: updatedSkills
        }
      }
    })
  },

  getPlantingSkillLevel: () => {
    const { player } = get()
    const plantingSkill = player.life.skills.find(s => s.id === 'planting')
    return plantingSkill ? plantingSkill.level : 0
  },

  getPlantingSkillBonus: () => {
    const { player } = get()
    const plantingSkill = player.life.skills.find(s => s.id === 'planting')
    if (!plantingSkill) return { speedBonus: 0, yieldBonus: 0, qualityBonus: 0 }
    
    return {
      speedBonus: plantingSkill.effects.growthSpeed || 0,
      yieldBonus: plantingSkill.effects.harvestYield || 0,
      qualityBonus: plantingSkill.effects.qualityBonus || 0
    }
  },

  // 辅助方法实现
  getInventoryItemCount: (itemId: string) => {
    const { inventory } = get()
    const item = inventory.find(i => i.itemId === itemId)
    return item ? item.quantity : 0
  },

  getWarehouseItemCount: (type: string, itemId: string) => {
    const { warehouse } = get()
    const item = warehouse.items.find(i => 
      i.inventoryItem && i.inventoryItem.type === type && i.inventoryItem.itemId === itemId
    )
    return item ? item.quantity : 0
  },

  getWarehouseItemId: (type: string, itemId: string) => {
    const { warehouse } = get()
    const item = warehouse.items.find(i => 
      i.inventoryItem && i.inventoryItem.type === type && i.inventoryItem.itemId === itemId
    )
    return item ? item.id : null
  },

  getInventoryItemId: (itemId: string) => {
    const { inventory } = get()
    const item = inventory.find(i => i.itemId === itemId)
    return item ? item.id : null
  }
}))

// 初始化炼丹系统
export const initializeAlchemySystem = () => {
  const alchemyStore = useAlchemyStore.getState()
  alchemyStore.initializeRecipes()
  
  // 添加初始炼丹材料到仓库
  const gameStore = useGameStore.getState()
  gameStore.addItemToWarehouse('alchemy_material', 'ginseng', 5)
  gameStore.addItemToWarehouse('alchemy_material', 'lingzhi', 3)
  gameStore.addItemToWarehouse('alchemy_material', 'iron_ore', 8)
  gameStore.addItemToWarehouse('alchemy_material', 'moonstone', 2)
  gameStore.addItemToWarehouse('alchemy_material', 'fire_essence', 3)
  gameStore.addItemToWarehouse('alchemy_material', 'spirit_catalyst', 2)
}

// 初始化锻造系统
export const initializeForgingSystem = () => {
  const forgingStore = useForgingStore.getState()
  forgingStore.initializeRecipes()
  // 添加初始材料
  forgingStore.addMaterial('iron_ore', 10)
  forgingStore.addMaterial('coal', 5)
}

// 注意：初始化系统应该在应用启动后手动调用，而不是在模块加载时
// initializeAlchemySystem()
// initializeForgingSystem()