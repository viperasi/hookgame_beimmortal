import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  Beast,
  BeastTemplate,
  SkillTemplate,
  BeastListOptions,
  TrainingRecord,
  BattleRecord,
  BreedingPair,
  BeastEvent,
  BeastStats,
  BeastConfig,
  DEFAULT_BEAST_CONFIG,
  BattleSession,
  TrainingType,
  BeastType,
  BeastRarity
} from '../types/beast'

interface BeastStore {
  // 状态
  beasts: Beast[]
  beastTemplates: BeastTemplate[]
  skillTemplates: SkillTemplate[]
  trainingRecords: TrainingRecord[]
  battleRecords: BattleRecord[]
  breedingPairs: BreedingPair[]
  events: BeastEvent[]
  activeBattleSession: BattleSession | null
  selectedBeast: Beast | null
  config: BeastConfig
  isLoading: boolean
  error: string | null

  // 神兽管理
  addBeast: (beast: Beast) => void
  updateBeast: (beastId: string, updates: Partial<Beast>) => void
  removeBeast: (beastId: string) => void
  getBeastById: (beastId: string) => Beast | undefined
  getUserBeasts: (userId: string, options?: BeastListOptions) => Beast[]
  setSelectedBeast: (beast: Beast | null) => void

  // 模板管理
  setBeastTemplates: (templates: BeastTemplate[]) => void
  setSkillTemplates: (templates: SkillTemplate[]) => void
  getBeastTemplate: (templateId: string) => BeastTemplate | undefined
  getSkillTemplate: (skillId: string) => SkillTemplate | undefined

  // 训练系统
  trainBeast: (beastId: string, trainingType: TrainingType) => Promise<boolean>
  addTrainingRecord: (record: TrainingRecord) => void
  getTrainingHistory: (beastId: string) => TrainingRecord[]

  // 战斗系统
  startBattle: (beast1Id: string, beast2Id: string) => BattleSession
  endBattle: (sessionId: string, winner: Beast) => void
  addBattleRecord: (record: BattleRecord) => void
  getBattleHistory: (beastId: string) => BattleRecord[]

  // 繁殖系统
  startBreeding: (parent1Id: string, parent2Id: string) => BreedingPair
  completeBreeding: (pairId: string, offspring: Beast) => void
  getBreedingPairs: (userId: string) => BreedingPair[]

  // 事件系统
  addEvent: (event: BeastEvent) => void
  getRecentEvents: (limit?: number) => BeastEvent[]
  clearEvents: () => void

  // 统计信息
  getBeastStats: (userId: string) => BeastStats

  // 工具方法
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

// 初始化神兽模板数据
const INITIAL_BEAST_TEMPLATES: BeastTemplate[] = [
  {
    id: 'fire_fox',
    name: '火狐',
    type: 'spirit',
    rarity: 'common',
    baseAttributes: {
      hp: 100,
      maxHp: 100,
      attack: 25,
      defense: 15,
      speed: 30,
      spirit: 20,
      potential: {
        hpGrowth: 8,
        attackGrowth: 3,
        defenseGrowth: 2,
        speedGrowth: 4,
        spiritGrowth: 3
      }
    },
    growthRates: {
      hpGrowth: 8,
      attackGrowth: 3,
      defenseGrowth: 2,
      speedGrowth: 4,
      spiritGrowth: 3
    },
    learnableSkills: ['fire_ball', 'flame_dash', 'fire_shield'],
    modelPath: '/models/beasts/fire_fox.glb',
    captureInfo: {
      locations: ['fire_mountain', 'volcano_cave'],
      baseRate: 0.3,
      requiredLevel: 1,
      timeRestrictions: ['day']
    },
    description: '栖息在火山附近的灵狐，擅长火系法术'
  },
  {
    id: 'water_dragon',
    name: '水龙',
    type: 'divine',
    rarity: 'rare',
    baseAttributes: {
      hp: 150,
      maxHp: 150,
      attack: 35,
      defense: 25,
      speed: 20,
      spirit: 30,
      potential: {
        hpGrowth: 12,
        attackGrowth: 4,
        defenseGrowth: 3,
        speedGrowth: 2,
        spiritGrowth: 4
      }
    },
    growthRates: {
      hpGrowth: 12,
      attackGrowth: 4,
      defenseGrowth: 3,
      speedGrowth: 2,
      spiritGrowth: 4
    },
    learnableSkills: ['water_blast', 'healing_rain', 'tidal_wave'],
    modelPath: '/models/beasts/water_dragon.glb',
    captureInfo: {
      locations: ['deep_ocean', 'sacred_lake'],
      baseRate: 0.15,
      requiredLevel: 10,
      timeRestrictions: ['night']
    },
    description: '古老的水系神龙，拥有强大的治愈能力'
  },
  {
    id: 'shadow_wolf',
    name: '影狼',
    type: 'demon',
    rarity: 'epic',
    baseAttributes: {
      hp: 120,
      maxHp: 120,
      attack: 40,
      defense: 20,
      speed: 35,
      spirit: 25,
      potential: {
        hpGrowth: 10,
        attackGrowth: 5,
        defenseGrowth: 2,
        speedGrowth: 5,
        spiritGrowth: 3
      }
    },
    growthRates: {
      hpGrowth: 10,
      attackGrowth: 5,
      defenseGrowth: 2,
      speedGrowth: 5,
      spiritGrowth: 3
    },
    learnableSkills: ['shadow_strike', 'stealth', 'dark_howl'],
    modelPath: '/models/beasts/shadow_wolf.glb',
    captureInfo: {
      locations: ['dark_forest', 'shadow_realm'],
      baseRate: 0.08,
      requiredLevel: 20,
      timeRestrictions: ['night'],
      specialConditions: ['new_moon']
    },
    description: '来自暗影界的魔狼，速度极快，攻击力强'
  }
]

// 初始化技能模板数据
const INITIAL_SKILL_TEMPLATES: SkillTemplate[] = [
  {
    id: 'fire_ball',
    name: '火球术',
    type: 'attack',
    description: '发射一个火球攻击敌人',
    effects: [
      {
        type: 'damage',
        target: 'enemy',
        value: 120
      }
    ],
    mpCost: 10,
    cooldown: 2,
    learnConditions: [
      {
        type: 'level',
        value: 1
      }
    ],
    animation: 'fire_ball_cast'
  },
  {
    id: 'healing_rain',
    name: '治愈之雨',
    type: 'support',
    description: '召唤治愈之雨恢复生命值',
    effects: [
      {
        type: 'heal',
        target: 'self',
        value: 80
      }
    ],
    mpCost: 15,
    cooldown: 3,
    learnConditions: [
      {
        type: 'level',
        value: 5
      }
    ],
    animation: 'healing_rain_cast'
  },
  {
    id: 'shadow_strike',
    name: '暗影突袭',
    type: 'attack',
    description: '从暗影中发动突然攻击',
    effects: [
      {
        type: 'damage',
        target: 'enemy',
        value: 150,
        probability: 0.8
      }
    ],
    mpCost: 20,
    cooldown: 4,
    learnConditions: [
      {
        type: 'level',
        value: 15
      }
    ],
    animation: 'shadow_strike_cast'
  }
]

const useBeastStoreImpl = create<BeastStore>(
  persist(
    (set, get) => ({
      // 初始状态
      beasts: [],
      beastTemplates: INITIAL_BEAST_TEMPLATES,
      skillTemplates: INITIAL_SKILL_TEMPLATES,
      trainingRecords: [],
      battleRecords: [],
      breedingPairs: [],
      events: [],
      activeBattleSession: null,
      selectedBeast: null,
      config: DEFAULT_BEAST_CONFIG,
      isLoading: false,
      error: null,

      // 神兽管理
      addBeast: (beast: Beast) => {
        set((state) => ({
          beasts: [...state.beasts, beast],
          events: [
            ...state.events,
            {
              id: `event_${Date.now()}`,
              type: 'level_up',
              beastId: beast.id,
              data: { level: beast.level },
              timestamp: Date.now(),
              message: `${beast.name} 加入了你的队伍！`
            }
          ]
        }))
      },

      updateBeast: (beastId: string, updates: Partial<Beast>) => {
        set((state) => ({
          beasts: state.beasts.map((beast) =>
            beast.id === beastId
              ? { ...beast, ...updates, updatedAt: Date.now() }
              : beast
          )
        }))
      },

      removeBeast: (beastId: string) => {
        set((state) => ({
          beasts: state.beasts.filter((beast) => beast.id !== beastId),
          selectedBeast: state.selectedBeast?.id === beastId ? null : state.selectedBeast
        }))
      },

      getBeastById: (beastId: string) => {
        return get().beasts.find((beast) => beast.id === beastId)
      },

      getUserBeasts: (userId: string, options?: BeastListOptions) => {
        let beasts = get().beasts.filter((beast) => beast.userId === userId)

        // 应用过滤器
        if (options?.filter) {
          const { type, rarity, status, levelRange, searchText } = options.filter
          
          if (type) {
            beasts = beasts.filter(beast => {
              const beastTemplate = get().beastTemplates.find(t => t.id === beast.templateId)
              return beastTemplate?.type === type
            })
          }
          
          if (rarity) {
            beasts = beasts.filter((beast) => beast.rarity === rarity)
          }
          
          if (status) {
            beasts = beasts.filter((beast) => beast.status === status)
          }
          
          if (levelRange) {
            beasts = beasts.filter(
              (beast) => beast.level >= levelRange[0] && beast.level <= levelRange[1]
            )
          }
          
          if (searchText) {
            const searchLower = searchText.toLowerCase()
            beasts = beasts.filter((beast) =>
              beast.name.toLowerCase().includes(searchLower)
            )
          }
        }

        // 应用排序
        if (options?.sort) {
          const { field, direction } = options.sort
          beasts.sort((a, b) => {
            let aValue: string | number = a[field as keyof Beast] as string | number
            let bValue: string | number = b[field as keyof Beast] as string | number
            
            if (typeof aValue === 'string') {
              aValue = aValue.toLowerCase()
              bValue = bValue.toLowerCase()
            }
            
            if (direction === 'asc') {
              return aValue > bValue ? 1 : -1
            } else {
              return aValue < bValue ? 1 : -1
            }
          })
        }

        // 应用分页
        if (options?.page && options?.limit) {
          const start = (options.page - 1) * options.limit
          const end = start + options.limit
          beasts = beasts.slice(start, end)
        }

        return beasts
      },

      setSelectedBeast: (beast: Beast | null) => {
        set({ selectedBeast: beast })
      },

      // 模板管理
      setBeastTemplates: (templates: BeastTemplate[]) => {
        set({ beastTemplates: templates })
      },

      setSkillTemplates: (templates: SkillTemplate[]) => {
        set({ skillTemplates: templates })
      },

      getBeastTemplate: (templateId: string) => {
        return get().beastTemplates.find((template) => template.id === templateId)
      },

      getSkillTemplate: (skillId: string) => {
        return get().skillTemplates.find((template) => template.id === skillId)
      },

      // 训练系统
      trainBeast: async (beastId: string, trainingType: TrainingType) => {
        const beast = get().getBeastById(beastId)
        if (!beast) return false

        // 模拟训练过程
        const attributeGains: Partial<Record<keyof BeastAttributes, number>> = {}
        const potential = beast.attributes.potential
        
        switch (trainingType) {
          case 'strength':
            attributeGains.attack = Math.floor(potential.attackGrowth * (0.8 + Math.random() * 0.4))
            break
          case 'agility':
            attributeGains.speed = Math.floor(potential.speedGrowth * (0.8 + Math.random() * 0.4))
            break
          case 'endurance':
            attributeGains.defense = Math.floor(potential.defenseGrowth * (0.8 + Math.random() * 0.4))
            attributeGains.hp = Math.floor(potential.hpGrowth * (0.8 + Math.random() * 0.4))
            attributeGains.maxHp = attributeGains.hp
            break
          case 'spirit':
            attributeGains.spirit = Math.floor(potential.spiritGrowth * (0.8 + Math.random() * 0.4))
            break
        }

        // 更新神兽属性
        const updatedAttributes = { ...beast.attributes }
        Object.entries(attributeGains).forEach(([key, value]) => {
          if (key in updatedAttributes && typeof value === 'number') {
            const attrKey = key as keyof BeastAttributes
            if (typeof updatedAttributes[attrKey] === 'number') {
              (updatedAttributes[attrKey] as number) += value
            }
          }
        })

        get().updateBeast(beastId, {
          attributes: updatedAttributes,
          experience: beast.experience + 10
        })

        // 添加训练记录
        const record: TrainingRecord = {
          id: `training_${Date.now()}`,
          beastId,
          trainingType,
          attributeGains,
          resourcesUsed: { gold: 100 },
          timestamp: Date.now()
        }
        get().addTrainingRecord(record)

        return true
      },

      addTrainingRecord: (record: TrainingRecord) => {
        set((state) => ({
          trainingRecords: [...state.trainingRecords, record]
        }))
      },

      getTrainingHistory: (beastId: string) => {
        return get().trainingRecords
          .filter((record) => record.beastId === beastId)
          .sort((a, b) => b.timestamp - a.timestamp)
      },

      // 战斗系统
      startBattle: (beast1Id: string, beast2Id: string) => {
        const beast1 = get().getBeastById(beast1Id)
        const beast2 = get().getBeastById(beast2Id)
        
        if (!beast1 || !beast2) {
          throw new Error('神兽不存在')
        }

        const session: BattleSession = {
          id: `battle_${Date.now()}`,
          beast1Id,
          beast2Id,
          currentTurn: 1,
          status: 'active',
          createdAt: Date.now()
        }

        set({ activeBattleSession: session })
        return session
      },

      endBattle: (sessionId: string, winner: Beast) => {
        const session = get().activeBattleSession
        if (!session || session.id !== sessionId) return

        const loser = get().getBeastById(
          session.beast1Id === winner.id ? session.beast2Id : session.beast1Id
        )
        if (!loser) return

        // 创建战斗记录
        const winnerRecord: BattleRecord = {
          id: `battle_${Date.now()}_winner`,
          beastId: winner.id,
          opponentId: loser.id,
          isVictory: true,
          experienceGained: 50,
          rewards: [{ type: 'experience', value: 50 }, { type: 'gold', value: 100 }],
          battleData: {
            turns: session.currentTurn,
            damageDealt: 100,
            damageReceived: 50,
            skillsUsed: ['fire_ball', 'flame_dash'],
            duration: Date.now() - session.createdAt
          },
          timestamp: Date.now()
        }

        const loserRecord: BattleRecord = {
          id: `battle_${Date.now()}_loser`,
          beastId: loser.id,
          opponentId: winner.id,
          isVictory: false,
          experienceGained: 20,
          rewards: [{ type: 'experience', value: 20 }],
          battleData: {
            turns: session.currentTurn,
            damageDealt: 50,
            damageReceived: 100,
            skillsUsed: ['fire_ball'],
            duration: Date.now() - session.createdAt
          },
          timestamp: Date.now()
        }

        get().addBattleRecord(winnerRecord)
        get().addBattleRecord(loserRecord)

        // 更新神兽经验
        get().updateBeast(winner.id, {
          experience: winner.experience + 50
        })
        get().updateBeast(loser.id, {
          experience: loser.experience + 20
        })

        set({ activeBattleSession: null })
      },

      addBattleRecord: (record: BattleRecord) => {
        set((state) => ({
          battleRecords: [...state.battleRecords, record]
        }))
      },

      getBattleHistory: (beastId: string) => {
        return get().battleRecords
          .filter((record) => record.beastId === beastId)
          .sort((a, b) => b.timestamp - a.timestamp)
      },

      // 繁殖系统
      startBreeding: (parent1Id: string, parent2Id: string) => {
        const pair: BreedingPair = {
          id: `breeding_${Date.now()}`,
          parent1Id,
          parent2Id,
          breedingTime: 24 * 60 * 60 * 1000, // 24小时
          inheritanceData: {
            attributeInheritance: {},
            skillInheritance: [],
            rarityBonus: 0.05,
            mutationChance: 0.1
          },
          status: 'breeding',
          createdAt: Date.now()
        }

        set((state) => ({
          breedingPairs: [...state.breedingPairs, pair]
        }))

        return pair
      },

      completeBreeding: (pairId: string, offspring: Beast) => {
        set((state) => ({
          breedingPairs: state.breedingPairs.map((pair) =>
            pair.id === pairId
              ? { ...pair, offspringId: offspring.id, status: 'completed' as const }
              : pair
          )
        }))

        get().addBeast(offspring)
      },

      getBreedingPairs: (userId: string) => {
        return get().breedingPairs.filter((pair) => {
          const parent1 = get().getBeastById(pair.parent1Id)
          return parent1?.userId === userId
        })
      },

      // 事件系统
      addEvent: (event: BeastEvent) => {
        set((state) => ({
          events: [...state.events, event].slice(-100) // 保留最近100个事件
        }))
      },

      getRecentEvents: (limit = 10) => {
        return get().events
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, limit)
      },

      clearEvents: () => {
        set({ events: [] })
      },

      // 统计信息
      getBeastStats: (userId: string) => {
        const userBeasts = get().getUserBeasts(userId)
        const battleRecords = get().battleRecords.filter(record => {
          const beast = get().getBeastById(record.beastId)
          return beast?.userId === userId
        })

        const totalBattles = battleRecords.length
        const victories = battleRecords.filter(record => record.isVictory).length
        const winRate = totalBattles > 0 ? victories / totalBattles : 0

        const beastsByType: Record<BeastType, number> = {
          spirit: 0,
          demon: 0,
          fairy: 0,
          divine: 0,
          ancient: 0
        }

        const beastsByRarity: Record<BeastRarity, number> = {
          common: 0,
          rare: 0,
          epic: 0,
          legendary: 0,
          mythical: 0
        }

        userBeasts.forEach(beast => {
          const template = get().getBeastTemplate(beast.templateId)
          if (template) {
            beastsByType[template.type]++
          }
          beastsByRarity[beast.rarity]++
        })

        const averageLevel = userBeasts.length > 0 
          ? userBeasts.reduce((sum, beast) => sum + beast.level, 0) / userBeasts.length 
          : 0

        return {
          totalBeasts: userBeasts.length,
          beastsByType,
          beastsByRarity,
          averageLevel,
          totalBattles,
          winRate
        }
      },

      // 工具方法
      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },

      setError: (error: string | null) => {
        set({ error })
      },

      reset: () => {
        set({
          beasts: [],
          trainingRecords: [],
          battleRecords: [],
          breedingPairs: [],
          events: [],
          activeBattleSession: null,
          selectedBeast: null,
          isLoading: false,
          error: null
        })
      }
    }),
    {
      name: 'beast-store',
      partialize: (state) => ({
        beasts: state.beasts,
        beastTemplates: state.beastTemplates,
        skillTemplates: state.skillTemplates,
        trainingRecords: state.trainingRecords,
        battleRecords: state.battleRecords,
        breedingPairs: state.breedingPairs,
        events: state.events,
        config: state.config
      })
    }
  )
)

export const useBeastStore = useBeastStoreImpl