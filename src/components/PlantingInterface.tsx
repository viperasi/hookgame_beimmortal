// 种植系统界面组件
import React, { useState, useEffect } from 'react';
import { usePlantingStore } from '../store/plantingStore';
import { seedTypes } from '../data/plantingData';
import type { PlantingField, PlantedCrop, SeedType, PlantSlot, Position } from '../types/planting';
import {
  Sprout,
  Droplets,
  Zap,
  Bug,
  Scissors,
  Plus,
  Settings,
  TrendingUp,
  Package,
  Clock,
  Star,
  Leaf,
  Sun,
  Thermometer,
  Gauge
} from 'lucide-react';

const PlantingInterface: React.FC = () => {
  const {
    fields,
    seedInventory,
    tools,
    skills,
    currentFieldId,
    selectedSeedId,
    isPlanting,
    initializePlanting,
    selectField,
    selectSeed,
    plantSeed,
    waterPlant,
    fertilizePlant,
    weedPlant,
    pestControlPlant,
    harvestPlant,
    harvestAllMature,
    createField,
    upgradeField,
    adjustEnvironment,
    updateGrowth,
    checkMaturePlants,
    getPlantingStats
  } = usePlantingStore();

  const [activeTab, setActiveTab] = useState<'field' | 'seeds' | 'tools' | 'stats'>('field');
  const [selectedPlant, setSelectedPlant] = useState<string | null>(null);
  const [showFieldSettings, setShowFieldSettings] = useState(false);

  // 初始化种植系统
  useEffect(() => {
    initializePlanting();
  }, [initializePlanting]);

  // 定期更新植物生长状态
  useEffect(() => {
    const interval = setInterval(() => {
      updateGrowth();
    }, 5000); // 每5秒检查一次

    return () => clearInterval(interval);
  }, [updateGrowth]);

  const currentField = fields.find(f => f.id === currentFieldId);
  const selectedSeedType = seedTypes.find(s => s.id === selectedSeedId);
  const maturePlants = checkMaturePlants();
  const stats = getPlantingStats();

  // 获取植物生长阶段的显示信息
  const getGrowthStageInfo = (stage: string) => {
    switch (stage) {
      case 'seed': return { icon: '🌱', name: '种子', color: 'text-brown-600' };
      case 'sprout': return { icon: '🌿', name: '发芽', color: 'text-green-400' };
      case 'growing': return { icon: '🌱', name: '生长', color: 'text-green-500' };
      case 'flowering': return { icon: '🌸', name: '开花', color: 'text-pink-500' };
      case 'mature': return { icon: '🌾', name: '成熟', color: 'text-yellow-500' };
      default: return { icon: '❓', name: '未知', color: 'text-gray-500' };
    }
  };

  // 获取品质颜色
  const getQualityColor = (quality: number) => {
    if (quality >= 4.5) return 'text-purple-500';
    if (quality >= 3.5) return 'text-blue-500';
    if (quality >= 2.5) return 'text-green-500';
    if (quality >= 1.5) return 'text-yellow-500';
    return 'text-gray-500';
  };

  // 处理种植操作
  const handlePlant = (position: Position) => {
    if (!currentFieldId || !selectedSeedId) return;
    
    const success = plantSeed(currentFieldId, position, selectedSeedId);
    if (success) {
      // 种植成功的反馈
      console.log('种植成功!');
    }
  };

  // 处理护理操作
  const handleCare = (plantId: string, careType: 'water' | 'fertilize' | 'weed' | 'pest_control') => {
    let success = false;
    
    switch (careType) {
      case 'water':
        success = waterPlant(plantId);
        break;
      case 'fertilize':
        success = fertilizePlant(plantId);
        break;
      case 'weed':
        success = weedPlant(plantId);
        break;
      case 'pest_control':
        success = pestControlPlant(plantId);
        break;
    }
    
    if (success) {
      console.log(`${careType}操作成功!`);
    }
  };

  // 处理收获操作
  const handleHarvest = (plantId: string) => {
    const result = harvestPlant(plantId);
    if (result) {
      console.log('收获成功!', result);
      setSelectedPlant(null);
    }
  };

  // 渲染种植位
  const renderPlantSlot = (slot: PlantSlot) => {
    const plant = slot.plantedCrop;
    const isEmpty = slot.status === 'empty';
    const isSelected = plant?.id === selectedPlant;
    
    return (
      <div
        key={slot.id}
        className={`
          relative w-16 h-16 border-2 rounded-lg cursor-pointer transition-all duration-200
          ${isEmpty ? 'border-dashed border-gray-300 hover:border-green-400' : 'border-solid border-green-500'}
          ${isSelected ? 'ring-2 ring-blue-400' : ''}
          ${isEmpty && selectedSeedId ? 'hover:bg-green-50' : ''}
        `}
        onClick={() => {
          if (isEmpty && selectedSeedId) {
            handlePlant(slot.position);
          } else if (plant) {
            setSelectedPlant(isSelected ? null : plant.id);
          }
        }}
      >
        {plant ? (
          <>
            {/* 植物图标 */}
            <div className="absolute inset-0 flex items-center justify-center text-2xl">
              {getGrowthStageInfo(plant.growthStage).icon}
            </div>
            
            {/* 健康度指示器 */}
            <div className="absolute top-0 right-0 w-2 h-2 rounded-full" 
                 style={{ backgroundColor: plant.health > 80 ? '#10b981' : plant.health > 50 ? '#f59e0b' : '#ef4444' }} />
            
            {/* 成熟指示器 */}
            {plant.growthStage === 'mature' && (
              <div className="absolute bottom-0 right-0 text-yellow-400">
                <Star className="w-3 h-3" />
              </div>
            )}
            
            {/* 品质潜力指示器 */}
            <div className={`absolute bottom-0 left-0 text-xs ${getQualityColor(plant.qualityPotential)}`}>
              {plant.qualityPotential.toFixed(1)}
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400">
            {selectedSeedId ? <Plus className="w-6 h-6" /> : <div className="w-2 h-2 bg-gray-300 rounded-full" />}
          </div>
        )}
      </div>
    );
  };

  // 渲染灵田网格
  const renderFieldGrid = (field: PlantingField) => {
    const gridSize = Math.ceil(Math.sqrt(field.maxSlots));
    
    return (
      <div 
        className="grid gap-2 p-4 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {field.slots.map(slot => renderPlantSlot(slot))}
      </div>
    );
  };

  // 渲染植物详情面板
  const renderPlantDetails = () => {
    if (!selectedPlant) return null;
    
    const plant = currentField?.slots.find(s => s.plantedCrop?.id === selectedPlant)?.plantedCrop;
    if (!plant) return null;
    
    const seedType = seedTypes.find(s => s.id === plant.seedTypeId);
    const stageInfo = getGrowthStageInfo(plant.growthStage);
    
    return (
      <div className="bg-white rounded-lg border p-4 mt-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <span className="text-2xl">{stageInfo.icon}</span>
            {seedType?.name || '未知植物'}
          </h3>
          <button
            onClick={() => setSelectedPlant(null)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <div className="text-sm text-gray-600">生长阶段</div>
            <div className={`font-medium ${stageInfo.color}`}>{stageInfo.name}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">健康度</div>
            <div className="font-medium">{plant.health.toFixed(0)}%</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">品质潜力</div>
            <div className={`font-medium ${getQualityColor(plant.qualityPotential)}`}>
              {plant.qualityPotential.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">种植时间</div>
            <div className="font-medium">
              {new Date(plant.plantedAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        
        {/* 护理状态 */}
        <div className="mb-4">
          <div className="text-sm text-gray-600 mb-2">护理状态</div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1">
              <Droplets className="w-3 h-3 text-blue-500" />
              <span>水分: {plant.growthModifiers.waterLevel}%</span>
            </div>
            <div className="flex items-center gap-1">
              <Leaf className="w-3 h-3 text-green-500" />
              <span>肥力: {plant.growthModifiers.fertilizeLevel}%</span>
            </div>
            <div className="flex items-center gap-1">
              <Bug className="w-3 h-3 text-red-500" />
              <span>抗虫: {plant.growthModifiers.pestResistance}%</span>
            </div>
          </div>
        </div>
        
        {/* 操作按钮 */}
        <div className="flex gap-2">
          {plant.growthStage === 'mature' ? (
            <button
              onClick={() => handleHarvest(plant.id)}
              className="flex-1 bg-yellow-500 text-white px-3 py-2 rounded-lg hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2"
            >
              <Scissors className="w-4 h-4" />
              收获
            </button>
          ) : (
            <>
              <button
                onClick={() => handleCare(plant.id, 'water')}
                className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
              >
                <Droplets className="w-4 h-4" />
                浇水
              </button>
              <button
                onClick={() => handleCare(plant.id, 'fertilize')}
                className="flex-1 bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
              >
                <Leaf className="w-4 h-4" />
                施肥
              </button>
              <button
                onClick={() => handleCare(plant.id, 'weed')}
                className="flex-1 bg-orange-500 text-white px-3 py-2 rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <Scissors className="w-4 h-4" />
                除草
              </button>
              <button
                onClick={() => handleCare(plant.id, 'pest_control')}
                className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
              >
                <Bug className="w-4 h-4" />
                驱虫
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* 标题栏 */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Sprout className="w-8 h-8 text-green-600" />
          种植系统
        </h1>
        
        {/* 成熟植物提醒 */}
        {maturePlants.length > 0 && (
          <div className="bg-yellow-100 border border-yellow-300 rounded-lg px-4 py-2 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-600" />
            <span className="text-yellow-800">有 {maturePlants.length} 株植物可以收获</span>
            {currentFieldId && (
              <button
                onClick={() => harvestAllMature(currentFieldId)}
                className="ml-2 bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 transition-colors"
              >
                一键收获
              </button>
            )}
          </div>
        )}
      </div>

      {/* 标签页导航 */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        {[
          { id: 'field', label: '灵田管理', icon: Sprout },
          { id: 'seeds', label: '种子库存', icon: Package },
          { id: 'tools', label: '工具管理', icon: Settings },
          { id: 'stats', label: '统计信息', icon: TrendingUp }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-md transition-colors
                ${activeTab === tab.id 
                  ? 'bg-white text-green-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 灵田管理标签页 */}
      {activeTab === 'field' && (
        <div className="space-y-6">
          {/* 灵田选择和信息 */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">灵田管理</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowFieldSettings(!showFieldSettings)}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  设置
                </button>
                <button
                  onClick={() => {
                    const name = prompt('请输入新灵田名称:');
                    if (name) createField(name);
                  }}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  新建灵田
                </button>
              </div>
            </div>
            
            {/* 灵田选择 */}
            <div className="flex gap-2 mb-4">
              {fields.map(field => (
                <button
                  key={field.id}
                  onClick={() => selectField(field.id)}
                  className={`
                    px-4 py-2 rounded-lg border transition-colors
                    ${currentFieldId === field.id 
                      ? 'bg-green-500 text-white border-green-500' 
                      : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
                    }
                  `}
                >
                  {field.name} (Lv.{field.level})
                </button>
              ))}
            </div>
            
            {/* 当前灵田信息 */}
            {currentField && (
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <Droplets className="w-4 h-4" />
                    <span className="text-sm font-medium">湿度</span>
                  </div>
                  <div className="text-lg font-bold text-blue-700">{currentField.humidity}%</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-orange-600 mb-1">
                    <Thermometer className="w-4 h-4" />
                    <span className="text-sm font-medium">温度</span>
                  </div>
                  <div className="text-lg font-bold text-orange-700">{currentField.temperature}°C</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-purple-600 mb-1">
                    <Zap className="w-4 h-4" />
                    <span className="text-sm font-medium">灵气</span>
                  </div>
                  <div className="text-lg font-bold text-purple-700">{currentField.spiritualEnergy}</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-green-600 mb-1">
                    <Gauge className="w-4 h-4" />
                    <span className="text-sm font-medium">等级</span>
                  </div>
                  <div className="text-lg font-bold text-green-700">Lv.{currentField.level}</div>
                </div>
              </div>
            )}
            
            {/* 环境调节 */}
            {showFieldSettings && currentField && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="font-medium mb-3">环境调节</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">湿度调节</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => adjustEnvironment(currentField.id, 'humidity', -10)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                      >-10</button>
                      <button
                        onClick={() => adjustEnvironment(currentField.id, 'humidity', 10)}
                        className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600"
                      >+10</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">温度调节</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => adjustEnvironment(currentField.id, 'temperature', -5)}
                        className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600"
                      >-5°C</button>
                      <button
                        onClick={() => adjustEnvironment(currentField.id, 'temperature', 5)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                      >+5°C</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">灵气调节</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => adjustEnvironment(currentField.id, 'spiritualEnergy', -20)}
                        className="bg-gray-500 text-white px-2 py-1 rounded text-sm hover:bg-gray-600"
                      >-20</button>
                      <button
                        onClick={() => adjustEnvironment(currentField.id, 'spiritualEnergy', 20)}
                        className="bg-purple-500 text-white px-2 py-1 rounded text-sm hover:bg-purple-600"
                      >+20</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* 种子选择 */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold mb-4">选择种子</h3>
            <div className="grid grid-cols-6 gap-3">
              {seedInventory.map(seed => {
                const seedType = seedTypes.find(s => s.id === seed.seedTypeId);
                if (!seedType || seed.quantity <= 0) return null;
                
                return (
                  <button
                    key={seed.seedTypeId}
                    onClick={() => selectSeed(seed.seedTypeId)}
                    className={`
                      relative p-3 rounded-lg border-2 transition-all duration-200
                      ${selectedSeedId === seed.seedTypeId 
                        ? 'border-green-500 bg-green-50' 
                        : 'border-gray-200 hover:border-green-300'
                      }
                    `}
                  >
                    <div className="text-2xl mb-1">{seedType.icon}</div>
                    <div className="text-xs font-medium text-gray-700">{seedType.name}</div>
                    <div className="text-xs text-gray-500">×{seed.quantity}</div>
                    
                    {/* 稀有度指示器 */}
                    <div className={`absolute top-1 right-1 w-2 h-2 rounded-full ${
                      seedType.rarity === 'legendary' ? 'bg-purple-500' :
                      seedType.rarity === 'epic' ? 'bg-blue-500' :
                      seedType.rarity === 'rare' ? 'bg-green-500' :
                      seedType.rarity === 'uncommon' ? 'bg-yellow-500' :
                      'bg-gray-400'
                    }`} />
                  </button>
                );
              })}
            </div>
            
            {/* 选中种子信息 */}
            {selectedSeedType && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{selectedSeedType.icon}</span>
                  <div>
                    <div className="font-medium">{selectedSeedType.name}</div>
                    <div className="text-sm text-gray-600">{selectedSeedType.description}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">生长时间:</span>
                    <span className="ml-1 font-medium">{Math.floor(selectedSeedType.growthTime / 60)}分钟</span>
                  </div>
                  <div>
                    <span className="text-gray-600">稀有度:</span>
                    <span className={`ml-1 font-medium ${
                      selectedSeedType.rarity === 'legendary' ? 'text-purple-600' :
                      selectedSeedType.rarity === 'epic' ? 'text-blue-600' :
                      selectedSeedType.rarity === 'rare' ? 'text-green-600' :
                      selectedSeedType.rarity === 'uncommon' ? 'text-yellow-600' :
                      'text-gray-600'
                    }`}>
                      {selectedSeedType.rarity === 'legendary' ? '传说' :
                       selectedSeedType.rarity === 'epic' ? '史诗' :
                       selectedSeedType.rarity === 'rare' ? '稀有' :
                       selectedSeedType.rarity === 'uncommon' ? '优秀' : '普通'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">库存:</span>
                    <span className="ml-1 font-medium">
                      {seedInventory.find(s => s.seedTypeId === selectedSeedType.id)?.quantity || 0}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* 种植区域 */}
          {currentField && (
            <div className="bg-white rounded-lg border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">种植区域</h3>
                <div className="text-sm text-gray-600">
                  已种植: {currentField.slots.filter(s => s.status !== 'empty').length} / {currentField.maxSlots}
                </div>
              </div>
              
              {renderFieldGrid(currentField)}
              
              {/* 植物详情面板 */}
              {renderPlantDetails()}
            </div>
          )}
        </div>
      )}

      {/* 种子库存标签页 */}
      {activeTab === 'seeds' && (
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-4">种子库存</h2>
          <div className="grid grid-cols-4 gap-4">
            {seedInventory.map(seed => {
              const seedType = seedTypes.find(s => s.id === seed.seedTypeId);
              if (!seedType) return null;
              
              return (
                <div key={seed.seedTypeId} className="border rounded-lg p-4">
                  <div className="text-center mb-3">
                    <div className="text-3xl mb-2">{seedType.icon}</div>
                    <div className="font-medium">{seedType.name}</div>
                    <div className="text-sm text-gray-600">数量: {seed.quantity}</div>
                  </div>
                  
                  <div className="space-y-2 text-xs text-gray-600">
                    <div>生长时间: {Math.floor(seedType.growthTime / 60)}分钟</div>
                    <div>稀有度: {seedType.rarity}</div>
                    <div>产出:</div>
                    <ul className="ml-2">
                      {seedType.possibleProducts.map((product, index) => (
                        <li key={index}>• {product.itemId} ×{product.baseQuantity}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 工具管理标签页 */}
      {activeTab === 'tools' && (
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-4">工具管理</h2>
          <div className="grid grid-cols-3 gap-4">
            {tools.map(tool => (
              <div key={tool.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{tool.name}</div>
                  <div className="text-sm text-gray-600">{tool.type}</div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>耐久度:</span>
                    <span className={tool.durability > 20 ? 'text-green-600' : 'text-red-600'}>
                      {tool.durability}/{tool.maxDurability}
                    </span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        tool.durability > 20 ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${(tool.durability / tool.maxDurability) * 100}%` }}
                    />
                  </div>
                  
                  <div className="text-xs text-gray-600">
                    效果倍率: {tool.effectMultiplier}x
                  </div>
                  
                  {tool.durability === 0 && (
                    <button className="w-full bg-blue-500 text-white py-1 px-2 rounded text-sm hover:bg-blue-600 transition-colors">
                      修理工具
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 统计信息标签页 */}
      {activeTab === 'stats' && (
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-4">统计信息</h2>
          
          <div className="grid grid-cols-2 gap-6">
            {/* 基础统计 */}
            <div>
              <h3 className="font-medium mb-3">基础统计</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>总种植次数:</span>
                  <span className="font-medium">{stats.totalPlantsGrown}</span>
                </div>
                <div className="flex justify-between">
                  <span>总收获次数:</span>
                  <span className="font-medium">{stats.totalHarvests}</span>
                </div>
                <div className="flex justify-between">
                  <span>总经验值:</span>
                  <span className="font-medium">{stats.totalExperience}</span>
                </div>
                <div className="flex justify-between">
                  <span>平均品质:</span>
                  <span className={`font-medium ${getQualityColor(stats.averageQuality)}`}>
                    {stats.averageQuality.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            
            {/* 技能等级 */}
            <div>
              <h3 className="font-medium mb-3">技能等级</h3>
              <div className="space-y-2">
                {stats.skillLevels.map((skill, index) => (
                  <div key={index} className="flex justify-between">
                    <span>{skill.skillName}:</span>
                    <span className="font-medium">Lv.{skill.level}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* 喜爱的种子 */}
          {stats.favoriteSeeds.length > 0 && (
            <div className="mt-6">
              <h3 className="font-medium mb-3">最常种植的种子</h3>
              <div className="grid grid-cols-5 gap-3">
                {stats.favoriteSeeds.map((favorite, index) => {
                  const seedType = seedTypes.find(s => s.id === favorite.seedTypeId);
                  if (!seedType) return null;
                  
                  return (
                    <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl mb-1">{seedType.icon}</div>
                      <div className="text-sm font-medium">{seedType.name}</div>
                      <div className="text-xs text-gray-600">{favorite.count}次</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlantingInterface;