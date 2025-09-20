import React, { useState, useEffect } from 'react';
import { useMoralityStore } from '../../store/moralityStore';
import { cultivationPaths } from '../../data/moralityData';
import { CultivationPath as CultivationPathType } from '../../types/morality';
import { Compass, Star, Zap, Heart, Skull, Balance, Lock, CheckCircle, ArrowRight } from 'lucide-react';

const CultivationPath: React.FC = () => {
  const { 
    goodness, 
    evil, 
    karma, 
    currentPath, 
    pathProgress, 
    choosePath, 
    advanceInPath,
    getMoralityLevel 
  } = useMoralityStore();
  
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // 检查路径是否可用
  const isPathAvailable = (path: CultivationPathType) => {
    return path.requirements.every(req => {
      switch (req.type) {
        case 'goodness':
          return goodness >= req.value;
        case 'evil':
          return evil >= req.value;
        case 'karma':
          return karma >= req.value;
        case 'balance':
          return Math.abs(goodness - evil) <= req.value;
        default:
          return true;
      }
    });
  };

  // 获取路径图标
  const getPathIcon = (pathType: string) => {
    switch (pathType) {
      case 'righteous':
        return <Heart className="w-8 h-8 text-blue-400" />;
      case 'evil':
        return <Skull className="w-8 h-8 text-red-400" />;
      case 'neutral':
        return <Balance className="w-8 h-8 text-gray-400" />;
      default:
        return <Star className="w-8 h-8 text-purple-400" />;
    }
  };

  // 获取路径颜色
  const getPathColor = (pathType: string) => {
    switch (pathType) {
      case 'righteous':
        return 'from-blue-500 to-cyan-400';
      case 'evil':
        return 'from-red-500 to-orange-400';
      case 'neutral':
        return 'from-gray-500 to-slate-400';
      default:
        return 'from-purple-500 to-pink-400';
    }
  };

  // 获取路径名称
  const getPathTypeName = (pathType: string) => {
    switch (pathType) {
      case 'righteous':
        return '正道';
      case 'evil':
        return '邪道';
      case 'neutral':
        return '中庸';
      default:
        return '特殊';
    }
  };

  // 处理路径选择
  const handlePathSelection = (pathId: string) => {
    if (currentPath && currentPath !== pathId) {
      setSelectedPath(pathId);
      setShowConfirmation(true);
    } else {
      choosePath(pathId);
    }
  };

  // 确认路径切换
  const confirmPathChange = () => {
    if (selectedPath) {
      choosePath(selectedPath);
      setSelectedPath(null);
      setShowConfirmation(false);
    }
  };

  // 取消路径切换
  const cancelPathChange = () => {
    setSelectedPath(null);
    setShowConfirmation(false);
  };

  // 获取当前路径信息
  const getCurrentPathInfo = () => {
    if (!currentPath) return null;
    return cultivationPaths.find(path => path.id === currentPath);
  };

  const currentPathInfo = getCurrentPathInfo();

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
          修行路径
        </h2>
        <p className="text-gray-400 mt-2">选择你的修行道路，决定未来的命运</p>
      </div>

      {/* 当前路径状态 */}
      {currentPathInfo && (
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center gap-4 mb-4">
            {getPathIcon(currentPathInfo.type)}
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-white">{currentPathInfo.name}</h3>
              <p className="text-gray-400">{getPathTypeName(currentPathInfo.type)}修行</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {pathProgress[currentPath] || 0}%
              </div>
              <div className="text-sm text-gray-400">修行进度</div>
            </div>
          </div>
          
          <p className="text-gray-300 mb-4">{currentPathInfo.description}</p>
          
          {/* 进度条 */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>初学</span>
              <span>小成</span>
              <span>大成</span>
              <span>圆满</span>
            </div>
            <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getPathColor(currentPathInfo.type)} transition-all duration-500`}
                style={{ width: `${pathProgress[currentPath] || 0}%` }}
              />
            </div>
          </div>
          
          {/* 当前阶段奖励 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-700/50 rounded-lg p-3">
              <h4 className="text-sm font-medium text-white mb-2">当前奖励</h4>
              <div className="space-y-1 text-xs text-gray-300">
                {currentPathInfo.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-3">
              <h4 className="text-sm font-medium text-white mb-2">修行加成</h4>
              <div className="space-y-1 text-xs text-gray-300">
                <div>修炼速度: +{Math.floor((pathProgress[currentPath] || 0) / 10)}%</div>
                <div>特殊效果: 根据路径而定</div>
              </div>
            </div>
          </div>
          
          {/* 继续修行按钮 */}
          <button
            onClick={() => advanceInPath()}
            className={`w-full mt-4 py-3 rounded-lg font-medium transition-all duration-200 bg-gradient-to-r ${getPathColor(currentPathInfo.type)} text-white hover:scale-[1.02]`}
          >
            继续修行 (+1% 进度)
          </button>
        </div>
      )}

      {/* 可选路径 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-purple-400" />
          {currentPath ? '切换路径' : '选择路径'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cultivationPaths.map((path) => {
            const isAvailable = isPathAvailable(path);
            const isCurrent = currentPath === path.id;
            
            return (
              <div
                key={path.id}
                className={`relative rounded-lg border-2 transition-all duration-300 ${
                  isCurrent
                    ? `border-blue-500 bg-blue-900/20`
                    : isAvailable
                    ? `border-gray-600 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-700/50 cursor-pointer`
                    : `border-gray-700 bg-gray-800/30 opacity-50`
                }`}
                onClick={() => isAvailable && !isCurrent && handlePathSelection(path.id)}
              >
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    {getPathIcon(path.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-lg font-semibold text-white">{path.name}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium bg-gradient-to-r ${getPathColor(path.type)} text-white`}>
                          {getPathTypeName(path.type)}
                        </span>
                        {isCurrent && (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-blue-600 text-white">
                            当前
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{path.description}</p>
                    </div>
                    
                    {!isAvailable && (
                      <Lock className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                  
                  {/* 要求 */}
                  <div className="mb-4">
                    <h5 className="text-sm font-medium text-white mb-2">修行要求:</h5>
                    <div className="space-y-1">
                      {path.requirements.map((req, index) => {
                        const isMet = (() => {
                          switch (req.type) {
                            case 'goodness':
                              return goodness >= req.value;
                            case 'evil':
                              return evil >= req.value;
                            case 'karma':
                              return karma >= req.value;
                            case 'balance':
                              return Math.abs(goodness - evil) <= req.value;
                            default:
                              return true;
                          }
                        })();
                        
                        return (
                          <div key={index} className={`flex items-center gap-2 text-xs ${
                            isMet ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {isMet ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : (
                              <Lock className="w-3 h-3" />
                            )}
                            <span>
                              {req.type === 'goodness' && `善值 ≥ ${req.value}`}
                              {req.type === 'evil' && `恶值 ≥ ${req.value}`}
                              {req.type === 'karma' && `业力 ≥ ${req.value}`}
                              {req.type === 'balance' && `善恶平衡度 ≤ ${req.value}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* 修行收益 */}
                  <div className="mb-4">
                    <h5 className="text-sm font-medium text-white mb-2">修行收益:</h5>
                    <div className="space-y-1">
                      {path.benefits.slice(0, 3).map((benefit, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs text-gray-300">
                          <Star className="w-3 h-3 text-yellow-400" />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* 选择按钮 */}
                  {isAvailable && !isCurrent && (
                    <button
                      className={`w-full py-2 rounded-lg font-medium transition-all duration-200 bg-gradient-to-r ${getPathColor(path.type)} text-white hover:scale-[1.02] flex items-center justify-center gap-2`}
                    >
                      <span>选择此路径</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 路径切换确认对话框 */}
      {showConfirmation && selectedPath && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">确认路径切换</h3>
            <p className="text-gray-300 mb-6">
              切换修行路径将重置当前进度，但会保留已获得的部分收益。确定要切换吗？
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmPathChange}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
              >
                确认切换
              </button>
              <button
                onClick={cancelPathChange}
                className="flex-1 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 修行指南 */}
      <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-lg p-6 border border-purple-700/50">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Compass className="w-5 h-5 text-purple-400" />
          修行指南
        </h3>
        
        <div className="space-y-2 text-sm text-gray-300">
          <p>• <strong>正道修行：</strong>需要较高善值，注重慈悲与正义，修炼稳定但缓慢</p>
          <p>• <strong>邪道修行：</strong>需要较高恶值，追求力量与支配，修炼快速但危险</p>
          <p>• <strong>中庸之道：</strong>需要善恶平衡，兼容并蓄，修炼平衡且全面</p>
          <p>• <strong>路径切换：</strong>可以随时切换路径，但会损失部分进度</p>
          <p>• <strong>修行进度：</strong>通过日常修炼和特殊事件来提升路径进度</p>
        </div>
      </div>
    </div>
  );
};

export default CultivationPath;