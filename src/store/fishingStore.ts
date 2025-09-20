import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  FishingState, 
  FishingSpot, 
  Fish, 
  FishingEquipment, 
  FishingSkill,
  FishInventory,
  FishCatch,
  FishingSession,
  FishingResult
} from '../types/fishing';
import { 
  fishingSpots, 
  fishTypes, 
  fishingEquipment, 
  fishingSkills,
  defaultFishingConfig,
  getCurrentTimeOfDay,
  unlockSpotsByLevel,
  unlockSkillsByLevel
} from '../data/fishingData';
import { useGameStore } from './gameStore';

interface FishingStore extends FishingState {
  // 初始化方法
  initializeFishing: () => void;
  
  // 钓点相关
  unlockSpot: (spotId: string) => void;
  getAvailableSpots: () => FishingSpot[];
  
  // 钓具相关
  addEquipment: (equipment: FishingEquipment) => void;
  removeEquipment: (equipmentId: string) => void;
  getEquipmentByType: (type: string) => FishingEquipment[];
  
  // 技能相关
  addExperience: (skillId: string, exp: number) => void;
  levelUpSkill: (skillId: string) => void;
  getSkillLevel: (skillId: string) => number;
  
  // 鱼类收集相关
    addToCollection: (fishCatch: FishCatch) => void;
    updateInventory: (fishId: string, quantity: number, size: number, quality: number) => void;
    sellFish: (fishId: string, quantity: number) => { success: boolean; message: string };
    
    // 钓鱼操作相关
    startFishing: () => void;
    stopFishing: () => void;
    completeFishing: () => void;
    selectSpot: (spotId: string) => void;
    selectEquipment: (type: string, equipmentId: string) => void;
    catchFish: (fishId: string) => void;
    
    // 装备相关
    repairEquipment: (equipmentId: string) => void;
    upgradeEquipment: (equipmentId: string, level: number) => void;
    upgradeSkill: (skillId: string) => void;
    
    // 计算相关
    calculateSuccessRate: () => number;
    calculateRareFishChance: () => number;
    calculateFishingTime: () => number;
    canAccessSpot: (spotId: string) => boolean;
    getOptimalEquipment: (fishId: string) => string[];
  
  // 计算相关
  getPlayerLevel: () => number;
  getTotalSkillBonus: (type: string) => number;
  getEquipmentBonus: (type: string) => number;
}

export const useFishingStore = create<FishingStore>()(persist(
  (set, get) => ({
    // 基础状态
    currentSpot: null,
    selectedEquipment: {
      rod: null,
      reel: null,
      line: null,
      bait: null,
      hook: null
    },
    isFishing: false,
    fishingProgress: 0,
    currentSession: null,
    
    // 数据状态
    fishingSpots: fishingSpots.map(spot => ({
      ...spot,
      isUnlocked: spot.unlockLevel <= 1
    })),
    fishTypes,
    equipment: [fishingEquipment[0], fishingEquipment[2]], // 基础鱼竿和蚯蚓
    skills: fishingSkills.map(skill => ({ ...skill, level: 1, experience: 0 })),
    fishInventory: [],
    fishCollection: [],
    
    // 初始化方法
    initializeFishing: () => {
      const playerLevel = get().getPlayerLevel();
      const unlockedSpots = unlockSpotsByLevel(playerLevel);
      const unlockedSkills = unlockSkillsByLevel(playerLevel);
      
      set(state => ({
        fishingSpots: state.fishingSpots.map(spot => ({
          ...spot,
          isUnlocked: unlockedSpots.includes(spot.id)
        })),
        skills: state.skills.map(skill => ({
          ...skill,
          level: unlockedSkills.includes(skill.id) ? skill.level : 0
        }))
      }));
    },
    
    // 钓点相关方法
    selectSpot: (spotId: string) => {
      const spot = get().fishingSpots.find(s => s.id === spotId);
      if (spot && spot.isUnlocked) {
        set({ currentSpot: spotId });
      }
    },
    
    unlockSpot: (spotId: string) => {
      set(state => ({
        fishingSpots: state.fishingSpots.map(spot => 
          spot.id === spotId ? { ...spot, isUnlocked: true } : spot
        )
      }));
    },
    
    getAvailableSpots: () => {
      return get().fishingSpots.filter(spot => spot.isUnlocked);
    },
    
    // 钓具相关方法
    selectEquipment: (type: string, equipmentId: string) => {
      const equipment = get().equipment.find(e => e.id === equipmentId);
      if (equipment && equipment.type === type) {
        set(state => ({
          selectedEquipment: {
            ...state.selectedEquipment,
            [type]: equipmentId
          }
        }));
      }
    },
    
    addEquipment: (equipment: FishingEquipment) => {
      set(state => ({
        equipment: [...state.equipment, equipment]
      }));
    },
    
    removeEquipment: (equipmentId: string) => {
      set(state => ({
        equipment: state.equipment.filter(e => e.id !== equipmentId)
      }));
    },
    
    getEquipmentByType: (type: string) => {
      return get().equipment.filter(e => e.type === type);
    },
    
    repairEquipment: (equipmentId: string) => {
      const equipment = get().equipment.find(e => e.id === equipmentId);
      if (equipment && equipment.durability < equipment.maxDurability) {
        const repairCost = equipment.repairCost;
        // 这里应该检查玩家是否有足够的金币
        set(state => ({
          equipment: state.equipment.map(e => 
            e.id === equipmentId 
              ? { ...e, durability: e.maxDurability }
              : e
          )
        }));
      }
    },
    
    upgradeEquipment: (equipmentId: string, level: number) => {
      const equipment = get().equipment.find(e => e.id === equipmentId);
      if (equipment) {
        const upgrade = equipment.upgrades.find(u => u.level === level);
        if (upgrade) {
          // 这里应该检查玩家是否有足够的材料和金币
          set(state => ({
            equipment: state.equipment.map(e => 
              e.id === equipmentId 
                ? { 
                    ...e, 
                    level,
                    efficiency: upgrade.effects.efficiency,
                    maxDurability: upgrade.effects.durability,
                    durability: upgrade.effects.durability,
                    successRateBonus: e.successRateBonus + upgrade.effects.successRate
                  }
                : e
            )
          }));
        }
      }
    },
    
    // 技能相关方法
    upgradeSkill: (skillId: string) => {
      const skill = get().skills.find(s => s.id === skillId);
      if (skill && skill.experience >= skill.maxExperience) {
        set(state => ({
          skills: state.skills.map(s => 
            s.id === skillId 
              ? { 
                  ...s, 
                  level: s.level + 1,
                  experience: 0,
                  maxExperience: Math.floor(s.maxExperience * 1.5)
                }
              : s
          )
        }));
      }
    },
    
    addExperience: (skillId: string, exp: number) => {
      set(state => ({
        skills: state.skills.map(s => 
          s.id === skillId 
            ? { ...s, experience: Math.min(s.experience + exp, s.maxExperience) }
            : s
        )
      }));
    },
    
    levelUpSkill: (skillId: string) => {
      get().upgradeSkill(skillId);
    },
    
    getSkillLevel: (skillId: string) => {
      const skill = get().skills.find(s => s.id === skillId);
      return skill ? skill.level : 0;
    },
    
    // 钓鱼操作方法
    startFishing: () => {
      const state = get();
      if (!state.currentSpot || state.isFishing) return;
      
      const fishingTime = state.calculateFishingTime();
      
      set({ 
        isFishing: true, 
        fishingProgress: 0,
        currentSession: {
          startTime: Date.now(),
          duration: fishingTime,
          spotId: state.currentSpot,
          equipment: { ...state.selectedEquipment }
        }
      });
      
      // 开始钓鱼进度
      const interval = setInterval(() => {
        const currentState = get();
        if (!currentState.isFishing) {
          clearInterval(interval);
          return;
        }
        
        const progress = Math.min(100, currentState.fishingProgress + (100 / (fishingTime / 100)));
        set({ fishingProgress: progress });
        
        if (progress >= 100) {
          clearInterval(interval);
          get().completeFishing();
        }
      }, 100);
    },
    
    stopFishing: () => {
      set({ 
        isFishing: false, 
        fishingProgress: 0,
        currentSession: null
      });
    },
    
    completeFishing: () => {
      const state = get();
      if (!state.currentSpot) return;
      
      const successRate = state.calculateSuccessRate();
      const isSuccess = Math.random() * 100 < successRate;
      
      if (isSuccess) {
        const spot = state.fishingSpots.find(s => s.id === state.currentSpot);
        if (spot && spot.availableFish.length > 0) {
          const rareFishChance = state.calculateRareFishChance();
          const isRareFish = Math.random() * 100 < rareFishChance;
          
          let availableFish = spot.availableFish;
          if (isRareFish) {
            availableFish = availableFish.filter(fishId => {
              const fish = state.fishTypes.find(f => f.id === fishId);
              return fish && fish.rarity >= 3;
            });
          }
          
          if (availableFish.length === 0) {
            availableFish = spot.availableFish;
          }
          
          const randomFishId = availableFish[Math.floor(Math.random() * availableFish.length)];
          state.catchFish(randomFishId);
        }
      }
      
      set({ 
        isFishing: false, 
        fishingProgress: 0,
        currentSession: null
      });
    },
    
    // 出售鱼类
    sellFish: (fishId: string, quantity: number) => {
      const state = get();
      const fishInventory = state.fishInventory.find(f => f.fishId === fishId);
      
      if (!fishInventory || fishInventory.quantity < quantity) {
        return { success: false, message: '鱼类数量不足' };
      }
      
      const fish = state.fishTypes.find(f => f.id === fishId);
      if (!fish) {
        return { success: false, message: '未找到鱼类信息' };
      }
      
      // 计算售价（基于鱼类价值和品质）
      const totalPrice = quantity * fish.marketValue;
      
      // 更新鱼类库存
      if (fishInventory.quantity === quantity) {
        // 全部出售，移除该鱼类
        set({
          fishInventory: state.fishInventory.filter(f => f.fishId !== fishId)
        });
      } else {
        // 部分出售，减少数量
        set({
          fishInventory: state.fishInventory.map(f => 
            f.fishId === fishId 
              ? { ...f, quantity: f.quantity - quantity }
              : f
          )
        });
      }
      
      // 增加灵石
      const gameStore = useGameStore.getState();
      gameStore.setState({
        resources: {
          ...gameStore.getState().resources,
          spiritStones: gameStore.getState().resources.spiritStones + totalPrice
        }
      });
      
      return { success: true, message: `成功出售${quantity}条${fish.name}，获得${totalPrice}灵石` };
    },
    
    catchFish: (fishId: string) => {
      const fish = get().fishTypes.find(f => f.id === fishId);
      if (!fish) return;
      
      const size = fish.baseSize + (Math.random() - 0.5) * (fish.sizeRange[1] - fish.sizeRange[0]) * 0.5;
      const quality = Math.random() * 100;
      
      const fishCatch: FishCatch = {
        id: Date.now().toString(),
        fishId,
        size,
        quality,
        experience: fish.experience,
        caughtDate: new Date().toISOString()
      };
      
      get().addToCollection(fishCatch);
      get().updateInventory(fishId, 1, size, quality);
      
      // 添加鱼类到仓库
      const gameStore = useGameStore.getState();
      const warehouseResult = gameStore.addItemToWarehouse('material', fish.id, 1);
      
      if (!warehouseResult.success) {
        // 如果仓库满了，添加到背包
        gameStore.addItemToInventory('material', fish.id, 1);
      }
      
      // 添加钓鱼技能经验
      gameStore.gainLifeSkillExperience('fishing', fish.experience);
      
      // 添加技能经验
      get().addExperience('basic_fishing', fish.experience);
      
      // 添加到玩家经验
      gameStore.addExperience(fish.experience);
    },
    
    // 收集相关方法
    addToCollection: (fishCatch: FishCatch) => {
      set(state => ({
        fishCollection: [...state.fishCollection, fishCatch]
      }));
    },
    
    updateInventory: (fishId: string, quantity: number, size: number, quality: number) => {
      set(state => {
        const existingItem = state.fishInventory.find(item => item.fishId === fishId);
        
        if (existingItem) {
          return {
            fishInventory: state.fishInventory.map(item => 
              item.fishId === fishId 
                ? {
                    ...item,
                    quantity: item.quantity + quantity,
                    averageSize: (item.averageSize * item.quantity + size * quantity) / (item.quantity + quantity),
                    averageQuality: (item.averageQuality * item.quantity + quality * quantity) / (item.quantity + quantity),
                    lastCaughtDate: new Date().toISOString()
                  }
                : item
            )
          };
        } else {
          const newItem: FishInventory = {
            id: Date.now().toString(),
            fishId,
            quantity,
            averageSize: size,
            averageQuality: quality,
            lastCaughtDate: new Date().toISOString()
          };
          
          return {
            fishInventory: [...state.fishInventory, newItem]
          };
        }
      });
    },
    
    // 计算方法
    calculateSuccessRate: () => {
      const state = get();
      const baseRate = defaultFishingConfig.baseSuccessRate;
      
      // 技能加成
      const skillBonus = state.getTotalSkillBonus('success_rate');
      
      // 装备加成
      const equipmentBonus = state.getEquipmentBonus('success_rate');
      
      // 时间加成
      const timeOfDay = getCurrentTimeOfDay();
      const spot = state.fishingSpots.find(s => s.id === state.currentSpot);
      const timeBonus = spot ? spot.timeBonus[timeOfDay] : 1.0;
      
      return Math.min(95, baseRate + skillBonus + equipmentBonus + (timeBonus - 1) * 10);
    },
    
    calculateRareFishChance: () => {
      const state = get();
      const baseChance = defaultFishingConfig.rareFishBaseChance;
      
      const skillBonus = state.getTotalSkillBonus('rare_fish_chance');
      const equipmentBonus = state.getEquipmentBonus('rare_fish_chance');
      
      return Math.min(50, baseChance + skillBonus + equipmentBonus);
    },
    
    calculateFishingTime: () => {
      const state = get();
      const baseTime = defaultFishingConfig.baseFishingTime;
      
      const equipmentBonus = state.getEquipmentBonus('efficiency');
      const skillBonus = state.getTotalSkillBonus('efficiency') || 1.0;
      
      return Math.max(5000, baseTime / (equipmentBonus * skillBonus));
    },
    
    canAccessSpot: (spotId: string) => {
      const spot = get().fishingSpots.find(s => s.id === spotId);
      return spot ? spot.isUnlocked : false;
    },
    
    getOptimalEquipment: (fishId: string) => {
      const fish = get().fishTypes.find(f => f.id === fishId);
      if (!fish) return [];
      
      // 根据鱼类偏好返回最佳装备
      return fish.preferredBait;
    },
    
    // 辅助计算方法
    getPlayerLevel: () => {
      const gameStore = useGameStore.getState();
      return gameStore.level || 1;
    },
    
    getTotalSkillBonus: (type: string) => {
      const state = get();
      return state.skills.reduce((total, skill) => {
        const effect = skill.effects.find(e => e.type === type);
        return total + (effect ? effect.value * skill.level : 0);
      }, 0);
    },
    
    getEquipmentBonus: (type: string) => {
      const state = get();
      let bonus = 0;
      
      Object.values(state.selectedEquipment).forEach(equipmentId => {
        if (equipmentId) {
          const equipment = state.equipment.find(e => e.id === equipmentId);
          if (equipment) {
            if (type === 'success_rate') {
              bonus += equipment.successRateBonus;
            } else if (type === 'rare_fish_chance') {
              bonus += equipment.rareFishBonus;
            } else if (type === 'efficiency') {
              bonus = Math.max(bonus, equipment.efficiency);
            }
          }
        }
      });
      
      return bonus;
    }
  }),
  {
    name: 'fishing-store',
    partialize: (state) => ({
      fishingSpots: state.fishingSpots,
      equipment: state.equipment,
      skills: state.skills,
      fishInventory: state.fishInventory,
      fishCollection: state.fishCollection
    })
  }
));