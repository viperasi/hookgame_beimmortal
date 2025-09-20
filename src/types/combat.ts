import { FiveElements } from './elements'
import { TechniqueLevel } from './technique'

// 敌人类型枚举
export enum EnemyType {
  Beast = '妖兽',
  Demon = '魔修',
  Cultivator = '修士',
  Spirit = '灵体',
  Undead = '亡灵'
}

// 敌人等级
export enum EnemyRank {
  Minion = 1,     // 小怪
  Elite = 2,      // 精英
  Boss = 3,       // 首领
  LordBoss = 4,   // 领主
  WorldBoss = 5   // 世界首领
}

// 战斗技能类型
export enum CombatSkillType {
  Attack = '攻击',
  Defense = '防御',
  Heal = '治疗',
  Buff = '增益',
  Debuff = '减益',
  Control = '控制'
}

// 战斗状态效果
export enum CombatStatusType {
  Poison = '中毒',
  Burn = '燃烧',
  Freeze = '冰冻',
  Stun = '眩晕',
  Silence = '沉默',
  Weakness = '虚弱',
  Strength = '力量',
  Shield = '护盾',
  Regeneration = '再生'
}

// 战斗阶段
export enum CombatPhase {
  Preparation = '准备阶段',
  PlayerTurn = '玩家回合',
  EnemyTurn = '敌人回合',
  Victory = '胜利',
  Defeat = '失败'
}

// 战斗动作类型
export enum CombatActionType {
  Attack = '攻击',
  Skill = '技能',
  Item = '使用物品',
  Defend = '防御',
  Escape = '逃跑'
}

// 战斗状态效果接口
export interface CombatStatus {
  id: string
  type: CombatStatusType
  name: string
  description: string
  duration: number
  maxDuration: number
  stackable: boolean
  stacks: number
  maxStacks: number
  effects: {
    damagePerTurn?: number
    attackModifier?: number
    defenseModifier?: number
    speedModifier?: number
    healPerTurn?: number
    shieldAmount?: number
  }
}

// 战斗技能接口
export interface CombatSkill {
  id: string
  name: string
  description: string
  type: CombatSkillType
  element: FiveElements
  level: TechniqueLevel
  manaCost: number
  cooldown: number
  currentCooldown: number
  damage?: number
  healing?: number
  statusEffects?: CombatStatus[]
  targetType: 'self' | 'enemy' | 'all_enemies' | 'all_allies'
  accuracy: number
  criticalChance: number
  criticalMultiplier: number
}

// 敌人接口
export interface Enemy {
  id: string
  name: string
  description: string
  type: EnemyType
  rank: EnemyRank
  level: number
  element: FiveElements
  
  // 基础属性
  maxHp: number
  currentHp: number
  attack: number
  defense: number
  speed: number
  accuracy: number
  evasion: number
  criticalChance: number
  criticalMultiplier: number
  
  // 抗性
  elementalResistance: {
    [FiveElements.Jin]: number
    [FiveElements.Mu]: number
    [FiveElements.Shui]: number
    [FiveElements.Huo]: number
    [FiveElements.Tu]: number
  }
  
  // 技能和状态
  skills: CombatSkill[]
  statusEffects: CombatStatus[]
  
  // 奖励
  experienceReward: number
  spiritStoneReward: number
  dropTable: {
    itemId: string
    itemType: 'equipment' | 'consumable' | 'material'
    dropChance: number
    quantity: number
  }[]
}

// 战斗参与者接口（玩家和敌人的通用接口）
export interface CombatParticipant {
  id: string
  name: string
  maxHp: number
  currentHp: number
  attack: number
  defense: number
  speed: number
  accuracy: number
  evasion: number
  criticalChance: number
  criticalMultiplier: number
  skills: CombatSkill[]
  statusEffects: CombatStatus[]
  isPlayer: boolean
}

// 战斗动作接口
export interface CombatAction {
  id: string
  type: CombatActionType
  actorId: string
  targetId?: string
  skillId?: string
  itemId?: string
  damage?: number
  healing?: number
  isCritical?: boolean
  isHit?: boolean
  statusEffectsApplied?: CombatStatus[]
  description: string
}

// 战斗回合接口
export interface CombatTurn {
  turnNumber: number
  phase: CombatPhase
  actions: CombatAction[]
  timestamp: number
}

// 战斗状态接口
export interface CombatState {
  id: string
  isActive: boolean
  phase: CombatPhase
  turnNumber: number
  currentTurn: number // 当前行动的参与者索引
  
  // 参与者
  player: CombatParticipant
  enemies: CombatParticipant[]
  turnOrder: string[] // 按速度排序的参与者ID列表
  
  // 战斗历史
  combatLog: CombatAction[]
  turns: CombatTurn[]
  
  // 战斗结果
  isVictory?: boolean
  experienceGained?: number
  spiritStonesGained?: number
  itemsDropped?: {
    itemId: string
    itemType: 'equipment' | 'consumable' | 'material'
    quantity: number
  }[]
  
  // 战斗设置
  canEscape: boolean
  autoMode: boolean
}

// 基础敌人数据
export const BASIC_ENEMIES: Enemy[] = [
  {
    id: 'wild_wolf',
    name: '野狼',
    description: '山林中的普通野狼，具有一定的攻击性',
    type: EnemyType.Beast,
    rank: EnemyRank.Minion,
    level: 1,
    element: FiveElements.Mu,
    maxHp: 80,
    currentHp: 80,
    attack: 12,
    defense: 6,
    speed: 8,
    accuracy: 85,
    evasion: 10,
    criticalChance: 5,
    criticalMultiplier: 1.5,
    elementalResistance: {
      [FiveElements.Jin]: 0,
      [FiveElements.Mu]: 20,
      [FiveElements.Shui]: 0,
      [FiveElements.Huo]: -10,
      [FiveElements.Tu]: 0
    },
    skills: [
      {
        id: 'wolf_bite',
        name: '撕咬',
        description: '野狼的基础攻击',
        type: CombatSkillType.Attack,
        element: FiveElements.Mu,
        level: TechniqueLevel.ShiFang,
        manaCost: 0,
        cooldown: 0,
        currentCooldown: 0,
        damage: 15,
        targetType: 'enemy',
        accuracy: 90,
        criticalChance: 10,
        criticalMultiplier: 1.5
      }
    ],
    statusEffects: [],
    experienceReward: 20,
    spiritStoneReward: 5,
    dropTable: [
      {
        itemId: 'wolf_pelt',
        itemType: 'material',
        dropChance: 60,
        quantity: 1
      },
      {
        itemId: 'wolf_fang',
        itemType: 'material',
        dropChance: 30,
        quantity: 1
      }
    ]
  },
  {
    id: 'forest_bear',
    name: '森林熊',
    description: '体型庞大的森林熊，防御力很高',
    type: EnemyType.Beast,
    rank: EnemyRank.Elite,
    level: 3,
    element: FiveElements.Tu,
    maxHp: 200,
    currentHp: 200,
    attack: 20,
    defense: 15,
    speed: 4,
    accuracy: 80,
    evasion: 5,
    criticalChance: 8,
    criticalMultiplier: 2.0,
    elementalResistance: {
      [FiveElements.Jin]: 10,
      [FiveElements.Mu]: 0,
      [FiveElements.Shui]: 0,
      [FiveElements.Huo]: 0,
      [FiveElements.Tu]: 30
    },
    skills: [
      {
        id: 'bear_claw',
        name: '熊爪',
        description: '森林熊的重击',
        type: CombatSkillType.Attack,
        element: FiveElements.Tu,
        level: TechniqueLevel.ShiFang,
        manaCost: 0,
        cooldown: 0,
        currentCooldown: 0,
        damage: 25,
        targetType: 'enemy',
        accuracy: 85,
        criticalChance: 15,
        criticalMultiplier: 2.0
      },
      {
        id: 'bear_roar',
        name: '咆哮',
        description: '降低敌人攻击力',
        type: CombatSkillType.Debuff,
        element: FiveElements.Tu,
        level: TechniqueLevel.ShiFang,
        manaCost: 10,
        cooldown: 3,
        currentCooldown: 0,
        statusEffects: [{
          id: 'weakness',
          type: CombatStatusType.Weakness,
          name: '虚弱',
          description: '攻击力降低',
          duration: 3,
          maxDuration: 3,
          stackable: false,
          stacks: 1,
          maxStacks: 1,
          effects: {
            attackModifier: -0.2
          }
        }],
        targetType: 'enemy',
        accuracy: 95,
        criticalChance: 0,
        criticalMultiplier: 1.0
      }
    ],
    statusEffects: [],
    experienceReward: 60,
    spiritStoneReward: 15,
    dropTable: [
      {
        itemId: 'bear_pelt',
        itemType: 'material',
        dropChance: 80,
        quantity: 1
      },
      {
        itemId: 'bear_claw_item',
        itemType: 'material',
        dropChance: 40,
        quantity: 2
      }
    ]
  },
  {
    id: 'rogue_cultivator',
    name: '散修',
    description: '没有门派的独行修士，实力不俗',
    type: EnemyType.Cultivator,
    rank: EnemyRank.Elite,
    level: 5,
    element: FiveElements.Jin,
    maxHp: 150,
    currentHp: 150,
    attack: 30,
    defense: 12,
    speed: 12,
    accuracy: 90,
    evasion: 15,
    criticalChance: 12,
    criticalMultiplier: 1.8,
    elementalResistance: {
      [FiveElements.Jin]: 25,
      [FiveElements.Mu]: 0,
      [FiveElements.Shui]: 0,
      [FiveElements.Huo]: 0,
      [FiveElements.Tu]: 0
    },
    skills: [
      {
        id: 'sword_strike',
        name: '剑击',
        description: '基础剑法攻击',
        type: CombatSkillType.Attack,
        element: FiveElements.Jin,
        level: TechniqueLevel.JiuGong,
        manaCost: 0,
        cooldown: 0,
        currentCooldown: 0,
        damage: 35,
        targetType: 'enemy',
        accuracy: 92,
        criticalChance: 15,
        criticalMultiplier: 1.8
      },
      {
        id: 'qi_burst',
        name: '气劲爆发',
        description: '消耗内力释放强力攻击',
        type: CombatSkillType.Attack,
        element: FiveElements.Jin,
        level: TechniqueLevel.JiuGong,
        manaCost: 20,
        cooldown: 2,
        currentCooldown: 0,
        damage: 50,
        targetType: 'enemy',
        accuracy: 88,
        criticalChance: 20,
        criticalMultiplier: 2.0
      }
    ],
    statusEffects: [],
    experienceReward: 100,
    spiritStoneReward: 25,
    dropTable: [
      {
        itemId: 'cultivation_manual',
        itemType: 'material',
        dropChance: 20,
        quantity: 1
      },
      {
        itemId: 'spirit_stone',
        itemType: 'material',
        dropChance: 50,
        quantity: 3
      }
    ]
  }
]

// 基础战斗技能
export const BASIC_COMBAT_SKILLS: CombatSkill[] = [
  {
    id: 'basic_attack',
    name: '普通攻击',
    description: '基础的物理攻击',
    type: CombatSkillType.Attack,
    element: FiveElements.Jin,
    level: TechniqueLevel.ShiFang,
    manaCost: 0,
    cooldown: 0,
    currentCooldown: 0,
    damage: 1, // 将基于玩家攻击力计算
    targetType: 'enemy',
    accuracy: 90,
    criticalChance: 5,
    criticalMultiplier: 1.5
  },
  {
    id: 'defend',
    name: '防御',
    description: '提高防御力，减少受到的伤害',
    type: CombatSkillType.Defense,
    element: FiveElements.Tu,
    level: TechniqueLevel.ShiFang,
    manaCost: 0,
    cooldown: 0,
    currentCooldown: 0,
    statusEffects: [{
      id: 'defense_boost',
      type: CombatStatusType.Shield,
      name: '防御姿态',
      description: '防御力提升50%',
      duration: 1,
      maxDuration: 1,
      stackable: false,
      stacks: 1,
      maxStacks: 1,
      effects: {
        defenseModifier: 0.5
      }
    }],
    targetType: 'self',
    accuracy: 100,
    criticalChance: 0,
    criticalMultiplier: 1.0
  }
]