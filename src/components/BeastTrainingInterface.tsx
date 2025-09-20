import React, { useState, useEffect } from 'react';
import { useBeastStore } from '../store/beastStore';
import { Beast, TrainingProject, BeastItem } from '../types/beast';
import { trainingPrograms, beastItems } from '../data/beastData';
import { 
  ArrowLeft,
  TrendingUp,
  Zap,
  Heart,
  Shield,
  Wind,
  Brain,
  Star,
  Clock,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  Coins,
  Target,
  Award,
  BookOpen,
  Sparkles,
  RefreshCw,
  Plus,
  Minus,
  ArrowUp,
  Crown,
  Flame,
  Droplets,
  Mountain,
  Sun,
  Moon
} from 'lucide-react';

interface TrainingSession {
  id: string;
  beastId: string;
  projectId: string;
  startTime: number;
  duration: number; // 分钟
  progress: number;
  isActive: boolean;
  multiplier: number; // 训练倍率
}

interface EvolutionRequirement {
  level: number;
  items: { id: string; quantity: number }[];
  coins: number;
}

const BeastTrainingInterface: React.FC = () => {
  const {
    beasts,
    selectedBeast,
    setSelectedBeast,
    setCurrentView,
    updateBeast,
    playerCoins,
    addCoins,
    playerLevel
  } = useBeastStore();

  const [activeTab, setActiveTab] = useState<'training' | 'skills' | 'evolution' | 'items'>('training');
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);
  const [selectedProject, setSelectedProject] = useState<TrainingProject | null>(null);
  const [trainingMultiplier, setTrainingMultiplier] = useState(1);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [inventory, setInventory] = useState<{ [itemId: string]: number }>({});

  const currentBeast = selectedBeast ? beasts.find(b => b.id === selectedBeast) : null;

  // 定时器更新当前时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 更新训练进度
  useEffect(() => {
    setTrainingSessions(prev => prev.map(session => {
      if (session.isActive) {
        const elapsed = (currentTime - session.startTime) / (1000 * 60); // 转换为分钟
        const progress = Math.min(elapsed / session.duration, 1);
        
        if (progress >= 1) {
          // 训练完成
          handleTrainingComplete(session);
          return { ...session, progress: 1, isActive: false };
        }
        
        return { ...session, progress };
      }
      return session;
    }));
  }, [currentTime]);

  // 初始化物品库存
  useEffect(() => {
    const initialInventory: { [itemId: string]: number } = {};
    beastItems.forEach(item => {
      initialInventory[item.id] = Math.floor(Math.random() * 10) + 1; // 随机初始数量
    });
    setInventory(initialInventory);
  }, []);

  const getAttributeIcon = (attribute: string) => {
    const icons = {
      attack: Target,
      defense: Shield,
      health: Heart,
      speed: Wind,
      intelligence: Brain,
      luck: Star
    };
    return icons[attribute as keyof typeof icons] || Target;
  };

  const getAttributeColor = (attribute: string) => {
    const colors = {
      attack: 'text-red-400',
      defense: 'text-blue-400',
      health: 'text-green-400',
      speed: 'text-yellow-400',
      intelligence: 'text-purple-400',
      luck: 'text-pink-400'
    };
    return colors[attribute as keyof typeof colors] || 'text-gray-400';
  };

  const getElementIcon = (element: string) => {
    const icons = {
      fire: Flame,
      water: Droplets,
      earth: Mountain,
      air: Wind,
      light: Sun,
      dark: Moon
    };
    return icons[element as keyof typeof icons] || Flame;
  };

  const getElementColor = (element: string) => {
    const colors = {
      fire: 'from-red-500 to-orange-500',
      water: 'from-blue-500 to-cyan-500',
      earth: 'from-green-500 to-yellow-500',
      air: 'from-gray-300 to-blue-300',
      light: 'from-yellow-300 to-white',
      dark: 'from-purple-500 to-black'
    };
    return colors[element as keyof typeof colors] || 'from-gray-400 to-gray-600';
  };

  const handleStartTraining = (project: TrainingProject) => {
    if (!currentBeast) return;
    
    const cost = project.cost * trainingMultiplier;
    if (playerCoins < cost) {
      alert('金币不足！');
      return;
    }
    
    // 检查是否已有训练进行中
    const existingSession = trainingSessions.find(s => s.beastId === currentBeast.id && s.isActive);
    if (existingSession) {
      alert('该神兽正在训练中！');
      return;
    }
    
    addCoins(-cost);
    
    const newSession: TrainingSession = {
      id: Date.now().toString(),
      beastId: currentBeast.id,
      projectId: project.id,
      startTime: Date.now(),
      duration: project.duration / trainingMultiplier, // 倍率影响时间
      progress: 0,
      isActive: true,
      multiplier: trainingMultiplier
    };
    
    setTrainingSessions(prev => [...prev, newSession]);
    setSelectedProject(null);
  };

  const handleTrainingComplete = (session: TrainingSession) => {
    const project = trainingPrograms.find(p => p.id === session.projectId);
    const beast = beasts.find(b => b.id === session.beastId);
    
    if (project && beast) {
      const updatedBeast = { ...beast };
      
      // 应用训练效果
      Object.entries(project.effects).forEach(([attr, value]) => {
        if (attr in updatedBeast.attributes) {
          (updatedBeast.attributes as any)[attr] += Math.floor(value * session.multiplier);
        }
      });
      
      // 增加经验
      updatedBeast.experience += project.experience * session.multiplier;
      
      // 检查升级
      const expNeeded = updatedBeast.level * 100;
      if (updatedBeast.experience >= expNeeded) {
        updatedBeast.level += 1;
        updatedBeast.experience -= expNeeded;
        alert(`${updatedBeast.name} 升级了！现在是 ${updatedBeast.level} 级！`);
      }
      
      updateBeast(updatedBeast);
      alert(`${project.name} 训练完成！`);
    }
    
    // 移除完成的训练会话
    setTrainingSessions(prev => prev.filter(s => s.id !== session.id));
  };

  const handleCancelTraining = (sessionId: string) => {
    setTrainingSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const handleUseItem = (item: BeastItem) => {
    if (!currentBeast) return;
    
    if ((inventory[item.id] || 0) < 1) {
      alert('物品数量不足！');
      return;
    }
    
    const updatedBeast = { ...currentBeast };
    
    // 应用物品效果
    Object.entries(item.effects).forEach(([attr, value]) => {
      if (attr === 'experience') {
        updatedBeast.experience += value;
      } else if (attr === 'health') {
        updatedBeast.status.health = Math.min(updatedBeast.status.health + value, 100);
      } else if (attr === 'happiness') {
        updatedBeast.status.happiness = Math.min(updatedBeast.status.happiness + value, 100);
      } else if (attr === 'energy') {
        updatedBeast.status.energy = Math.min(updatedBeast.status.energy + value, 100);
      } else if (attr in updatedBeast.attributes) {
        (updatedBeast.attributes as any)[attr] += value;
      }
    });
    
    // 检查升级
    const expNeeded = updatedBeast.level * 100;
    if (updatedBeast.experience >= expNeeded) {
      updatedBeast.level += 1;
      updatedBeast.experience -= expNeeded;
      alert(`${updatedBeast.name} 升级了！现在是 ${updatedBeast.level} 级！`);
    }
    
    updateBeast(updatedBeast);
    setInventory(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) - 1 }));
    alert(`使用了 ${item.name}！`);
  };

  const handleEvolution = () => {
    if (!currentBeast) return;
    
    const evolutionCost = currentBeast.level * 1000;
    const requiredItems = [
      { id: 'evolution_stone', quantity: 1 },
      { id: 'rare_crystal', quantity: 3 }
    ];
    
    // 检查条件
    if (currentBeast.level < 10) {
      alert('神兽需要达到10级才能进化！');
      return;
    }
    
    if (playerCoins < evolutionCost) {
      alert(`金币不足！需要 ${evolutionCost} 金币。`);
      return;
    }
    
    for (const req of requiredItems) {
      if ((inventory[req.id] || 0) < req.quantity) {
        const item = beastItems.find(i => i.id === req.id);
        alert(`物品不足！需要 ${req.quantity} 个 ${item?.name || req.id}。`);
        return;
      }
    }
    
    // 执行进化
    addCoins(-evolutionCost);
    
    // 消耗物品
    const newInventory = { ...inventory };
    requiredItems.forEach(req => {
      newInventory[req.id] = (newInventory[req.id] || 0) - req.quantity;
    });
    setInventory(newInventory);
    
    const updatedBeast = { ...currentBeast };
    updatedBeast.evolutionStage += 1;
    updatedBeast.name = `进化${updatedBeast.evolutionStage}阶 ${updatedBeast.name}`;
    
    // 大幅提升属性
    Object.keys(updatedBeast.attributes).forEach(attr => {
      (updatedBeast.attributes as any)[attr] = Math.floor((updatedBeast.attributes as any)[attr] * 1.5);
    });
    
    updateBeast(updatedBeast);
    alert(`${updatedBeast.name} 进化成功！`);
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return hours > 0 ? `${hours}小时${mins}分钟` : `${mins}分钟`;
  };

  const formatTimeRemaining = (startTime: number, duration: number) => {
    const elapsed = (currentTime - startTime) / (1000 * 60);
    const remaining = Math.max(duration - elapsed, 0);
    return formatTime(remaining);
  };

  const currentSession = currentBeast ? trainingSessions.find(s => s.beastId === currentBeast.id && s.isActive) : null;

  if (!currentBeast) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-4">请先选择一只神兽</div>
          <button
            onClick={() => setCurrentView('manage')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors duration-200"
          >
            返回管理
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
      {/* 返回按钮 */}
      <div className="mb-6">
        <button
          onClick={() => setCurrentView('manage')}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4 text-white" />
          <span className="text-white">返回管理</span>
        </button>
      </div>

      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
          神兽培养
        </h1>
        <p className="text-gray-400">训练你的神兽，提升属性和技能</p>
      </div>

      {/* 当前神兽信息 */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 mb-6 border border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${getElementColor(currentBeast.element)} flex items-center justify-center`}>
              <span className="text-white text-2xl font-bold">{currentBeast.name.charAt(0)}</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{currentBeast.name}</h2>
              <p className="text-gray-400">{currentBeast.type} · 等级 {currentBeast.level}</p>
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center space-x-1">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-gray-300">经验: {currentBeast.experience}/{currentBeast.level * 100}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Crown className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-gray-300">进化阶段: {currentBeast.evolutionStage}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-green-400 mb-1">
                  <Heart className="w-4 h-4" />
                  <span className="text-sm">{currentBeast.status.health}</span>
                </div>
                <p className="text-xs text-gray-400">健康</p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-yellow-400 mb-1">
                  <Star className="w-4 h-4" />
                  <span className="text-sm">{currentBeast.status.happiness}</span>
                </div>
                <p className="text-xs text-gray-400">快乐</p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 text-blue-400 mb-1">
                  <Zap className="w-4 h-4" />
                  <span className="text-sm">{currentBeast.status.energy}</span>
                </div>
                <p className="text-xs text-gray-400">精力</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* 当前训练状态 */}
        {currentSession && (
          <div className="mt-4 p-4 bg-slate-700 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Play className="w-4 h-4 text-green-400" />
                <span className="text-white font-medium">训练中: {trainingPrograms.find(p => p.id === currentSession.projectId)?.name}</span>
              </div>
              <div className="text-sm text-gray-400">
                剩余: {formatTimeRemaining(currentSession.startTime, currentSession.duration)}
              </div>
            </div>
            
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>进度</span>
              <span>{Math.round(currentSession.progress * 100)}%</span>
            </div>
            <div className="w-full bg-slate-600 rounded-full h-2 mb-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${currentSession.progress * 100}%` }}
              />
            </div>
            
            <button
              onClick={() => handleCancelTraining(currentSession.id)}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-sm transition-colors duration-200"
            >
              取消训练
            </button>
          </div>
        )}
      </div>

      {/* 标签页导航 */}
      <div className="bg-slate-800 rounded-xl mb-6">
        <div className="flex border-b border-slate-700">
          {[
            { id: 'training', name: '属性训练', icon: TrendingUp },
            { id: 'skills', name: '技能学习', icon: BookOpen },
            { id: 'evolution', name: '进化升级', icon: ArrowUp },
            { id: 'items', name: '物品使用', icon: Sparkles }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-6 py-4 transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'text-blue-400 border-b-2 border-blue-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {/* 属性训练标签页 */}
          {activeTab === 'training' && (
            <div className="space-y-6">
              {/* 训练倍率选择 */}
              <div className="bg-slate-700 rounded-lg p-4">
                <h3 className="text-lg font-bold text-white mb-4">训练倍率</h3>
                <div className="flex space-x-4">
                  {[1, 2, 5, 10].map(multiplier => (
                    <button
                      key={multiplier}
                      onClick={() => setTrainingMultiplier(multiplier)}
                      className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                        trainingMultiplier === multiplier
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-600 text-gray-300 hover:bg-slate-500'
                      }`}
                    >
                      {multiplier}x
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-400 mt-2">
                  倍率越高，训练效果越好，但消耗的金币也越多，训练时间不变
                </p>
              </div>
              
              {/* 训练项目列表 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {trainingPrograms.map(project => {
                  const Icon = getAttributeIcon(project.targetAttribute);
                  const cost = project.cost * trainingMultiplier;
                  const canAfford = playerCoins >= cost;
                  const isTraining = currentSession?.projectId === project.id;
                  
                  return (
                    <div key={project.id} className={`bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 hover:border-blue-500 transition-all duration-300 ${isTraining ? 'opacity-50' : ''}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center`}>
                            <Icon className={`w-6 h-6 text-white`} />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-white">{project.name}</h3>
                            <p className="text-sm text-gray-400">{project.targetAttribute}</p>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-gray-300 text-sm mb-4">{project.description}</p>
                      
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center space-x-2">
                          <Coins className="w-4 h-4 text-yellow-400" />
                          <span className="text-sm text-gray-300">消耗: {cost}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-gray-300">时间: {formatTime(project.duration / trainingMultiplier)}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="w-4 h-4 text-blue-400" />
                          <span className="text-sm text-gray-300">效果: +{Math.floor(project.effects[project.targetAttribute] * trainingMultiplier)}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-purple-400" />
                          <span className="text-sm text-gray-300">经验: +{project.experience * trainingMultiplier}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleStartTraining(project)}
                        disabled={!canAfford || isTraining || !!currentSession}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors duration-200"
                      >
                        {isTraining ? '训练中...' :
                         currentSession ? '已有训练进行中' :
                         !canAfford ? '金币不足' : '开始训练'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 技能学习标签页 */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <div className="text-gray-400 text-lg mb-4">技能学习系统</div>
                <p className="text-gray-500 mb-4">神兽可以学习新的战斗技能和特殊能力</p>
                <div className="text-sm text-gray-400">此功能正在开发中...</div>
              </div>
            </div>
          )}

          {/* 进化升级标签页 */}
          {activeTab === 'evolution' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-800 to-purple-900 rounded-xl p-6 border border-purple-700">
                <div className="text-center mb-6">
                  <Crown className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-2">神兽进化</h3>
                  <p className="text-purple-200">提升神兽的进化阶段，大幅增强属性</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-purple-700 rounded-lg p-4">
                    <h4 className="text-white font-bold mb-3">进化条件</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">等级要求</span>
                        <span className={`${currentBeast.level >= 10 ? 'text-green-400' : 'text-red-400'}`}>
                          {currentBeast.level}/10
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">金币消耗</span>
                        <span className={`${playerCoins >= currentBeast.level * 1000 ? 'text-green-400' : 'text-red-400'}`}>
                          {currentBeast.level * 1000}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">进化石</span>
                        <span className={`${(inventory['evolution_stone'] || 0) >= 1 ? 'text-green-400' : 'text-red-400'}`}>
                          {inventory['evolution_stone'] || 0}/1
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">稀有水晶</span>
                        <span className={`${(inventory['rare_crystal'] || 0) >= 3 ? 'text-green-400' : 'text-red-400'}`}>
                          {inventory['rare_crystal'] || 0}/3
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-purple-700 rounded-lg p-4">
                    <h4 className="text-white font-bold mb-3">进化效果</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">当前阶段</span>
                        <span className="text-white">{currentBeast.evolutionStage}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">进化后阶段</span>
                        <span className="text-green-400">{currentBeast.evolutionStage + 1}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">属性提升</span>
                        <span className="text-green-400">+50%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-purple-200">新能力</span>
                        <span className="text-yellow-400">解锁</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={handleEvolution}
                  disabled={currentBeast.level < 10 || playerCoins < currentBeast.level * 1000 || (inventory['evolution_stone'] || 0) < 1 || (inventory['rare_crystal'] || 0) < 3}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed rounded-lg text-white font-bold text-lg transition-all duration-200"
                >
                  开始进化
                </button>
              </div>
            </div>
          )}

          {/* 物品使用标签页 */}
          {activeTab === 'items' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {beastItems.map(item => {
                  const quantity = inventory[item.id] || 0;
                  
                  return (
                    <div key={item.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 hover:border-green-500 transition-all duration-300">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center mb-3">
                          <Gem className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{item.name}</h3>
                        <p className="text-sm text-gray-400">{item.type}</p>
                      </div>
                      
                      <p className="text-gray-300 text-sm mb-4 text-center">{item.description}</p>
                      
                      <div className="mb-4">
                        <h4 className="text-white font-medium mb-2">效果:</h4>
                        <div className="space-y-1">
                          {Object.entries(item.effects).map(([effect, value]) => (
                            <div key={effect} className="flex justify-between text-sm">
                              <span className="text-gray-400">{effect}:</span>
                              <span className="text-green-400">+{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-400">拥有数量:</span>
                        <span className="text-white font-bold">{quantity}</span>
                      </div>
                      
                      <button
                        onClick={() => handleUseItem(item)}
                        disabled={quantity < 1}
                        className="w-full py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white transition-colors duration-200"
                      >
                        {quantity < 1 ? '数量不足' : '使用物品'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BeastTrainingInterface;