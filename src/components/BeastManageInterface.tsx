import React, { useState, useMemo } from 'react'
import { Beast, BeastType, BeastElement, BeastRarity } from '../types/beast'
import { useBeastStore } from '../store/beastStore'
import {
  Heart,
  Shield,
  Zap,
  Star,
  Crown,
  Sword,
  Activity,
  TrendingUp,
  Award,
  Clock,
  Users,
  Target,
  Flame,
  Droplets,
  Wind,
  Mountain,
  Sun,
  Moon,
  Sparkles,
  Eye,
  Settings,
  Edit,
  Trash2,
  Plus,
  Minus,
  RotateCcw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  BarChart3,
  Gauge,
  Timer,
  Trophy,
  Gift,
  RefreshCw,
  Search,
  Filter,
  SortAsc,
  SortDesc,
  Grid,
  List,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

interface BeastCardProps {
  beast: Beast;
  template: BeastTemplate;
  onSelect: (beast: Beast) => void;
  onFeed: (beast: Beast) => void;
  onRest: (beast: Beast) => void;
  onPlay: (beast: Beast) => void;
  onViewDetails: (beast: Beast) => void;
  onMount: (beast: Beast) => void;
  onBattle: (beast: Beast) => void;
}

const BeastCard: React.FC<BeastCardProps> = ({
  beast,
  template,
  onSelect,
  onFeed,
  onRest,
  onPlay,
  onViewDetails,
  onMount,
  onBattle
}) => {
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

  const getStateColor = (state: string) => {
    const colors = {
      idle: 'text-green-400',
      training: 'text-yellow-400',
      battle: 'text-red-400',
      resting: 'text-blue-400',
      mounted: 'text-purple-400'
    };
    return colors[state as keyof typeof colors] || 'text-gray-400';
  };

  const getStateText = (state: string) => {
    const texts = {
      idle: '空闲',
      training: '训练中',
      battle: '战斗中',
      resting: '休息中',
      mounted: '骑乘中'
    };
    return texts[state as keyof typeof texts] || '未知';
  };

  const healthPercentage = (beast.attributes.health / beast.attributes.maxHealth) * 100;
  const manaPercentage = (beast.attributes.mana / beast.attributes.maxMana) * 100;
  const expPercentage = (beast.experience / beast.maxExperience) * 100;

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 hover:border-blue-500 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20">
      {/* 神兽头部信息 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${getElementColor(template.element)} flex items-center justify-center text-white font-bold text-lg`}>
            {template.name.charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{beast.name}</h3>
            <p className="text-sm text-gray-400">{template.name}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            {Array.from({ length: template.rarity }).map((_, i) => (
              <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
            ))}
          </div>
          <span className={`text-sm font-medium ${getStateColor(beast.currentState)}`}>
            {getStateText(beast.currentState)}
          </span>
        </div>
      </div>

      {/* 等级和经验 */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">等级 {beast.level}</span>
          <span className="text-sm text-gray-400">{beast.experience}/{beast.maxExperience}</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${expPercentage}%` }}
          />
        </div>
      </div>

      {/* 属性显示 */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center space-x-2">
          <Heart className="w-4 h-4 text-red-400" />
          <div className="flex-1">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>生命</span>
              <span>{beast.attributes.health}/{beast.attributes.maxHealth}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
              <div 
                className="bg-red-400 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${healthPercentage}%` }}
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-blue-400" />
          <div className="flex-1">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>法力</span>
              <span>{beast.attributes.mana}/{beast.attributes.maxMana}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
              <div 
                className="bg-blue-400 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${manaPercentage}%` }}
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Swords className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-gray-400">攻击</span>
          </div>
          <span className="text-sm text-white font-medium">{beast.attributes.attack}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-xs text-gray-400">防御</span>
          </div>
          <span className="text-sm text-white font-medium">{beast.attributes.defense}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Wind className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-gray-400">速度</span>
          </div>
          <span className="text-sm text-white font-medium">{beast.attributes.speed}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Brain className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-gray-400">智力</span>
          </div>
          <span className="text-sm text-white font-medium">{beast.attributes.intelligence}</span>
        </div>
      </div>

      {/* 状态指标 */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">忠诚</div>
          <div className="text-sm font-medium text-pink-400">{beast.status.loyalty}%</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">心情</div>
          <div className="text-sm font-medium text-yellow-400">{beast.status.mood}%</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">饥饿</div>
          <div className="text-sm font-medium text-orange-400">{beast.status.hunger}%</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">疲劳</div>
          <div className="text-sm font-medium text-red-400">{beast.status.fatigue}%</div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={() => onFeed(beast)}
          className="flex items-center justify-center p-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors duration-200"
          title="喂食"
        >
          <Utensils className="w-4 h-4 text-white" />
        </button>
        
        <button
          onClick={() => onRest(beast)}
          className="flex items-center justify-center p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200"
          title="休息"
        >
          <Bed className="w-4 h-4 text-white" />
        </button>
        
        <button
          onClick={() => onPlay(beast)}
          className="flex items-center justify-center p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors duration-200"
          title="玩耍"
        >
          <Play className="w-4 h-4 text-white" />
        </button>
        
        <button
          onClick={() => onViewDetails(beast)}
          className="flex items-center justify-center p-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors duration-200"
          title="详情"
        >
          <Eye className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* 高级操作 */}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button
          onClick={() => onMount(beast)}
          disabled={beast.currentState !== 'idle' || !template.mountConfig}
          className="flex items-center justify-center space-x-1 p-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors duration-200"
        >
          <Crown className="w-4 h-4 text-white" />
          <span className="text-xs text-white">骑乘</span>
        </button>
        
        <button
          onClick={() => onBattle(beast)}
          disabled={beast.currentState !== 'idle'}
          className="flex items-center justify-center space-x-1 p-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors duration-200"
        >
          <Mountain className="w-4 h-4 text-white" />
          <span className="text-xs text-white">战斗</span>
        </button>
      </div>
    </div>
  );
};

const BeastManageInterface: React.FC = () => {
  const {
    beasts,
    templates,
    items,
    activeBeast,
    mountedBeast,
    initializeStore,
    setCurrentView,
    setSelectedBeast,
    feedBeast,
    restBeast,
    playWithBeast,
    mountBeast,
    dismountBeast,
    enterBattle,
    addItem
  } = useBeastStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterElement, setFilterElement] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('level');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    initializeStore();
    // 初始化一些物品用于测试
    addItem('spirit_fruit', 10);
    addItem('mana_crystal', 5);
    addItem('strength_pill', 3);
  }, [initializeStore, addItem]);

  // 过滤和排序神兽
  const filteredBeasts = beasts
    .filter(beast => {
      const template = templates.find(t => t.id === beast.templateId);
      if (!template) return false;
      
      const matchesSearch = beast.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || template.type === filterType;
      const matchesElement = filterElement === 'all' || template.element === filterElement;
      
      return matchesSearch && matchesType && matchesElement;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'level':
          return b.level - a.level;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'loyalty':
          return b.status.loyalty - a.status.loyalty;
        case 'power':
          return (b.attributes.attack + b.attributes.defense) - (a.attributes.attack + a.attributes.defense);
        default:
          return 0;
      }
    });

  const handleFeedBeast = (beast: Beast) => {
    // 简单的喂食逻辑，使用灵果
    const success = feedBeast(beast.id, 'spirit_fruit');
    if (!success) {
      alert('没有足够的灵果或神兽无法进食！');
    }
  };

  const handleRestBeast = (beast: Beast) => {
    restBeast(beast.id);
  };

  const handlePlayWithBeast = (beast: Beast) => {
    playWithBeast(beast.id);
  };

  const handleViewDetails = (beast: Beast) => {
    setSelectedBeast(beast.id);
    setCurrentView('details');
  };

  const handleMountBeast = (beast: Beast) => {
    if (mountedBeast) {
      dismountBeast();
    }
    const success = mountBeast(beast.id);
    if (!success) {
      alert('该神兽无法作为坐骑或当前状态不允许骑乘！');
    }
  };

  const handleBattleBeast = (beast: Beast) => {
    enterBattle(beast.id);
    setCurrentView('battle');
  };

  const uniqueTypes = [...new Set(templates.map(t => t.type))];
  const uniqueElements = [...new Set(templates.map(t => t.element))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-2">
          神兽管理
        </h1>
        <p className="text-gray-400">管理你的神兽伙伴，培养强大的战斗力量</p>
      </div>

      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">总神兽数</p>
              <p className="text-white text-2xl font-bold">{beasts.length}</p>
            </div>
            <Heart className="w-8 h-8 text-blue-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">活跃神兽</p>
              <p className="text-white text-2xl font-bold">{beasts.filter(b => b.isActive).length}</p>
            </div>
            <Star className="w-8 h-8 text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">当前坐骑</p>
              <p className="text-white text-lg font-bold">{mountedBeast ? mountedBeast.name : '无'}</p>
            </div>
            <Crown className="w-8 h-8 text-purple-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-orange-600 to-orange-700 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">战斗神兽</p>
              <p className="text-white text-lg font-bold">{activeBeast ? activeBeast.name : '无'}</p>
            </div>
            <Swords className="w-8 h-8 text-orange-200" />
          </div>
        </div>
      </div>

      {/* 搜索和过滤 */}
      <div className="bg-slate-800 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="搜索神兽名称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200"
          >
            <Filter className="w-4 h-4 text-white" />
            <span className="text-white">过滤</span>
          </button>
          
          <button
            onClick={() => setCurrentView('capture')}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors duration-200"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="text-white">捕获神兽</span>
          </button>
        </div>
        
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-700">
            <div>
              <label className="block text-sm text-gray-400 mb-2">神兽类型</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">全部类型</option>
                {uniqueTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-2">元素属性</label>
              <select
                value={filterElement}
                onChange={(e) => setFilterElement(e.target.value)}
                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">全部元素</option>
                {uniqueElements.map(element => (
                  <option key={element} value={element}>{element}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-2">排序方式</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="level">等级</option>
                <option value="name">名称</option>
                <option value="loyalty">忠诚度</option>
                <option value="power">战斗力</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 神兽列表 */}
      {filteredBeasts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-4">暂无神兽</div>
          <button
            onClick={() => setCurrentView('capture')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors duration-200"
          >
            去捕获神兽
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBeasts.map(beast => {
            const template = templates.find(t => t.id === beast.templateId);
            if (!template) return null;
            
            return (
              <BeastCard
                key={beast.id}
                beast={beast}
                template={template}
                onSelect={setSelectedBeast}
                onFeed={handleFeedBeast}
                onRest={handleRestBeast}
                onPlay={handlePlayWithBeast}
                onViewDetails={handleViewDetails}
                onMount={handleMountBeast}
                onBattle={handleBattleBeast}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BeastManageInterface;