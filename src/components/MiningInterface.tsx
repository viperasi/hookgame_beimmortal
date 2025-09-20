// 采矿系统界面组件
import React, { useState, useEffect } from 'react';
import { useMiningStore } from '../store/miningStore';
import { Pickaxe, Mountain, Settings } from 'lucide-react';

interface TabType {
  id: string;
  name: string;
  icon: React.ReactNode;
}

const MiningInterface: React.FC = () => {
  const miningStore = useMiningStore();
  const [activeTab, setActiveTab] = useState('mining');
  const [notification, setNotification] = useState<string | null>(null);
  const [selectedVein, setSelectedVein] = useState<string | null>(null);

  // 定期更新采矿进度
  useEffect(() => {
    const interval = setInterval(() => {
      if (miningStore.state.isActive) {
        miningStore.updateProgress();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [miningStore.state.isActive]);

  // 初始化采矿系统
  useEffect(() => {
    if (miningStore.state.level === 0) {
      miningStore.initializeMining();
    }
  }, []);

  const tabs: TabType[] = [
    { id: 'mining', name: '采矿', icon: <Pickaxe className="w-4 h-4" /> },
    { id: 'veins', name: '矿脉', icon: <Mountain className="w-4 h-4" /> },
    { id: 'tools', name: '工具', icon: <Settings className="w-4 h-4" /> },
    { id: 'skills', name: '技能', icon: <Star className="w-4 h-4" /> }
  ];

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleStartMining = () => {
    if (!selectedVein) {
      showNotification('请先选择一个矿脉！');
      return;
    }

    if (!miningStore.selectVein(selectedVein)) {
      showNotification('无法选择该矿脉！');
      return;
    }

    if (miningStore.startMining()) {
      showNotification('开始采矿！');
    } else {
      showNotification('无法开始采矿，请检查工具和条件！');
    }
  };

  const handleStopMining = () => {
    miningStore.stopMining();
    showNotification('停止采矿！');
  };

  const handleCollectResult = () => {
    const result = miningStore.collectResult();
    if (result) {
      const mineralNames = result.minerals.map(m => {
        const mineral = miningStore.getVeinById(selectedVein || '')?.minerals.find(vm => vm.mineralId === m.id);
        return `${m.quantity}x ${m.id}`;
      }).join(', ');
      showNotification(`获得: ${mineralNames}, 经验: ${result.experience}`);
    }
  };

  const handleExploreVein = (veinId: string) => {
    if (miningStore.exploreVein(veinId)) {
      showNotification('发现新矿脉！');
    } else {
      showNotification('探索失败！');
    }
  };

  const handleEquipTool = (toolId: string) => {
    if (miningStore.equipTool(toolId)) {
      showNotification('装备工具成功！');
    } else {
      showNotification('无法装备该工具！');
    }
  };

  const handleLearnSkill = (skillId: string) => {
    if (miningStore.learnSkill(skillId)) {
      showNotification('学习技能成功！');
    } else {
      showNotification('无法学习该技能！');
    }
  };

  const formatTime = (ms: number): string => {
    const seconds = Math.ceil(ms / 1000);
    return `${seconds}秒`;
  };

  const getProgressPercentage = (): number => {
    return (miningStore.state.progress?.progress || 0) * 100;
  };

  const getRemainingTime = (): number => {
    if (!miningStore.state.progress) return 0;
    const elapsed = Date.now() - miningStore.state.progress.startTime;
    return Math.max(0, miningStore.state.progress.duration - elapsed);
  };

  const renderMiningTab = () => {
    const availableVeins = miningStore.getAvailableVeins();
    const equippedTool = miningStore.getEquippedTool();
    const currentVein = selectedVein ? miningStore.getVeinById(selectedVein) : null;

    return (
      <div className="space-y-6">
        {/* 采矿状态 */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Pickaxe className="w-5 h-5" />
            采矿状态
          </h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{miningStore.state.level}</div>
              <div className="text-sm text-gray-400">等级</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{miningStore.state.skillPoints}</div>
              <div className="text-sm text-gray-400">技能点</div>
            </div>
          </div>

          {/* 经验条 */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>经验</span>
              <span>{miningStore.state.experience} / {miningStore.getRequiredExperience(miningStore.state.level + 1)}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${(miningStore.state.experience / miningStore.getRequiredExperience(miningStore.state.level + 1)) * 100}%` 
                }}
              />
            </div>
          </div>

          {/* 当前工具 */}
          <div className="mb-4">
            <div className="text-sm text-gray-400 mb-2">当前工具</div>
            {equippedTool ? (
              <div className="flex items-center gap-2 p-2 bg-gray-700 rounded">
                <span className="text-lg">{equippedTool.icon}</span>
                <div>
                  <div className="text-white font-medium">{equippedTool.name}</div>
                  <div className="text-xs text-gray-400">
                    耐久: {equippedTool.durability}/{equippedTool.maxDurability}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-red-400">未装备工具</div>
            )}
          </div>
        </div>

        {/* 矿脉选择 */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">选择矿脉</h3>
          <div className="grid grid-cols-1 gap-2">
            {availableVeins.map(vein => (
              <button
                key={vein.id}
                onClick={() => setSelectedVein(vein.id)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedVein === vein.id
                    ? 'border-blue-500 bg-blue-500/20'
                    : 'border-gray-600 bg-gray-700 hover:border-gray-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{vein.icon}</span>
                    <div className="text-left">
                      <div className="text-white font-medium">{vein.name}</div>
                      <div className="text-xs text-gray-400">{vein.description}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-blue-400">Lv.{vein.level}</div>
                    <div className="text-xs text-gray-400">
                      {formatTime(miningStore.calculateMiningTime(vein.id))}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 采矿控制 */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">采矿控制</h3>
          
          {currentVein && (
            <div className="mb-4 p-3 bg-gray-700 rounded">
              <div className="text-white font-medium mb-2">{currentVein.name}</div>
              <div className="text-sm text-gray-400 mb-2">{currentVein.description}</div>
              <div className="text-xs text-blue-400">
                预计时间: {formatTime(miningStore.calculateMiningTime(currentVein.id))}
              </div>
            </div>
          )}

          {/* 进度条 */}
          {miningStore.state.isActive && miningStore.state.progress && (
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>采矿进度</span>
                <span>{Math.round(getProgressPercentage())}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-green-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${getProgressPercentage()}%` }}
                />
              </div>
              <div className="text-xs text-gray-400 mt-1">
                剩余时间: {formatTime(getRemainingTime())}
              </div>
            </div>
          )}

          {/* 控制按钮 */}
          <div className="flex gap-2">
            {!miningStore.state.isActive ? (
              <button
                onClick={handleStartMining}
                disabled={!selectedVein || !equippedTool}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                开始采矿
              </button>
            ) : (
              <button
                onClick={handleStopMining}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                停止采矿
              </button>
            )}
            
            {miningStore.state.progress?.progress === 1 && (
              <button
                onClick={handleCollectResult}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                收集结果
              </button>
            )}
          </div>

          {/* 设置 */}
          <div className="mt-4 pt-4 border-t border-gray-700">
            <label className="flex items-center gap-2 text-white">
              <input
                type="checkbox"
                checked={miningStore.state.autoCollect}
                onChange={miningStore.toggleAutoCollect}
                className="rounded"
              />
              自动收集
            </label>
          </div>
        </div>
      </div>
    );
  };

  const renderVeinsTab = () => {
    const availableVeins = miningStore.getAvailableVeins();
    const allVeins = miningStore.getAvailableVeins(); // 简化，实际应该获取所有矿脉

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Mountain className="w-5 h-5" />
          矿脉探索
        </h3>

        {availableVeins.map(vein => {
          const isDiscovered = miningStore.state.discoveredVeins.includes(vein.id);
          const canExplore = miningStore.canExplore(vein.id);

          return (
            <div key={vein.id} className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{vein.icon}</span>
                  <div>
                    <div className="text-white font-medium">{vein.name}</div>
                    <div className="text-sm text-gray-400">{vein.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-blue-400">Lv.{vein.level}</div>
                  <div className="text-xs text-gray-400">难度: {vein.difficulty}/10</div>
                </div>
              </div>

              {/* 矿物产出 */}
              <div className="mb-3">
                <div className="text-sm text-gray-400 mb-2">可产出矿物:</div>
                <div className="flex flex-wrap gap-1">
                  {vein.minerals.map(mineral => {
                    const mineralData = miningStore.getVeinById(vein.id);
                    return (
                      <span
                        key={mineral.mineralId}
                        className="px-2 py-1 bg-gray-700 rounded text-xs text-white"
                      >
                        {mineral.mineralId} ({Math.round(mineral.probability * 100)}%)
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* 状态和操作 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isDiscovered ? (
                    <span className="px-2 py-1 bg-green-600 rounded text-xs text-white">
                      已发现
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-gray-600 rounded text-xs text-white">
                      未发现
                    </span>
                  )}
                  <span className="text-xs text-gray-400">
                    探索消耗: {vein.explorationCost} 体力
                  </span>
                </div>
                
                {canExplore && (
                  <button
                    onClick={() => handleExploreVein(vein.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded text-sm transition-colors"
                  >
                    探索
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderToolsTab = () => {
    const tools = miningStore.state.tools;
    const equippedTool = miningStore.getEquippedTool();

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          工具管理
        </h3>

        {tools.map(tool => {
          const isEquipped = equippedTool?.id === tool.id;
          const durabilityPercentage = (tool.durability / tool.maxDurability) * 100;

          return (
            <div key={tool.id} className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{tool.icon}</span>
                  <div>
                    <div className="text-white font-medium">{tool.name}</div>
                    <div className="text-sm text-gray-400">{tool.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-blue-400">Lv.{tool.level}</div>
                  <div className="text-xs text-gray-400">效率: {tool.efficiency}x</div>
                </div>
              </div>

              {/* 耐久度条 */}
              <div className="mb-3">
                <div className="flex justify-between text-sm text-gray-400 mb-1">
                  <span>耐久度</span>
                  <span>{tool.durability}/{tool.maxDurability}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      durabilityPercentage > 50 ? 'bg-green-500' :
                      durabilityPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${durabilityPercentage}%` }}
                  />
                </div>
              </div>

              {/* 特殊效果 */}
              {tool.specialEffects.length > 0 && (
                <div className="mb-3">
                  <div className="text-sm text-gray-400 mb-1">特殊效果:</div>
                  <div className="space-y-1">
                    {tool.specialEffects.map((effect, index) => (
                      <div key={index} className="text-xs text-blue-400">
                        {effect.description}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex gap-2">
                {!isEquipped && tool.durability > 0 && (
                  <button
                    onClick={() => handleEquipTool(tool.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded text-sm transition-colors"
                  >
                    装备
                  </button>
                )}
                {isEquipped && (
                  <span className="bg-green-600 text-white py-1 px-3 rounded text-sm">
                    已装备
                  </span>
                )}
                {tool.durability < tool.maxDurability && (
                  <button
                    onClick={() => miningStore.repairTool(tool.id)}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white py-1 px-3 rounded text-sm transition-colors"
                  >
                    修理
                  </button>
                )}
                {miningStore.canUpgradeTool(tool.id) && (
                  <button
                    onClick={() => miningStore.upgradeTool(tool.id)}
                    className="bg-purple-600 hover:bg-purple-700 text-white py-1 px-3 rounded text-sm transition-colors"
                  >
                    升级
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderSkillsTab = () => {
    const availableSkills = miningStore.getAvailableSkills();

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Star className="w-5 h-5" />
            技能学习
          </h3>
          <div className="text-sm text-blue-400">
            可用技能点: {miningStore.state.skillPoints}
          </div>
        </div>

        {availableSkills.map(skill => {
          const currentLevel = miningStore.getSkillLevel(skill.id);
          const canLearn = miningStore.canLearnSkill(skill.id);
          const cost = currentLevel < skill.skillPointCost.length ? skill.skillPointCost[currentLevel] : 0;

          return (
            <div key={skill.id} className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{skill.icon}</span>
                  <div>
                    <div className="text-white font-medium">{skill.name}</div>
                    <div className="text-sm text-gray-400">{skill.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-blue-400">
                    Lv.{currentLevel}/{skill.maxLevel}
                  </div>
                  {canLearn && (
                    <div className="text-xs text-yellow-400">
                      消耗: {cost} 技能点
                    </div>
                  )}
                </div>
              </div>

              {/* 技能效果 */}
              <div className="mb-3">
                <div className="text-sm text-gray-400 mb-1">技能效果:</div>
                <div className="space-y-1">
                  {skill.effects.map((effect, index) => {
                    const currentValue = currentLevel > 0 && currentLevel <= effect.value.length 
                      ? effect.value[currentLevel - 1] 
                      : 0;
                    const nextValue = currentLevel < effect.value.length 
                      ? effect.value[currentLevel] 
                      : effect.value[effect.value.length - 1];

                    return (
                      <div key={index} className="text-xs">
                        <span className="text-blue-400">
                          {effect.type}: {Math.round(currentValue * 100)}%
                        </span>
                        {canLearn && currentLevel < skill.maxLevel && (
                          <span className="text-green-400 ml-2">
                            → {Math.round(nextValue * 100)}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 学习按钮 */}
              {canLearn && currentLevel < skill.maxLevel && (
                <button
                  onClick={() => handleLearnSkill(skill.id)}
                  className="bg-green-600 hover:bg-green-700 text-white py-1 px-3 rounded text-sm transition-colors"
                >
                  {currentLevel === 0 ? '学习' : '升级'}
                </button>
              )}
              {currentLevel >= skill.maxLevel && (
                <span className="bg-yellow-600 text-white py-1 px-3 rounded text-sm">
                  已满级
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'mining':
        return renderMiningTab();
      case 'veins':
        return renderVeinsTab();
      case 'tools':
        return renderToolsTab();
      case 'skills':
        return renderSkillsTab();
      default:
        return renderMiningTab();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* 通知 */}
      {notification && (
        <div className="fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fade-in">
          {notification}
        </div>
      )}

      {/* 标题 */}
      <div className="bg-gray-800 border-b border-gray-700 p-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Pickaxe className="w-8 h-8 text-blue-400" />
          采矿系统
        </h1>
        <p className="text-gray-400 mt-1">挖掘珍贵矿物，提升采矿技能</p>
      </div>

      {/* 标签页导航 */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="flex space-x-1 p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {tab.icon}
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-6">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default MiningInterface;