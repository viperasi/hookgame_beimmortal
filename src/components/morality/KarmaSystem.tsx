import React, { useState, useEffect } from 'react';
import { useMoralityStore } from '../../store/moralityStore';
import { karmaEvents } from '../../data/moralityData';
import { KarmaEvent } from '../../types/morality';

// 定义历史事件类型
interface KarmaHistoryItem {
  eventId: string;
  timestamp: number;
  event: KarmaEvent;
}
import { Zap, Clock, TrendingUp, TrendingDown, Eye, Star, AlertTriangle, Gift } from 'lucide-react';

const KarmaSystem: React.FC = () => {
  const { karma, karmaHistory, triggerKarmaEvent } = useMoralityStore();
  const [activeEvents, setActiveEvents] = useState<KarmaEvent[]>([]);
  const [recentEvents, setRecentEvents] = useState<KarmaHistoryItem[]>([]);
  const [selectedTab, setSelectedTab] = useState<'active' | 'history' | 'prediction'>('active');

  // 检查并触发因果报应事件
  useEffect(() => {
    const checkKarmaEvents = () => {
      const availableEvents = karmaEvents.filter(event => {
        // 检查业力阈值
        if (event.karmaThreshold > 0 && karma < event.karmaThreshold) return false;
        if (event.karmaThreshold < 0 && karma > event.karmaThreshold) return false;
        
        // 检查是否已经触发过
        const alreadyTriggered = karmaHistory.some(h => h.eventId === event.id);
        if (alreadyTriggered && !event.repeatable) return false;
        
        return true;
      });
      
      setActiveEvents(availableEvents.slice(0, 3)); // 最多显示3个活跃事件
    };
    
    checkKarmaEvents();
  }, [karma, karmaHistory]);

  // 获取最近的因果报应记录
  useEffect(() => {
    const recent = karmaHistory
      .slice(-10)
      .reverse()
      .map(history => {
        const event = karmaEvents.find(e => e.id === history.eventId);
        return { ...history, event };
      })
      .filter(item => item.event);
    
    setRecentEvents(recent);
  }, [karmaHistory]);

  // 手动触发因果报应事件
  const handleTriggerEvent = (eventId: string) => {
    const result = triggerKarmaEvent(eventId);
    if (result) {
      // 可以添加一些视觉反馈
      console.log('因果报应事件触发:', result);
    }
  };

  // 获取业力等级颜色
  const getKarmaColor = () => {
    if (karma > 50) return 'text-green-400';
    if (karma > 0) return 'text-blue-400';
    if (karma > -50) return 'text-yellow-400';
    return 'text-red-400';
  };

  // 获取业力等级描述
  const getKarmaDescription = () => {
    if (karma > 80) return '功德圆满';
    if (karma > 50) return '善业深厚';
    if (karma > 20) return '善缘不断';
    if (karma > 0) return '小善积累';
    if (karma === 0) return '业力平衡';
    if (karma > -20) return '小恶缠身';
    if (karma > -50) return '恶业较重';
    if (karma > -80) return '业障深重';
    return '万劫不复';
  };

  // 预测未来可能的因果报应
  const getPredictedEvents = () => {
    return karmaEvents.filter(event => {
      if (event.karmaThreshold > 0) {
        return karma < event.karmaThreshold && karma > event.karmaThreshold - 30;
      } else {
        return karma > event.karmaThreshold && karma < event.karmaThreshold + 30;
      }
    }).slice(0, 5);
  };

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
          因果报应
        </h2>
        <p className="text-gray-400 mt-2">善恶终有报，天道好轮回</p>
      </div>

      {/* 当前业力状态 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-green-400" />
            当前业力状态
          </h3>
          <span className={`text-2xl font-bold ${getKarmaColor()}`}>
            {karma > 0 ? '+' : ''}{karma}
          </span>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-300">业力等级</span>
            <span className={`font-medium ${getKarmaColor()}`}>
              {getKarmaDescription()}
            </span>
          </div>
          
          {/* 业力进度条 */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>恶业</span>
              <span>中性</span>
              <span>善业</span>
            </div>
            <div className="relative h-4 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`absolute top-0 left-0 h-full transition-all duration-500 ${
                  karma > 0 ? 'bg-gradient-to-r from-green-500 to-blue-500' : 
                  karma < 0 ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                  'bg-gradient-to-r from-gray-500 to-gray-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, ((karma + 100) / 200) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="flex space-x-1 bg-gray-800/50 rounded-lg p-1 border border-gray-700">
        {[
          { key: 'active', label: '活跃事件', icon: Eye },
          { key: 'history', label: '历史记录', icon: Clock },
          { key: 'prediction', label: '未来预测', icon: Star }
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setSelectedTab(key as 'active' | 'history' | 'prediction')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md transition-all duration-200 ${
              selectedTab === key
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
      </div>

      {/* 活跃事件 */}
      {selectedTab === 'active' && (
        <div className="space-y-4">
          {activeEvents.length > 0 ? (
            activeEvents.map((event) => (
              <div key={event.id} className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {event.type === 'positive' ? (
                        <Gift className="w-5 h-5 text-green-400" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                      )}
                      <h4 className="text-lg font-semibold text-white">{event.title}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        event.type === 'positive' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                      }`}>
                        {event.type === 'positive' ? '善报' : '恶报'}
                      </span>
                    </div>
                    <p className="text-gray-300 mb-4">{event.description}</p>
                    
                    {/* 事件效果预览 */}
                    <div className="space-y-2">
                      {event.effects.goodnessChange !== 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">善值变化:</span>
                          <span className={event.effects.goodnessChange > 0 ? 'text-blue-400' : 'text-red-400'}>
                            {event.effects.goodnessChange > 0 ? '+' : ''}{event.effects.goodnessChange}
                          </span>
                        </div>
                      )}
                      {event.effects.evilChange !== 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">恶值变化:</span>
                          <span className={event.effects.evilChange > 0 ? 'text-red-400' : 'text-blue-400'}>
                            {event.effects.evilChange > 0 ? '+' : ''}{event.effects.evilChange}
                          </span>
                        </div>
                      )}
                      {event.effects.karmaChange !== 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">业力变化:</span>
                          <span className={event.effects.karmaChange > 0 ? 'text-green-400' : 'text-orange-400'}>
                            {event.effects.karmaChange > 0 ? '+' : ''}{event.effects.karmaChange}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleTriggerEvent(event.id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                      event.type === 'positive'
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                  >
                    接受{event.type === 'positive' ? '善报' : '恶报'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Eye className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">暂无活跃事件</h3>
              <p className="text-gray-500">继续修行，积累善恶业力，因果报应自会显现</p>
            </div>
          )}
        </div>
      )}

      {/* 历史记录 */}
      {selectedTab === 'history' && (
        <div className="space-y-4">
          {recentEvents.length > 0 ? (
            recentEvents.map((item) => (
              <div key={index} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {item.event.type === 'positive' ? (
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                      <h4 className="font-semibold text-white">{item.event.title}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        item.event.type === 'positive' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                      }`}>
                        {item.event.type === 'positive' ? '善报' : '恶报'}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-2">{item.event.description}</p>
                    <div className="text-xs text-gray-500">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className={`text-sm font-medium ${
                      item.event.effects.karmaChange > 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      业力 {item.event.effects.karmaChange > 0 ? '+' : ''}{item.event.effects.karmaChange}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">暂无历史记录</h3>
              <p className="text-gray-500">还没有经历过因果报应事件</p>
            </div>
          )}
        </div>
      )}

      {/* 未来预测 */}
      {selectedTab === 'prediction' && (
        <div className="space-y-4">
          {getPredictedEvents().map((event) => (
            <div key={event.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 opacity-75">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 text-purple-400" />
                    <h4 className="font-semibold text-white">{event.title}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      event.type === 'positive' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                    }`}>
                      预测
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-2">{event.description}</p>
                  <div className="text-xs text-purple-400">
                    需要业力: {event.karmaThreshold > 0 ? '≥' : '≤'} {Math.abs(event.karmaThreshold)}
                    （当前差距: {Math.abs(karma - event.karmaThreshold)}）
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {getPredictedEvents().length === 0 && (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">暂无预测事件</h3>
              <p className="text-gray-500">继续积累业力，未来的因果报应将会显现</p>
            </div>
          )}
        </div>
      )}

      {/* 因果法则说明 */}
      <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-lg p-6 border border-purple-700/50">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Zap className="w-5 h-5 text-purple-400" />
          因果法则
        </h3>
        
        <div className="space-y-2 text-sm text-gray-300">
          <p>• <strong>善有善报：</strong>积累善业将带来正面的因果报应，提升修为和机遇</p>
          <p>• <strong>恶有恶报：</strong>积累恶业将招致负面后果，需要通过救赎来化解</p>
          <p>• <strong>业力循环：</strong>每个行为都会产生相应的业力，影响未来的命运</p>
          <p>• <strong>时机成熟：</strong>因果报应的触发需要达到一定的业力阈值</p>
        </div>
      </div>
    </div>
  );
};

export default KarmaSystem;