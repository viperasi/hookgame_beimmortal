// 炼器系统界面组件

import React, { useEffect, useState } from 'react';
import { useRefiningStore, useInitializeRefining } from '../stores/refiningStore';
import { ArtifactQuality, ArtifactType, MaterialRarity } from '../types/refining';
import { QUALITY_COLORS, RARITY_COLORS } from '../data/refiningData';
import {
  Flame,
  Hammer,
  BookOpen,
  Package,
  Star,
  Clock,
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  X,
  Plus,
  Minus,
  Play,
  Pause,
  RotateCcw,
  Settings,
  Info
} from 'lucide-react';

const RefiningInterface: React.FC = () => {
  useInitializeRefining();
  
  const {
    selectedTab,
    setSelectedTab,
    currentProcess,
    updateRefiningProgress,
    playerLevel,
    skillPoints,
    experience
  } = useRefiningStore();
  
  // 定时更新炼制进度
  useEffect(() => {
    if (currentProcess && currentProcess.status === 'in_progress') {
      const interval = setInterval(() => {
        updateRefiningProgress();
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [currentProcess, updateRefiningProgress]);
  
  const tabs = [
    { id: 'craft', name: '炼制', icon: Hammer },
    { id: 'research', name: '研究', icon: BookOpen },
    { id: 'furnace', name: '炼器炉', icon: Flame },
    { id: 'inventory', name: '库存', icon: Package }
  ] as const;
  
  return (
    <div className="w-full h-full bg-gradient-to-br from-amber-50 to-orange-100 p-6">
      {/* 标题栏 */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl text-white">
              <Flame className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">炼器系统</h1>
              <p className="text-gray-600">炼制强大的法器，提升修仙实力</p>
            </div>
          </div>
          
          {/* 玩家信息 */}
          <div className="flex items-center space-x-6 bg-white rounded-xl p-4 shadow-lg">
            <div className="text-center">
              <div className="text-sm text-gray-500">等级</div>
              <div className="text-xl font-bold text-amber-600">{playerLevel}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500">技能点</div>
              <div className="text-xl font-bold text-blue-600">{skillPoints}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500">经验</div>
              <div className="text-xl font-bold text-green-600">{experience}</div>
            </div>
          </div>
        </div>
        
        {/* 当前炼制进度 */}
        {currentProcess && (
          <div className="mt-4 bg-white rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-800">当前炼制</h3>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {Math.floor((currentProcess.duration - (Date.now() - currentProcess.startTime)) / 1000)}秒
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
              <div 
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-3 rounded-full transition-all duration-1000"
                style={{ width: `${currentProcess.progress * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>进度: {Math.floor(currentProcess.progress * 100)}%</span>
              <span>成功率: {Math.floor(currentProcess.successRate * 100)}%</span>
            </div>
          </div>
        )}
      </div>
      
      {/* 标签页导航 */}
      <div className="flex space-x-1 mb-6 bg-white rounded-xl p-1 shadow-lg">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
                selectedTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>
      
      {/* 内容区域 */}
      <div className="bg-white rounded-xl shadow-lg p-6 h-[calc(100%-280px)] overflow-auto">
        {selectedTab === 'craft' && <CraftTab />}
        {selectedTab === 'research' && <ResearchTab />}
        {selectedTab === 'furnace' && <FurnaceTab />}
        {selectedTab === 'inventory' && <InventoryTab />}
      </div>
    </div>
  );
};

// 炼制标签页
const CraftTab: React.FC = () => {
  const {
    getAvailableRecipes,
    currentRecipe,
    selectRecipe,
    currentFurnace,
    furnaces,
    selectFurnace,
    startRefining,
    canCraftRecipe,
    calculateSuccessRate,
    calculateCraftTime,
    materialInventory,
    materials
  } = useRefiningStore();
  
  const [selectedMaterials, setSelectedMaterials] = useState<Record<string, number>>({});
  const availableRecipes = getAvailableRecipes();
  const selectedRecipeData = availableRecipes.find(r => r.id === currentRecipe);
  const selectedFurnaceData = furnaces.find(f => f.id === currentFurnace);
  
  const handleStartCrafting = () => {
    if (!currentRecipe || !currentFurnace || !selectedRecipeData) return;
    
    const materialsArray = Object.entries(selectedMaterials)
      .filter(([_, quantity]) => quantity > 0)
      .map(([materialId, quantity]) => ({ materialId, quantity }));
    
    startRefining(currentRecipe, currentFurnace, materialsArray);
    setSelectedMaterials({});
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* 配方列表 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
          <BookOpen className="w-5 h-5" />
          <span>可用配方</span>
        </h3>
        
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {availableRecipes.map(recipe => (
            <div
              key={recipe.id}
              onClick={() => selectRecipe(recipe.id)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                currentRecipe === recipe.id
                  ? 'border-amber-500 bg-amber-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-800">{recipe.name}</h4>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                  Lv.{recipe.level}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{recipe.description}</p>
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{Math.floor(recipe.baseTime / 60)}分钟</span>
                </span>
                <span className="flex items-center space-x-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>{Math.floor(recipe.baseSuccessRate * 100)}%</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 配方详情和材料选择 */}
      <div className="space-y-4">
        {selectedRecipeData ? (
          <>
            <h3 className="text-lg font-semibold text-gray-800">{selectedRecipeData.name}</h3>
            
            {/* 所需材料 */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-700">所需材料</h4>
              {selectedRecipeData.materials.map(material => {
                const materialData = materials.find(m => m.id === material.materialId);
                const available = materialInventory[material.materialId] || 0;
                const selected = selectedMaterials[material.materialId] || material.quantity;
                
                return (
                  <div key={material.materialId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: materialData ? RARITY_COLORS[materialData.rarity] : '#6B7280' }}
                      />
                      <div>
                        <div className="font-medium text-sm">{materialData?.name}</div>
                        <div className="text-xs text-gray-500">
                          拥有: {available} / 需要: {material.quantity}
                          {material.optional && <span className="text-amber-600 ml-1">(可选)</span>}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedMaterials(prev => ({
                          ...prev,
                          [material.materialId]: Math.max(0, selected - 1)
                        }))}
                        className="p-1 rounded bg-gray-200 hover:bg-gray-300"
                        disabled={selected <= (material.optional ? 0 : material.quantity)}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm">{selected}</span>
                      <button
                        onClick={() => setSelectedMaterials(prev => ({
                          ...prev,
                          [material.materialId]: Math.min(available, selected + 1)
                        }))}
                        className="p-1 rounded bg-gray-200 hover:bg-gray-300"
                        disabled={selected >= available}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* 炼器炉选择 */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-700">选择炼器炉</h4>
              <div className="grid grid-cols-1 gap-2">
                {furnaces.filter(f => f.supportedTypes.includes(selectedRecipeData.type)).map(furnace => (
                  <div
                    key={furnace.id}
                    onClick={() => selectFurnace(furnace.id)}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      currentFurnace === furnace.id
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{furnace.name}</span>
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                        Lv.{furnace.level}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      成功率加成: +{Math.floor(furnace.successRateBonus * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>请选择一个配方开始炼制</p>
          </div>
        )}
      </div>
      
      {/* 炼制信息和操作 */}
      <div className="space-y-4">
        {selectedRecipeData && selectedFurnaceData && (
          <>
            <h3 className="text-lg font-semibold text-gray-800">炼制信息</h3>
            
            <div className="space-y-3">
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800">成功率</span>
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {Math.floor(calculateSuccessRate(selectedRecipeData.id, selectedFurnaceData.id) * 100)}%
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-blue-800">炼制时间</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {Math.floor(calculateCraftTime(selectedRecipeData.id, selectedFurnaceData.id) / 60)}分钟
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg border border-purple-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Star className="w-4 h-4 text-purple-600" />
                  <span className="font-medium text-purple-800">品质范围</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span 
                    className="px-2 py-1 rounded text-xs font-medium"
                    style={{ 
                      backgroundColor: QUALITY_COLORS[selectedRecipeData.qualityRange.min],
                      color: 'white'
                    }}
                  >
                    {ArtifactQuality[selectedRecipeData.qualityRange.min]}
                  </span>
                  <span className="text-gray-400">-</span>
                  <span 
                    className="px-2 py-1 rounded text-xs font-medium"
                    style={{ 
                      backgroundColor: QUALITY_COLORS[selectedRecipeData.qualityRange.max],
                      color: 'white'
                    }}
                  >
                    {ArtifactQuality[selectedRecipeData.qualityRange.max]}
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleStartCrafting}
              disabled={!canCraftRecipe(selectedRecipeData.id) || !currentFurnace}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-medium hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
            >
              <Play className="w-5 h-5" />
              <span>开始炼制</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// 研究标签页
const ResearchTab: React.FC = () => {
  const {
    getResearchableRecipes,
    researchRecipe,
    skillPoints,
    materialInventory,
    materials
  } = useRefiningStore();
  
  const researchableRecipes = getResearchableRecipes();
  
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <BookOpen className="w-6 h-6 text-amber-600" />
        <h3 className="text-xl font-semibold text-gray-800">配方研究</h3>
        <div className="ml-auto text-sm text-gray-600">
          可用技能点: <span className="font-bold text-blue-600">{skillPoints}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {researchableRecipes.map(recipe => {
          const canResearch = skillPoints >= recipe.researchCost.skillPoints &&
            recipe.researchCost.materials.every(material => 
              (materialInventory[material.materialId] || 0) >= material.quantity
            );
          
          return (
            <div key={recipe.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-800">{recipe.name}</h4>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                  Lv.{recipe.level}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">{recipe.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="text-sm">
                  <span className="text-gray-500">技能点消耗:</span>
                  <span className="ml-2 font-medium text-blue-600">{recipe.researchCost.skillPoints}</span>
                </div>
                
                {recipe.researchCost.materials.length > 0 && (
                  <div className="text-sm">
                    <span className="text-gray-500">材料需求:</span>
                    <div className="mt-1 space-y-1">
                      {recipe.researchCost.materials.map(material => {
                        const materialData = materials.find(m => m.id === material.materialId);
                        const available = materialInventory[material.materialId] || 0;
                        
                        return (
                          <div key={material.materialId} className="flex items-center justify-between text-xs">
                            <span>{materialData?.name}</span>
                            <span className={available >= material.quantity ? 'text-green-600' : 'text-red-600'}>
                              {available}/{material.quantity}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => researchRecipe(recipe.id)}
                disabled={!canResearch}
                className="w-full py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {canResearch ? '研究配方' : '条件不足'}
              </button>
            </div>
          );
        })}
      </div>
      
      {researchableRecipes.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">暂无可研究的配方</p>
          <p className="text-sm">完成更多炼制任务来解锁新配方</p>
        </div>
      )}
    </div>
  );
};

// 炼器炉标签页
const FurnaceTab: React.FC = () => {
  const {
    furnaces,
    currentFurnace,
    selectFurnace,
    upgradeFurnace,
    setFurnaceTemperature,
    materialInventory
  } = useRefiningStore();
  
  const selectedFurnace = furnaces.find(f => f.id === currentFurnace);
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 炼器炉列表 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
          <Flame className="w-5 h-5" />
          <span>炼器炉</span>
        </h3>
        
        <div className="space-y-3">
          {furnaces.map(furnace => (
            <div
              key={furnace.id}
              onClick={() => selectFurnace(furnace.id)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                currentFurnace === furnace.id
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-800">{furnace.name}</h4>
                <div className="flex items-center space-x-2">
                  <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                    Lv.{furnace.level}/{furnace.maxLevel}
                  </span>
                  {furnace.isActive && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  )}
                </div>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">{furnace.description}</p>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-500">最高温度:</span>
                  <span className="ml-1 font-medium">{furnace.maxTemperature}°C</span>
                </div>
                <div>
                  <span className="text-gray-500">成功率:</span>
                  <span className="ml-1 font-medium text-green-600">+{Math.floor(furnace.successRateBonus * 100)}%</span>
                </div>
                <div>
                  <span className="text-gray-500">品质:</span>
                  <span className="ml-1 font-medium text-purple-600">+{Math.floor(furnace.qualityBonus * 100)}%</span>
                </div>
                <div>
                  <span className="text-gray-500">速度:</span>
                  <span className="ml-1 font-medium text-blue-600">+{Math.floor(furnace.speedBonus * 100)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 炼器炉详情 */}
      <div className="space-y-4">
        {selectedFurnace ? (
          <>
            <h3 className="text-lg font-semibold text-gray-800">{selectedFurnace.name}</h3>
            
            {/* 温度控制 */}
            <div className="p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200">
              <div className="flex items-center space-x-2 mb-3">
                <Flame className="w-4 h-4 text-red-600" />
                <span className="font-medium text-red-800">温度控制</span>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">当前温度</span>
                  <span className="font-bold text-red-600">{selectedFurnace.currentTemperature}°C</span>
                </div>
                
                <input
                  type="range"
                  min="20"
                  max={selectedFurnace.maxTemperature}
                  value={selectedFurnace.currentTemperature}
                  onChange={(e) => setFurnaceTemperature(selectedFurnace.id, parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  disabled={selectedFurnace.isActive}
                />
                
                <div className="flex justify-between text-xs text-gray-500">
                  <span>20°C</span>
                  <span>{selectedFurnace.maxTemperature}°C</span>
                </div>
              </div>
            </div>
            
            {/* 特殊能力 */}
            {selectedFurnace.specialAbilities.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700">特殊能力</h4>
                {selectedFurnace.specialAbilities.map(ability => (
                  <div key={ability.id} className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center space-x-2 mb-1">
                      <Zap className="w-4 h-4 text-purple-600" />
                      <span className="font-medium text-purple-800">{ability.name}</span>
                    </div>
                    <p className="text-sm text-purple-600">{ability.description}</p>
                  </div>
                ))}
              </div>
            )}
            
            {/* 升级 */}
            {selectedFurnace.level < selectedFurnace.maxLevel && (
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700">升级需求</h4>
                <div className="space-y-2">
                  {selectedFurnace.upgradeRequirements.map((req, index) => {
                    const available = materialInventory[req.materialId] || 0;
                    return (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">{req.materialId}</span>
                        <span className={`text-sm ${available >= req.quantity ? 'text-green-600' : 'text-red-600'}`}>
                          {available}/{req.quantity}
                        </span>
                      </div>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => upgradeFurnace(selectedFurnace.id)}
                  className="w-full py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transition-all"
                >
                  升级炼器炉
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <Flame className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>请选择一个炼器炉查看详情</p>
          </div>
        )}
      </div>
    </div>
  );
};

// 库存标签页
const InventoryTab: React.FC = () => {
  const {
    artifacts,
    materialInventory,
    materials,
    removeArtifact,
    enhanceArtifact
  } = useRefiningStore();
  
  const [selectedTab, setSelectedTab] = useState<'artifacts' | 'materials'>('artifacts');
  
  return (
    <div className="space-y-6">
      {/* 子标签页 */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setSelectedTab('artifacts')}
          className={`px-4 py-2 rounded-md font-medium transition-all ${
            selectedTab === 'artifacts'
              ? 'bg-white text-gray-800 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          法器库存
        </button>
        <button
          onClick={() => setSelectedTab('materials')}
          className={`px-4 py-2 rounded-md font-medium transition-all ${
            selectedTab === 'materials'
              ? 'bg-white text-gray-800 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          材料库存
        </button>
      </div>
      
      {selectedTab === 'artifacts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {artifacts.map(artifact => (
            <div key={artifact.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h4 
                  className="font-medium"
                  style={{ color: QUALITY_COLORS[artifact.quality] }}
                >
                  {artifact.name}
                </h4>
                <span 
                  className="text-xs px-2 py-1 rounded-full text-white"
                  style={{ backgroundColor: QUALITY_COLORS[artifact.quality] }}
                >
                  {ArtifactQuality[artifact.quality]}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">{artifact.description}</p>
              
              <div className="space-y-2 mb-4">
                {artifact.attributes.map((attr, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{AttributeType[attr.type]}</span>
                    <span className="font-medium">
                      {attr.percentage ? `${attr.value}%` : attr.value}
                    </span>
                  </div>
                ))}
              </div>
              
              {artifact.enhancements.length > 0 && (
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">强化效果</div>
                  <div className="space-y-1">
                    {artifact.enhancements.map(enhancement => (
                      <div key={enhancement.id} className="flex items-center justify-between text-xs">
                        <span>{enhancement.name}</span>
                        <span className="text-purple-600">Lv.{enhancement.level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex space-x-2">
                <button
                  onClick={() => removeArtifact(artifact.id)}
                  className="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-all"
                >
                  销毁
                </button>
                <button
                  className="flex-1 py-2 bg-purple-500 text-white rounded-lg text-sm font-medium hover:bg-purple-600 transition-all"
                >
                  强化
                </button>
              </div>
            </div>
          ))}
          
          {artifacts.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">暂无法器</p>
              <p className="text-sm">开始炼制来获得你的第一件法器</p>
            </div>
          )}
        </div>
      )}
      
      {selectedTab === 'materials' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {materials.filter(material => (materialInventory[material.id] || 0) > 0).map(material => {
            const count = materialInventory[material.id] || 0;
            return (
              <div key={material.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-800">{material.name}</h4>
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: RARITY_COLORS[material.rarity] }}
                    />
                    <span className="text-lg font-bold text-blue-600">{count}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{material.description}</p>
                
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">品质</span>
                    <span>{material.quality}/10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">稀有度</span>
                    <span style={{ color: RARITY_COLORS[material.rarity] }}>
                      {MaterialRarity[material.rarity]}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">单价</span>
                    <span className="text-amber-600">{material.baseValue}金</span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {materials.filter(material => (materialInventory[material.id] || 0) > 0).length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">暂无材料</p>
              <p className="text-sm">通过采矿、锻造等方式获得材料</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RefiningInterface;