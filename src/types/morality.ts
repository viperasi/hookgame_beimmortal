// 善恶系统类型定义

// 道德倾向类型
export type MoralityTendency = 'saint' | 'good' | 'neutral' | 'evil' | 'demon';

// 心魔类型
export type HeartDemonType = 'greed' | 'anger' | 'pride' | 'fear' | 'hatred' | 'obsession';

// 道德选择类别
export type MoralChoiceCategory = 'daily' | 'quest' | 'combat' | 'social' | 'cultivation';

// 因果报应事件类型
export type KarmaEventType = 'good_reward' | 'bad_punishment' | 'neutral_consequence';

// 声望类别
export type ReputationCategory = 'sect' | 'region' | 'jianghu' | 'special';

// 效果类型
export type EffectType = 'attribute' | 'item' | 'skill' | 'reputation' | 'quest' | 'special';

// 触发器类型
export type TriggerType = 'location' | 'quest' | 'npc' | 'item' | 'time';

// 救赎方法类型
export type RedemptionMethodType = 'meditation' | 'good_deed' | 'special_quest' | 'time';

// 基础效果接口
export interface Effect {
  type: EffectType;
  target: string;
  value: number | string | object;
  description: string;
}

// 延迟效果接口
export interface DelayedEffect extends Effect {
  delay: number; // 延迟时间（毫秒）
  isTriggered: boolean;
}

// 永久效果接口
export interface PermanentEffect extends Effect {
  isPermanent: true;
  duration?: never;
}

// 心魔接口
export interface HeartDemon {
  id: string;
  name: string;
  description: string;
  type: HeartDemonType;
  severity: number; // 1-10 严重程度
  origin: {
    action: string;
    timestamp: string;
    moralityValue: number;
  };
  effects: {
    cultivation: number; // 对修炼的影响
    combat: number; // 对战斗的影响
    social: number; // 对社交的影响
    decision: number; // 对决策的影响
  };
  triggers: {
    situation: string;
    probability: number;
    effect: string;
  }[];
  overcomeMethods: {
    type: RedemptionMethodType;
    requirement: object;
    success_rate: number;
  }[];
  growthRate: number; // 成长速度
}

// 道德记录接口
export interface MoralityRecord {
  id: string;
  playerId: string;
  moralityValue: number;
  tendency: MoralityTendency;
  goodKarma: number;
  badKarma: number;
  timestamp: string;
  reason: string;
  effects: object;
}

// 声望接口
export interface Reputation {
  id: string;
  playerId: string;
  factionId: string;
  value: number;
  level: string;
  modifiers: object;
  lastUpdate: string;
}

// 声望类型配置
export interface ReputationType {
  id: string;
  name: string;
  description: string;
  category: ReputationCategory;
  maxValue: number;
  minValue: number;
  levels: {
    name: string;
    minValue: number;
    color: string;
    effects: {
      type: 'discount' | 'access' | 'quest' | 'skill' | 'special';
      value: number | string;
      description: string;
    }[];
  }[];
  decayRate: number; // 声望衰减率
  influences: {
    moralityWeight: number; // 善恶值影响权重
    actionMultipliers: {
      [actionType: string]: number;
    };
  };
}

// 道德选择选项
export interface MoralChoiceOption {
  id: string;
  text: string;
  moralityChange: number;
  karmaChange: number;
  consequences: {
    immediate: Effect[];
    delayed: DelayedEffect[];
    permanent: PermanentEffect[];
  };
  requirements?: {
    morality?: { min?: number; max?: number };
    cultivation?: number;
    items?: string[];
  };
}

// 道德选择模板
export interface MoralityTemplate {
  id: string;
  name: string;
  description: string;
  context: string; // 事件背景
  category: MoralChoiceCategory;
  options: MoralChoiceOption[];
  weight: number; // 道德权重
  triggers: {
    type: TriggerType;
    value: string;
    probability: number;
  }[];
  cooldown: number; // 冷却时间
  isRepeatable: boolean;
}

// 道德选择记录
export interface MoralChoice {
  id: string;
  playerId: string;
  choiceId: string;
  selectedOption: string;
  moralityChange: number;
  karmaChange: number;
  consequences: object;
  timestamp: string;
  isReversible: boolean;
}

// 因果报应事件
export interface KarmaEvent {
  id: string;
  name: string;
  description: string;
  type: KarmaEventType;
  karmaRequired: {
    good?: number;
    bad?: number;
    total?: number;
  };
  triggerConditions: {
    probability: number;
    location?: string[];
    time?: {
      min?: string;
      max?: string;
    };
    playerState?: {
      health?: { min?: number; max?: number };
      cultivation?: { min?: number; max?: number };
    };
  };
  effects: {
    type: EffectType;
    target: string;
    value: number | string | object;
    duration?: number;
    description: string;
  }[];
  isOneTime: boolean;
  priority: number;
}

// 因果报应事件效果
export interface EventEffect {
  id: string;
  eventId: string;
  effectType: EffectType;
  value: object;
  duration: number;
  isPermanent: boolean;
}

// 选择后果
export interface ChoiceConsequence {
  id: string;
  choiceId: string;
  type: string;
  value: object;
  delay: number;
  description: string;
  isTriggered: boolean;
}

// 善恶状态接口
export interface MoralityState {
  playerId: string;
  currentMorality: number; // -1000 到 1000，负数为恶，正数为善
  moralityTendency: MoralityTendency;
  goodKarma: number; // 善业积累
  badKarma: number; // 恶业积累
  reputations: {
    [factionId: string]: {
      value: number;
      level: string;
      modifiers: object;
    };
  };
  titles: string[]; // 获得的称号
  moralityHistory: MoralityRecord[];
  isRedemptionAvailable: boolean;
  heartDemons: HeartDemon[]; // 心魔列表
  lastMoralityChange: string;
}

// 救赎任务接口
export interface RedemptionTask {
  id: string;
  name: string;
  description: string;
  type: 'meditation' | 'good_deed' | 'special_quest';
  difficulty: number; // 1-5 难度等级
  karmaReward: number; // 完成后获得的善业
  moralityReward: number; // 完成后获得的善恶值
  requirements: {
    badKarma?: number; // 需要的恶业值
    items?: string[]; // 需要的物品
    location?: string; // 需要的地点
    time?: number; // 需要的时间
  };
  progress: number; // 完成进度 0-100
  isCompleted: boolean;
  isRepeatable: boolean;
  cooldown: number;
}

// 善恶系统存储接口
export interface MoralityStore {
  // 基础状态
  currentMorality: number;
  moralityTendency: MoralityTendency;
  goodKarma: number;
  badKarma: number;
  reputations: Record<string, Reputation>;
  titles: string[];
  heartDemons: HeartDemon[];
  
  // 当前状态
  currentChoice: MoralityTemplate | null;
  pendingEvents: KarmaEvent[];
  recentChanges: MoralityRecord[];
  
  // 数据配置
  moralityTemplates: MoralityTemplate[];
  karmaEvents: KarmaEvent[];
  reputationTypes: ReputationType[];
  redemptionTasks: RedemptionTask[];
  
  // 操作方法
  makeChoice: (choiceId: string, optionId: string) => void;
  calculateMoralityChange: (action: string, context: object) => number;
  triggerKarmaEvent: (eventId: string) => void;
  updateReputation: (factionId: string, change: number) => void;
  addHeartDemon: (type: HeartDemonType, severity: number) => void;
  overcomeHeartDemon: (demonId: string, method: RedemptionMethodType) => boolean;
  
  // 查询方法
  getMoralityTendency: () => MoralityTendency;
  getAvailableChoices: () => MoralityTemplate[];
  getPendingKarmaEvents: () => KarmaEvent[];
  getReputationLevel: (factionId: string) => string;
  canLearnSkill: (skillId: string) => boolean;
  canJoinSect: (sectId: string) => boolean;
  
  // 计算方法
  calculateKarmaProbability: (eventType: KarmaEventType) => number;
  calculateReputationDecay: () => void;
  calculateMoralityInfluence: (systemType: string) => number;
  processTimeBasedEvents: () => void;
  
  // 救赎系统
  getRedemptionTasks: () => RedemptionTask[];
  completeRedemptionTask: (taskId: string) => void;
  calculateRedemptionProgress: () => number;
  
  // 初始化和重置
  initializeMorality: () => void;
  resetMorality: () => void;
  loadMoralityData: () => void;
  saveMoralityData: () => void;
}

// 善恶系统配置接口
export interface MoralityConfig {
  // 善恶值范围
  moralityRange: {
    min: number;
    max: number;
  };
  
  // 道德倾向阈值
  tendencyThresholds: {
    saint: number;
    good: number;
    neutral: { min: number; max: number };
    evil: number;
    demon: number;
  };
  
  // 业力系统配置
  karmaConfig: {
    maxGoodKarma: number;
    maxBadKarma: number;
    decayRate: number;
    eventTriggerThreshold: number;
  };
  
  // 心魔系统配置
  heartDemonConfig: {
    triggerThreshold: number;
    maxSeverity: number;
    growthRate: number;
    overcomeDifficulty: number;
  };
  
  // 声望系统配置
  reputationConfig: {
    maxReputation: number;
    minReputation: number;
    decayRate: number;
    influenceWeight: number;
  };
}