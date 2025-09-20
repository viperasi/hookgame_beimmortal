import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MoralityState,
  MoralityTendency,
  KarmaEvent,
  RedemptionTask,
  HeartDemon,
  MoralityTemplate,
  ReputationType,
  MoralityChoice
} from '../types/morality';
import {
  moralityConfig,
  moralityTemplates,
  karmaEvents,
  reputationTypes,
  redemptionTasks,
  heartDemonTemplates,
  moralityTitles
} from '../data/moralityData';

interface MoralityStore {
  // 状态
  moralityState: MoralityState;
  
  // 可用的道德选择
  availableChoices: MoralityTemplate[];
  
  // 当前激活的因果报应事件
  activeKarmaEvents: KarmaEvent[];
  
  // 可用的救赎任务
  availableRedemptionTasks: RedemptionTask[];
  
  // 历史记录
  choiceHistory: MoralityChoice[];
  
  // 操作方法
  initializeMorality: () => void;
  updateMorality: (change: number) => void;
  updateKarma: (goodChange: number, badChange: number) => void;
  updateReputation: (typeId: string, change: number) => void;
  makeChoice: (templateId: string, optionId: string) => void;
  addHeartDemon: (type: string) => void;
  overcomeHeartDemon: (demonId: string, method: string) => boolean;
  startRedemptionTask: (taskId: string) => void;
  completeRedemptionTask: (taskId: string) => void;
  triggerKarmaEvent: (eventId: string) => void;
  getMoralityTendency: () => MoralityTendency;
  getMoralityTitle: () => string;
  getReputationLevel: (typeId: string) => string;
  checkKarmaEvents: () => void;
  updateHeartDemons: () => void;
  canMakeChoice: (templateId: string) => boolean;
  getChoiceCooldown: (templateId: string) => number;
  resetMorality: () => void;
}

// 初始状态
const initialMoralityState: MoralityState = {
  morality: 0,
  tendency: 'neutral',
  karma: {
    good: 0,
    bad: 0,
    total: 0
  },
  reputation: reputationTypes.map(type => ({
    typeId: type.id,
    value: 0,
    level: type.levels.find(level => level.minValue <= 0)?.name || '默默无闻'
  })),
  heartDemons: [],
  titles: [],
  lastChoiceTime: {},
  statistics: {
    totalChoices: 0,
    goodChoices: 0,
    evilChoices: 0,
    redemptionTasksCompleted: 0,
    heartDemonsOvercome: 0
  }
};

export const useMoralityStore = create<MoralityStore>()(persist(
  (set, get) => ({
    moralityState: initialMoralityState,
    availableChoices: [],
    activeKarmaEvents: [],
    availableRedemptionTasks: [],
    choiceHistory: [],

    initializeMorality: () => {
      set({
        availableChoices: moralityTemplates.filter(template => 
          get().canMakeChoice(template.id)
        ),
        availableRedemptionTasks: redemptionTasks.filter(task => 
          !task.isCompleted && 
          get().moralityState.karma.bad >= (task.requirements.badKarma || 0)
        )
      });
    },

    updateMorality: (change: number) => {
      set(state => {
        const newMorality = Math.max(
          moralityConfig.moralityRange.min,
          Math.min(
            moralityConfig.moralityRange.max,
            state.moralityState.morality + change
          )
        );
        
        const newTendency = get().getMoralityTendency();
        
        return {
          moralityState: {
            ...state.moralityState,
            morality: newMorality,
            tendency: newTendency
          }
        };
      });
    },

    updateKarma: (goodChange: number, badChange: number) => {
      set(state => {
        const newGoodKarma = Math.max(0, Math.min(
          moralityConfig.karmaConfig.maxGoodKarma,
          state.moralityState.karma.good + goodChange
        ));
        
        const newBadKarma = Math.max(0, Math.min(
          moralityConfig.karmaConfig.maxBadKarma,
          state.moralityState.karma.bad + badChange
        ));
        
        return {
          moralityState: {
            ...state.moralityState,
            karma: {
              good: newGoodKarma,
              bad: newBadKarma,
              total: newGoodKarma + newBadKarma
            }
          }
        };
      });
      
      // 检查是否触发因果报应事件
      get().checkKarmaEvents();
    },

    updateReputation: (typeId: string, change: number) => {
      set(state => {
        const reputationType = reputationTypes.find(type => type.id === typeId);
        if (!reputationType) return state;
        
        const newReputation = state.moralityState.reputation.map(rep => {
          if (rep.typeId === typeId) {
            const newValue = Math.max(
              reputationType.minValue,
              Math.min(
                reputationType.maxValue,
                rep.value + change
              )
            );
            
            const newLevel = reputationType.levels
              .slice()
              .reverse()
              .find(level => newValue >= level.minValue)?.name || '默默无闻';
            
            return {
              ...rep,
              value: newValue,
              level: newLevel
            };
          }
          return rep;
        });
        
        return {
          moralityState: {
            ...state.moralityState,
            reputation: newReputation
          }
        };
      });
    },

    makeChoice: (templateId: string, optionId: string) => {
      const template = moralityTemplates.find(t => t.id === templateId);
      const option = template?.options.find(o => o.id === optionId);
      
      if (!template || !option || !get().canMakeChoice(templateId)) {
        return;
      }
      
      // 记录选择
      const choice: MoralityChoice = {
        id: `${templateId}_${optionId}_${Date.now()}`,
        templateId,
        optionId,
        timestamp: Date.now(),
        moralityChange: option.moralityChange,
        karmaChange: option.karmaChange,
        consequences: option.consequences
      };
      
      set(state => ({
        choiceHistory: [...state.choiceHistory, choice],
        moralityState: {
          ...state.moralityState,
          lastChoiceTime: {
            ...state.moralityState.lastChoiceTime,
            [templateId]: Date.now()
          },
          statistics: {
            ...state.moralityState.statistics,
            totalChoices: state.moralityState.statistics.totalChoices + 1,
            goodChoices: option.moralityChange > 0 
              ? state.moralityState.statistics.goodChoices + 1
              : state.moralityState.statistics.goodChoices,
            evilChoices: option.moralityChange < 0
              ? state.moralityState.statistics.evilChoices + 1
              : state.moralityState.statistics.evilChoices
          }
        }
      }));
      
      // 应用效果
      get().updateMorality(option.moralityChange);
      get().updateKarma(option.karmaChange, option.karmaChange < 0 ? Math.abs(option.karmaChange) : 0);
      
      // 处理声望变化
      option.consequences.immediate.forEach(consequence => {
        if (consequence.type === 'reputation') {
          get().updateReputation(consequence.target, consequence.value);
        }
      });
      
      // 检查是否产生心魔
      if (option.moralityChange < -50) {
        const demonType = option.consequences.delayed.find(
          c => c.type === 'special' && c.target === 'heart_demon'
        )?.value;
        
        if (demonType && typeof demonType === 'string') {
          get().addHeartDemon(demonType);
        }
      }
      
      // 触发成就检查
      import('./achievementStore').then(({ useAchievementStore }) => {
        const { updateAchievementProgress } = useAchievementStore.getState();
        
        // 更新社交相关成就进度
        updateAchievementProgress('social_interaction_1', 1); // 进行1次社交互动
        updateAchievementProgress('social_interaction_10', 1); // 进行10次社交互动
        updateAchievementProgress('social_interaction_100', 1); // 进行100次社交互动
        
        // 根据道德选择类型更新特定成就
        if (option.moralityChange > 0) {
          updateAchievementProgress('good_deed_1', 1); // 做1件好事
          updateAchievementProgress('good_deed_10', 1); // 做10件好事
          updateAchievementProgress('good_deed_100', 1); // 做100件好事
        } else if (option.moralityChange < 0) {
          updateAchievementProgress('evil_deed_1', 1); // 做1件坏事
          updateAchievementProgress('evil_deed_10', 1); // 做10件坏事
          updateAchievementProgress('evil_deed_100', 1); // 做100件坏事
        }
        
        // 根据声望变化更新成就
        const reputationChanges = option.consequences.immediate.filter(c => c.type === 'reputation');
        if (reputationChanges.length > 0) {
          updateAchievementProgress('reputation_gain_1', 1); // 获得1次声望
          updateAchievementProgress('reputation_gain_10', 1); // 获得10次声望
          updateAchievementProgress('reputation_gain_100', 1); // 获得100次声望
        }
      })
    },

    addHeartDemon: (type: string) => {
      const template = heartDemonTemplates.find(t => t.type === type);
      if (!template) return;
      
      const existingDemon = get().moralityState.heartDemons.find(d => d.type === type);
      
      if (existingDemon) {
        // 增强现有心魔
        set(state => ({
          moralityState: {
            ...state.moralityState,
            heartDemons: state.moralityState.heartDemons.map(demon => 
              demon.type === type
                ? {
                    ...demon,
                    severity: Math.min(moralityConfig.heartDemonConfig.maxSeverity, demon.severity + 1)
                  }
                : demon
            )
          }
        }));
      } else {
        // 创建新心魔
        const newDemon: HeartDemon = {
          id: `${type}_${Date.now()}`,
          name: template.name || `${type}心魔`,
          description: template.description || '',
          type,
          severity: 1,
          effects: template.effects || { cultivation: -5, combat: 0, social: -5, decision: -5 },
          triggers: template.triggers || [],
          overcomeMethods: template.overcomeMethods || [],
          createdAt: Date.now(),
          lastTriggered: 0,
          growthRate: template.growthRate || 0.1
        };
        
        set(state => ({
          moralityState: {
            ...state.moralityState,
            heartDemons: [...state.moralityState.heartDemons, newDemon]
          }
        }));
      }
    },

    overcomeHeartDemon: (demonId: string, method: string) => {
      const demon = get().moralityState.heartDemons.find(d => d.id === demonId);
      if (!demon) return false;
      
      const overcomeMethod = demon.overcomeMethods.find(m => m.type === method);
      if (!overcomeMethod) return false;
      
      const success = Math.random() < overcomeMethod.success_rate;
      
      if (success) {
        set(state => ({
          moralityState: {
            ...state.moralityState,
            heartDemons: state.moralityState.heartDemons.filter(d => d.id !== demonId),
            statistics: {
              ...state.moralityState.statistics,
              heartDemonsOvercome: state.moralityState.statistics.heartDemonsOvercome + 1
            }
          }
        }));
        
        // 克服心魔获得善业
        get().updateKarma(demon.severity * 20, 0);
        get().updateMorality(demon.severity * 10);
      }
      
      return success;
    },

    startRedemptionTask: (taskId: string) => {
      const task = redemptionTasks.find(t => t.id === taskId);
      if (!task || task.isCompleted) return;
      
      set(state => ({
        availableRedemptionTasks: state.availableRedemptionTasks.map(t => 
          t.id === taskId ? { ...t, progress: 1 } : t
        )
      }));
    },

    completeRedemptionTask: (taskId: string) => {
      const task = get().availableRedemptionTasks.find(t => t.id === taskId);
      if (!task) return;
      
      set(state => ({
        availableRedemptionTasks: state.availableRedemptionTasks.map(t => 
          t.id === taskId ? { ...t, isCompleted: true, progress: 100 } : t
        ),
        moralityState: {
          ...state.moralityState,
          statistics: {
            ...state.moralityState.statistics,
            redemptionTasksCompleted: state.moralityState.statistics.redemptionTasksCompleted + 1
          }
        }
      }));
      
      // 应用救赎奖励
      get().updateKarma(task.karmaReward, -task.karmaReward);
      get().updateMorality(task.moralityReward);
    },

    triggerKarmaEvent: (eventId: string) => {
      const event = karmaEvents.find(e => e.id === eventId);
      if (!event) return;
      
      set(state => ({
        activeKarmaEvents: [...state.activeKarmaEvents, event]
      }));
      
      // 应用事件效果
      event.effects.forEach(effect => {
        if (effect.type === 'reputation') {
          get().updateReputation(effect.target, effect.value);
        }
      });
    },

    getMoralityTendency: (): MoralityTendency => {
      const morality = get().moralityState.morality;
      const thresholds = moralityConfig.tendencyThresholds;
      
      if (morality >= thresholds.saint) return 'saint';
      if (morality >= thresholds.good) return 'good';
      if (morality <= thresholds.demon) return 'demon';
      if (morality <= thresholds.evil) return 'evil';
      return 'neutral';
    },

    getMoralityTitle: () => {
      const tendency = get().getMoralityTendency();
      const titles = moralityTitles[tendency];
      return titles[Math.floor(Math.random() * titles.length)];
    },

    getReputationLevel: (typeId: string) => {
      const reputation = get().moralityState.reputation.find(r => r.typeId === typeId);
      return reputation?.level || '默默无闻';
    },

    checkKarmaEvents: () => {
      const { karma } = get().moralityState;
      
      karmaEvents.forEach(event => {
        const meetsRequirement = 
          (event.karmaRequired.good && karma.good >= event.karmaRequired.good) ||
          (event.karmaRequired.bad && karma.bad >= event.karmaRequired.bad) ||
          (event.karmaRequired.total && karma.total >= event.karmaRequired.total);
        
        if (meetsRequirement && Math.random() < event.triggerConditions.probability) {
          get().triggerKarmaEvent(event.id);
        }
      });
    },

    updateHeartDemons: () => {
      set(state => ({
        moralityState: {
          ...state.moralityState,
          heartDemons: state.moralityState.heartDemons.map(demon => ({
            ...demon,
            severity: Math.min(
              moralityConfig.heartDemonConfig.maxSeverity,
              demon.severity + demon.growthRate
            )
          }))
        }
      }));
    },

    canMakeChoice: (templateId: string) => {
      const template = moralityTemplates.find(t => t.id === templateId);
      if (!template) return false;
      
      const lastChoiceTime = get().moralityState.lastChoiceTime[templateId];
      if (!lastChoiceTime) return true;
      
      return Date.now() - lastChoiceTime >= template.cooldown;
    },

    getChoiceCooldown: (templateId: string) => {
      const template = moralityTemplates.find(t => t.id === templateId);
      if (!template) return 0;
      
      const lastChoiceTime = get().moralityState.lastChoiceTime[templateId];
      if (!lastChoiceTime) return 0;
      
      const remaining = template.cooldown - (Date.now() - lastChoiceTime);
      return Math.max(0, remaining);
    },

    resetMorality: () => {
      set({
        moralityState: initialMoralityState,
        availableChoices: [],
        activeKarmaEvents: [],
        availableRedemptionTasks: [],
        choiceHistory: []
      });
    }
  }),
  {
    name: 'morality-store',
    version: 1
  }
));

// 自动更新函数（可以在游戏主循环中调用）
export const updateMoralitySystem = () => {
  const store = useMoralityStore.getState();
  
  // 更新心魔
  store.updateHeartDemons();
  
  // 检查因果报应事件
  store.checkKarmaEvents();
  
  // 更新可用选择
  const availableChoices = moralityTemplates.filter(template => 
    store.canMakeChoice(template.id)
  );
  
  useMoralityStore.setState({ availableChoices });
};

// 导出类型
export type { MoralityStore };