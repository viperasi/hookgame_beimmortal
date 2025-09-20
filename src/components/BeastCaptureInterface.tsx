import React, { useState, useEffect } from 'react';
import { useBeastStore } from '../store/beastStore';
import { BeastTemplate } from '../types/beast';
import { 
  ArrowLeft,
  Search,
  MapPin,
  Clock,
  Star,
  Zap,
  Target,
  Gift,
  Egg,
  Timer,
  RefreshCw,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  Heart,
  Shield,
  Wind,
  Coins,
  Sparkles,
  Mountain,
  Trees,
  Waves,
  Cloud,
  Sun,
  Moon
} from 'lucide-react';

interface ExploreLocation {
  id: string;
  name: string;
  description: string;
  element: string;
  difficulty: number;
  energyCost: number;
  duration: number; // 分钟
  possibleBeasts: string[]; // 神兽模板ID
  rewards: {
    experience: number;
    coins: number;
    items: { id: string; quantity: number }[];
  };
  unlockLevel: number;
}

interface CaptureAttempt {
  id: string;
  beastTemplateId: string;
  location: string;
  startTime: number;
  duration: number;
  status: 'exploring' | 'found' | 'capturing' | 'success' | 'failed';
  progress: number;
}

interface BeastEgg {
  id: string;
  templateId: string;
  quality: 'common' | 'rare' | 'epic' | 'legendary';
  hatchTime: number; // 分钟
  startTime: number;
  isHatching: boolean;
}

const exploreLocations: ExploreLocation[] = [
  {
    id: 'fire_mountain',
    name: '烈焰山脉',
    description: '炽热的火山地带，火系神兽的栖息地',
    element: 'fire',
    difficulty: 1,
    energyCost: 10,
    duration: 30,
    possibleBeasts: ['fire_dragon', 'flame_wolf'],
    rewards: {
      experience: 50,
      coins: 100,
      items: [{ id: 'fire_crystal', quantity: 1 }]
    },
    unlockLevel: 1
  },
  {
    id: 'crystal_lake',
    name: '水晶湖泊',
    description: '清澈的湖水中隐藏着水系神兽',
    element: 'water',
    difficulty: 1,
    energyCost: 10,
    duration: 30,
    possibleBeasts: ['water_spirit', 'ice_phoenix'],
    rewards: {
      experience: 50,
      coins: 100,
      items: [{ id: 'water_essence', quantity: 1 }]
    },
    unlockLevel: 1
  },
  {
    id: 'ancient_forest',
    name: '远古森林',
    description: '茂密的森林深处，土系神兽安静栖息',
    element: 'earth',
    difficulty: 2,
    energyCost: 15,
    duration: 45,
    possibleBeasts: ['earth_guardian', 'nature_sprite'],
    rewards: {
      experience: 75,
      coins: 150,
      items: [{ id: 'earth_stone', quantity: 1 }]
    },
    unlockLevel: 5
  },
  {
    id: 'sky_temple',
    name: '天空神殿',
    description: '漂浮在云端的神殿，风系神兽翱翔其中',
    element: 'air',
    difficulty: 3,
    energyCost: 20,
    duration: 60,
    possibleBeasts: ['wind_eagle', 'storm_dragon'],
    rewards: {
      experience: 100,
      coins: 200,
      items: [{ id: 'wind_feather', quantity: 1 }]
    },
    unlockLevel: 10
  },
  {
    id: 'light_sanctuary',
    name: '光明圣域',
    description: '神圣的光芒笼罩，光系神兽在此修行',
    element: 'light',
    difficulty: 4,
    energyCost: 25,
    duration: 90,
    possibleBeasts: ['light_unicorn', 'holy_phoenix'],
    rewards: {
      experience: 150,
      coins: 300,
      items: [{ id: 'light_crystal', quantity: 1 }]
    },
    unlockLevel: 15
  },
  {
    id: 'shadow_abyss',
    name: '暗影深渊',
    description: '黑暗力量汇聚之地，暗系神兽潜伏其中',
    element: 'dark',
    difficulty: 5,
    energyCost: 30,
    duration: 120,
    possibleBeasts: ['shadow_wolf', 'dark_dragon'],
    rewards: {
      experience: 200,
      coins: 400,
      items: [{ id: 'dark_essence', quantity: 1 }]
    },
    unlockLevel: 20
  }
];

const BeastCaptureInterface: React.FC = () => {
  const {
    templates,
    playerLevel,
    playerEnergy,
    playerCoins,
    setCurrentView,
    captureBeast,
    addExperience,
    addCoins,
    consumeEnergy
  } = useBeastStore();

  const [activeTab, setActiveTab] = useState<'explore' | 'capture' | 'hatch'>('explore');
  const [selectedLocation, setSelectedLocation] = useState<ExploreLocation | null>(null);
  const [captureAttempts, setCaptureAttempts] = useState<CaptureAttempt[]>([]);
  const [beastEggs, setBeastEggs] = useState<BeastEgg[]>([]);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // 定时器更新当前时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 更新捕获进度
  useEffect(() => {
    setCaptureAttempts(prev => prev.map(attempt => {
      if (attempt.status === 'exploring' || attempt.status === 'capturing') {
        const elapsed = (currentTime - attempt.startTime) / (1000 * 60); // 转换为分钟
        const progress = Math.min(elapsed / attempt.duration, 1);
        
        if (progress >= 1) {
          if (attempt.status === 'exploring') {
            // 探索完成，随机决定是否发现神兽
            const foundBeast = Math.random() < 0.3; // 30%概率发现神兽
            return {
              ...attempt,
              status: foundBeast ? 'found' : 'failed',
              progress: 1
            };
          } else if (attempt.status === 'capturing') {
            // 捕获完成，随机决定成功率
            const captureSuccess = Math.random() < 0.6; // 60%成功率
            return {
              ...attempt,
              status: captureSuccess ? 'success' : 'failed',
              progress: 1
            };
          }
        }
        
        return { ...attempt, progress };
      }
      return attempt;
    }));
  }, [currentTime]);

  // 更新神兽蛋孵化进度
  useEffect(() => {
    setBeastEggs(prev => prev.map(egg => {
      if (egg.isHatching) {
        const elapsed = (currentTime - egg.startTime) / (1000 * 60); // 转换为分钟
        if (elapsed >= egg.hatchTime) {
          // 孵化完成
          handleHatchComplete(egg);
          return { ...egg, isHatching: false };
        }
      }
      return egg;
    }));
  }, [currentTime]);

  const getElementIcon = (element: string) => {
    const icons = {
      fire: Mountain,
      water: Waves,
      earth: Trees,
      air: Cloud,
      light: Sun,
      dark: Moon
    };
    return icons[element as keyof typeof icons] || Mountain;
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

  const getQualityColor = (quality: string) => {
    const colors = {
      common: 'from-gray-400 to-gray-600',
      rare: 'from-blue-400 to-blue-600',
      epic: 'from-purple-400 to-purple-600',
      legendary: 'from-yellow-400 to-orange-500'
    };
    return colors[quality as keyof typeof colors] || 'from-gray-400 to-gray-600';
  };

  const getQualityName = (quality: string) => {
    const names = {
      common: '普通',
      rare: '稀有',
      epic: '史诗',
      legendary: '传说'
    };
    return names[quality as keyof typeof names] || '未知';
  };

  const handleStartExplore = (location: ExploreLocation) => {
    if (playerEnergy < location.energyCost) {
      alert('体力不足！');
      return;
    }

    if (playerLevel < location.unlockLevel) {
      alert(`需要达到${location.unlockLevel}级才能探索此地区！`);
      return;
    }

    consumeEnergy(location.energyCost);
    
    const newAttempt: CaptureAttempt = {
      id: Date.now().toString(),
      beastTemplateId: '',
      location: location.id,
      startTime: Date.now(),
      duration: location.duration,
      status: 'exploring',
      progress: 0
    };
    
    setCaptureAttempts(prev => [...prev, newAttempt]);
    setSelectedLocation(null);
  };

  const handleStartCapture = (attemptId: string) => {
    setCaptureAttempts(prev => prev.map(attempt => {
      if (attempt.id === attemptId && attempt.status === 'found') {
        const location = exploreLocations.find(loc => loc.id === attempt.location);
        if (location) {
          const randomBeast = location.possibleBeasts[Math.floor(Math.random() * location.possibleBeasts.length)];
          return {
            ...attempt,
            beastTemplateId: randomBeast,
            status: 'capturing',
            startTime: Date.now(),
            duration: 15, // 捕获需要15分钟
            progress: 0
          };
        }
      }
      return attempt;
    }));
  };

  const handleCaptureComplete = (attemptId: string) => {
    const attempt = captureAttempts.find(a => a.id === attemptId);
    if (attempt && attempt.status === 'success') {
      const template = templates.find(t => t.id === attempt.beastTemplateId);
      if (template) {
        const success = captureBeast(template.id);
        if (success) {
          const location = exploreLocations.find(loc => loc.id === attempt.location);
          if (location) {
            addExperience(location.rewards.experience);
            addCoins(location.rewards.coins);
          }
          alert(`成功捕获了${template.name}！`);
        }
      }
    }
    
    // 移除完成的捕获尝试
    setCaptureAttempts(prev => prev.filter(a => a.id !== attemptId));
  };

  const handleCreateEgg = () => {
    if (playerCoins < 500) {
      alert('金币不足！需要500金币购买神兽蛋。');
      return;
    }

    addCoins(-500);
    
    const qualities = ['common', 'rare', 'epic', 'legendary'];
    const probabilities = [0.5, 0.3, 0.15, 0.05]; // 概率分布
    
    let randomValue = Math.random();
    let selectedQuality = 'common';
    
    for (let i = 0; i < qualities.length; i++) {
      if (randomValue < probabilities[i]) {
        selectedQuality = qualities[i];
        break;
      }
      randomValue -= probabilities[i];
    }
    
    const hatchTimes = {
      common: 60,    // 1小时
      rare: 180,     // 3小时
      epic: 360,     // 6小时
      legendary: 720 // 12小时
    };
    
    const availableTemplates = templates.filter(t => t.rarity <= (qualities.indexOf(selectedQuality) + 1));
    const randomTemplate = availableTemplates[Math.floor(Math.random() * availableTemplates.length)];
    
    const newEgg: BeastEgg = {
      id: Date.now().toString(),
      templateId: randomTemplate.id,
      quality: selectedQuality as any,
      hatchTime: hatchTimes[selectedQuality as keyof typeof hatchTimes],
      startTime: 0,
      isHatching: false
    };
    
    setBeastEggs(prev => [...prev, newEgg]);
  };

  const handleStartHatch = (eggId: string) => {
    setBeastEggs(prev => prev.map(egg => {
      if (egg.id === eggId && !egg.isHatching) {
        return {
          ...egg,
          isHatching: true,
          startTime: Date.now()
        };
      }
      return egg;
    }));
  };

  const handleHatchComplete = (egg: BeastEgg) => {
    const template = templates.find(t => t.id === egg.templateId);
    if (template) {
      const success = captureBeast(template.id);
      if (success) {
        alert(`神兽蛋孵化成功！获得了${template.name}！`);
      }
    }
    
    // 移除已孵化的蛋
    setBeastEggs(prev => prev.filter(e => e.id !== egg.id));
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

  const availableLocations = exploreLocations.filter(loc => playerLevel >= loc.unlockLevel);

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
          神兽获取
        </h1>
        <p className="text-gray-400">探索神秘世界，捕获强大的神兽伙伴</p>
      </div>

      {/* 玩家状态 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">当前等级</p>
              <p className="text-white text-2xl font-bold">{playerLevel}</p>
            </div>
            <Star className="w-8 h-8 text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">体力值</p>
              <p className="text-white text-2xl font-bold">{playerEnergy}</p>
            </div>
            <Zap className="w-8 h-8 text-blue-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm">金币</p>
              <p className="text-white text-2xl font-bold">{playerCoins}</p>
            </div>
            <Coins className="w-8 h-8 text-yellow-200" />
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="bg-slate-800 rounded-xl mb-6">
        <div className="flex border-b border-slate-700">
          {[
            { id: 'explore', name: '野外探索', icon: Search },
            { id: 'capture', name: '捕获进度', icon: Target },
            { id: 'hatch', name: '神兽蛋', icon: Egg }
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
          {/* 野外探索标签页 */}
          {activeTab === 'explore' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableLocations.map(location => {
                  const Icon = getElementIcon(location.element);
                  const isExploring = captureAttempts.some(a => a.location === location.id && a.status === 'exploring');
                  
                  return (
                    <div key={location.id} className={`bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 hover:border-blue-500 transition-all duration-300 ${isExploring ? 'opacity-50' : ''}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${getElementColor(location.element)} flex items-center justify-center`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-white">{location.name}</h3>
                            <p className="text-sm text-gray-400">难度: {location.difficulty}星</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-1 text-yellow-400 mb-1">
                            {Array.from({ length: location.difficulty }).map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-current" />
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-gray-300 text-sm mb-4">{location.description}</p>
                      
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-blue-400" />
                          <span className="text-sm text-gray-300">消耗: {location.energyCost}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-gray-300">时间: {formatTime(location.duration)}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-purple-400" />
                          <span className="text-sm text-gray-300">经验: {location.rewards.experience}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Coins className="w-4 h-4 text-yellow-400" />
                          <span className="text-sm text-gray-300">金币: {location.rewards.coins}</span>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <p className="text-sm text-gray-400 mb-2">可能遇到:</p>
                        <div className="flex flex-wrap gap-2">
                          {location.possibleBeasts.map(beastId => {
                            const template = templates.find(t => t.id === beastId);
                            return template ? (
                              <span key={beastId} className="px-2 py-1 bg-slate-700 rounded text-xs text-white">
                                {template.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleStartExplore(location)}
                        disabled={isExploring || playerEnergy < location.energyCost || playerLevel < location.unlockLevel}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors duration-200"
                      >
                        {isExploring ? '探索中...' : 
                         playerLevel < location.unlockLevel ? `需要${location.unlockLevel}级` :
                         playerEnergy < location.energyCost ? '体力不足' : '开始探索'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 捕获进度标签页 */}
          {activeTab === 'capture' && (
            <div className="space-y-6">
              {captureAttempts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-lg mb-4">暂无进行中的探索</div>
                  <button
                    onClick={() => setActiveTab('explore')}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors duration-200"
                  >
                    开始探索
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {captureAttempts.map(attempt => {
                    const location = exploreLocations.find(loc => loc.id === attempt.location);
                    const template = attempt.beastTemplateId ? templates.find(t => t.id === attempt.beastTemplateId) : null;
                    
                    return (
                      <div key={attempt.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-bold text-white">{location?.name}</h3>
                            <p className="text-sm text-gray-400">
                              {attempt.status === 'exploring' && '探索中...'}
                              {attempt.status === 'found' && '发现神兽！'}
                              {attempt.status === 'capturing' && '捕获中...'}
                              {attempt.status === 'success' && '捕获成功！'}
                              {attempt.status === 'failed' && '探索失败'}
                            </p>
                          </div>
                          
                          <div className="text-right">
                            {attempt.status === 'exploring' || attempt.status === 'capturing' ? (
                              <div className="text-sm text-gray-400">
                                剩余: {formatTimeRemaining(attempt.startTime, attempt.duration)}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        
                        {template && (
                          <div className="mb-4 p-3 bg-slate-700 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                {template.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-white font-medium">{template.name}</p>
                                <p className="text-sm text-gray-400">{template.type}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-gray-400 mb-2">
                            <span>进度</span>
                            <span>{Math.round(attempt.progress * 100)}%</span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${attempt.progress * 100}%` }}
                            />
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          {attempt.status === 'found' && (
                            <button
                              onClick={() => handleStartCapture(attempt.id)}
                              className="flex-1 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white transition-colors duration-200"
                            >
                              开始捕获
                            </button>
                          )}
                          
                          {(attempt.status === 'success' || attempt.status === 'failed') && (
                            <button
                              onClick={() => handleCaptureComplete(attempt.id)}
                              className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors duration-200"
                            >
                              确认结果
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 神兽蛋标签页 */}
          {activeTab === 'hatch' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">神兽蛋孵化</h3>
                <button
                  onClick={handleCreateEgg}
                  disabled={playerCoins < 500}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors duration-200"
                >
                  <Gift className="w-4 h-4 text-white" />
                  <span className="text-white">购买神兽蛋 (500金币)</span>
                </button>
              </div>
              
              {beastEggs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-lg mb-4">暂无神兽蛋</div>
                  <p className="text-gray-500 mb-4">购买神兽蛋来孵化新的神兽伙伴</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {beastEggs.map(egg => {
                    const template = templates.find(t => t.id === egg.templateId);
                    const progress = egg.isHatching ? Math.min((currentTime - egg.startTime) / (1000 * 60 * egg.hatchTime), 1) : 0;
                    
                    return (
                      <div key={egg.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700">
                        <div className="text-center mb-4">
                          <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-r ${getQualityColor(egg.quality)} flex items-center justify-center mb-3`}>
                            <Egg className="w-10 h-10 text-white" />
                          </div>
                          <h4 className="text-white font-bold">{getQualityName(egg.quality)}神兽蛋</h4>
                          {template && (
                            <p className="text-sm text-gray-400">{template.name}</p>
                          )}
                        </div>
                        
                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-gray-400 mb-2">
                            <span>孵化时间</span>
                            <span>{formatTime(egg.hatchTime)}</span>
                          </div>
                          
                          {egg.isHatching && (
                            <>
                              <div className="flex justify-between text-sm text-gray-400 mb-2">
                                <span>剩余时间</span>
                                <span>{formatTimeRemaining(egg.startTime, egg.hatchTime)}</span>
                              </div>
                              <div className="w-full bg-slate-700 rounded-full h-2">
                                <div 
                                  className={`bg-gradient-to-r ${getQualityColor(egg.quality)} h-2 rounded-full transition-all duration-300`}
                                  style={{ width: `${progress * 100}%` }}
                                />
                              </div>
                            </>
                          )}
                        </div>
                        
                        <button
                          onClick={() => handleStartHatch(egg.id)}
                          disabled={egg.isHatching}
                          className="w-full py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white transition-colors duration-200"
                        >
                          {egg.isHatching ? '孵化中...' : '开始孵化'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BeastCaptureInterface;