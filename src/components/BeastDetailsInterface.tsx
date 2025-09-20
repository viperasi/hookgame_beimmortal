import React, { useState, useEffect } from 'react'
import { Beast, BeastSkill, BeastElement, BeastRarity } from '../types/beast'
import { useBeastStore } from '../store/beastStore'
import {
  ArrowLeft,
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
  EyeOff,
  Brain,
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
  RefreshCw
} from 'lucide-react'

interface SkillCardProps {
  skill: BeastSkill;
  onUpgrade: (skillId: string) => void;
  canUpgrade: boolean;
}

const SkillCard: React.FC<SkillCardProps> = ({ skill, onUpgrade, canUpgrade }) => {
  const getSkillTypeColor = (type: string) => {
    const colors = {
      attack: 'from-red-500 to-orange-500',
      defense: 'from-blue-500 to-cyan-500',
      support: 'from-green-500 to-emerald-500',
      special: 'from-purple-500 to-pink-500'
    };
    return colors[type as keyof typeof colors] || 'from-gray-400 to-gray-600';
  };

  const getSkillTypeName = (type: string) => {
    const names = {
      attack: '攻击',
      defense: '防御',
      support: '辅助',
      special: '特殊'
    };
    return names[type as keyof typeof names] || '未知';
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg p-4 border border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${getSkillTypeColor(skill.type)} flex items-center justify-center`}>
            <Target className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="text-white font-medium">{skill.name}</h4>
            <p className="text-xs text-gray-400">{getSkillTypeName(skill.type)}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-white font-medium">Lv.{skill.level}</div>
          <div className="text-xs text-gray-400">{skill.experience}/{skill.maxExperience}</div>
        </div>
      </div>
      
      <p className="text-sm text-gray-300 mb-3">{skill.description}</p>
      
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="text-center">
          <div className="text-xs text-gray-400">威力</div>
          <div className="text-sm text-orange-400 font-medium">{skill.power}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400">消耗</div>
          <div className="text-sm text-blue-400 font-medium">{skill.manaCost}</div>
        </div>
      </div>
      
      <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
        <div 
          className={`bg-gradient-to-r ${getSkillTypeColor(skill.type)} h-2 rounded-full transition-all duration-300`}
          style={{ width: `${(skill.experience / skill.maxExperience) * 100}%` }}
        />
      </div>
      
      <button
        onClick={() => onUpgrade(skill.id)}
        disabled={!canUpgrade}
        className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-white text-sm transition-colors duration-200"
      >
        {canUpgrade ? '升级技能' : '经验不足'}
      </button>
    </div>
  );
};

const BeastDetailsInterface: React.FC = () => {
  const {
    selectedBeast,
    templates,
    skillTemplates,
    setCurrentView,
    setSelectedBeast,
    renameBeast,
    upgradeSkill,
    addSkill,
    removeSkill,
    resetBeast
  } = useBeastStore();

  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'stats' | 'history'>('overview');
  const [showAllSkills, setShowAllSkills] = useState(false);

  useEffect(() => {
    if (selectedBeast) {
      setNewName(selectedBeast.name);
    }
  }, [selectedBeast]);

  if (!selectedBeast) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-lg mb-4">未选择神兽</div>
          <button
            onClick={() => setCurrentView('manage')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors duration-200"
          >
            返回神兽管理
          </button>
        </div>
      </div>
    );
  }

  const template = templates.find(t => t.id === selectedBeast.templateId);
  if (!template) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-lg mb-4">神兽模板未找到</div>
          <button
            onClick={() => setCurrentView('manage')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors duration-200"
          >
            返回神兽管理
          </button>
        </div>
      </div>
    );
  }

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

  const handleSaveName = () => {
    if (newName.trim() && newName !== selectedBeast.name) {
      renameBeast(selectedBeast.id, newName.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setNewName(selectedBeast.name);
    setIsEditing(false);
  };

  const handleUpgradeSkill = (skillId: string) => {
    const success = upgradeSkill(selectedBeast.id, skillId);
    if (!success) {
      alert('技能升级失败！可能是经验不足或已达到最高等级。');
    }
  };

  const handleAddSkill = (skillTemplateId: string) => {
    const success = addSkill(selectedBeast.id, skillTemplateId);
    if (!success) {
      alert('技能学习失败！可能是已经学会该技能或不满足学习条件。');
    }
  };

  const handleRemoveSkill = (skillId: string) => {
    if (confirm('确定要遗忘这个技能吗？')) {
      removeSkill(selectedBeast.id, skillId);
    }
  };

  const handleResetBeast = () => {
    if (confirm('确定要重置这只神兽吗？这将清除所有成长数据！')) {
      resetBeast(selectedBeast.id);
    }
  };

  const healthPercentage = (selectedBeast.attributes.health / selectedBeast.attributes.maxHealth) * 100;
  const manaPercentage = (selectedBeast.attributes.mana / selectedBeast.attributes.maxMana) * 100;
  const expPercentage = (selectedBeast.experience / selectedBeast.maxExperience) * 100;

  const availableSkills = skillTemplates.filter(st => 
    !selectedBeast.skills.some(s => s.templateId === st.id) &&
    st.requiredLevel <= selectedBeast.level
  );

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

      {/* 神兽基本信息 */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${getElementColor(template.element)} flex items-center justify-center text-white font-bold text-2xl`}>
              {template.name.charAt(0)}
            </div>
            <div>
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="px-3 py-1 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-1 bg-green-600 hover:bg-green-700 rounded transition-colors duration-200"
                  >
                    <Save className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="p-1 bg-red-600 hover:bg-red-700 rounded transition-colors duration-200"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-bold text-white">{selectedBeast.name}</h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 bg-blue-600 hover:bg-blue-700 rounded transition-colors duration-200"
                  >
                    <Edit3 className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
              <div className="flex items-center space-x-4 mt-1">
                <p className="text-gray-400">{template.name}</p>
                <div className="flex items-center space-x-1">
                  {Array.from({ length: template.rarity }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <span className={`text-sm font-medium ${getStateColor(selectedBeast.currentState)}`}>
                  {getStateText(selectedBeast.currentState)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentView('training')}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white transition-colors duration-200"
            >
              培养
            </button>
            <button
              onClick={handleResetBeast}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors duration-200"
            >
              重置
            </button>
          </div>
        </div>

        {/* 等级和经验 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-lg font-medium text-white">等级 {selectedBeast.level}</span>
            <span className="text-gray-400">{selectedBeast.experience}/{selectedBeast.maxExperience}</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${expPercentage}%` }}
            />
          </div>
        </div>

        {/* 生命和法力 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Heart className="w-5 h-5 text-red-400" />
              <span className="text-white font-medium">生命值</span>
              <span className="text-gray-400">{selectedBeast.attributes.health}/{selectedBeast.attributes.maxHealth}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-red-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${healthPercentage}%` }}
              />
            </div>
          </div>
          
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-5 h-5 text-blue-400" />
              <span className="text-white font-medium">法力值</span>
              <span className="text-gray-400">{selectedBeast.attributes.mana}/{selectedBeast.attributes.maxMana}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${manaPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="bg-slate-800 rounded-xl mb-6">
        <div className="flex border-b border-slate-700">
          {[
            { id: 'overview', name: '概览', icon: Eye },
            { id: 'skills', name: '技能', icon: Target },
            { id: 'stats', name: '属性', icon: BarChart3 },
            { id: 'history', name: '历史', icon: Calendar }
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
          {/* 概览标签页 */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 基础属性 */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4">基础属性</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Swords className="w-5 h-5 text-orange-400" />
                      <span className="text-gray-300">攻击力</span>
                    </div>
                    <span className="text-white font-bold">{selectedBeast.attributes.attack}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-green-400" />
                      <span className="text-gray-300">防御力</span>
                    </div>
                    <span className="text-white font-bold">{selectedBeast.attributes.defense}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Wind className="w-5 h-5 text-cyan-400" />
                      <span className="text-gray-300">速度</span>
                    </div>
                    <span className="text-white font-bold">{selectedBeast.attributes.speed}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Brain className="w-5 h-5 text-purple-400" />
                      <span className="text-gray-300">智力</span>
                    </div>
                    <span className="text-white font-bold">{selectedBeast.attributes.intelligence}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Heart className="w-5 h-5 text-red-400" />
                      <span className="text-gray-300">体质</span>
                    </div>
                    <span className="text-white font-bold">{selectedBeast.attributes.constitution}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Star className="w-5 h-5 text-yellow-400" />
                      <span className="text-gray-300">幸运</span>
                    </div>
                    <span className="text-white font-bold">{selectedBeast.attributes.luck}</span>
                  </div>
                </div>
              </div>

              {/* 状态指标 */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4">状态指标</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-slate-700 rounded-lg">
                    <div className="text-2xl font-bold text-pink-400 mb-1">{selectedBeast.status.loyalty}%</div>
                    <div className="text-sm text-gray-400">忠诚度</div>
                  </div>
                  
                  <div className="text-center p-4 bg-slate-700 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-400 mb-1">{selectedBeast.status.mood}%</div>
                    <div className="text-sm text-gray-400">心情</div>
                  </div>
                  
                  <div className="text-center p-4 bg-slate-700 rounded-lg">
                    <div className="text-2xl font-bold text-orange-400 mb-1">{selectedBeast.status.hunger}%</div>
                    <div className="text-sm text-gray-400">饥饿度</div>
                  </div>
                  
                  <div className="text-center p-4 bg-slate-700 rounded-lg">
                    <div className="text-2xl font-bold text-red-400 mb-1">{selectedBeast.status.fatigue}%</div>
                    <div className="text-sm text-gray-400">疲劳度</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 技能标签页 */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">已学技能</h3>
                <button
                  onClick={() => setShowAllSkills(!showAllSkills)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200"
                >
                  {showAllSkills ? <EyeOff className="w-4 h-4 text-white" /> : <Eye className="w-4 h-4 text-white" />}
                  <span className="text-white">{showAllSkills ? '隐藏可学技能' : '显示可学技能'}</span>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedBeast.skills.map(skill => (
                  <div key={skill.id} className="relative">
                    <SkillCard
                      skill={skill}
                      onUpgrade={handleUpgradeSkill}
                      canUpgrade={skill.experience >= skill.maxExperience && skill.level < 10}
                    />
                    <button
                      onClick={() => handleRemoveSkill(skill.id)}
                      className="absolute top-2 right-2 p-1 bg-red-600 hover:bg-red-700 rounded transition-colors duration-200"
                      title="遗忘技能"
                    >
                      <Trash2 className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
              
              {showAllSkills && availableSkills.length > 0 && (
                <div>
                  <h4 className="text-md font-bold text-white mb-4">可学习技能</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableSkills.map(skillTemplate => (
                      <div key={skillTemplate.id} className="bg-slate-700 rounded-lg p-4 border border-slate-600">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="text-white font-medium">{skillTemplate.name}</h5>
                          <span className="text-xs text-gray-400">需要Lv.{skillTemplate.requiredLevel}</span>
                        </div>
                        <p className="text-sm text-gray-300 mb-3">{skillTemplate.description}</p>
                        <button
                          onClick={() => handleAddSkill(skillTemplate.id)}
                          className="w-full py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white text-sm transition-colors duration-200"
                        >
                          学习技能
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 属性标签页 */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">成长率</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(selectedBeast.growthRates).map(([key, value]) => {
                  const statNames = {
                    attack: '攻击成长',
                    defense: '防御成长',
                    speed: '速度成长',
                    intelligence: '智力成长',
                    constitution: '体质成长',
                    luck: '幸运成长'
                  };
                  return (
                    <div key={key} className="p-4 bg-slate-700 rounded-lg">
                      <div className="text-sm text-gray-400 mb-1">{statNames[key as keyof typeof statNames]}</div>
                      <div className="text-lg font-bold text-white">{(value * 100).toFixed(1)}%</div>
                    </div>
                  );
                })}
              </div>
              
              <h3 className="text-lg font-bold text-white">战斗统计</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">总战斗</div>
                  <div className="text-lg font-bold text-white">{selectedBeast.battleStats.totalBattles}</div>
                </div>
                
                <div className="p-4 bg-slate-700 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">胜利</div>
                  <div className="text-lg font-bold text-green-400">{selectedBeast.battleStats.wins}</div>
                </div>
                
                <div className="p-4 bg-slate-700 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">失败</div>
                  <div className="text-lg font-bold text-red-400">{selectedBeast.battleStats.losses}</div>
                </div>
                
                <div className="p-4 bg-slate-700 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">胜率</div>
                  <div className="text-lg font-bold text-blue-400">
                    {selectedBeast.battleStats.totalBattles > 0 
                      ? ((selectedBeast.battleStats.wins / selectedBeast.battleStats.totalBattles) * 100).toFixed(1)
                      : 0}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 历史标签页 */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">成长历史</h3>
              <div className="space-y-3">
                {selectedBeast.history.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    暂无历史记录
                  </div>
                ) : (
                  selectedBeast.history.slice().reverse().map((record, index) => (
                    <div key={index} className="flex items-center space-x-4 p-4 bg-slate-700 rounded-lg">
                      <div className="w-2 h-2 bg-blue-400 rounded-full" />
                      <div className="flex-1">
                        <div className="text-white">{record.event}</div>
                        <div className="text-sm text-gray-400">{new Date(record.timestamp).toLocaleString()}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BeastDetailsInterface;