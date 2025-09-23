// 种植系统状态管理
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useGameStore } from './gameStore';
import type {
  PlantingState,
  PlantingField,
  PlantedCrop,
  SeedType,
  PlantSlot,
  CareRecord,
  HarvestRecord,
  PlantingSkill,
  PlantingTool,
  Position,
  CareType,
  PlantGrowthStage
} from '../types/planting';
import {
  seedTypes,
  plantingTools,
  initialSkills,
  defaultFields,
  generateInitialSlots,
  experienceFormulas,
  qualityCalculation,
  plantingConfig
} from '../data/plantingData';

interface PlantingStore extends PlantingState {
  // 基础操作
  initializePlanting: () => void;
  updateLastUpdateTime: () => void;
  
  // 灵田管理
  createField: (name: string) => string;
  upgradeField: (fieldId: string) => boolean;
  adjustEnvironment: (fieldId: string, type: string, value: number) => boolean;
  selectField: (fieldId: string) => void;
  
  // 种植操作
  selectSeed: (seedId: string) => void;
  plantSeed: (fieldId: string, position: Position, seedId: string) => boolean;
  
  // 护理操作
  waterPlant: (plantId: string, toolId?: string) => boolean;
  fertilizePlant: (plantId: string, toolId?: string) => boolean;
  weedPlant: (plantId: string, toolId?: string) => boolean;
  pestControlPlant: (plantId: string, toolId?: string) => boolean;
  
  // 收获操作
  harvestPlant: (plantId: string) => HarvestRecord | null;
  harvestAllMature: (fieldId: string) => HarvestRecord[];
  
  // 技能系统
  gainExperience: (skillName: string, amount: number) => void;
  levelUpSkill: (skillId: string) => boolean;
  
  // 工具管理
  useTool: (toolId: string) => boolean;
  repairTool: (toolId: string) => boolean;
  
  // 种子管理
  addSeeds: (seedTypeId: string, quantity: number) => void;
  removeSeeds: (seedTypeId: string, quantity: number) => boolean;
  getSeedQuantity: (seedTypeId: string) => number;
  
  // 数据查询
  getField: (fieldId: string) => PlantingField | undefined;
  getPlant: (plantId: string) => PlantedCrop | undefined;
  getSeedType: (seedTypeId: string) => SeedType | undefined;
  getTool: (toolId: string) => PlantingTool | undefined;
  getSkill: (skillId: string) => PlantingSkill | undefined;
  
  // 游戏循环
  updateGrowth: () => void;
  checkMaturePlants: () => PlantedCrop[];
  
  // 统计信息
  getPlantingStats: () => Record<string, unknown>;
}

export const usePlantingStore = create<PlantingStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      fields: [],
      seedInventory: [],
      tools: [],
      skills: [],
      careRecords: [],
      harvestRecords: [],
      currentFieldId: null,
      selectedSeedId: null,
      isPlanting: false,
      isHarvesting: false,
      lastUpdateTime: Date.now(),

      // 初始化种植系统
      initializePlanting: () => {
        const state = get();
        if (state.fields.length === 0) {
          const initialField = {
            ...defaultFields[0],
            slots: generateInitialSlots(defaultFields[0].id, defaultFields[0].maxSlots)
          };
          
          set({
            fields: [initialField],
            tools: [...plantingTools],
            skills: [...initialSkills],
            seedInventory: [
              { seedTypeId: 'lingcao_seed', quantity: 10 },
              { seedTypeId: 'huichun_flower_seed', quantity: 5 }
            ],
            currentFieldId: initialField.id,
            lastUpdateTime: Date.now()
          });
        }
      },

      updateLastUpdateTime: () => {
        set({ lastUpdateTime: Date.now() });
      },

      // 创建新灵田
      createField: (name: string) => {
        const state = get();
        const newFieldId = `field_${Date.now()}`;
        const newField: PlantingField = {
          id: newFieldId,
          name,
          level: 1,
          maxSlots: 9,
          humidity: 50,
          temperature: 25,
          spiritualEnergy: 100,
          slots: generateInitialSlots(newFieldId, 9),
          upgradeMaterials: [
            { itemId: 'spirit_stone', quantity: 100 },
            { itemId: 'fertile_soil', quantity: 50 }
          ],
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        
        set({
          fields: [...state.fields, newField],
          currentFieldId: newFieldId
        });
        
        return newFieldId;
      },

      // 升级灵田
      upgradeField: (fieldId: string) => {
        const state = get();
        const fieldIndex = state.fields.findIndex(f => f.id === fieldId);
        
        if (fieldIndex === -1) return false;
        
        const field = state.fields[fieldIndex];
        const newLevel = field.level + 1;
        const newMaxSlots = Math.min(25, field.maxSlots + 4); // 最多25个位置
        
        const updatedField = {
          ...field,
          level: newLevel,
          maxSlots: newMaxSlots,
          slots: [
            ...field.slots,
            ...generateInitialSlots(fieldId, newMaxSlots - field.slots.length)
              .slice(field.slots.length)
          ],
          updatedAt: Date.now()
        };
        
        const newFields = [...state.fields];
        newFields[fieldIndex] = updatedField;
        
        set({ fields: newFields });
        return true;
      },

      // 调节环境
      adjustEnvironment: (fieldId: string, type: string, value: number) => {
        const state = get();
        const fieldIndex = state.fields.findIndex(f => f.id === fieldId);
        
        if (fieldIndex === -1) return false;
        
        const field = state.fields[fieldIndex];
        const updatedField = {
          ...field,
          [type]: Math.max(0, Math.min(200, field[type as keyof PlantingField] as number + value)),
          updatedAt: Date.now()
        };
        
        const newFields = [...state.fields];
        newFields[fieldIndex] = updatedField;
        
        set({ fields: newFields });
        return true;
      },

      // 选择灵田
      selectField: (fieldId: string) => {
        set({ currentFieldId: fieldId });
      },

      // 选择种子
      selectSeed: (seedId: string) => {
        set({ selectedSeedId: seedId });
      },

      // 种植种子
      plantSeed: (fieldId: string, position: Position, seedId: string) => {
        const state = get();
        const field = state.fields.find(f => f.id === fieldId);
        const seedType = seedTypes.find(s => s.id === seedId);
        const seedInventory = state.seedInventory.find(s => s.seedTypeId === seedId);
        
        if (!field || !seedType || !seedInventory || seedInventory.quantity <= 0) {
          return false;
        }
        
        // 找到对应位置的种植位
        const slot = field.slots.find(s => s.position.x === position.x && s.position.y === position.y);
        if (!slot || slot.status !== 'empty') {
          return false;
        }
        
        // 创建新的种植作物
        const plantId = `plant_${Date.now()}`;
        const now = Date.now();
        const matureTime = now + (seedType.growthTime * 1000);
        
        const newCrop: PlantedCrop = {
          id: plantId,
          slotId: slot.id,
          seedTypeId: seedId,
          growthStage: 'seed',
          health: 100,
          qualityPotential: 1.0,
          plantedAt: now,
          matureAt: matureTime,
          growthModifiers: {
            waterLevel: 50,
            fertilizeLevel: 0,
            pestResistance: 50
          }
        };
        
        // 更新状态
        const fieldIndex = state.fields.findIndex(f => f.id === fieldId);
        const slotIndex = field.slots.findIndex(s => s.id === slot.id);
        
        const updatedSlot = {
          ...slot,
          status: 'planted' as const,
          plantedCrop: newCrop
        };
        
        const updatedField = {
          ...field,
          slots: [
            ...field.slots.slice(0, slotIndex),
            updatedSlot,
            ...field.slots.slice(slotIndex + 1)
          ]
        };
        
        const newFields = [...state.fields];
        newFields[fieldIndex] = updatedField;
        
        // 从仓库中消耗种子
        const gameStore = useGameStore.getState();
        const consumed = gameStore.removeItemFromWarehouse(seedId, 1);
        
        if (!consumed) {
          return false;
        }
        
        set({
          fields: newFields
        });
        
        // 获得种植经验
        get().gainExperience('基础种植', experienceFormulas.planting(seedType.rarity));
        
        return true;
      },

      // 护理操作的通用函数
      careForPlant: (plantId: string, careType: CareType, toolId?: string) => {
        const state = get();
        let plant: PlantedCrop | undefined;
        let field: PlantingField | undefined;
        let slot: PlantSlot | undefined;
        
        // 查找植物
        for (const f of state.fields) {
          for (const s of f.slots) {
            if (s.plantedCrop?.id === plantId) {
              plant = s.plantedCrop;
              field = f;
              slot = s;
              break;
            }
          }
          if (plant) break;
        }
        
        if (!plant || !field || !slot) return false;
        
        // 检查工具
        let tool: PlantingTool | undefined;
        if (toolId) {
          tool = state.tools.find(t => t.id === toolId && t.type === careType);
          if (!tool || tool.durability <= 0) return false;
        }
        
        // 计算护理效果
        const careConfig = plantingConfig.careEffects.find(c => c.type === careType);
        if (!careConfig) return false;
        
        const effectMultiplier = tool ? tool.effectMultiplier : 1.0;
        const healthBonus = careConfig.healthBonus * effectMultiplier;
        const qualityBonus = careConfig.qualityBonus * effectMultiplier;
        
        // 更新植物状态
        const updatedPlant = {
          ...plant,
          health: Math.min(100, plant.health + healthBonus),
          qualityPotential: Math.min(5.0, plant.qualityPotential + qualityBonus),
          lastCaredAt: Date.now(),
          growthModifiers: {
            ...plant.growthModifiers,
            [careType === 'water' ? 'waterLevel' : 
             careType === 'fertilize' ? 'fertilizeLevel' : 
             careType === 'pest_control' ? 'pestResistance' : 'waterLevel']: 
            Math.min(100, (plant.growthModifiers as Record<string, number>)[careType === 'water' ? 'waterLevel' : 
                                                        careType === 'fertilize' ? 'fertilizeLevel' : 
                                                        careType === 'pest_control' ? 'pestResistance' : 'waterLevel'] + 20)
          }
        };
        
        // 创建护理记录
        const careRecord: CareRecord = {
          id: `care_${Date.now()}`,
          cropId: plantId,
          careType,
          effectValue: healthBonus,
          toolUsed: toolId,
          performedAt: Date.now(),
          costMaterials: []
        };
        
        // 更新状态
        const fieldIndex = state.fields.findIndex(f => f.id === field.id);
        const slotIndex = field.slots.findIndex(s => s.id === slot.id);
        
        const updatedSlot = {
          ...slot,
          plantedCrop: updatedPlant
        };
        
        const updatedField = {
          ...field,
          slots: [
            ...field.slots.slice(0, slotIndex),
            updatedSlot,
            ...field.slots.slice(slotIndex + 1)
          ]
        };
        
        const newFields = [...state.fields];
        newFields[fieldIndex] = updatedField;
        
        // 更新工具耐久度
        let newTools = state.tools;
        if (tool) {
          newTools = state.tools.map(t => 
            t.id === toolId 
              ? { ...t, durability: Math.max(0, t.durability - 1) }
              : t
          );
        }
        
        set({
          fields: newFields,
          tools: newTools,
          careRecords: [...state.careRecords, careRecord]
        });
        
        // 获得护理经验
        get().gainExperience('基础种植', experienceFormulas.caring(careType));
        
        return true;
      },

      // 浇水
      waterPlant: (plantId: string, toolId?: string) => {
        return get().careForPlant(plantId, 'water', toolId);
      },

      // 施肥
      fertilizePlant: (plantId: string, toolId?: string) => {
        return get().careForPlant(plantId, 'fertilize', toolId);
      },

      // 除草
      weedPlant: (plantId: string, toolId?: string) => {
        return get().careForPlant(plantId, 'weed', toolId);
      },

      // 驱虫
      pestControlPlant: (plantId: string, toolId?: string) => {
        return get().careForPlant(plantId, 'pest_control', toolId);
      },

      // 收获植物
      harvestPlant: (plantId: string) => {
        const state = get();
        let plant: PlantedCrop | undefined;
        let field: PlantingField | undefined;
        let slot: PlantSlot | undefined;
        
        // 查找植物
        for (const f of state.fields) {
          for (const s of f.slots) {
            if (s.plantedCrop?.id === plantId) {
              plant = s.plantedCrop;
              field = f;
              slot = s;
              break;
            }
          }
          if (plant) break;
        }
        
        if (!plant || !field || !slot || plant.growthStage !== 'mature') {
          return null;
        }
        
        const seedType = seedTypes.find(s => s.id === plant.seedTypeId);
        if (!seedType) return null;
        
        // 计算收获品质和数量
        const baseQuality = qualityCalculation.calculateBaseQuality(plant, field);
        const careBonus = qualityCalculation.calculateCareBonus(
          state.careRecords.filter(r => r.cropId === plantId)
        );
        const finalQuality = Math.min(5.0, baseQuality + careBonus);
        
        const harvestedItems = seedType.possibleProducts.map(product => ({
          itemId: product.itemId,
          quantity: Math.floor(product.baseQuantity * finalQuality),
          quality: finalQuality
        }));
        
        // 计算经验奖励
        const totalQuantity = harvestedItems.reduce((sum, item) => sum + item.quantity, 0);
        const experience = experienceFormulas.harvesting(finalQuality, totalQuantity);
        
        // 创建收获记录
        const harvestRecord: HarvestRecord = {
          id: `harvest_${Date.now()}`,
          cropId: plantId,
          harvestedItems,
          totalQuality: finalQuality,
          experienceGained: experience,
          bonusSeeds: finalQuality > 2.0 ? [{ seedTypeId: plant.seedTypeId, quantity: 1 }] : [],
          harvestedAt: Date.now()
        };
        
        // 更新状态 - 清空种植位
        const fieldIndex = state.fields.findIndex(f => f.id === field.id);
        const slotIndex = field.slots.findIndex(s => s.id === slot.id);
        
        const updatedSlot = {
          ...slot,
          status: 'empty' as const,
          plantedCrop: undefined
        };
        
        const updatedField = {
          ...field,
          slots: [
            ...field.slots.slice(0, slotIndex),
            updatedSlot,
            ...field.slots.slice(slotIndex + 1)
          ]
        };
        
        const newFields = [...state.fields];
        newFields[fieldIndex] = updatedField;
        
        // 将收获物品添加到仓库
        const gameStore = useGameStore.getState();
        
        // 添加收获的物品到仓库
        harvestedItems.forEach(item => {
          gameStore.addItemToWarehouse(item.itemId, item.quantity);
        });
        
        // 添加奖励种子到仓库
        if (harvestRecord.bonusSeeds.length > 0) {
          harvestRecord.bonusSeeds.forEach(bonus => {
            gameStore.addItemToWarehouse(bonus.seedTypeId, bonus.quantity);
          });
        }
        
        set({
          fields: newFields,
          harvestRecords: [...state.harvestRecords, harvestRecord]
        });
        
        // 获得收获经验
        get().gainExperience('基础种植', experience);
        
        return harvestRecord;
      },

      // 收获所有成熟植物
      harvestAllMature: (fieldId: string) => {
        const state = get();
        const field = state.fields.find(f => f.id === fieldId);
        if (!field) return [];
        
        const harvestRecords: HarvestRecord[] = [];
        
        field.slots.forEach(slot => {
          if (slot.plantedCrop && slot.plantedCrop.growthStage === 'mature') {
            const record = get().harvestPlant(slot.plantedCrop.id);
            if (record) {
              harvestRecords.push(record);
            }
          }
        });
        
        return harvestRecords;
      },

      // 获得经验
      gainExperience: (skillName: string, amount: number) => {
        const state = get();
        const skillIndex = state.skills.findIndex(s => s.skillName === skillName);
        
        if (skillIndex === -1) return;
        
        const skill = state.skills[skillIndex];
        const newExperience = skill.experience + amount;
        
        let newLevel = skill.level;
        let newMaxExperience = skill.maxExperience;
        
        // 检查是否可以升级
        while (newExperience >= newMaxExperience) {
          newLevel++;
          newMaxExperience = experienceFormulas.skillLevelUp(newLevel);
        }
        
        const updatedSkill = {
          ...skill,
          level: newLevel,
          experience: newExperience,
          maxExperience: newMaxExperience,
          lastUpdated: Date.now()
        };
        
        const newSkills = [...state.skills];
        newSkills[skillIndex] = updatedSkill;
        
        // 同时更新游戏状态中的生活技能经验
        const gameStore = useGameStore.getState();
        gameStore.gainLifeSkillExperience('planting', amount);
        
        set({ skills: newSkills });
      },

      // 技能升级
      levelUpSkill: (skillId: string) => {
        const state = get();
        const skill = state.skills.find(s => s.id === skillId);
        
        if (!skill || skill.experience < skill.maxExperience) {
          return false;
        }
        
        get().gainExperience(skill.skillName, 0); // 触发升级检查
        
        // 同时升级游戏状态中的生活技能
        const gameStore = useGameStore.getState();
        gameStore.levelUpLifeSkill('planting');
        
        return true;
      },

      // 使用工具
      useTool: (toolId: string) => {
        const state = get();
        const toolIndex = state.tools.findIndex(t => t.id === toolId);
        
        if (toolIndex === -1) return false;
        
        const tool = state.tools[toolIndex];
        if (tool.durability <= 0) return false;
        
        const updatedTool = {
          ...tool,
          durability: Math.max(0, tool.durability - 1)
        };
        
        const newTools = [...state.tools];
        newTools[toolIndex] = updatedTool;
        
        set({ tools: newTools });
        return true;
      },

      // 修理工具
      repairTool: (toolId: string) => {
        const state = get();
        const toolIndex = state.tools.findIndex(t => t.id === toolId);
        
        if (toolIndex === -1) return false;
        
        const tool = state.tools[toolIndex];
        const updatedTool = {
          ...tool,
          durability: tool.maxDurability
        };
        
        const newTools = [...state.tools];
        newTools[toolIndex] = updatedTool;
        
        set({ tools: newTools });
        return true;
      },

      // 添加种子
      addSeeds: (seedTypeId: string, quantity: number) => {
        const state = get();
        const existingIndex = state.seedInventory.findIndex(s => s.seedTypeId === seedTypeId);
        
        if (existingIndex >= 0) {
          const newSeedInventory = [...state.seedInventory];
          newSeedInventory[existingIndex].quantity += quantity;
          set({ seedInventory: newSeedInventory });
        } else {
          set({
            seedInventory: [...state.seedInventory, { seedTypeId, quantity }]
          });
        }
      },

      // 移除种子
      removeSeeds: (seedTypeId: string, quantity: number) => {
        const state = get();
        const existingIndex = state.seedInventory.findIndex(s => s.seedTypeId === seedTypeId);
        
        if (existingIndex === -1 || state.seedInventory[existingIndex].quantity < quantity) {
          return false;
        }
        
        const newSeedInventory = [...state.seedInventory];
        newSeedInventory[existingIndex].quantity -= quantity;
        
        if (newSeedInventory[existingIndex].quantity === 0) {
          newSeedInventory.splice(existingIndex, 1);
        }
        
        set({ seedInventory: newSeedInventory });
        return true;
      },

      // 获取种子数量
      getSeedQuantity: (seedTypeId: string) => {
        const state = get();
        const seed = state.seedInventory.find(s => s.seedTypeId === seedTypeId);
        return seed ? seed.quantity : 0;
      },

      // 数据查询方法
      getField: (fieldId: string) => {
        return get().fields.find(f => f.id === fieldId);
      },

      getPlant: (plantId: string) => {
        const state = get();
        for (const field of state.fields) {
          for (const slot of field.slots) {
            if (slot.plantedCrop?.id === plantId) {
              return slot.plantedCrop;
            }
          }
        }
        return undefined;
      },

      getSeedType: (seedTypeId: string) => {
        return seedTypes.find(s => s.id === seedTypeId);
      },

      getTool: (toolId: string) => {
        return get().tools.find(t => t.id === toolId);
      },

      getSkill: (skillId: string) => {
        return get().skills.find(s => s.id === skillId);
      },

      // 更新植物生长状态
      updateGrowth: () => {
        const state = get();
        const now = Date.now();
        let hasUpdates = false;
        
        const newFields = state.fields.map(field => {
          const newSlots = field.slots.map(slot => {
            if (!slot.plantedCrop) return slot;
            
            const plant = slot.plantedCrop;
            const progress = (now - plant.plantedAt) / (plant.matureAt - plant.plantedAt);
            
            let newStage: PlantGrowthStage = plant.growthStage;
            
            if (progress >= 1.0 && plant.growthStage !== 'mature') {
              newStage = 'mature';
              hasUpdates = true;
            } else if (progress >= 0.8 && plant.growthStage !== 'flowering') {
              newStage = 'flowering';
              hasUpdates = true;
            } else if (progress >= 0.5 && plant.growthStage !== 'growing') {
              newStage = 'growing';
              hasUpdates = true;
            } else if (progress >= 0.2 && plant.growthStage !== 'sprout') {
              newStage = 'sprout';
              hasUpdates = true;
            }
            
            if (newStage !== plant.growthStage) {
              return {
                ...slot,
                status: newStage === 'mature' ? 'ready' as const : 'growing' as const,
                plantedCrop: {
                  ...plant,
                  growthStage: newStage
                }
              };
            }
            
            return slot;
          });
          
          return {
            ...field,
            slots: newSlots
          };
        });
        
        if (hasUpdates) {
          set({ fields: newFields, lastUpdateTime: now });
        }
      },

      // 检查成熟植物
      checkMaturePlants: () => {
        const state = get();
        const maturePlants: PlantedCrop[] = [];
        
        state.fields.forEach(field => {
          field.slots.forEach(slot => {
            if (slot.plantedCrop && slot.plantedCrop.growthStage === 'mature') {
              maturePlants.push(slot.plantedCrop);
            }
          });
        });
        
        return maturePlants;
      },

      // 获取统计信息
      getPlantingStats: () => {
        const state = get();
        
        const totalPlantsGrown = state.harvestRecords.length;
        const totalHarvests = state.harvestRecords.length;
        const totalExperience = state.skills.reduce((sum, skill) => sum + skill.experience, 0);
        const averageQuality = state.harvestRecords.length > 0 
          ? state.harvestRecords.reduce((sum, record) => sum + record.totalQuality, 0) / state.harvestRecords.length
          : 0;
        
        // 统计最喜欢的种子
        const seedCounts: { [key: string]: number } = {};
        state.harvestRecords.forEach(record => {
          const plant = state.getPlant(record.cropId);
          if (plant) {
            seedCounts[plant.seedTypeId] = (seedCounts[plant.seedTypeId] || 0) + 1;
          }
        });
        
        const favoriteSeeds = Object.entries(seedCounts)
          .map(([seedTypeId, count]) => ({ seedTypeId, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
        
        const skillLevels = state.skills.map(skill => ({
          skillName: skill.skillName,
          level: skill.level
        }));
        
        return {
          totalPlantsGrown,
          totalHarvests,
          totalExperience,
          averageQuality,
          favoriteSeeds,
          skillLevels
        };
      }
    }),
    {
      name: 'planting-store',
      version: 1
    }
  )
);

// 导出类型
export type { PlantingStore };