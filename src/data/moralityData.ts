import {
  MoralityTemplate,
  KarmaEvent,
  ReputationType,
  RedemptionTask,
  MoralityConfig,
  HeartDemon
} from '../types/morality';

// 善恶系统配置
export const moralityConfig: MoralityConfig = {
  moralityRange: {
    min: -1000,
    max: 1000
  },
  tendencyThresholds: {
    saint: 800,
    good: 300,
    neutral: { min: -299, max: 299 },
    evil: -300,
    demon: -800
  },
  karmaConfig: {
    maxGoodKarma: 10000,
    maxBadKarma: 10000,
    decayRate: 0.01,
    eventTriggerThreshold: 100
  },
  heartDemonConfig: {
    triggerThreshold: -500,
    maxSeverity: 10,
    growthRate: 0.1,
    overcomeDifficulty: 0.3
  },
  reputationConfig: {
    maxReputation: 1000,
    minReputation: -1000,
    decayRate: 0.005,
    influenceWeight: 0.5
  }
};

// 道德选择模板数据
export const moralityTemplates: MoralityTemplate[] = [
  {
    id: 'help_injured_cultivator',
    name: '救助受伤修士',
    description: '在路上遇到一位重伤的修士，他身上似乎有珍贵的法宝',
    context: '你在前往宗门的路上，发现路边躺着一位重伤的修士。他的储物袋散落在地，里面隐约可见珍贵的丹药和法宝。此时四下无人，你可以选择如何处理这个情况。',
    category: 'daily',
    options: [
      {
        id: 'help_and_heal',
        text: '立即救治，不取分毫',
        moralityChange: 50,
        karmaChange: 30,
        consequences: {
          immediate: [
            { type: 'reputation', target: 'jianghu', value: 10, description: '江湖声望提升' }
          ],
          delayed: [
            { type: 'quest', target: 'grateful_cultivator', value: 'unlock', delay: 86400000, description: '可能获得感激修士的帮助', isTriggered: false }
          ],
          permanent: []
        }
      },
      {
        id: 'help_and_take_reward',
        text: '救治后索要报酬',
        moralityChange: 10,
        karmaChange: 5,
        consequences: {
          immediate: [
            { type: 'item', target: 'spirit_stone', value: 100, description: '获得灵石' }
          ],
          delayed: [],
          permanent: []
        }
      },
      {
        id: 'ignore',
        text: '视而不见，继续前行',
        moralityChange: -10,
        karmaChange: -5,
        consequences: {
          immediate: [],
          delayed: [
            { type: 'special', target: 'guilt', value: 'minor', delay: 3600000, description: '可能产生愧疚感', isTriggered: false }
          ],
          permanent: []
        }
      },
      {
        id: 'rob',
        text: '趁机夺取财物',
        moralityChange: -80,
        karmaChange: -50,
        consequences: {
          immediate: [
            { type: 'item', target: 'random_treasure', value: 1, description: '获得随机宝物' },
            { type: 'reputation', target: 'jianghu', value: -20, description: '江湖声望下降' }
          ],
          delayed: [
            { type: 'special', target: 'heart_demon', value: 'greed', delay: 0, description: '可能产生贪婪心魔', isTriggered: false }
          ],
          permanent: []
        }
      }
    ],
    weight: 1.0,
    triggers: [
      { type: 'location', value: 'wilderness', probability: 0.3 },
      { type: 'time', value: 'travel', probability: 0.2 }
    ],
    cooldown: 604800000, // 7天
    isRepeatable: true
  },
  {
    id: 'sect_betrayal_choice',
    name: '门派背叛抉择',
    description: '敌对门派提出丰厚条件，要求你背叛自己的门派',
    context: '敌对门派的长老秘密联系你，提出如果你愿意提供本门派的机密信息，他们将给予你珍贵的功法秘籍和大量修炼资源。这是一个改变命运的机会，但也意味着背叛师门。',
    category: 'quest',
    options: [
      {
        id: 'refuse_firmly',
        text: '坚决拒绝，忠于师门',
        moralityChange: 100,
        karmaChange: 60,
        consequences: {
          immediate: [
            { type: 'reputation', target: 'current_sect', value: 50, description: '门派声望大幅提升' }
          ],
          delayed: [
            { type: 'skill', target: 'loyalty_bonus', value: 'unlock', delay: 0, description: '解锁忠诚加成技能', isTriggered: false }
          ],
          permanent: [
            { type: 'special', target: 'loyal_disciple', value: true, description: '获得忠诚弟子称号', isPermanent: true }
          ]
        }
      },
      {
        id: 'pretend_agree',
        text: '假意答应，实则告发',
        moralityChange: 30,
        karmaChange: 20,
        consequences: {
          immediate: [
            { type: 'reputation', target: 'current_sect', value: 30, description: '门派声望提升' },
            { type: 'reputation', target: 'enemy_sect', value: -50, description: '敌对门派声望下降' }
          ],
          delayed: [
            { type: 'quest', target: 'sect_war', value: 'trigger', delay: 86400000, description: '可能引发门派冲突', isTriggered: false }
          ],
          permanent: []
        }
      },
      {
        id: 'hesitate',
        text: '犹豫不决，暂不回应',
        moralityChange: -5,
        karmaChange: 0,
        consequences: {
          immediate: [],
          delayed: [
            { type: 'special', target: 'pressure_increase', value: 'moderate', delay: 172800000, description: '压力增加，需要尽快决定', isTriggered: false }
          ],
          permanent: []
        }
      },
      {
        id: 'accept_betrayal',
        text: '接受条件，背叛师门',
        moralityChange: -150,
        karmaChange: -100,
        consequences: {
          immediate: [
            { type: 'item', target: 'forbidden_manual', value: 1, description: '获得禁忌功法' },
            { type: 'reputation', target: 'current_sect', value: -100, description: '门派声望严重下降' },
            { type: 'reputation', target: 'enemy_sect', value: 50, description: '敌对门派声望提升' }
          ],
          delayed: [
            { type: 'special', target: 'heart_demon', value: 'guilt', delay: 0, description: '产生愧疚心魔', isTriggered: false },
            { type: 'quest', target: 'hunted_by_sect', value: 'trigger', delay: 86400000, description: '被原门派追杀', isTriggered: false }
          ],
          permanent: [
            { type: 'special', target: 'traitor', value: true, description: '获得叛徒标记', isPermanent: true }
          ]
        },
        requirements: {
          morality: { max: 200 }
        }
      }
    ],
    weight: 2.0,
    triggers: [
      { type: 'quest', value: 'sect_conflict', probability: 0.8 },
      { type: 'npc', value: 'enemy_elder', probability: 0.6 }
    ],
    cooldown: 2592000000, // 30天
    isRepeatable: false
  },
  {
    id: 'weak_cultivator_bullying',
    name: '欺凌弱小修士',
    description: '看到几个高阶修士正在欺负一个弱小的修士',
    context: '在修仙坊市中，你看到几个筑基期修士正在欺负一个练气期的年轻修士，强迫他交出身上的灵石。周围的人都选择视而不见，害怕惹祸上身。',
    category: 'social',
    options: [
      {
        id: 'stand_up_bravely',
        text: '挺身而出，制止欺凌',
        moralityChange: 60,
        karmaChange: 40,
        consequences: {
          immediate: [
            { type: 'reputation', target: 'jianghu', value: 15, description: '江湖声望提升' }
          ],
          delayed: [
            { type: 'quest', target: 'grateful_youth', value: 'unlock', delay: 86400000, description: '年轻修士的感激', isTriggered: false }
          ],
          permanent: []
        },
        requirements: {
          cultivation: 3 // 需要一定修为才能制止
        }
      },
      {
        id: 'report_authorities',
        text: '报告坊市执法者',
        moralityChange: 30,
        karmaChange: 20,
        consequences: {
          immediate: [
            { type: 'reputation', target: 'local', value: 10, description: '当地声望提升' }
          ],
          delayed: [
            { type: 'special', target: 'law_enforcement_favor', value: 'minor', delay: 0, description: '获得执法者好感', isTriggered: false }
          ],
          permanent: []
        }
      },
      {
        id: 'ignore_situation',
        text: '假装没看见，离开现场',
        moralityChange: -20,
        karmaChange: -10,
        consequences: {
          immediate: [],
          delayed: [
            { type: 'special', target: 'cowardice', value: 'minor', delay: 3600000, description: '可能产生懦弱心理', isTriggered: false }
          ],
          permanent: []
        }
      },
      {
        id: 'join_bullying',
        text: '加入欺凌，分一杯羹',
        moralityChange: -100,
        karmaChange: -70,
        consequences: {
          immediate: [
            { type: 'item', target: 'spirit_stone', value: 50, description: '获得灵石' },
            { type: 'reputation', target: 'jianghu', value: -30, description: '江湖声望严重下降' }
          ],
          delayed: [
            { type: 'special', target: 'heart_demon', value: 'cruelty', delay: 0, description: '产生残忍心魔', isTriggered: false }
          ],
          permanent: []
        }
      }
    ],
    weight: 1.5,
    triggers: [
      { type: 'location', value: 'market', probability: 0.4 },
      { type: 'location', value: 'sect_territory', probability: 0.2 }
    ],
    cooldown: 259200000, // 3天
    isRepeatable: true
  }
];

// 因果报应事件数据
export const karmaEvents: KarmaEvent[] = [
  {
    id: 'good_samaritan_reward',
    name: '善行回报',
    description: '你曾经帮助过的人在你困难时伸出援手',
    type: 'good_reward',
    karmaRequired: {
      good: 100
    },
    triggerConditions: {
      probability: 0.3,
      playerState: {
        health: { max: 50 }
      }
    },
    effects: [
      {
        type: 'item',
        target: 'healing_pill',
        value: 3,
        description: '获得治疗丹药'
      },
      {
        type: 'reputation',
        target: 'jianghu',
        value: 20,
        description: '江湖声望提升'
      }
    ],
    isOneTime: false,
    priority: 2
  },
  {
    id: 'mysterious_benefactor',
    name: '神秘恩人',
    description: '一位神秘的高人因为你的善行而传授你功法',
    type: 'good_reward',
    karmaRequired: {
      good: 500
    },
    triggerConditions: {
      probability: 0.1,
      location: ['mountain', 'temple', 'cave']
    },
    effects: [
      {
        type: 'skill',
        target: 'mysterious_technique',
        value: 'unlock',
        description: '解锁神秘功法'
      },
      {
        type: 'attribute',
        target: 'wisdom',
        value: 10,
        description: '悟性提升'
      }
    ],
    isOneTime: true,
    priority: 5
  },
  {
    id: 'karmic_retribution',
    name: '因果报应',
    description: '你的恶行招致了意外的灾祸',
    type: 'bad_punishment',
    karmaRequired: {
      bad: 200
    },
    triggerConditions: {
      probability: 0.4,
      time: {
        min: '00:00',
        max: '06:00'
      }
    },
    effects: [
      {
        type: 'attribute',
        target: 'health',
        value: -30,
        description: '健康值下降'
      },
      {
        type: 'special',
        target: 'bad_luck',
        value: 'moderate',
        duration: 86400000,
        description: '遭遇厄运'
      }
    ],
    isOneTime: false,
    priority: 3
  },
  {
    id: 'heavenly_punishment',
    name: '天谴',
    description: '极恶之行招致天雷惩罚',
    type: 'bad_punishment',
    karmaRequired: {
      bad: 1000
    },
    triggerConditions: {
      probability: 0.8,
      location: ['outdoor', 'mountain', 'wilderness']
    },
    effects: [
      {
        type: 'attribute',
        target: 'health',
        value: -80,
        description: '遭受重创'
      },
      {
        type: 'attribute',
        target: 'cultivation',
        value: -50,
        description: '修为受损'
      },
      {
        type: 'special',
        target: 'heavenly_mark',
        value: 'permanent',
        description: '被天道标记'
      }
    ],
    isOneTime: false,
    priority: 10
  },
  {
    id: 'neutral_encounter',
    name: '奇遇',
    description: '在修行路上遇到意外的机缘',
    type: 'neutral_consequence',
    karmaRequired: {
      total: 50
    },
    triggerConditions: {
      probability: 0.2,
      location: ['cave', 'ruins', 'forest']
    },
    effects: [
      {
        type: 'item',
        target: 'random_treasure',
        value: 1,
        description: '获得随机宝物'
      }
    ],
    isOneTime: false,
    priority: 1
  }
];

// 声望类型数据
export const reputationTypes: ReputationType[] = [
  {
    id: 'jianghu',
    name: '江湖声望',
    description: '在整个修仙界的声望和地位',
    category: 'jianghu',
    maxValue: 1000,
    minValue: -1000,
    levels: [
      {
        name: '臭名昭著',
        minValue: -1000,
        color: '#8B0000',
        effects: [
          { type: 'discount', value: 1.5, description: '商品价格上涨50%' },
          { type: 'access', value: 'restricted', description: '部分区域禁止进入' }
        ]
      },
      {
        name: '恶名在外',
        minValue: -500,
        color: '#DC143C',
        effects: [
          { type: 'discount', value: 1.2, description: '商品价格上涨20%' }
        ]
      },
      {
        name: '默默无闻',
        minValue: -100,
        color: '#808080',
        effects: []
      },
      {
        name: '小有名气',
        minValue: 100,
        color: '#4169E1',
        effects: [
          { type: 'discount', value: 0.95, description: '商品价格下降5%' }
        ]
      },
      {
        name: '声名远扬',
        minValue: 300,
        color: '#32CD32',
        effects: [
          { type: 'discount', value: 0.9, description: '商品价格下降10%' },
          { type: 'quest', value: 'special_access', description: '可接取特殊任务' }
        ]
      },
      {
        name: '德高望重',
        minValue: 600,
        color: '#FFD700',
        effects: [
          { type: 'discount', value: 0.8, description: '商品价格下降20%' },
          { type: 'quest', value: 'elite_access', description: '可接取精英任务' },
          { type: 'special', value: 'respect', description: '获得普遍尊敬' }
        ]
      },
      {
        name: '圣贤之名',
        minValue: 900,
        color: '#FFFFFF',
        effects: [
          { type: 'discount', value: 0.7, description: '商品价格下降30%' },
          { type: 'quest', value: 'legendary_access', description: '可接取传说任务' },
          { type: 'special', value: 'worship', description: '受到敬仰' }
        ]
      }
    ],
    decayRate: 0.01,
    influences: {
      moralityWeight: 0.8,
      actionMultipliers: {
        'help_others': 2.0,
        'harm_others': -2.0,
        'complete_quest': 1.5,
        'break_promise': -1.5
      }
    }
  },
  {
    id: 'sect',
    name: '门派声望',
    description: '在所属门派中的地位和声望',
    category: 'sect',
    maxValue: 1000,
    minValue: -1000,
    levels: [
      {
        name: '叛徒',
        minValue: -1000,
        color: '#8B0000',
        effects: [
          { type: 'access', value: 'banned', description: '被门派驱逐' }
        ]
      },
      {
        name: '外门弟子',
        minValue: 0,
        color: '#808080',
        effects: [
          { type: 'skill', value: 'basic_access', description: '可学习基础功法' }
        ]
      },
      {
        name: '内门弟子',
        minValue: 200,
        color: '#4169E1',
        effects: [
          { type: 'skill', value: 'intermediate_access', description: '可学习中级功法' },
          { type: 'access', value: 'inner_sect', description: '可进入内门区域' }
        ]
      },
      {
        name: '核心弟子',
        minValue: 500,
        color: '#32CD32',
        effects: [
          { type: 'skill', value: 'advanced_access', description: '可学习高级功法' },
          { type: 'access', value: 'core_area', description: '可进入核心区域' }
        ]
      },
      {
        name: '真传弟子',
        minValue: 800,
        color: '#FFD700',
        effects: [
          { type: 'skill', value: 'secret_access', description: '可学习秘传功法' },
          { type: 'access', value: 'forbidden_library', description: '可进入藏经阁' }
        ]
      }
    ],
    decayRate: 0.005,
    influences: {
      moralityWeight: 0.6,
      actionMultipliers: {
        'sect_mission': 2.0,
        'betray_sect': -5.0,
        'help_sect_member': 1.5,
        'harm_sect_member': -2.0
      }
    }
  }
];

// 救赎任务数据
export const redemptionTasks: RedemptionTask[] = [
  {
    id: 'meditation_purification',
    name: '静心净化',
    description: '通过长时间的冥想来净化心灵，消除恶念',
    type: 'meditation',
    difficulty: 2,
    karmaReward: 50,
    moralityReward: 30,
    requirements: {
      badKarma: 100,
      location: 'temple',
      time: 3600000 // 1小时
    },
    progress: 0,
    isCompleted: false,
    isRepeatable: true,
    cooldown: 86400000 // 24小时
  },
  {
    id: 'help_poor_villagers',
    name: '救济贫民',
    description: '帮助贫困的村民，提供食物和医疗援助',
    type: 'good_deed',
    difficulty: 3,
    karmaReward: 100,
    moralityReward: 60,
    requirements: {
      badKarma: 200,
      items: ['food', 'medicine'],
      location: 'village'
    },
    progress: 0,
    isCompleted: false,
    isRepeatable: true,
    cooldown: 259200000 // 3天
  },
  {
    id: 'protect_innocent',
    name: '保护无辜',
    description: '保护无辜的人免受邪恶势力的伤害',
    type: 'good_deed',
    difficulty: 4,
    karmaReward: 200,
    moralityReward: 120,
    requirements: {
      badKarma: 500
    },
    progress: 0,
    isCompleted: false,
    isRepeatable: true,
    cooldown: 604800000 // 7天
  },
  {
    id: 'seek_masters_forgiveness',
    name: '寻求师父原谅',
    description: '向曾经背叛的师父真诚道歉，寻求原谅',
    type: 'special_quest',
    difficulty: 5,
    karmaReward: 500,
    moralityReward: 300,
    requirements: {
      badKarma: 1000
    },
    progress: 0,
    isCompleted: false,
    isRepeatable: false,
    cooldown: 0
  },
  {
    id: 'sacrifice_for_others',
    name: '舍己为人',
    description: '为了拯救他人而牺牲自己的利益或安全',
    type: 'special_quest',
    difficulty: 5,
    karmaReward: 800,
    moralityReward: 500,
    requirements: {
      badKarma: 800
    },
    progress: 0,
    isCompleted: false,
    isRepeatable: false,
    cooldown: 0
  }
];

// 初始心魔数据（用于生成心魔时的模板）
export const heartDemonTemplates: Partial<HeartDemon>[] = [
  {
    name: '贪婪心魔',
    description: '对财富和宝物的无尽渴望',
    type: 'greed',
    effects: {
      cultivation: -10,
      combat: 5,
      social: -15,
      decision: -20
    },
    triggers: [
      { situation: 'see_treasure', probability: 0.3, effect: 'compulsive_desire' },
      { situation: 'trading', probability: 0.2, effect: 'unfair_bargain' }
    ],
    overcomeMethods: [
      { type: 'meditation', requirement: { time: 7200000 }, success_rate: 0.3 },
      { type: 'good_deed', requirement: { charity: 1000 }, success_rate: 0.5 }
    ],
    growthRate: 0.1
  },
  {
    name: '愤怒心魔',
    description: '难以控制的怒火和仇恨',
    type: 'anger',
    effects: {
      cultivation: -15,
      combat: 10,
      social: -25,
      decision: -15
    },
    triggers: [
      { situation: 'provocation', probability: 0.4, effect: 'violent_reaction' },
      { situation: 'frustration', probability: 0.3, effect: 'rage_outburst' }
    ],
    overcomeMethods: [
      { type: 'meditation', requirement: { time: 10800000 }, success_rate: 0.4 },
      { type: 'good_deed', requirement: { forgiveness: 3 }, success_rate: 0.6 }
    ],
    growthRate: 0.15
  },
  {
    name: '傲慢心魔',
    description: '过度的自负和对他人的轻视',
    type: 'pride',
    effects: {
      cultivation: -5,
      combat: -10,
      social: -30,
      decision: -10
    },
    triggers: [
      { situation: 'praise', probability: 0.2, effect: 'inflated_ego' },
      { situation: 'criticism', probability: 0.3, effect: 'defensive_arrogance' }
    ],
    overcomeMethods: [
      { type: 'meditation', requirement: { humility: 5 }, success_rate: 0.3 },
      { type: 'special_quest', requirement: { serve_others: 1 }, success_rate: 0.7 }
    ],
    growthRate: 0.08
  },
  {
    name: '恐惧心魔',
    description: '对死亡和失败的深层恐惧',
    type: 'fear',
    effects: {
      cultivation: -20,
      combat: -15,
      social: -10,
      decision: -25
    },
    triggers: [
      { situation: 'danger', probability: 0.5, effect: 'paralysis' },
      { situation: 'challenge', probability: 0.3, effect: 'avoidance' }
    ],
    overcomeMethods: [
      { type: 'meditation', requirement: { courage: 10 }, success_rate: 0.4 },
      { type: 'special_quest', requirement: { face_fear: 1 }, success_rate: 0.8 }
    ],
    growthRate: 0.12
  }
];

// 道德倾向对应的称号
export const moralityTitles = {
  saint: ['圣者', '慈悲为怀', '德行天下', '圣贤之心'],
  good: ['善人', '乐善好施', '正义之士', '仁者'],
  neutral: ['修士', '平凡之人', '中庸之道', '普通修者'],
  evil: ['恶人', '心狠手辣', '无恶不作', '邪恶之徒'],
  demon: ['魔头', '十恶不赦', '魔道中人', '邪魔外道']
};

// 善恶值对应的颜色配置
export const moralityColors = {
  saint: '#FFFFFF',
  good: '#FFD700',
  neutral: '#808080',
  evil: '#DC143C',
  demon: '#8B0000'
};