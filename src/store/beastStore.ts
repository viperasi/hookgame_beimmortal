import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Beast, BeastTemplate, BeastItem, TrainingProgram, BeastSkill } from '../types/beast';
import { beastTemplates, beastItems, trainingPrograms, defaultBeasts } from '../data/beastData';

interface BeastStore {
  // 神兽相关状态
  beasts: Beast[];
  activeBeast: Beast | null;
  selectedBeast: Beast | null;
  mountedBeast: Beast | null;
  
  // 神兽模板和数据
  templates: BeastTemplate[];
  items: BeastItem[];
  programs: TrainingProgram[];
  
  // UI状态
  currentView: 'manage' | 'details' | 'capture' | 'training' | 'battle' | 'mount';
  isLoading: boolean;
  error: string | null;
  
  // 捕获相关
  captureAttempts: number;
  captureSuccess: boolean;
  captureLocation: string;
  
  // 训练相关
  trainingInProgress: boolean;
  trainingStartTime: string | null;
  trainingProgram: TrainingProgram | null;
  
  // 战斗相关
  battleMode: boolean;
  battleResult: 'win' | 'lose' | 'draw' | null;
  
  // Actions - 基础操作
  initializeStore: () => void;
  setCurrentView: (view: 'manage' | 'details' | 'capture' | 'training' | 'battle' | 'mount') => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Actions - 神兽管理
  addBeast: (beast: Beast) => void;
  removeBeast: (beastId: string) => void;
  updateBeast: (beastId: string, updates: Partial<Beast>) => void;
  setActiveBeast: (beastId: string | null) => void;
  setSelectedBeast: (beastId: string | null) => void;
  
  // Actions - 神兽操作
  feedBeast: (beastId: string, itemId: string) => boolean;
  healBeast: (beastId: string) => void;
  restBeast: (beastId: string) => void;
  playWithBeast: (beastId: string) => void;
  
  // Actions - 神兽升级和技能
  gainExperience: (beastId: string, amount: number) => void;
  levelUp: (beastId: string) => void;
  learnSkill: (beastId: string, skillId: string) => void;
  upgradeSkill: (beastId: string, skillId: string) => void;
  
  // Actions - 神兽捕获
  startCapture: (location: string) => void;
  attemptCapture: (templateId: string) => boolean;
  completeCapture: (beast: Beast) => void;
  resetCapture: () => void;
  
  // Actions - 神兽训练
  startTraining: (beastId: string, programId: string) => boolean;
  completeTraining: (beastId: string) => void;
  cancelTraining: () => void;
  
  // Actions - 坐骑系统
  mountBeast: (beastId: string) => boolean;
  dismountBeast: () => void;
  
  // Actions - 战斗系统
  enterBattle: (beastId: string) => void;
  exitBattle: () => void;
  useSkill: (beastId: string, skillId: string, targetId?: string) => boolean;
  takeDamage: (beastId: string, damage: number) => void;
  
  // Actions - 物品管理
  addItem: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string, quantity: number) => boolean;
  getItemQuantity: (itemId: string) => number;
  
  // Getters
  getBeastById: (beastId: string) => Beast | undefined;
  getBeastsByType: (type: string) => Beast[];
  getBeastsByElement: (element: string) => Beast[];
  getAvailableBeasts: () => Beast[];
  getActiveBeasts: () => Beast[];
}

export const useBeastStore = create<BeastStore>()(persist(
  (set, get) => ({
    // 初始状态
    beasts: [],
    activeBeast: null,
    selectedBeast: null,
    mountedBeast: null,
    
    templates: beastTemplates,
    items: beastItems,
    programs: trainingPrograms,
    
    currentView: 'manage',
    isLoading: false,
    error: null,
    
    captureAttempts: 0,
    captureSuccess: false,
    captureLocation: '',
    
    trainingInProgress: false,
    trainingStartTime: null,
    trainingProgram: null,
    
    battleMode: false,
    battleResult: null,
    
    // 基础操作
    initializeStore: () => {
      const state = get();
      if (state.beasts.length === 0) {
        set({ beasts: defaultBeasts as Beast[] });
      }
    },
    
    setCurrentView: (view) => set({ currentView: view }),
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    
    // 神兽管理
    addBeast: (beast) => {
      set((state) => ({
        beasts: [...state.beasts, beast]
      }));
    },
    
    removeBeast: (beastId) => {
      set((state) => ({
        beasts: state.beasts.filter(beast => beast.id !== beastId),
        activeBeast: state.activeBeast?.id === beastId ? null : state.activeBeast,
        selectedBeast: state.selectedBeast?.id === beastId ? null : state.selectedBeast,
        mountedBeast: state.mountedBeast?.id === beastId ? null : state.mountedBeast
      }));
    },
    
    updateBeast: (beastId, updates) => {
      set((state) => ({
        beasts: state.beasts.map(beast => 
          beast.id === beastId ? { ...beast, ...updates } : beast
        ),
        activeBeast: state.activeBeast?.id === beastId ? { ...state.activeBeast, ...updates } : state.activeBeast,
        selectedBeast: state.selectedBeast?.id === beastId ? { ...state.selectedBeast, ...updates } : state.selectedBeast,
        mountedBeast: state.mountedBeast?.id === beastId ? { ...state.mountedBeast, ...updates } : state.mountedBeast
      }));
    },
    
    setActiveBeast: (beastId) => {
      const beast = beastId ? get().getBeastById(beastId) : null;
      set({ activeBeast: beast });
    },
    
    setSelectedBeast: (beastId) => {
      const beast = beastId ? get().getBeastById(beastId) : null;
      set({ selectedBeast: beast });
    },
    
    // 神兽操作
    feedBeast: (beastId, itemId) => {
      const state = get();
      const beast = state.getBeastById(beastId);
      const item = state.items.find(i => i.id === itemId);
      
      if (!beast || !item || item.quantity <= 0) return false;
      
      // 消耗物品
      state.removeItem(itemId, 1);
      
      // 应用物品效果
      const updates: Partial<Beast> = {
        lastInteraction: new Date().toISOString()
      };
      
      item.effects.forEach(effect => {
        if (effect.attribute) {
          const currentValue = beast.attributes[effect.attribute as keyof typeof beast.attributes] as number;
          const maxValue = effect.attribute.includes('max') ? currentValue + effect.value : 
                          beast.attributes[`max${effect.attribute.charAt(0).toUpperCase() + effect.attribute.slice(1)}` as keyof typeof beast.attributes] as number;
          
          updates.attributes = {
            ...beast.attributes,
            [effect.attribute]: Math.min(currentValue + effect.value, maxValue)
          };
        }
        
        if (effect.duration && effect.duration > 0) {
          // 临时效果处理
          updates.status = {
            ...beast.status,
            mood: Math.min(beast.status.mood + (effect.value || 0), 100),
            hunger: Math.max(beast.status.hunger - 10, 0)
          };
        }
      });
      
      state.updateBeast(beastId, updates);
      return true;
    },
    
    healBeast: (beastId) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      get().updateBeast(beastId, {
        attributes: {
          ...beast.attributes,
          health: beast.attributes.maxHealth,
          mana: beast.attributes.maxMana
        },
        status: {
          ...beast.status,
          health: 100,
          fatigue: 0
        },
        lastInteraction: new Date().toISOString()
      });
    },
    
    restBeast: (beastId) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      get().updateBeast(beastId, {
        status: {
          ...beast.status,
          fatigue: Math.max(beast.status.fatigue - 30, 0),
          mood: Math.min(beast.status.mood + 10, 100)
        },
        currentState: 'resting',
        lastInteraction: new Date().toISOString()
      });
    },
    
    playWithBeast: (beastId) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      get().updateBeast(beastId, {
        status: {
          ...beast.status,
          loyalty: Math.min(beast.status.loyalty + 5, 100),
          mood: Math.min(beast.status.mood + 15, 100),
          fatigue: Math.min(beast.status.fatigue + 5, 100)
        },
        lastInteraction: new Date().toISOString()
      });
    },
    
    // 神兽升级和技能
    gainExperience: (beastId, amount) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      const newExp = beast.experience + amount;
      const updates: Partial<Beast> = {
        experience: newExp
      };
      
      if (newExp >= beast.maxExperience) {
        get().levelUp(beastId);
      } else {
        get().updateBeast(beastId, updates);
      }
    },
    
    levelUp: (beastId) => {
      const state = get();
      const beast = state.getBeastById(beastId);
      const template = state.templates.find(t => t.id === beast?.templateId);
      
      if (!beast || !template) return;
      
      const newLevel = beast.level + 1;
      const remainingExp = beast.experience - beast.maxExperience;
      const newMaxExp = Math.floor(beast.maxExperience * 1.2);
      
      // 属性成长
      const attributeGrowth = {
        health: template.growthRates.health,
        maxHealth: template.growthRates.health,
        attack: template.growthRates.attack,
        defense: template.growthRates.defense,
        speed: template.growthRates.speed,
        mana: template.growthRates.mana,
        maxMana: template.growthRates.mana,
        intelligence: template.growthRates.intelligence
      };
      
      const newAttributes = {
        ...beast.attributes,
        health: beast.attributes.health + attributeGrowth.health,
        maxHealth: beast.attributes.maxHealth + attributeGrowth.maxHealth,
        attack: beast.attributes.attack + attributeGrowth.attack,
        defense: beast.attributes.defense + attributeGrowth.defense,
        speed: beast.attributes.speed + attributeGrowth.speed,
        mana: beast.attributes.mana + attributeGrowth.mana,
        maxMana: beast.attributes.maxMana + attributeGrowth.maxMana,
        intelligence: beast.attributes.intelligence + attributeGrowth.intelligence
      };
      
      state.updateBeast(beastId, {
        level: newLevel,
        experience: remainingExp,
        maxExperience: newMaxExp,
        attributes: newAttributes
      });
    },
    
    learnSkill: (beastId, skillId) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      const hasSkill = beast.skills.some(skill => skill.id === skillId);
      if (hasSkill) return;
      
      const newSkill: BeastSkill = {
        id: skillId,
        level: 1,
        experience: 0,
        cooldown: 0,
        lastUsed: ''
      };
      
      get().updateBeast(beastId, {
        skills: [...beast.skills, newSkill]
      });
    },
    
    upgradeSkill: (beastId, skillId) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      const skillIndex = beast.skills.findIndex(skill => skill.id === skillId);
      if (skillIndex === -1) return;
      
      const updatedSkills = [...beast.skills];
      updatedSkills[skillIndex] = {
        ...updatedSkills[skillIndex],
        level: updatedSkills[skillIndex].level + 1,
        experience: 0
      };
      
      get().updateBeast(beastId, {
        skills: updatedSkills
      });
    },
    
    // 神兽捕获
    startCapture: (location) => {
      set({
        captureLocation: location,
        captureAttempts: 0,
        captureSuccess: false
      });
    },
    
    attemptCapture: (templateId) => {
      const state = get();
      const template = state.templates.find(t => t.id === templateId);
      if (!template) return false;
      
      const attempts = state.captureAttempts + 1;
      const baseRate = template.captureInfo.baseRate;
      const successRate = Math.min(baseRate + (attempts * 2), 95);
      const success = Math.random() * 100 < successRate;
      
      set({
        captureAttempts: attempts,
        captureSuccess: success
      });
      
      return success;
    },
    
    completeCapture: (beast) => {
      get().addBeast(beast);
      get().resetCapture();
    },
    
    resetCapture: () => {
      set({
        captureAttempts: 0,
        captureSuccess: false,
        captureLocation: ''
      });
    },
    
    // 神兽训练
    startTraining: (beastId, programId) => {
      const state = get();
      const beast = state.getBeastById(beastId);
      const program = state.programs.find(p => p.id === programId);
      
      if (!beast || !program) return false;
      
      // 检查训练要求
      if (program.requirements.level && beast.level < program.requirements.level) {
        return false;
      }
      
      // 检查消耗物品
      for (const cost of program.cost) {
        if (state.getItemQuantity(cost.itemId) < cost.quantity) {
          return false;
        }
      }
      
      // 消耗物品
      for (const cost of program.cost) {
        state.removeItem(cost.itemId, cost.quantity);
      }
      
      set({
        trainingInProgress: true,
        trainingStartTime: new Date().toISOString(),
        trainingProgram: program
      });
      
      // 更新神兽状态
      state.updateBeast(beastId, {
        currentState: 'training'
      });
      
      return true;
    },
    
    completeTraining: (beastId) => {
      const state = get();
      const beast = state.getBeastById(beastId);
      const program = state.trainingProgram;
      
      if (!beast || !program) return;
      
      // 应用训练效果
      const updates: Partial<Beast> = {
        currentState: 'idle',
        status: {
          ...beast.status,
          loyalty: Math.min(beast.status.loyalty + program.loyaltyChange, 100),
          fatigue: Math.min(beast.status.fatigue + program.fatigueIncrease, 100)
        }
      };
      
      // 属性提升
      const newAttributes = { ...beast.attributes };
      program.effects.forEach(effect => {
        const gain = Math.floor(Math.random() * (effect.maxGain - effect.minGain + 1)) + effect.minGain;
        const currentValue = newAttributes[effect.attribute as keyof typeof newAttributes] as number;
        newAttributes[effect.attribute as keyof typeof newAttributes] = currentValue + gain;
        
        // 如果是生命值或法力值，同时更新最大值
        if (effect.attribute === 'health') {
          newAttributes.maxHealth = newAttributes.maxHealth + gain;
        } else if (effect.attribute === 'mana') {
          newAttributes.maxMana = newAttributes.maxMana + gain;
        }
      });
      
      updates.attributes = newAttributes;
      
      state.updateBeast(beastId, updates);
      state.cancelTraining();
    },
    
    cancelTraining: () => {
      set({
        trainingInProgress: false,
        trainingStartTime: null,
        trainingProgram: null
      });
    },
    
    // 坐骑系统
    mountBeast: (beastId) => {
      const state = get();
      const beast = state.getBeastById(beastId);
      const template = state.templates.find(t => t.id === beast?.templateId);
      
      if (!beast || !template?.mountConfig) return false;
      
      // 卸载当前坐骑
      if (state.mountedBeast) {
        state.dismountBeast();
      }
      
      set({ mountedBeast: beast });
      state.updateBeast(beastId, {
        isMounted: true,
        currentState: 'mounted'
      });
      
      return true;
    },
    
    dismountBeast: () => {
      const state = get();
      if (state.mountedBeast) {
        state.updateBeast(state.mountedBeast.id, {
          isMounted: false,
          currentState: 'idle'
        });
      }
      set({ mountedBeast: null });
    },
    
    // 战斗系统
    enterBattle: (beastId) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      set({ 
        battleMode: true,
        activeBeast: beast,
        battleResult: null
      });
      
      get().updateBeast(beastId, {
        currentState: 'battle'
      });
    },
    
    exitBattle: () => {
      const state = get();
      if (state.activeBeast) {
        state.updateBeast(state.activeBeast.id, {
          currentState: 'idle'
        });
      }
      
      set({
        battleMode: false,
        activeBeast: null,
        battleResult: null
      });
    },
    
    useSkill: (beastId, skillId, targetId) => {
      const state = get();
      const beast = state.getBeastById(beastId);
      if (!beast) return false;
      
      const skill = beast.skills.find(s => s.id === skillId);
      if (!skill || skill.cooldown > 0) return false;
      
      // 检查法力值
      const skillTemplate = state.templates
        .flatMap(t => t.skillIds)
        .find(id => id === skillId);
      
      if (!skillTemplate) return false;
      
      // 使用技能
      const updatedSkills = beast.skills.map(s => 
        s.id === skillId 
          ? { ...s, cooldown: 5, lastUsed: new Date().toISOString(), experience: s.experience + 1 }
          : s
      );
      
      state.updateBeast(beastId, {
        skills: updatedSkills
      });
      
      return true;
    },
    
    takeDamage: (beastId, damage) => {
      const beast = get().getBeastById(beastId);
      if (!beast) return;
      
      const newHealth = Math.max(beast.attributes.health - damage, 0);
      
      get().updateBeast(beastId, {
        attributes: {
          ...beast.attributes,
          health: newHealth
        },
        status: {
          ...beast.status,
          health: Math.floor((newHealth / beast.attributes.maxHealth) * 100)
        }
      });
    },
    
    // 物品管理
    addItem: (itemId, quantity) => {
      set((state) => ({
        items: state.items.map(item => 
          item.id === itemId 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }));
    },
    
    removeItem: (itemId, quantity) => {
      const state = get();
      const item = state.items.find(i => i.id === itemId);
      
      if (!item || item.quantity < quantity) return false;
      
      set((state) => ({
        items: state.items.map(item => 
          item.id === itemId 
            ? { ...item, quantity: Math.max(item.quantity - quantity, 0) }
            : item
        )
      }));
      
      return true;
    },
    
    getItemQuantity: (itemId) => {
      const item = get().items.find(i => i.id === itemId);
      return item ? item.quantity : 0;
    },
    
    // Getters
    getBeastById: (beastId) => {
      return get().beasts.find(beast => beast.id === beastId);
    },
    
    getBeastsByType: (type) => {
      const state = get();
      return state.beasts.filter(beast => {
        const template = state.templates.find(t => t.id === beast.templateId);
        return template?.type === type;
      });
    },
    
    getBeastsByElement: (element) => {
      const state = get();
      return state.beasts.filter(beast => {
        const template = state.templates.find(t => t.id === beast.templateId);
        return template?.element === element;
      });
    },
    
    getAvailableBeasts: () => {
      return get().beasts.filter(beast => 
        beast.isActive && 
        beast.currentState !== 'training' && 
        beast.currentState !== 'battle'
      );
    },
    
    getActiveBeasts: () => {
      return get().beasts.filter(beast => beast.isActive);
    }
  }),
  {
    name: 'beast-store',
    partialize: (state) => ({
      beasts: state.beasts,
      items: state.items,
      mountedBeast: state.mountedBeast
    })
  }
));

// 导出类型
export type { BeastStore };