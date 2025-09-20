import React, { useState, useEffect } from 'react';
import { 
  Trees, 
  Axe, 
  Clock, 
  Star, 
  Zap, 
  Package, 
  Settings, 
  Play, 
  Pause, 
  X,
  ChevronRight,
  Leaf,
  Mountain,
  Crown
} from 'lucide-react';
import { useLoggingStore } from '../store/loggingStore';
import { forestAreas, trees, loggingTools, woodMaterials } from '../data/loggingData';
import { Tree, ForestArea, LoggingTool, LoggingAction } from '../types/logging';

const LoggingInterface: React.FC = () => {
  const {
    playerData,
    currentArea,
    activeActions,
    selectForestArea,
    startLogging,
    cancelLogging,
    equipTool,
    repairTool,
    getAvailableTrees,
    canAccessTree,
    calculateLoggingTime,
    calculateYield,
    calculateExperience
  } = useLoggingStore();

  const [selectedTab, setSelectedTab] = useState<'forest' | 'tools' | 'skills'>('forest');
  const [selectedTree, setSelectedTree] = useState<string | null>(null);
  const [showToolDetails, setShowToolDetails] = useState<string | null>(null);

  const currentAreaData = forestAreas.find(area => area.id === currentArea);
  const availableTrees = getAvailableTrees();
  const equippedTool = loggingTools.find(tool => tool.id === playerData.equippedTool);

  // 格式化时间显示
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}:${remainingSeconds.toString().padStart(2, '0')}` : `${remainingSeconds}s`;
  };

  // 获取稀有度颜色
  const getRarityColor = (rarity: number) => {
    switch (rarity) {
      case 1: return 'text-gray-600';
      case 2: return 'text-green-600';
      case 3: return 'text-blue-600';
      case 4: return 'text-purple-600';
      case 5: return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  // 获取树木类型图标
  const getTreeIcon = (type: string) => {
    switch (type) {
      case 'spiritual': return <Leaf className="w-4 h-4 text-blue-500" />;
      case 'legendary': return <Crown className="w-4 h-4 text-yellow-500" />;
      default: return <Trees className="w-4 h-4 text-green-500" />;
    }
  };

  // 森林区域选择组件
  const ForestAreaSelector = () => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-3 text-gray-800">选择森林区域</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {forestAreas.map(area => {
          const isUnlocked = playerData.unlockedAreas.includes(area.id);
          const isSelected = currentArea === area.id;
          
          return (
            <div
              key={area.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                isSelected 
                  ? 'border-green-500 bg-green-50' 
                  : isUnlocked 
                    ? 'border-gray-300 bg-white hover:border-green-300' 
                    : 'border-gray-200 bg-gray-100 cursor-not-allowed'
              }`}
              onClick={() => isUnlocked && selectForestArea(area.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className={`font-medium ${
                  isUnlocked ? 'text-gray-800' : 'text-gray-400'
                }`}>
                  {area.name}
                </h4>
                <Mountain className={`w-5 h-5 ${
                  isUnlocked ? 'text-green-600' : 'text-gray-400'
                }`} />
              </div>
              <p className={`text-sm mb-2 ${
                isUnlocked ? 'text-gray-600' : 'text-gray-400'
              }`}>
                {area.description}
              </p>
              <div className="flex items-center justify-between text-xs">
                <span className={`px-2 py-1 rounded ${
                  isUnlocked ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'
                }`}>
                  难度: {area.difficulty}
                </span>
                {!isUnlocked && (
                  <span className="text-gray-500">
                    需要等级 {area.unlockLevel}
                  </span>
                )}
              </div>
              {isUnlocked && (
                <div className="mt-2 text-xs text-gray-600">
                  环境: {area.environment.weather} | 加成: +{Math.round((area.environment.bonus - 1) * 100)}%
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // 树木列表组件
  const TreeList = () => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-3 text-gray-800">可伐木树木</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {availableTrees.map(tree => {
          const canAccess = canAccessTree(tree.id);
          const isLogging = activeActions.some(action => action.treeId === tree.id);
          const loggingTime = calculateLoggingTime(tree.id);
          const yield_ = calculateYield(tree.id);
          const experience = calculateExperience(tree.id);
          
          return (
            <div
              key={tree.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                canAccess 
                  ? 'border-gray-300 bg-white hover:border-green-300' 
                  : 'border-gray-200 bg-gray-100'
              } ${
                isLogging ? 'ring-2 ring-blue-300' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getTreeIcon(tree.type)}
                  <h4 className={`font-medium ${getRarityColor(tree.rarity)}`}>
                    {tree.name}
                  </h4>
                </div>
                <div className="flex items-center space-x-1">
                  {Array.from({ length: tree.rarity }).map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${getRarityColor(tree.rarity)}`} fill="currentColor" />
                  ))}
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>伐木时间:</span>
                  <span>{formatTime(loggingTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span>预期产量:</span>
                  <span>{yield_}</span>
                </div>
                <div className="flex justify-between">
                  <span>经验值:</span>
                  <span>{experience}</span>
                </div>
                <div className="flex justify-between">
                  <span>需要等级:</span>
                  <span className={playerData.level >= tree.requiredLevel ? 'text-green-600' : 'text-red-600'}>
                    {tree.requiredLevel}
                  </span>
                </div>
              </div>
              
              {/* 掉落物品预览 */}
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="text-xs text-gray-500 mb-1">可能掉落:</div>
                <div className="flex flex-wrap gap-1">
                  {tree.drops.map((drop, index) => {
                    const material = woodMaterials.find(m => m.id === drop.materialId);
                    return (
                      <span key={index} className="px-2 py-1 bg-gray-100 rounded text-xs">
                        {material?.name} ({Math.round(drop.probability * 100)}%)
                      </span>
                    );
                  })}
                </div>
              </div>
              
              {/* 操作按钮 */}
              <div className="mt-4">
                {isLogging ? (
                  <div className="space-y-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${(activeActions.find(a => a.treeId === tree.id)?.progress || 0) * 100}%` 
                        }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        const action = activeActions.find(a => a.treeId === tree.id);
                        if (action) cancelLogging(action.id);
                      }}
                      className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors flex items-center justify-center space-x-2"
                    >
                      <X className="w-4 h-4" />
                      <span>取消伐木</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startLogging(tree.id)}
                    disabled={!canAccess}
                    className={`w-full px-4 py-2 rounded transition-colors flex items-center justify-center space-x-2 ${
                      canAccess
                        ? 'bg-green-500 text-white hover:bg-green-600'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    <span>开始伐木</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // 工具管理组件
  const ToolManagement = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">工具管理</h3>
      
      {/* 当前装备的工具 */}
      {equippedTool && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-800 mb-2 flex items-center space-x-2">
            <Axe className="w-5 h-5" />
            <span>当前装备: {equippedTool.name}</span>
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">效率:</span>
              <span className="ml-2 font-medium">{equippedTool.efficiency}x</span>
            </div>
            <div>
              <span className="text-gray-600">等级:</span>
              <span className="ml-2 font-medium">{equippedTool.level}</span>
            </div>
            <div className="col-span-2">
              <div className="flex justify-between items-center mb-1">
                <span className="text-gray-600">耐久度:</span>
                <span className="text-sm">
                  {equippedTool.durability}/{equippedTool.maxDurability}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all ${
                    equippedTool.durability / equippedTool.maxDurability > 0.5 
                      ? 'bg-green-500' 
                      : equippedTool.durability / equippedTool.maxDurability > 0.2 
                        ? 'bg-yellow-500' 
                        : 'bg-red-500'
                  }`}
                  style={{ 
                    width: `${(equippedTool.durability / equippedTool.maxDurability) * 100}%` 
                  }}
                />
              </div>
            </div>
          </div>
          
          {equippedTool.durability < equippedTool.maxDurability && (
            <button
              onClick={() => repairTool(equippedTool.id)}
              className="mt-3 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors flex items-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>修理工具 (费用: {equippedTool.repairCost} 金币)</span>
            </button>
          )}
        </div>
      )}
      
      {/* 所有工具列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loggingTools
          .filter(tool => playerData.ownedTools.includes(tool.id))
          .map(tool => {
            const isEquipped = tool.id === playerData.equippedTool;
            
            return (
              <div
                key={tool.id}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isEquipped 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 bg-white hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-800">{tool.name}</h4>
                  <Axe className={`w-5 h-5 ${
                    isEquipped ? 'text-blue-600' : 'text-gray-600'
                  }`} />
                </div>
                
                <div className="space-y-1 text-sm text-gray-600 mb-3">
                  <div className="flex justify-between">
                    <span>效率:</span>
                    <span>{tool.efficiency}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span>等级:</span>
                    <span>{tool.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>耐久:</span>
                    <span>{tool.durability}/{tool.maxDurability}</span>
                  </div>
                </div>
                
                {!isEquipped && (
                  <button
                    onClick={() => equipTool(tool.id)}
                    className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                  >
                    装备
                  </button>
                )}
              </div>
            );
          })
        }
      </div>
    </div>
  );

  // 技能面板组件
  const SkillPanel = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-800">伐木技能</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {playerData.skills.map(skill => {
          const isUnlocked = skill.level > 0 || playerData.level >= skill.unlockLevel;
          const canUpgrade = playerData.skillPoints > 0 && isUnlocked;
          
          return (
            <div
              key={skill.id}
              className={`p-4 rounded-lg border-2 ${
                isUnlocked 
                  ? 'border-gray-300 bg-white' 
                  : 'border-gray-200 bg-gray-100'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className={`font-medium ${
                  isUnlocked ? 'text-gray-800' : 'text-gray-400'
                }`}>
                  {skill.name}
                </h4>
                <div className="flex items-center space-x-1">
                  <Zap className={`w-4 h-4 ${
                    isUnlocked ? 'text-yellow-500' : 'text-gray-400'
                  }`} />
                  <span className={`text-sm font-medium ${
                    isUnlocked ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    Lv.{skill.level}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className={`${
                  isUnlocked ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  类型: {skill.category === 'efficiency' ? '效率' : 
                        skill.category === 'tool_mastery' ? '工具精通' : '资源加成'}
                </div>
                
                {skill.effects.map((effect, index) => (
                  <div key={index} className={`text-xs ${
                    isUnlocked ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    {effect.type === 'logging_speed' && `伐木速度 +${Math.round((effect.value - 1) * 100)}%`}
                    {effect.type === 'yield_bonus' && `产量加成 +${Math.round(effect.value * 100)}%`}
                    {effect.type === 'tool_efficiency' && `工具效率 +${Math.round((effect.value - 1) * 100)}%`}
                    {effect.type === 'durability_save' && `耐久节省 +${Math.round(effect.value * 100)}%`}
                    {effect.type === 'rare_drop_chance' && `稀有掉落 +${Math.round(effect.value * 100)}%`}
                  </div>
                ))}
                
                {!isUnlocked && (
                  <div className="text-xs text-gray-500">
                    需要等级 {skill.unlockLevel}
                  </div>
                )}
              </div>
              
              {canUpgrade && (
                <button
                  className="mt-3 w-full px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
                >
                  升级技能 (消耗 1 技能点)
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      {/* 头部信息 */}
      <div className="mb-6 bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
            <Trees className="w-8 h-8 text-green-600" />
            <span>伐木系统</span>
          </h1>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>等级 {playerData.level}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-purple-500" />
              <span>技能点 {playerData.skillPoints}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Package className="w-4 h-4 text-blue-500" />
              <span>经验 {playerData.experience}</span>
            </div>
          </div>
        </div>
        
        {/* 当前区域信息 */}
        {currentAreaData && (
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>当前区域: <strong>{currentAreaData.name}</strong></span>
            <span>环境: {currentAreaData.environment.weather}</span>
            <span>加成: +{Math.round((currentAreaData.environment.bonus - 1) * 100)}%</span>
          </div>
        )}
      </div>

      {/* 标签页导航 */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-sm">
          {[
            { id: 'forest', label: '森林伐木', icon: Trees },
            { id: 'tools', label: '工具管理', icon: Axe },
            { id: 'skills', label: '技能升级', icon: Zap }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  selectedTab === tab.id
                    ? 'bg-green-500 text-white'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        {selectedTab === 'forest' && (
          <div>
            <ForestAreaSelector />
            <TreeList />
          </div>
        )}
        {selectedTab === 'tools' && <ToolManagement />}
        {selectedTab === 'skills' && <SkillPanel />}
      </div>

      {/* 活动状态栏 */}
      {activeActions.length > 0 && (
        <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-sm">
          <h4 className="font-medium text-gray-800 mb-2 flex items-center space-x-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <span>进行中的伐木</span>
          </h4>
          <div className="space-y-2">
            {activeActions.map(action => {
              const tree = trees.find(t => t.id === action.treeId);
              return (
                <div key={action.id} className="text-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span>{tree?.name}</span>
                    <span>{Math.round(action.progress * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div 
                      className="bg-blue-600 h-1 rounded-full transition-all"
                      style={{ width: `${action.progress * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoggingInterface;