import React, { useState, useEffect } from 'react';
import { useFishingStore } from '../../store/fishingStore';
import { FishingInterfaceProps } from '../../types/fishing';
import { getCurrentTimeOfDay } from '../../data/fishingData';
import { 
  Fish, 
  Waves, 
  Clock, 
  Star, 
  Package, 
  Settings, 
  Play, 
  Pause,
  Trophy,
  Target,
  Zap
} from 'lucide-react';

const FishingInterface: React.FC<FishingInterfaceProps> = ({ className = '' }) => {
  const {
    currentSpot,
    selectedEquipment,
    isFishing,
    fishingProgress,
    fishingSpots,
    fishTypes,
    skills,
    fishInventory,
    fishCollection,
    selectSpot,
    selectEquipment,
    startFishing,
    completeFishing,
    calculateSuccessRate,
    calculateRareFishChance,
    getAvailableSpots,
    getEquipmentByType,
    initializeFishing,
    sellFish
  } = useFishingStore();

  const [activeTab, setActiveTab] = useState<'spots' | 'equipment' | 'skills' | 'inventory'>('spots');
  const [selectedFishDetails, setSelectedFishDetails] = useState<string | null>(null);

  useEffect(() => {
    initializeFishing();
  }, [initializeFishing]);

  const currentSpotData = fishingSpots.find(spot => spot.id === currentSpot);
  const timeOfDay = getCurrentTimeOfDay();
  const successRate = calculateSuccessRate();
  const rareFishChance = calculateRareFishChance();

  const handleStartFishing = () => {
    if (!currentSpot || !selectedEquipment.rod || !selectedEquipment.bait) {
      alert('请选择钓点、鱼竿和鱼饵后再开始钓鱼！');
      return;
    }
    startFishing();
  };

  const renderSpotSelection = () => {
    const availableSpots = getAvailableSpots();
    
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-blue-800 flex items-center gap-2">
          <Waves className="w-5 h-5" />
          选择钓点
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableSpots.map(spot => {
            const timeBonus = spot.timeBonus[timeOfDay];
            const isSelected = currentSpot === spot.id;
            
            return (
              <div
                key={spot.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-300 bg-white'
                }`}
                onClick={() => selectSpot(spot.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-800">{spot.name}</h4>
                  <div className="flex items-center gap-1">
                    {[...Array(spot.difficulty)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{spot.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">环境加成:</span>
                    <span className="font-medium">+{((spot.environment.bonus - 1) * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">当前时段加成:</span>
                    <span className={`font-medium ${
                      timeBonus > 1 ? 'text-green-600' : timeBonus < 1 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {timeBonus > 1 ? '+' : ''}{((timeBonus - 1) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {spot.fishTypes.slice(0, 3).map(fishId => {
                      const fish = fishTypes.find(f => f.id === fishId);
                      return fish ? (
                        <span key={fishId} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          {fish.name}
                        </span>
                      ) : null;
                    })}
                    {spot.fishTypes.length > 3 && (
                      <span className="text-xs text-gray-500">+{spot.fishTypes.length - 3}种</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEquipmentSelection = () => {
    const equipmentTypes = ['rod', 'reel', 'line', 'bait', 'hook'];
    const typeNames = {
      rod: '鱼竿',
      reel: '鱼轮', 
      line: '鱼线',
      bait: '鱼饵',
      hook: '鱼钩'
    };

    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-blue-800 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          装备选择
        </h3>
        {equipmentTypes.map(type => {
          const typeEquipment = getEquipmentByType(type);
          const selectedId = selectedEquipment[type as keyof typeof selectedEquipment];
          
          return (
            <div key={type} className="space-y-3">
              <h4 className="font-medium text-gray-700">{typeNames[type as keyof typeof typeNames]}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {typeEquipment.map(item => {
                  const isSelected = selectedId === item.id;
                  const durabilityPercent = (item.durability / item.maxDurability) * 100;
                  
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-blue-300 bg-white'
                      }`}
                      onClick={() => selectEquipment(type, item.id)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-medium text-sm">{item.name}</h5>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">Lv.{item.level}</span>
                      </div>
                      <div className="space-y-1 text-xs text-gray-600">
                        <div className="flex justify-between">
                          <span>效率:</span>
                          <span>{item.efficiency.toFixed(1)}x</span>
                        </div>
                        <div className="flex justify-between">
                          <span>成功率:</span>
                          <span>+{item.successRateBonus}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>稀有鱼:</span>
                          <span>+{item.rareFishBonus}%</span>
                        </div>
                        <div className="mt-2">
                          <div className="flex justify-between text-xs mb-1">
                            <span>耐久度:</span>
                            <span>{item.durability}/{item.maxDurability}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className={`h-1.5 rounded-full ${
                                durabilityPercent > 50 ? 'bg-green-500' : 
                                durabilityPercent > 20 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${durabilityPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderSkills = () => {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-blue-800 flex items-center gap-2">
          <Zap className="w-5 h-5" />
          钓鱼技能
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map(skill => {
            const expPercent = skill.maxExperience > 0 ? (skill.experience / skill.maxExperience) * 100 : 0;
            
            return (
              <div key={skill.id} className="p-4 bg-white rounded-lg border border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-800">{skill.name}</h4>
                  <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    Lv.{skill.level}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{skill.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>经验值:</span>
                    <span>{skill.experience}/{skill.maxExperience}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 bg-blue-500 rounded-full transition-all"
                      style={{ width: `${expPercent}%` }}
                    />
                  </div>
                  <div className="space-y-1">
                    {skill.effects.map((effect, index) => (
                      <div key={index} className="flex justify-between text-xs">
                        <span className="text-gray-500">
                          {effect.type === 'success_rate' ? '成功率' :
                           effect.type === 'rare_fish_chance' ? '稀有鱼几率' :
                           effect.type === 'experience_bonus' ? '经验加成' :
                           effect.type === 'size_bonus' ? '大小加成' : effect.type}:
                        </span>
                        <span className="text-green-600 font-medium">
                          +{effect.value * skill.level}{effect.type.includes('rate') || effect.type.includes('chance') || effect.type.includes('bonus') ? '%' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderInventory = () => {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-blue-800 flex items-center gap-2">
          <Package className="w-5 h-5" />
          鱼类库存
        </h3>
        {fishInventory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Fish className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>还没有钓到任何鱼类</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fishInventory.map(item => {
              const fish = fishTypes.find(f => f.id === item.fishId);
              if (!fish) return null;
              
              return (
                <div 
                  key={item.id} 
                  className="p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer transition-all"
                  onClick={() => setSelectedFishDetails(selectedFishDetails === item.id ? null : item.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-800">{fish.name}</h4>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        fish.type === 'legendary' ? 'bg-purple-100 text-purple-700' :
                        fish.type === 'epic' ? 'bg-orange-100 text-orange-700' :
                        fish.type === 'rare' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {fish.type === 'legendary' ? '传说' :
                         fish.type === 'epic' ? '史诗' :
                         fish.type === 'rare' ? '稀有' : '普通'}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const result = sellFish(item.fishId, 1);
                          if (result.success) {
                            console.log(result.message);
                          } else {
                            console.error(result.message);
                          }
                        }}
                        className="px-2 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-xs rounded transition-colors"
                        disabled={item.quantity === 0}
                      >
                        出售
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>数量:</span>
                      <span className="font-medium">{item.quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>平均大小:</span>
                      <span>{item.averageSize.toFixed(1)}cm</span>
                    </div>
                    <div className="flex justify-between">
                      <span>平均品质:</span>
                      <span>{item.averageQuality.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>市场价值:</span>
                      <span className="text-yellow-600 font-medium">{fish.marketValue * item.quantity}金币</span>
                    </div>
                  </div>
                  {selectedFishDetails === item.id && (
                    <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                      <p className="text-xs text-gray-600">{fish.description}</p>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between">
                          <span>蛋白质:</span>
                          <span>{fish.nutritionValue.protein}g</span>
                        </div>
                        <div className="flex justify-between">
                          <span>脂肪:</span>
                          <span>{fish.nutritionValue.fat}g</span>
                        </div>
                        <div className="flex justify-between">
                          <span>维生素:</span>
                          <span>{fish.nutritionValue.vitamins.join(', ')}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`max-w-7xl mx-auto p-6 bg-gradient-to-br from-blue-50 to-cyan-50 min-h-screen ${className}`}>
      {/* 头部信息 */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-blue-900 mb-4 flex items-center gap-3">
          <Fish className="w-8 h-8" />
          钓鱼系统
        </h1>
        
        {/* 当前状态 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">当前时段</span>
            </div>
            <p className="text-lg font-semibold text-blue-800">
              {timeOfDay === 'morning' ? '清晨' :
               timeOfDay === 'afternoon' ? '下午' :
               timeOfDay === 'evening' ? '傍晚' : '夜晚'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700">成功率</span>
            </div>
            <p className="text-lg font-semibold text-green-800">{successRate.toFixed(1)}%</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">稀有鱼几率</span>
            </div>
            <p className="text-lg font-semibold text-purple-800">{rareFishChance.toFixed(1)}%</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-gray-700">收集数量</span>
            </div>
            <p className="text-lg font-semibold text-yellow-800">{fishCollection.length}</p>
          </div>
        </div>
        
        {/* 钓鱼操作区 */}
        {currentSpotData && (
          <div className="bg-white p-6 rounded-lg border border-gray-200 mb-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{currentSpotData.name}</h3>
                <p className="text-sm text-gray-600">{currentSpotData.description}</p>
              </div>
              <button
                onClick={isFishing ? completeFishing : handleStartFishing}
                disabled={!selectedEquipment.rod || !selectedEquipment.bait}
                className={`px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-all ${
                  isFishing 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : (!selectedEquipment.rod || !selectedEquipment.bait)
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {isFishing ? (
                  <>
                    <Pause className="w-4 h-4" />
                    停止钓鱼
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    开始钓鱼
                  </>
                )}
              </button>
            </div>
            
            {isFishing && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>钓鱼进度</span>
                  <span>{fishingProgress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="h-3 bg-blue-500 rounded-full transition-all duration-1000"
                    style={{ width: `${fishingProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* 标签页导航 */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-white p-1 rounded-lg border border-gray-200">
          {[
            { key: 'spots', label: '钓点', icon: Waves },
            { key: 'equipment', label: '装备', icon: Settings },
            { key: 'skills', label: '技能', icon: Zap },
            { key: 'inventory', label: '库存', icon: Package }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as 'spots' | 'equipment' | 'skills' | 'inventory')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
                activeTab === key
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>
      
      {/* 标签页内容 */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {activeTab === 'spots' && renderSpotSelection()}
        {activeTab === 'equipment' && renderEquipmentSelection()}
        {activeTab === 'skills' && renderSkills()}
        {activeTab === 'inventory' && renderInventory()}
      </div>
    </div>
  );
};

export default FishingInterface;