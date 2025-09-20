// 采矿系统状态管理
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MiningStore,
  MiningProgress,
  MiningResult,
  Tool,
  Skill,
  Vein,
  EffectType,
  DEFAULT_MINING_STATE,
  MINING_LEVEL_CONFIG,
  TOOL_DURABILITY_CONFIG
} from '../types/mining';
import {
  VEINS,
  SKILLS,
  getMineralById,
  getVeinById,
  getToolById,
  getSkillById
} from '../data/miningData';
import { useGameStore } from './gameStore';

export const useMiningStore = create<MiningStore>()(persist(
  (set, get) => ({
    // 初始状态
    state: { ...DEFAULT_MINING_STATE },

    // 基础操作
    initializeMining: () => {
      set({
        state: {
          ...DEFAULT_MINING_STATE,
          tools: [{ ...MINING_DATA.tools[0] }] // 给予基础镐子
        }
      });
    },

    resetMining: () => {
      set({ state: { ...DEFAULT_MINING_STATE } });
    },

    // 矿脉操作
    selectVein: (veinId: string): boolean => {
      const { state } = get();
      const vein = getVeinById(veinId);
      
      if (!vein || !get().canMine(veinId)) {
        return false;
      }

      set({
        state: {
          ...state,
          currentVein: veinId
        }
      });
      return true;
    },

    exploreVein: (veinId: string): boolean => {
      const { state } = get();
      const vein = getVeinById(veinId);
      
      if (!vein || !get().canExplore(veinId)) {
        return false;
      }

      // 消耗体力（这里简化处理）
      const newDiscoveredVeins = [...state.discoveredVeins];
      if (!newDiscoveredVeins.includes(veinId)) {
        newDiscoveredVeins.push(veinId);
        
        // 给予首次发现奖励
        let newExperience = state.experience;
        let newSkillPoints = state.skillPoints;
        
        vein.discoveryReward.forEach(reward => {
          if (reward.type === 'experience') {
            newExperience += reward.quantity;
          } else if (reward.type === 'skill_point') {
            newSkillPoints += reward.quantity;
          }
        });

        set({
          state: {
            ...state,
            discoveredVeins: newDiscoveredVeins,
            experience: newExperience,
            skillPoints: newSkillPoints
          }
        });
        
        // 触发成就检查
        import('./achievementStore').then(({ useAchievementStore }) => {
          const achievementStore = useAchievementStore.getState()
          
          // 更新探索相关成就进度
          achievementStore.updateAchievementProgress('first_exploration', 1) // 首次探索
          achievementStore.updateAchievementProgress('explore_location_10', 1) // 探索10个地点
          achievementStore.updateAchievementProgress('explore_location_50', 1) // 探索50个地点
        })
        
        // 检查升级
        get().checkLevelUp();
        return true;
      }
      
      return false;
    },

    getAvailableVeins: (): Vein[] => {
      const { state } = get();
      return VEINS.filter(vein => 
        vein.unlockLevel <= state.level &&
        vein.prerequisites.every(prereq => state.discoveredVeins.includes(prereq))
      );
    },

    getVeinById: (veinId: string): Vein | undefined => {
      return getVeinById(veinId);
    },

    // 采矿操作
    startMining: (): boolean => {
      const { state } = get();
      
      if (!state.currentVein || state.isActive || !get().getEquippedTool()) {
        return false;
      }

      const vein = getVeinById(state.currentVein);
      if (!vein) return false;

      const miningTime = get().calculateMiningTime(state.currentVein);
      const progress: MiningProgress = {
        veinId: state.currentVein,
        startTime: Date.now(),
        duration: miningTime,
        progress: 0
      };

      set({
        state: {
          ...state,
          isActive: true,
          progress
        }
      });

      return true;
    },

    stopMining: () => {
      const { state } = get();
      set({
        state: {
          ...state,
          isActive: false,
          progress: null
        }
      });
    },

    collectResult: (): MiningResult | null => {
      const { state } = get();
      
      if (!state.progress || state.progress.progress < 1) {
        return null;
      }

      const vein = getVeinById(state.progress.veinId);
      if (!vein) return null;

      // 计算获得的矿物
      const minerals: { id: string; quantity: number }[] = [];
      const quantityBonus = get().calculateSkillBonus(EffectType.QUANTITY_BONUS);
      const rareFindBonus = get().calculateSkillBonus(EffectType.RARE_FIND);

      vein.minerals.forEach(veinMineral => {
        let probability = veinMineral.probability;
        
        // 应用稀有发现加成
        const mineral = getMineralById(veinMineral.mineralId);
        if (mineral && (mineral.rarity === 'rare' || mineral.rarity === 'epic' || mineral.rarity === 'legendary')) {
          probability += rareFindBonus;
        }

        if (Math.random() < probability) {
          const baseQuantity = Math.floor(
            Math.random() * (veinMineral.maxQuantity - veinMineral.minQuantity + 1)
          ) + veinMineral.minQuantity;
          
          const finalQuantity = Math.floor(baseQuantity * (1 + quantityBonus));
          minerals.push({
            id: veinMineral.mineralId,
            quantity: finalQuantity
          });
        }
      });

      // 计算经验奖励
      const baseExperience = get().calculateExperienceGain(vein.id);
      const experienceBonus = get().calculateSkillBonus(EffectType.EXPERIENCE_BONUS);
      const finalExperience = Math.floor(baseExperience * (1 + experienceBonus));

      // 计算工具耐久度损失
      const baseDurabilityLoss = TOOL_DURABILITY_CONFIG.baseDurabilityLoss;
      const durabilitySave = get().calculateSkillBonus(EffectType.DURABILITY_SAVE);
      const toolDurabilityLoss = Math.max(1, Math.floor(baseDurabilityLoss * (1 - durabilitySave)));

      const result: MiningResult = {
        minerals,
        experience: finalExperience,
        toolDurabilityLoss
      };

      // 更新状态
      const newTotalMinerals = { ...state.totalMinerals };
      minerals.forEach(mineral => {
        newTotalMinerals[mineral.id] = (newTotalMinerals[mineral.id] || 0) + mineral.quantity;
      });

      // 自动存储矿物到仓库
      const gameStore = useGameStore.getState();
      minerals.forEach(mineral => {
        const mineralData = getMineralById(mineral.id);
        if (mineralData) {
          const warehouseResult = gameStore.addItemToWarehouse(
            'material',
            mineral.id,
            mineral.quantity
          );
          if (!warehouseResult.success) {
            console.warn(`无法将矿物 ${mineral.id} 存储到仓库: ${warehouseResult.message}`);
          }
        }
      });

      // 添加采矿技能经验到游戏主系统
      gameStore.addMiningExperience(finalExperience);

      // 更新工具耐久度
      const newTools = [...state.tools];
      if (state.equippedTool) {
        const toolIndex = newTools.findIndex(tool => tool.id === state.equippedTool);
        if (toolIndex !== -1) {
          newTools[toolIndex] = {
            ...newTools[toolIndex],
            durability: Math.max(0, newTools[toolIndex].durability - toolDurabilityLoss)
          };
        }
      }

      set({
        state: {
          ...state,
          isActive: false,
          progress: null,
          experience: state.experience + finalExperience,
          totalMined: state.totalMined + 1,
          totalMinerals: newTotalMinerals,
          tools: newTools
        }
      });

      // 检查升级
      get().checkLevelUp();

      return result;
    },

    updateProgress: () => {
      const { state } = get();
      
      if (!state.progress || !state.isActive) return;

      const now = Date.now();
      const elapsed = now - state.progress.startTime;
      const newProgress = Math.min(1, elapsed / state.progress.duration);

      if (newProgress >= 1) {
        // 采矿完成
        set({
          state: {
            ...state,
            progress: {
              ...state.progress,
              progress: 1
            }
          }
        });

        // 如果开启自动收集，自动收集结果
        if (state.autoCollect) {
          setTimeout(() => {
            get().collectResult();
          }, 100);
        }
      } else {
        set({
          state: {
            ...state,
            progress: {
              ...state.progress,
              progress: newProgress
            }
          }
        });
      }
    },

    // 工具管理
    equipTool: (toolId: string): boolean => {
      const { state } = get();
      const tool = state.tools.find(t => t.id === toolId);
      
      if (!tool || tool.durability <= 0) {
        return false;
      }

      set({
        state: {
          ...state,
          equippedTool: toolId
        }
      });
      return true;
    },

    upgradeTool: (toolId: string): boolean => {
      const { state } = get();
      const toolIndex = state.tools.findIndex(t => t.id === toolId);
      
      if (toolIndex === -1 || !get().canUpgradeTool(toolId)) {
        return false;
      }

      const tool = state.tools[toolIndex];
      const toolConfig = getToolById(toolId);
      
      if (!toolConfig?.upgradeRecipe) {
        return false;
      }

      // 检查材料和费用（简化处理）
      const newTools = [...state.tools];
      newTools[toolIndex] = {
        ...tool,
        level: tool.level + 1,
        efficiency: tool.efficiency * 1.2,
        maxDurability: Math.floor(tool.maxDurability * 1.1),
        durability: Math.floor(tool.maxDurability * 1.1)
      };

      set({
        state: {
          ...state,
          tools: newTools
        }
      });
      return true;
    },

    repairTool: (toolId: string): boolean => {
      const { state } = get();
      const toolIndex = state.tools.findIndex(t => t.id === toolId);
      
      if (toolIndex === -1) {
        return false;
      }

      const newTools = [...state.tools];
      newTools[toolIndex] = {
        ...newTools[toolIndex],
        durability: newTools[toolIndex].maxDurability
      };

      set({
        state: {
          ...state,
          tools: newTools
        }
      });
      return true;
    },

    getEquippedTool: (): Tool | null => {
      const { state } = get();
      if (!state.equippedTool) return null;
      return state.tools.find(tool => tool.id === state.equippedTool) || null;
    },

    getToolById: (toolId: string): Tool | undefined => {
      const { state } = get();
      return state.tools.find(tool => tool.id === toolId);
    },

    // 技能系统
    learnSkill: (skillId: string): boolean => {
      const { state } = get();
      
      if (!get().canLearnSkill(skillId)) {
        return false;
      }

      const skill = getSkillById(skillId);
      if (!skill) return false;

      const currentLevel = state.learnedSkills[skillId] || 0;
      const cost = skill.skillPointCost[currentLevel];

      set({
        state: {
          ...state,
          learnedSkills: {
            ...state.learnedSkills,
            [skillId]: currentLevel + 1
          },
          skillPoints: state.skillPoints - cost
        }
      });
      return true;
    },

    upgradeSkill: (skillId: string): boolean => {
      return get().learnSkill(skillId);
    },

    getSkillLevel: (skillId: string): number => {
      const { state } = get();
      return state.learnedSkills[skillId] || 0;
    },

    getAvailableSkills: (): Skill[] => {
      const { state } = get();
      return SKILLS.filter(skill => 
        skill.unlockLevel <= state.level &&
        skill.prerequisites.every(prereq => get().getSkillLevel(prereq) > 0)
      );
    },

    // 计算方法
    calculateMiningTime: (veinId: string): number => {
      const vein = getVeinById(veinId);
      if (!vein) return 0;

      const toolEfficiency = get().calculateToolEfficiency();
      const speedBonus = get().calculateSkillBonus(EffectType.MINING_SPEED);
      
      // 应用游戏主系统的采矿技能速度加成
      const gameStore = useGameStore.getState();
      const miningBonus = gameStore.getMiningSkillBonus();
      const totalSpeedBonus = speedBonus + miningBonus.speedBonus;
      
      return Math.floor(vein.baseTime / (toolEfficiency * (1 + totalSpeedBonus)));
    },

    calculateExperienceGain: (veinId: string): number => {
      const vein = getVeinById(veinId);
      if (!vein) return 0;

      let baseExp = vein.experienceReward;
      
      // 应用游戏主系统的采矿技能加成
      const gameStore = useGameStore.getState();
      const miningBonus = gameStore.getMiningSkillBonus();
      baseExp *= (1 + miningBonus.yieldBonus);
      
      return Math.floor(baseExp);
    },

    calculateToolEfficiency: (): number => {
      const equippedTool = get().getEquippedTool();
      if (!equippedTool) return 1;

      const toolEfficiencyBonus = get().calculateSkillBonus(EffectType.TOOL_EFFICIENCY);
      return equippedTool.efficiency * (1 + toolEfficiencyBonus);
    },

    calculateSkillBonus: (effectType: EffectType): number => {
      const { state } = get();
      let totalBonus = 0;

      Object.entries(state.learnedSkills).forEach(([skillId, level]) => {
        const skill = getSkillById(skillId);
        if (skill && level > 0) {
          skill.effects.forEach(effect => {
            if (effect.type === effectType && level <= effect.value.length) {
              totalBonus += effect.value[level - 1];
            }
          });
        }
      });

      // 添加工具特殊效果
      const equippedTool = get().getEquippedTool();
      if (equippedTool) {
        equippedTool.specialEffects.forEach(effect => {
          if (effect.type === effectType) {
            totalBonus += effect.value;
          }
        });
      }

      return totalBonus;
    },

    // 等级系统
    gainExperience: (amount: number) => {
      const { state } = get();
      set({
        state: {
          ...state,
          experience: state.experience + amount
        }
      });
      get().checkLevelUp();
    },

    checkLevelUp: (): boolean => {
      const { state } = get();
      const requiredExp = get().getRequiredExperience(state.level + 1);
      
      if (state.experience >= requiredExp && state.level < MINING_LEVEL_CONFIG.maxLevel) {
        set({
          state: {
            ...state,
            level: state.level + 1,
            skillPoints: state.skillPoints + MINING_LEVEL_CONFIG.skillPointsPerLevel
          }
        });
        return true;
      }
      return false;
    },

    getRequiredExperience: (level: number): number => {
      if (level <= 1) return 0;
      return Math.floor(
        MINING_LEVEL_CONFIG.baseExperience * 
        Math.pow(MINING_LEVEL_CONFIG.experienceMultiplier, level - 1)
      );
    },

    // 设置
    toggleAutoCollect: () => {
      const { state } = get();
      set({
        state: {
          ...state,
          autoCollect: !state.autoCollect
        }
      });
    },

    toggleNotifications: () => {
      const { state } = get();
      set({
        state: {
          ...state,
          notifications: !state.notifications
        }
      });
    },

    // 统计和成就
    getTotalMiningTime: (): number => {
      // 简化实现
      return 0;
    },

    getMostMinedMineral: (): string | null => {
      const { state } = get();
      let maxCount = 0;
      let mostMined = null;

      Object.entries(state.totalMinerals).forEach(([mineralId, count]) => {
        if (count > maxCount) {
          maxCount = count;
          mostMined = mineralId;
        }
      });

      return mostMined;
    },

    getAchievements: (): string[] => {
      // 简化实现
      return [];
    },

    // 辅助方法
    canMine: (veinId: string): boolean => {
      const { state } = get();
      const vein = getVeinById(veinId);
      
      return !!(vein && 
        state.discoveredVeins.includes(veinId) &&
        vein.unlockLevel <= state.level &&
        !state.isActive &&
        get().getEquippedTool()?.durability > 0);
    },

    canExplore: (veinId: string): boolean => {
      const { state } = get();
      const vein = getVeinById(veinId);
      
      return !!(vein &&
        !state.discoveredVeins.includes(veinId) &&
        vein.unlockLevel <= state.level &&
        vein.prerequisites.every(prereq => state.discoveredVeins.includes(prereq)));
    },

    canLearnSkill: (skillId: string): boolean => {
      const { state } = get();
      const skill = getSkillById(skillId);
      
      if (!skill) return false;
      
      const currentLevel = state.learnedSkills[skillId] || 0;
      const cost = skill.skillPointCost[currentLevel];
      
      return currentLevel < skill.maxLevel &&
        skill.unlockLevel <= state.level &&
        state.skillPoints >= cost &&
        skill.prerequisites.every(prereq => get().getSkillLevel(prereq) > 0);
    },

    canUpgradeTool: (toolId: string): boolean => {
      const { state } = get();
      const tool = state.tools.find(t => t.id === toolId);
      const toolConfig = getToolById(toolId);
      
      return !!(tool && toolConfig?.upgradeRecipe && 
        state.level >= toolConfig.upgradeRecipe.requiredLevel);
    }
  }),
  {
    name: 'mining-store',
    partialize: (state) => ({ state: state.state })
  }
));