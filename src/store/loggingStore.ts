// 伐木系统状态管理
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  LoggingState, 
  ForestArea, 
  Tree, 
  LoggingTool, 
  WoodMaterial, 
  LoggingSkill,
  LoggingAction,
  PlayerLoggingData
} from '../types/logging';
import { 
  forestAreas, 
  trees, 
  loggingTools, 
  woodMaterials, 
  loggingSkills,
  defaultPlayerTools,
  defaultUnlockedAreas,
  experienceTable
} from '../data/loggingData';
// 移除不存在的store导入
import { useGameStore } from './gameStore';

interface LoggingStore extends LoggingState {
  // 基础操作
  initializeLogging: () => void;
  
  // 森林区域操作
  unlockForestArea: (areaId: string) => void;
  selectForestArea: (areaId: string) => void;
  
  // 伐木操作
  startLogging: (treeId: string) => Promise<boolean>;
  completeLogging: (actionId: string) => void;
  cancelLogging: (actionId: string) => void;
  
  // 工具操作
  equipTool: (toolId: string) => void;
  repairTool: (toolId: string) => boolean;
  upgradeTool: (toolId: string) => boolean;
  
  // 技能操作
  upgradeSkill: (skillId: string) => boolean;
  gainExperience: (amount: number) => void;
  
  // 库存操作
  addWoodMaterial: (materialId: string, quantity: number) => void;
  removeWoodMaterial: (materialId: string, quantity: number) => boolean;
  
  // 数据获取
  getAvailableTrees: () => Tree[];
  getPlayerLevel: () => number;
  getSkillLevel: (skillId: string) => number;
  canAccessTree: (treeId: string) => boolean;
  
  // 计算函数
  calculateLoggingTime: (treeId: string) => number;
  calculateYield: (treeId: string) => number;
  calculateExperience: (treeId: string) => number;
}

export const useLoggingStore = create<LoggingStore>()(persist(
  (set, get) => ({
    // 初始状态
    playerData: {
      level: 1,
      experience: 0,
      totalExperience: 0,
      skillPoints: 0,
      unlockedAreas: [...defaultUnlockedAreas],
      ownedTools: [...defaultPlayerTools],
      equippedTool: 'basic_axe',
      skills: loggingSkills.map(skill => ({
        ...skill,
        level: skill.id === 'basic_logging' ? 1 : 0
      }))
    },
    
    currentArea: 'basic_forest',
    activeActions: [],
    inventory: [],
    
    // 基础操作
    initializeLogging: () => {
      const state = get();
      if (!state.playerData.ownedTools.includes('basic_axe')) {
        set(state => ({
          playerData: {
            ...state.playerData,
            ownedTools: [...state.playerData.ownedTools, 'basic_axe'],
            equippedTool: 'basic_axe'
          }
        }));
      }
    },
    
    // 森林区域操作
    unlockForestArea: (areaId: string) => {
      const area = forestAreas.find(a => a.id === areaId);
      if (!area) return;
      
      const state = get();
      if (state.playerData.level >= area.unlockLevel && 
          !state.playerData.unlockedAreas.includes(areaId)) {
        set(state => ({
          playerData: {
            ...state.playerData,
            unlockedAreas: [...state.playerData.unlockedAreas, areaId]
          }
        }));
      }
    },
    
    selectForestArea: (areaId: string) => {
      const state = get();
      if (state.playerData.unlockedAreas.includes(areaId)) {
        set({ currentArea: areaId });
      }
    },
    
    // 伐木操作
    startLogging: async (treeId: string): Promise<boolean> => {
      const state = get();
      const tree = trees.find(t => t.id === treeId);
      const equippedTool = loggingTools.find(t => t.id === state.playerData.equippedTool);
      
      if (!tree || !equippedTool) return false;
      
      // 检查是否可以伐木
      if (!state.canAccessTree(treeId)) return false;
      
      // 检查工具耐久度
      if (equippedTool.durability <= 0) return false;
      
      // 创建伐木动作
      const actionId = `logging_${Date.now()}`;
      const loggingTime = state.calculateLoggingTime(treeId);
      
      const action: LoggingAction = {
        id: actionId,
        type: 'logging',
        treeId,
        toolId: state.playerData.equippedTool,
        startTime: Date.now(),
        duration: loggingTime,
        progress: 0,
        isCompleted: false
      };
      
      set(state => ({
        activeActions: [...state.activeActions, action]
      }));
      
      // 开始计时
      const timer = setInterval(() => {
        const currentState = get();
        const currentAction = currentState.activeActions.find(a => a.id === actionId);
        
        if (!currentAction) {
          clearInterval(timer);
          return;
        }
        
        const elapsed = Date.now() - currentAction.startTime;
        const progress = Math.min(elapsed / currentAction.duration, 1);
        
        if (progress >= 1) {
          clearInterval(timer);
          get().completeLogging(actionId);
        } else {
          set(state => ({
            activeActions: state.activeActions.map(a => 
              a.id === actionId ? { ...a, progress } : a
            )
          }));
        }
      }, 100);
      
      return true;
    },
    
    completeLogging: (actionId: string) => {
      const state = get();
      const action = state.activeActions.find(a => a.id === actionId);
      if (!action) return;
      
      const tree = trees.find(t => t.id === action.treeId);
      const tool = loggingTools.find(t => t.id === action.toolId);
      if (!tree || !tool) return;
      
      // 计算收获
      const yield_ = state.calculateYield(action.treeId);
      const experience = state.calculateExperience(action.treeId);
      
      // 添加材料到库存
      tree.drops.forEach(drop => {
        if (Math.random() < drop.probability) {
          const quantity = Math.floor(drop.quantity * yield_);
          state.addWoodMaterial(drop.materialId, quantity);
        }
      });
      
      // 获得经验
      state.gainExperience(experience);
      
      // 消耗工具耐久度
      const durabilityLoss = Math.max(1, Math.floor(tree.rarity * 0.5));
      set(state => ({
        playerData: {
          ...state.playerData,
          ownedTools: state.playerData.ownedTools.map(toolId => {
            if (toolId === action.toolId) {
              const currentTool = loggingTools.find(t => t.id === toolId);
              if (currentTool) {
                currentTool.durability = Math.max(0, currentTool.durability - durabilityLoss);
              }
            }
            return toolId;
          })
        },
        activeActions: state.activeActions.filter(a => a.id !== actionId)
      }));
      
      // 检查技能升级
      const skillStore = useSkillStore.getState();
      skillStore.addExperience('logging', experience);
    },
    
    cancelLogging: (actionId: string) => {
      set(state => ({
        activeActions: state.activeActions.filter(a => a.id !== actionId)
      }));
    },
    
    // 工具操作
    equipTool: (toolId: string) => {
      const state = get();
      if (state.playerData.ownedTools.includes(toolId)) {
        set(state => ({
          playerData: {
            ...state.playerData,
            equippedTool: toolId
          }
        }));
      }
    },
    
    repairTool: (toolId: string): boolean => {
      const tool = loggingTools.find(t => t.id === toolId);
      if (!tool) return false;
      
      const inventoryStore = useInventoryStore.getState();
      const repairCost = tool.repairCost;
      
      if (inventoryStore.getItemQuantity('gold') >= repairCost) {
        inventoryStore.removeItem('gold', repairCost);
        tool.durability = tool.maxDurability;
        return true;
      }
      
      return false;
    },
    
    upgradeTool: (toolId: string): boolean => {
      const tool = loggingTools.find(t => t.id === toolId);
      if (!tool || !tool.upgrades || tool.upgrades.length === 0) return false;
      
      const upgrade = tool.upgrades[0]; // 取第一个升级
      const inventoryStore = useInventoryStore.getState();
      
      // 检查材料和金币
      const hasAllMaterials = upgrade.materials.every(material => 
        inventoryStore.getItemQuantity(material.id) >= material.quantity
      );
      
      if (hasAllMaterials && inventoryStore.getItemQuantity('gold') >= upgrade.cost) {
        // 消耗材料和金币
        upgrade.materials.forEach(material => {
          inventoryStore.removeItem(material.id, material.quantity);
        });
        inventoryStore.removeItem('gold', upgrade.cost);
        
        // 应用升级效果
        tool.level = upgrade.level;
        tool.efficiency = upgrade.effects.efficiency || tool.efficiency;
        tool.maxDurability = upgrade.effects.durability || tool.maxDurability;
        tool.durability = tool.maxDurability;
        
        return true;
      }
      
      return false;
    },
    
    // 技能操作
    upgradeSkill: (skillId: string): boolean => {
      const state = get();
      const skill = state.playerData.skills.find(s => s.id === skillId);
      
      if (!skill || state.playerData.skillPoints <= 0) return false;
      
      // 检查前置条件
      const hasPrerequisites = skill.prerequisites.every(prereqId => {
        const prereqSkill = state.playerData.skills.find(s => s.id === prereqId);
        return prereqSkill && prereqSkill.level > 0;
      });
      
      if (!hasPrerequisites || state.playerData.level < skill.unlockLevel) return false;
      
      set(state => ({
        playerData: {
          ...state.playerData,
          skillPoints: state.playerData.skillPoints - 1,
          skills: state.playerData.skills.map(s => 
            s.id === skillId ? { ...s, level: s.level + 1 } : s
          )
        }
      }));
      
      return true;
    },
    
    gainExperience: (amount: number) => {
      const gameStore = useGameStore.getState();
      gameStore.gainLifeSkillExperience('woodcutting', amount);
    },
    
    // 库存操作
    addWoodMaterial: (materialId: string, quantity: number) => {
      const gameStore = useGameStore.getState();
      gameStore.addItemToWarehouse('material', materialId, quantity);
    },
    
    removeWoodMaterial: (materialId: string, quantity: number): boolean => {
      const inventoryStore = useInventoryStore.getState();
      return inventoryStore.removeItem(materialId, quantity);
    },
    
    // 数据获取
    getAvailableTrees: () => {
      const state = get();
      const currentAreaData = forestAreas.find(area => area.id === state.currentArea);
      if (!currentAreaData) return [];
      
      return trees.filter(tree => 
        currentAreaData.trees.includes(tree.id) && 
        state.canAccessTree(tree.id)
      );
    },
    
    getPlayerLevel: () => {
      return get().playerData.level;
    },
    
    getSkillLevel: (skillId: string) => {
      const skill = get().playerData.skills.find(s => s.id === skillId);
      return skill ? skill.level : 0;
    },
    
    canAccessTree: (treeId: string) => {
      const state = get();
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return false;
      
      // 检查等级要求
      if (state.playerData.level < tree.requiredLevel) return false;
      
      // 检查工具要求
      const requiredTool = loggingTools.find(t => t.id === tree.requiredTool);
      if (!requiredTool) return false;
      
      const hasRequiredTool = state.playerData.ownedTools.includes(tree.requiredTool);
      if (!hasRequiredTool) return false;
      
      return true;
    },
    
    // 计算函数
    calculateLoggingTime: (treeId: string) => {
      const state = get();
      const tree = trees.find(t => t.id === treeId);
      const tool = loggingTools.find(t => t.id === state.playerData.equippedTool);
      
      if (!tree || !tool) return 0;
      
      let baseTime = tree.loggingTime;
      
      // 应用工具效率
      baseTime = baseTime / tool.efficiency;
      
      // 应用技能效果
      const loggingSpeedSkill = state.playerData.skills.find(s => s.id === 'basic_logging');
      if (loggingSpeedSkill && loggingSpeedSkill.level > 0) {
        const speedBonus = loggingSpeedSkill.effects.find(e => e.type === 'logging_speed');
        if (speedBonus) {
          baseTime = baseTime / speedBonus.value;
        }
      }
      
      // 应用环境加成
      const currentAreaData = forestAreas.find(area => area.id === state.currentArea);
      if (currentAreaData) {
        baseTime = baseTime / currentAreaData.environment.bonus;
      }
      
      return Math.max(1000, Math.floor(baseTime * 1000)); // 最少1秒，转换为毫秒
    },
    
    calculateYield: (treeId: string) => {
      const state = get();
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return 0;
      
      let yield_ = tree.baseYield;
      
      // 应用技能加成
      const yieldBonusSkill = state.playerData.skills.find(s => s.id === 'basic_logging');
      if (yieldBonusSkill && yieldBonusSkill.level > 0) {
        const yieldBonus = yieldBonusSkill.effects.find(e => e.type === 'yield_bonus');
        if (yieldBonus) {
          yield_ = yield_ * (1 + yieldBonus.value);
        }
      }
      
      // 应用环境加成
      const currentAreaData = forestAreas.find(area => area.id === state.currentArea);
      if (currentAreaData) {
        yield_ = yield_ * currentAreaData.environment.bonus;
      }
      
      return Math.max(1, Math.floor(yield_));
    },
    
    calculateExperience: (treeId: string) => {
      const tree = trees.find(t => t.id === treeId);
      if (!tree) return 0;
      
      return tree.experience;
    }
  }),
  {
    name: 'logging-store',
    partialize: (state) => ({
      playerData: state.playerData,
      currentArea: state.currentArea,
      inventory: state.inventory
    })
  }
));