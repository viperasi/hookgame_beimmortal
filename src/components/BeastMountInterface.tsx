import React, { useState, useEffect } from 'react';
import { useBeastStore } from '../store/beastStore';
import { Beast } from '../types/beast';
import { 
  ArrowLeft,
  Crown,
  Star,
  Zap,
  Shield,
  Heart,
  Sword,
  Wind,
  Eye,
  Palette,
  Settings,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  XCircle,
  Plus,
  Minus,
  Lock,
  Unlock,
  Sparkles,
  Award,
  TrendingUp,
  Activity,
  Timer,
  Target,
  Flame,
  Droplets,
  Mountain,
  Sun,
  Moon,
  Coins,
  MapPin,
  Navigation,
  Compass,
  Route,
  Clock,
  Users,
  Mountain as MountainIcon,
  Trees,
  Waves,
  CloudSnow,
  Sun as SunIcon
} from 'lucide-react';

interface MountEquipment {
  id: string;
  name: string;
  type: 'saddle' | 'bridle' | 'armor' | 'decoration';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  bonuses: {
    speed?: number;
    stamina?: number;
    comfort?: number;
    defense?: number;
    style?: number;
  };
  requirements: {
    level?: number;
    element?: string;
    type?: string;
  };
  price: number;
  description: string;
  unlocked: boolean;
}

interface MountCustomization {
  id: string;
  category: 'color' | 'pattern' | 'accessory' | 'effect';
  name: string;
  preview: string;
  price: number;
  unlocked: boolean;
  requirements?: {
    level?: number;
    achievement?: string;
  };
}

interface MountStats {
  speed: number;
  stamina: number;
  comfort: number;
  style: number;
  totalDistance: number;
  totalTime: number;
  favoriteLocation: string;
}

interface RideSession {
  id: string;
  startTime: number;
  endTime?: number;
  location: string;
  distance: number;
  experience: number;
  rewards: string[];
}

const BeastMountInterface: React.FC = () => {
  const {
    beasts,
    selectedBeast,
    setSelectedBeast,
    setCurrentView,
    updateBeast,
    playerCoins,
    addCoins,
    spendCoins,
    playerLevel
  } = useBeastStore();

  const [activeTab, setActiveTab] = useState<'mount' | 'equipment' | 'customize' | 'ride'>('mount');
  const [selectedEquipment, setSelectedEquipment] = useState<{[key: string]: string}>({});
  const [customization, setCustomization] = useState<{[key: string]: string}>({});
  const [isRiding, setIsRiding] = useState(false);
  const [currentRide, setCurrentRide] = useState<RideSession | null>(null);
  const [rideLocation, setRideLocation] = useState('forest');
  const [mountStats, setMountStats] = useState<MountStats>({
    speed: 0,
    stamina: 0,
    comfort: 0,
    style: 0,
    totalDistance: 0,
    totalTime: 0,
    favoriteLocation: 'forest'
  });

  const currentBeast = selectedBeast ? beasts.find(b => b.id === selectedBeast) : null;

  // 装备数据
  const equipmentData: MountEquipment[] = [
    {
      id: 'basic_saddle',
      name: '基础马鞍',
      type: 'saddle',
      rarity: 'common',
      bonuses: { comfort: 10, speed: 5 },
      requirements: { level: 1 },
      price: 100,
      description: '简单实用的马鞍，提供基础的舒适度',
      unlocked: true
    },
    {
      id: 'leather_saddle',
      name: '皮革马鞍',
      type: 'saddle',
      rarity: 'rare',
      bonuses: { comfort: 20, speed: 10, style: 5 },
      requirements: { level: 5 },
      price: 500,
      description: '精制皮革制作的马鞍，舒适且美观',
      unlocked: true
    },
    {
      id: 'royal_saddle',
      name: '皇家马鞍',
      type: 'saddle',
      rarity: 'epic',
      bonuses: { comfort: 35, speed: 20, style: 15 },
      requirements: { level: 15 },
      price: 2000,
      description: '华丽的皇家马鞍，彰显尊贵身份',
      unlocked: playerLevel >= 15
    },
    {
      id: 'dragon_saddle',
      name: '龙鳞马鞍',
      type: 'saddle',
      rarity: 'legendary',
      bonuses: { comfort: 50, speed: 35, style: 25, defense: 10 },
      requirements: { level: 25, element: 'fire' },
      price: 5000,
      description: '传说中的龙鳞制作的马鞍，拥有神秘力量',
      unlocked: playerLevel >= 25
    },
    {
      id: 'simple_bridle',
      name: '简易缰绳',
      type: 'bridle',
      rarity: 'common',
      bonuses: { speed: 8 },
      requirements: { level: 1 },
      price: 50,
      description: '基础的控制装备',
      unlocked: true
    },
    {
      id: 'silk_bridle',
      name: '丝绸缰绳',
      type: 'bridle',
      rarity: 'rare',
      bonuses: { speed: 15, comfort: 10 },
      requirements: { level: 8 },
      price: 300,
      description: '柔软的丝绸缰绳，减少摩擦',
      unlocked: true
    },
    {
      id: 'chain_armor',
      name: '锁链护甲',
      type: 'armor',
      rarity: 'rare',
      bonuses: { defense: 25, speed: -5 },
      requirements: { level: 10 },
      price: 800,
      description: '坚固的锁链护甲，提供良好防护',
      unlocked: true
    },
    {
      id: 'crystal_armor',
      name: '水晶护甲',
      type: 'armor',
      rarity: 'epic',
      bonuses: { defense: 40, style: 20, speed: 10 },
      requirements: { level: 20 },
      price: 3000,
      description: '闪闪发光的水晶护甲',
      unlocked: playerLevel >= 20
    }
  ];

  // 定制选项数据
  const customizationOptions: MountCustomization[] = [
    {
      id: 'red_color',
      category: 'color',
      name: '烈焰红',
      preview: 'bg-red-500',
      price: 200,
      unlocked: true
    },
    {
      id: 'blue_color',
      category: 'color',
      name: '深海蓝',
      preview: 'bg-blue-500',
      price: 200,
      unlocked: true
    },
    {
      id: 'green_color',
      category: 'color',
      name: '森林绿',
      preview: 'bg-green-500',
      price: 200,
      unlocked: true
    },
    {
      id: 'purple_color',
      category: 'color',
      name: '神秘紫',
      preview: 'bg-purple-500',
      price: 500,
      unlocked: playerLevel >= 10
    },
    {
      id: 'gold_color',
      category: 'color',
      name: '黄金色',
      preview: 'bg-yellow-500',
      price: 1000,
      unlocked: playerLevel >= 20
    },
    {
      id: 'stripes_pattern',
      category: 'pattern',
      name: '条纹图案',
      preview: 'pattern-stripes',
      price: 300,
      unlocked: true
    },
    {
      id: 'spots_pattern',
      category: 'pattern',
      name: '斑点图案',
      preview: 'pattern-spots',
      price: 300,
      unlocked: true
    },
    {
      id: 'wings_accessory',
      category: 'accessory',
      name: '光翼装饰',
      preview: 'wings',
      price: 1500,
      unlocked: playerLevel >= 15
    },
    {
      id: 'crown_accessory',
      category: 'accessory',
      name: '王冠装饰',
      preview: 'crown',
      price: 2000,
      unlocked: playerLevel >= 25
    },
    {
      id: 'sparkle_effect',
      category: 'effect',
      name: '星光特效',
      preview: 'sparkle',
      price: 800,
      unlocked: playerLevel >= 12
    },
    {
      id: 'flame_effect',
      category: 'effect',
      name: '火焰特效',
      preview: 'flame',
      price: 1200,
      unlocked: playerLevel >= 18
    }
  ];

  // 骑行地点
  const rideLocations = [
    { id: 'forest', name: '神秘森林', icon: Trees, difficulty: 'easy', experience: 10 },
    { id: 'mountain', name: '雪山峰顶', icon: MountainIcon, difficulty: 'medium', experience: 20 },
    { id: 'desert', name: '沙漠绿洲', icon: SunIcon, difficulty: 'medium', experience: 18 },
    { id: 'ocean', name: '碧海云天', icon: Waves, difficulty: 'hard', experience: 30 },
    { id: 'sky', name: '云端仙境', icon: CloudSnow, difficulty: 'hard', experience: 35 }
  ];

  // 计算总属性加成
  const calculateTotalBonuses = () => {
    const totalBonuses = { speed: 0, stamina: 0, comfort: 0, defense: 0, style: 0 };
    
    Object.values(selectedEquipment).forEach(equipId => {
      const equipment = equipmentData.find(e => e.id === equipId);
      if (equipment) {
        Object.entries(equipment.bonuses).forEach(([key, value]) => {
          if (key in totalBonuses) {
            totalBonuses[key as keyof typeof totalBonuses] += value || 0;
          }
        });
      }
    });
    
    return totalBonuses;
  };

  // 获取稀有度颜色
  const getRarityColor = (rarity: string) => {
    const colors = {
      common: 'from-gray-500 to-gray-600',
      rare: 'from-blue-500 to-blue-600',
      epic: 'from-purple-500 to-purple-600',
      legendary: 'from-yellow-500 to-orange-500'
    };
    return colors[rarity as keyof typeof colors] || colors.common;
  };

  // 获取稀有度文本颜色
  const getRarityTextColor = (rarity: string) => {
    const colors = {
      common: 'text-gray-400',
      rare: 'text-blue-400',
      epic: 'text-purple-400',
      legendary: 'text-yellow-400'
    };
    return colors[rarity as keyof typeof colors] || colors.common;
  };

  // 装备物品
  const equipItem = (equipment: MountEquipment) => {
    if (!equipment.unlocked) return;
    if (playerCoins < equipment.price) return;
    
    const newSelected = { ...selectedEquipment };
    newSelected[equipment.type] = equipment.id;
    setSelectedEquipment(newSelected);
    
    spendCoins(equipment.price);
  };

  // 购买定制选项
  const purchaseCustomization = (option: MountCustomization) => {
    if (!option.unlocked) return;
    if (playerCoins < option.price) return;
    
    const newCustomization = { ...customization };
    newCustomization[option.category] = option.id;
    setCustomization(newCustomization);
    
    spendCoins(option.price);
  };

  // 开始骑行
  const startRiding = () => {
    if (!currentBeast || isRiding) return;
    
    const session: RideSession = {
      id: Date.now().toString(),
      startTime: Date.now(),
      location: rideLocation,
      distance: 0,
      experience: 0,
      rewards: []
    };
    
    setCurrentRide(session);
    setIsRiding(true);
  };

  // 结束骑行
  const endRiding = () => {
    if (!currentRide || !isRiding) return;
    
    const duration = Date.now() - currentRide.startTime;
    const location = rideLocations.find(l => l.id === currentRide.location);
    const baseExperience = location?.experience || 10;
    const bonuses = calculateTotalBonuses();
    
    const finalExperience = Math.floor(baseExperience * (1 + bonuses.speed / 100));
    const distance = Math.floor((duration / 1000) * (1 + bonuses.speed / 100));
    
    const completedSession = {
      ...currentRide,
      endTime: Date.now(),
      distance,
      experience: finalExperience,
      rewards: ['经验值', '金币']
    };
    
    // 更新神兽经验
    if (currentBeast) {
      const updatedBeast = { ...currentBeast };
      updatedBeast.experience += finalExperience;
      
      // 检查升级
      const expNeeded = updatedBeast.level * 100;
      if (updatedBeast.experience >= expNeeded) {
        updatedBeast.level += 1;
        updatedBeast.experience -= expNeeded;
      }
      
      updateBeast(updatedBeast);
    }
    
    // 奖励金币
    addCoins(Math.floor(finalExperience / 2));
    
    // 更新坐骑统计
    setMountStats(prev => ({
      ...prev,
      totalDistance: prev.totalDistance + distance,
      totalTime: prev.totalTime + duration,
      favoriteLocation: currentRide.location
    }));
    
    setCurrentRide(null);
    setIsRiding(false);
  };

  // 更新骑行进度
  useEffect(() => {
    if (!isRiding || !currentRide) return;
    
    const interval = setInterval(() => {
      setCurrentRide(prev => {
        if (!prev) return null;
        const duration = Date.now() - prev.startTime;
        const bonuses = calculateTotalBonuses();
        const distance = Math.floor((duration / 1000) * (1 + bonuses.speed / 100));
        
        return {
          ...prev,
          distance
        };
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isRiding, currentRide]);

  if (!currentBeast) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-4">请先选择一只神兽作为坐骑</div>
          <button
            onClick={() => setCurrentView('manage')}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg text-white transition-colors duration-200"
          >
            返回管理
          </button>
        </div>
      </div>
    );
  }

  const totalBonuses = calculateTotalBonuses();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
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
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-2">
          坐骑系统
        </h1>
        <p className="text-gray-400">装备你的神兽，开启奇妙的骑行之旅</p>
      </div>

      {/* 当前坐骑信息 */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 border border-purple-700 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">当前坐骑</h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-white font-bold">{playerCoins}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
            <span className="text-white text-3xl font-bold">{currentBeast.name.charAt(0)}</span>
          </div>
          
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white">{currentBeast.name}</h3>
            <p className="text-gray-400 mb-2">{currentBeast.type} · 等级 {currentBeast.level}</p>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="flex items-center space-x-2">
                <Wind className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-300">
                  速度: {currentBeast.attributes.speed + totalBonuses.speed}
                  {totalBonuses.speed > 0 && <span className="text-green-400"> (+{totalBonuses.speed})</span>}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-300">
                  耐力: {100 + totalBonuses.stamina}
                  {totalBonuses.stamina > 0 && <span className="text-green-400"> (+{totalBonuses.stamina})</span>}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Heart className="w-4 h-4 text-pink-400" />
                <span className="text-sm text-gray-300">
                  舒适: {50 + totalBonuses.comfort}
                  {totalBonuses.comfort > 0 && <span className="text-green-400"> (+{totalBonuses.comfort})</span>}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-300">
                  防御: {currentBeast.attributes.defense + totalBonuses.defense}
                  {totalBonuses.defense > 0 && <span className="text-green-400"> (+{totalBonuses.defense})</span>}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-gray-300">
                  风格: {totalBonuses.style}
                  {totalBonuses.style > 0 && <span className="text-green-400"> (+{totalBonuses.style})</span>}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="flex space-x-1 mb-6 bg-slate-800 rounded-lg p-1">
        {[
          { id: 'mount', name: '坐骑状态', icon: Crown },
          { id: 'equipment', name: '装备管理', icon: Settings },
          { id: 'customize', name: '外观定制', icon: Palette },
          { id: 'ride', name: '骑行探索', icon: Navigation }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-medium">{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* 坐骑状态 */}
      {activeTab === 'mount' && (
        <div className="space-y-6">
          {/* 坐骑统计 */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">坐骑统计</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg p-4 text-center">
                <Route className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-2xl font-bold text-white mb-1">{mountStats.totalDistance}</div>
                <div className="text-blue-100 text-sm">总里程 (km)</div>
              </div>
              
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-4 text-center">
                <Clock className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-2xl font-bold text-white mb-1">{Math.floor(mountStats.totalTime / 60000)}</div>
                <div className="text-green-100 text-sm">总时长 (分钟)</div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-4 text-center">
                <MapPin className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-lg font-bold text-white mb-1">
                  {rideLocations.find(l => l.id === mountStats.favoriteLocation)?.name || '未知'}
                </div>
                <div className="text-purple-100 text-sm">最爱地点</div>
              </div>
              
              <div className="bg-gradient-to-r from-yellow-600 to-orange-600 rounded-lg p-4 text-center">
                <Star className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-2xl font-bold text-white mb-1">{totalBonuses.style}</div>
                <div className="text-yellow-100 text-sm">风格值</div>
              </div>
            </div>
          </div>
          
          {/* 当前装备 */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">当前装备</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['saddle', 'bridle', 'armor', 'decoration'].map(type => {
                const typeNames = {
                  saddle: '马鞍',
                  bridle: '缰绳',
                  armor: '护甲',
                  decoration: '装饰'
                };
                
                const equipped = selectedEquipment[type];
                const equipment = equipped ? equipmentData.find(e => e.id === equipped) : null;
                
                return (
                  <div key={type} className="bg-slate-700 rounded-lg p-4">
                    <h4 className="text-white font-bold mb-2">{typeNames[type as keyof typeof typeNames]}</h4>
                    {equipment ? (
                      <div>
                        <div className={`text-sm font-medium mb-1 ${getRarityTextColor(equipment.rarity)}`}>
                          {equipment.name}
                        </div>
                        <div className="text-xs text-gray-400 space-y-1">
                          {Object.entries(equipment.bonuses).map(([key, value]) => (
                            <div key={key}>
                              {key}: +{value}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-gray-500 text-sm">未装备</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 装备管理 */}
      {activeTab === 'equipment' && (
        <div className="space-y-6">
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">可用装备</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {equipmentData.map(equipment => {
                const isEquipped = selectedEquipment[equipment.type] === equipment.id;
                const canAfford = playerCoins >= equipment.price;
                const meetsRequirements = (!equipment.requirements.level || currentBeast.level >= equipment.requirements.level) &&
                                        (!equipment.requirements.element || currentBeast.element === equipment.requirements.element);
                
                return (
                  <div key={equipment.id} className={`bg-gradient-to-r ${getRarityColor(equipment.rarity)} rounded-lg p-4 border-2 ${
                    isEquipped ? 'border-green-400' : 'border-transparent'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-bold">{equipment.name}</h4>
                      {isEquipped && <CheckCircle className="w-5 h-5 text-green-400" />}
                      {!equipment.unlocked && <Lock className="w-5 h-5 text-gray-400" />}
                    </div>
                    
                    <p className="text-gray-200 text-sm mb-3">{equipment.description}</p>
                    
                    <div className="space-y-2 mb-3">
                      <div className="text-xs text-gray-200">属性加成:</div>
                      {Object.entries(equipment.bonuses).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-gray-300">{key}:</span>
                          <span className={value && value > 0 ? 'text-green-400' : 'text-red-400'}>
                            {value && value > 0 ? '+' : ''}{value}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Coins className="w-4 h-4 text-yellow-400" />
                        <span className={`text-sm font-bold ${
                          canAfford ? 'text-white' : 'text-red-400'
                        }`}>{equipment.price}</span>
                      </div>
                      
                      <button
                        onClick={() => equipItem(equipment)}
                        disabled={!equipment.unlocked || !canAfford || !meetsRequirements || isEquipped}
                        className={`px-3 py-1 rounded text-sm font-medium transition-colors duration-200 ${
                          isEquipped
                            ? 'bg-green-600 text-white cursor-default'
                            : equipment.unlocked && canAfford && meetsRequirements
                            ? 'bg-purple-600 hover:bg-purple-700 text-white'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {isEquipped ? '已装备' : '装备'}
                      </button>
                    </div>
                    
                    {equipment.requirements.level && currentBeast.level < equipment.requirements.level && (
                      <div className="mt-2 text-xs text-red-400">
                        需要等级 {equipment.requirements.level}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 外观定制 */}
      {activeTab === 'customize' && (
        <div className="space-y-6">
          {['color', 'pattern', 'accessory', 'effect'].map(category => {
            const categoryNames = {
              color: '颜色',
              pattern: '图案',
              accessory: '配饰',
              effect: '特效'
            };
            
            const options = customizationOptions.filter(opt => opt.category === category);
            
            return (
              <div key={category} className="bg-slate-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">{categoryNames[category as keyof typeof categoryNames]}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {options.map(option => {
                    const isSelected = customization[category] === option.id;
                    const canAfford = playerCoins >= option.price;
                    
                    return (
                      <div key={option.id} className={`bg-slate-700 rounded-lg p-4 border-2 transition-all duration-200 ${
                        isSelected ? 'border-purple-400' : 'border-transparent hover:border-slate-500'
                      }`}>
                        <div className={`w-full h-16 rounded-lg mb-3 ${
                          option.preview.startsWith('bg-') ? option.preview : 'bg-gradient-to-r from-gray-500 to-gray-600'
                        } flex items-center justify-center`}>
                          {option.preview === 'wings' && <Wind className="w-8 h-8 text-white" />}
                          {option.preview === 'crown' && <Crown className="w-8 h-8 text-yellow-400" />}
                          {option.preview === 'sparkle' && <Sparkles className="w-8 h-8 text-yellow-400" />}
                          {option.preview === 'flame' && <Flame className="w-8 h-8 text-red-400" />}
                        </div>
                        
                        <h4 className="text-white font-medium text-sm mb-2">{option.name}</h4>
                        
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-1">
                            <Coins className="w-3 h-3 text-yellow-400" />
                            <span className={`text-xs font-bold ${
                              canAfford ? 'text-white' : 'text-red-400'
                            }`}>{option.price}</span>
                          </div>
                          
                          {!option.unlocked && <Lock className="w-4 h-4 text-gray-400" />}
                          {isSelected && <CheckCircle className="w-4 h-4 text-green-400" />}
                        </div>
                        
                        <button
                          onClick={() => purchaseCustomization(option)}
                          disabled={!option.unlocked || !canAfford || isSelected}
                          className={`w-full py-1 rounded text-xs font-medium transition-colors duration-200 ${
                            isSelected
                              ? 'bg-green-600 text-white cursor-default'
                              : option.unlocked && canAfford
                              ? 'bg-purple-600 hover:bg-purple-700 text-white'
                              : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {isSelected ? '已选择' : '选择'}
                        </button>
                        
                        {option.requirements?.level && playerLevel < option.requirements.level && (
                          <div className="mt-1 text-xs text-red-400">
                            需要等级 {option.requirements.level}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 骑行探索 */}
      {activeTab === 'ride' && (
        <div className="space-y-6">
          {/* 当前骑行状态 */}
          {isRiding && currentRide && (
            <div className="bg-gradient-to-r from-green-800 to-blue-800 rounded-xl p-6 border border-green-500">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">骑行中...</h3>
                <button
                  onClick={endRiding}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white font-medium transition-colors duration-200"
                >
                  结束骑行
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">{currentRide.distance}</div>
                  <div className="text-green-200">距离 (km)</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    {Math.floor((Date.now() - currentRide.startTime) / 60000)}
                  </div>
                  <div className="text-blue-200">时长 (分钟)</div>
                </div>
                
                <div className="text-center">
                  <div className="text-lg font-bold text-white mb-1">
                    {rideLocations.find(l => l.id === currentRide.location)?.name}
                  </div>
                  <div className="text-purple-200">当前地点</div>
                </div>
              </div>
            </div>
          )}
          
          {/* 地点选择 */}
          {!isRiding && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">选择探索地点</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {rideLocations.map(location => {
                  const Icon = location.icon;
                  const isSelected = rideLocation === location.id;
                  const difficultyColor = location.difficulty === 'easy' ? 'text-green-400' :
                                         location.difficulty === 'medium' ? 'text-yellow-400' : 'text-red-400';
                  
                  return (
                    <button
                      key={location.id}
                      onClick={() => setRideLocation(location.id)}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                        isSelected
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-slate-600 bg-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="text-white font-bold">{location.name}</h4>
                          <p className={`text-sm ${difficultyColor}`}>
                            {location.difficulty === 'easy' ? '简单' :
                             location.difficulty === 'medium' ? '中等' : '困难'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-yellow-400" />
                          <span className="text-sm text-gray-300">+{location.experience} 经验</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              
              <div className="text-center">
                <button
                  onClick={startRiding}
                  disabled={!rideLocation}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg text-white font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  开始骑行
                </button>
              </div>
            </div>
          )}
          
          {/* 骑行提示 */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-3">骑行提示</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span>装备更好的装备可以提高骑行效率</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="w-4 h-4 text-yellow-400" />
                <span>不同地点提供不同的经验奖励</span>
              </div>
              <div className="flex items-center space-x-2">
                <Heart className="w-4 h-4 text-pink-400" />
                <span>骑行可以增进与神兽的感情</span>
              </div>
              <div className="flex items-center space-x-2">
                <Coins className="w-4 h-4 text-yellow-400" />
                <span>完成骑行可以获得金币奖励</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BeastMountInterface;