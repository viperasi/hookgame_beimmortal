import React, { useState, useEffect } from 'react';
import { useMoralityStore } from '../store/moralityStore';
import { moralityColors } from '../data/moralityData';
import {
  Scale,
  Heart,
  Zap,
  Crown,
  Shield,
  Sparkles,
  Yin,
  Yang,
  Eye,
  Star
} from 'lucide-react';

// 子组件导入（稍后创建）
import MoralityStatus from './morality/MoralityStatus';
import MoralChoice from './morality/MoralChoice';
import KarmaSystem from './morality/KarmaSystem';
import CultivationPath from './morality/CultivationPath';
import ReputationSystem from './morality/ReputationSystem';
import RedemptionSystem from './morality/RedemptionSystem';

type TabType = 'status' | 'choice' | 'karma' | 'cultivation' | 'reputation' | 'redemption';

interface TabConfig {
  id: TabType;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const tabs: TabConfig[] = [
  {
    id: 'status',
    name: '善恶状态',
    icon: <Scale className="w-5 h-5" />,
    description: '查看当前的道德倾向和心魔状态',
    color: 'from-blue-600 to-purple-600'
  },
  {
    id: 'choice',
    name: '道德选择',
    icon: <Heart className="w-5 h-5" />,
    description: '面临道德抉择，影响善恶值',
    color: 'from-red-500 to-pink-500'
  },
  {
    id: 'karma',
    name: '因果报应',
    icon: <Zap className="w-5 h-5" />,
    description: '查看业力积累和因果事件',
    color: 'from-yellow-500 to-orange-500'
  },
  {
    id: 'cultivation',
    name: '修行路径',
    icon: <Star className="w-5 h-5" />,
    description: '选择修行道路，影响成长方向',
    color: 'from-green-500 to-teal-500'
  },
  {
    id: 'reputation',
    name: '声望系统',
    icon: <Crown className="w-5 h-5" />,
    description: '管理在各个势力中的声望',
    color: 'from-purple-500 to-indigo-500'
  },
  {
    id: 'redemption',
    name: '救赎系统',
    icon: <Shield className="w-5 h-5" />,
    description: '通过善行来救赎过往的恶业',
    color: 'from-cyan-500 to-blue-500'
  }
];

const MoralityInterface: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('status');
  const { moralityState, initializeMorality, getMoralityTendency } = useMoralityStore();
  
  useEffect(() => {
    initializeMorality();
  }, [initializeMorality]);
  
  const tendency = getMoralityTendency();
  const tendencyColor = moralityColors[tendency];
  
  const renderTabContent = () => {
    switch (activeTab) {
      case 'status':
        return <MoralityStatus />;
      case 'choice':
        return <MoralChoice />;
      case 'karma':
        return <KarmaSystem />;
      case 'cultivation':
        return <CultivationPath />;
      case 'reputation':
        return <ReputationSystem />;
      case 'redemption':
        return <RedemptionSystem />;
      default:
        return <MoralityStatus />;
    }
  };
  
  const getMoralityIcon = () => {
    switch (tendency) {
      case 'saint':
        return <Sparkles className="w-6 h-6 text-white" />;
      case 'good':
        return <Yang className="w-6 h-6 text-yellow-300" />;
      case 'neutral':
        return <Scale className="w-6 h-6 text-gray-400" />;
      case 'evil':
        return <Yin className="w-6 h-6 text-red-400" />;
      case 'demon':
        return <Eye className="w-6 h-6 text-red-600" />;
      default:
        return <Scale className="w-6 h-6 text-gray-400" />;
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      {/* 顶部标题栏 */}
      <div className="bg-gradient-to-r from-slate-800/90 to-blue-800/90 backdrop-blur-sm border-b border-blue-500/30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div 
                className="p-3 rounded-xl shadow-lg"
                style={{ backgroundColor: tendencyColor + '40' }}
              >
                {getMoralityIcon()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">
                  善恶系统
                </h1>
                <p className="text-blue-200 text-sm">
                  道德抉择决定修仙之路，善恶业力影响因果报应
                </p>
              </div>
            </div>
            
            {/* 当前状态概览 */}
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-xs text-blue-300 mb-1">善恶值</div>
                <div 
                  className="text-lg font-bold"
                  style={{ color: tendencyColor }}
                >
                  {moralityState.morality}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-blue-300 mb-1">道德倾向</div>
                <div 
                  className="text-sm font-medium"
                  style={{ color: tendencyColor }}
                >
                  {tendency === 'saint' && '圣者'}
                  {tendency === 'good' && '善人'}
                  {tendency === 'neutral' && '中庸'}
                  {tendency === 'evil' && '恶人'}
                  {tendency === 'demon' && '魔头'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-blue-300 mb-1">心魔数量</div>
                <div className="text-lg font-bold text-red-400">
                  {moralityState.heartDemons.length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 主要内容区域 */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* 左侧导航 */}
          <div className="col-span-3">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-blue-500/30 p-4">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Scale className="w-5 h-5 mr-2 text-blue-400" />
                功能导航
              </h3>
              
              <div className="space-y-2">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full text-left p-3 rounded-lg transition-all duration-200 group ${
                        isActive
                          ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`${isActive ? 'text-white' : 'text-blue-400'}`}>
                          {tab.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{tab.name}</div>
                          <div className={`text-xs mt-1 ${
                            isActive ? 'text-blue-100' : 'text-slate-400'
                          }`}>
                            {tab.description}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              
              {/* 快速状态显示 */}
              <div className="mt-6 pt-4 border-t border-slate-600">
                <h4 className="text-sm font-medium text-slate-300 mb-3">快速状态</h4>
                
                {/* 善恶值进度条 */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>善恶值</span>
                    <span>{moralityState.morality}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.abs(moralityState.morality) / 10}%`,
                        backgroundColor: tendencyColor
                      }}
                    />
                  </div>
                </div>
                
                {/* 业力显示 */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-green-500/20 rounded p-2 text-center">
                    <div className="text-green-400 font-medium">
                      {moralityState.karma.good}
                    </div>
                    <div className="text-green-300">善业</div>
                  </div>
                  <div className="bg-red-500/20 rounded p-2 text-center">
                    <div className="text-red-400 font-medium">
                      {moralityState.karma.bad}
                    </div>
                    <div className="text-red-300">恶业</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* 右侧内容区域 */}
          <div className="col-span-9">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-blue-500/30 min-h-[600px]">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
      
      {/* 底部状态栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-sm border-t border-blue-500/30 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-slate-300">善恶系统运行中</span>
            </div>
            <div className="text-slate-400">
              总选择次数: {moralityState.statistics.totalChoices}
            </div>
            <div className="text-slate-400">
              善行: {moralityState.statistics.goodChoices} | 恶行: {moralityState.statistics.evilChoices}
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-slate-400">
            <span>上次更新: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoralityInterface;