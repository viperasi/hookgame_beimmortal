import React from 'react';
import { useMoralityStore } from '../../store/moralityStore';
import { Heart, Zap, Crown, Shield, AlertTriangle, Star } from 'lucide-react';

const MoralityStatus: React.FC = () => {
  const {
    goodness,
    evil,
    karma,
    reputation,
    innerDemons,
    getMoralityLevel,
    getKarmaLevel,
    getReputationLevel
  } = useMoralityStore();

  const moralityLevel = getMoralityLevel();
  const karmaLevel = getKarmaLevel();
  const reputationLevel = getReputationLevel();

  const getMoralityColor = () => {
    if (goodness > evil) {
      return 'from-blue-400 to-cyan-300';
    } else if (evil > goodness) {
      return 'from-red-400 to-orange-300';
    }
    return 'from-gray-400 to-gray-300';
  };

  const getKarmaColor = () => {
    if (karma > 0) return 'from-green-400 to-emerald-300';
    if (karma < 0) return 'from-red-400 to-pink-300';
    return 'from-gray-400 to-gray-300';
  };

  const getReputationColor = () => {
    if (reputation > 70) return 'from-yellow-400 to-amber-300';
    if (reputation > 30) return 'from-blue-400 to-indigo-300';
    return 'from-gray-400 to-slate-300';
  };

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          善恶状态
        </h2>
        <p className="text-gray-400 mt-2">查看你的道德修为与业力状态</p>
      </div>

      {/* 善恶值显示 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-blue-400" />
            善恶平衡
          </h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${getMoralityColor()} text-white`}>
            {moralityLevel}
          </span>
        </div>
        
        <div className="space-y-3">
          {/* 善值 */}
          <div className="flex items-center justify-between">
            <span className="text-blue-300">善值</span>
            <span className="text-white font-medium">{goodness}</span>
          </div>
          
          {/* 恶值 */}
          <div className="flex items-center justify-between">
            <span className="text-red-300">恶值</span>
            <span className="text-white font-medium">{evil}</span>
          </div>
          
          {/* 善恶平衡条 */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>极恶</span>
              <span>中性</span>
              <span>至善</span>
            </div>
            <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getMoralityColor()} transition-all duration-500`}
                style={{ width: `${Math.min(100, Math.max(0, ((goodness - evil + 100) / 200) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 业力状态 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-green-400" />
            业力状态
          </h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${getKarmaColor()} text-white`}>
            {karmaLevel}
          </span>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-300">当前业力</span>
            <span className={`font-medium ${karma > 0 ? 'text-green-400' : karma < 0 ? 'text-red-400' : 'text-gray-400'}`}>
              {karma > 0 ? '+' : ''}{karma}
            </span>
          </div>
          
          {/* 业力进度条 */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>恶业</span>
              <span>中性</span>
              <span>善业</span>
            </div>
            <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getKarmaColor()} transition-all duration-500`}
                style={{ width: `${Math.min(100, Math.max(0, ((karma + 100) / 200) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 声望等级 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-yellow-400" />
            声望等级
          </h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${getReputationColor()} text-white`}>
            {reputationLevel}
          </span>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-300">声望值</span>
            <span className="text-white font-medium">{reputation}</span>
          </div>
          
          {/* 声望进度条 */}
          <div className="mt-4">
            <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getReputationColor()} transition-all duration-500`}
                style={{ width: `${reputation}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>
        </div>
      </div>

      {/* 心魔状态 */}
      {innerDemons.length > 0 && (
        <div className="bg-gray-800/50 rounded-lg p-6 border border-red-700/50">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <h3 className="text-lg font-semibold text-white">心魔缠身</h3>
          </div>
          
          <div className="space-y-3">
            {innerDemons.map((demon, index) => (
              <div key={index} className="bg-red-900/20 rounded-lg p-4 border border-red-700/30">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-red-300">{demon.name}</h4>
                  <span className="text-sm text-red-400">强度: {demon.intensity}</span>
                </div>
                <p className="text-sm text-gray-300">{demon.description}</p>
                
                {/* 心魔强度条 */}
                <div className="mt-3">
                  <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-500 to-red-400 transition-all duration-500"
                      style={{ width: `${demon.intensity}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 修为提示 */}
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg p-6 border border-blue-700/50">
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">修为感悟</h3>
        </div>
        
        <div className="space-y-2 text-sm text-gray-300">
          {goodness > evil ? (
            <p>• 你的善念占据主导，心境趋于平和，修炼速度提升</p>
          ) : evil > goodness ? (
            <p>• 你的恶念较重，需要警惕心魔入侵，建议多行善事</p>
          ) : (
            <p>• 你的善恶平衡，保持中庸之道，继续修行</p>
          )}
          
          {karma > 50 && (
            <p>• 善业深厚，天道眷顾，修炼时有几率获得额外收益</p>
          )}
          
          {karma < -50 && (
            <p>• 恶业缠身，需要通过救赎来净化业力</p>
          )}
          
          {reputation > 80 && (
            <p>• 声名远扬，在各大门派都有良好声誉</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MoralityStatus;