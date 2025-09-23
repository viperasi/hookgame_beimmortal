import React, { useState, useEffect, useCallback } from 'react';
import { useMoralityStore } from '../../store/moralityStore';
import { moralChoices } from '../../data/moralityData';
import { MoralChoice as MoralChoiceType } from '../../types/morality';
import { Heart, Zap, Crown, Clock, CheckCircle, XCircle } from 'lucide-react';

const MoralChoice: React.FC = () => {
  const { makeChoice, choiceHistory } = useMoralityStore();
  const [currentChoice, setCurrentChoice] = useState<MoralChoiceType | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [choiceResult, setChoiceResult] = useState<{
    message: string;
    specialEffects?: string[];
  } | null>(null);

  // 获取随机道德选择事件
  const getRandomChoice = useCallback(() => {
    const availableChoices = moralChoices.filter(
      choice => !choiceHistory.some(history => history.choiceId === choice.id)
    );
    
    if (availableChoices.length === 0) {
      return null;
    }
    
    const randomIndex = Math.floor(Math.random() * availableChoices.length);
    return availableChoices[randomIndex];
  }, [choiceHistory]);

  // 初始化时获取一个随机选择
  useEffect(() => {
    if (!currentChoice) {
      setCurrentChoice(getRandomChoice());
    }
  }, [currentChoice, choiceHistory, getRandomChoice]);

  // 处理选择
  const handleChoice = (optionIndex: number) => {
    if (!currentChoice || showResult) return;
    
    setSelectedOption(optionIndex);
    const result = makeChoice(currentChoice.id, optionIndex);
    setChoiceResult(result);
    setShowResult(true);
    
    // 3秒后重置
    setTimeout(() => {
      setShowResult(false);
      setSelectedOption(null);
      setChoiceResult(null);
      setCurrentChoice(getRandomChoice());
    }, 3000);
  };

  // 获取选项的颜色样式
  const getOptionStyle = (option: {
    goodnessChange?: number;
    evilChange?: number;
    text: string;
    karmaChange?: number;
    reputationChange?: number;
  }, index: number) => {
    if (!showResult) {
      return 'bg-gray-800/50 hover:bg-gray-700/50 border-gray-600';
    }
    
    if (index === selectedOption) {
      if (option.goodnessChange > 0) {
        return 'bg-blue-900/50 border-blue-500';
      } else if (option.evilChange > 0) {
        return 'bg-red-900/50 border-red-500';
      }
      return 'bg-gray-800/50 border-gray-500';
    }
    
    return 'bg-gray-800/30 border-gray-700 opacity-50';
  };

  // 获取影响图标
  const getImpactIcon = (option: {
    goodnessChange?: number;
    evilChange?: number;
    karmaChange?: number;
    reputationChange?: number;
  }) => {
    const impacts = [];
    
    if (option.goodnessChange > 0) {
      impacts.push(<Heart key="good" className="w-4 h-4 text-blue-400" />);
    }
    if (option.evilChange > 0) {
      impacts.push(<XCircle key="evil" className="w-4 h-4 text-red-400" />);
    }
    if (option.karmaChange !== 0) {
      impacts.push(<Zap key="karma" className={`w-4 h-4 ${option.karmaChange > 0 ? 'text-green-400' : 'text-orange-400'}`} />);
    }
    if (option.reputationChange !== 0) {
      impacts.push(<Crown key="reputation" className={`w-4 h-4 ${option.reputationChange > 0 ? 'text-yellow-400' : 'text-gray-400'}`} />);
    }
    
    return impacts;
  };

  if (!currentChoice) {
    return (
      <div className="p-6 text-center">
        <div className="bg-gray-800/50 rounded-lg p-8 border border-gray-700">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">所有道德考验已完成</h3>
          <p className="text-gray-400">你已经经历了所有的道德选择，继续修行吧！</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          道德选择
        </h2>
        <p className="text-gray-400 mt-2">面对人生的道德考验，做出你的选择</p>
      </div>

      {/* 当前选择事件 */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">{currentChoice.title}</h3>
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            currentChoice.difficulty === 'easy' ? 'bg-green-900/50 text-green-300' :
            currentChoice.difficulty === 'medium' ? 'bg-yellow-900/50 text-yellow-300' :
            'bg-red-900/50 text-red-300'
          }`}>
            {currentChoice.difficulty === 'easy' ? '简单' :
             currentChoice.difficulty === 'medium' ? '中等' : '困难'}
          </span>
        </div>
        
        <p className="text-gray-300 leading-relaxed mb-6">
          {currentChoice.description}
        </p>
        
        {/* 选择选项 */}
        <div className="space-y-4">
          {currentChoice.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleChoice(index)}
              disabled={showResult}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-300 ${
                getOptionStyle(option, index)
              } ${!showResult ? 'hover:scale-[1.02] cursor-pointer' : 'cursor-default'}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-white font-medium mb-2">{option.text}</p>
                  
                  {/* 显示影响（仅在结果显示时） */}
                  {showResult && index === selectedOption && (
                    <div className="mt-3 space-y-2">
                      {option.goodnessChange > 0 && (
                        <div className="flex items-center gap-2 text-blue-300 text-sm">
                          <Heart className="w-4 h-4" />
                          <span>善值 +{option.goodnessChange}</span>
                        </div>
                      )}
                      {option.evilChange > 0 && (
                        <div className="flex items-center gap-2 text-red-300 text-sm">
                          <XCircle className="w-4 h-4" />
                          <span>恶值 +{option.evilChange}</span>
                        </div>
                      )}
                      {option.karmaChange !== 0 && (
                        <div className={`flex items-center gap-2 text-sm ${
                          option.karmaChange > 0 ? 'text-green-300' : 'text-orange-300'
                        }`}>
                          <Zap className="w-4 h-4" />
                          <span>业力 {option.karmaChange > 0 ? '+' : ''}{option.karmaChange}</span>
                        </div>
                      )}
                      {option.reputationChange !== 0 && (
                        <div className={`flex items-center gap-2 text-sm ${
                          option.reputationChange > 0 ? 'text-yellow-300' : 'text-gray-300'
                        }`}>
                          <Crown className="w-4 h-4" />
                          <span>声望 {option.reputationChange > 0 ? '+' : ''}{option.reputationChange}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* 影响图标预览 */}
                {!showResult && (
                  <div className="flex items-center gap-1 ml-4">
                    {getImpactIcon(option)}
                  </div>
                )}
                
                {/* 选中标记 */}
                {showResult && index === selectedOption && (
                  <CheckCircle className="w-6 h-6 text-green-400 ml-4 flex-shrink-0" />
                )}
              </div>
            </button>
          ))}
        </div>
        
        {/* 结果显示 */}
        {showResult && choiceResult && (
          <div className="mt-6 p-4 bg-gradient-to-r from-purple-900/30 to-blue-900/30 rounded-lg border border-purple-700/50">
            <h4 className="text-white font-semibold mb-2">选择结果</h4>
            <p className="text-gray-300 text-sm">{choiceResult.message}</p>
            
            {/* 特殊效果 */}
            {choiceResult.specialEffects && choiceResult.specialEffects.length > 0 && (
              <div className="mt-3">
                <p className="text-purple-300 text-sm font-medium">特殊效果：</p>
                <ul className="text-gray-300 text-sm mt-1 space-y-1">
                  {choiceResult.specialEffects.map((effect: string, index: number) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="w-1 h-1 bg-purple-400 rounded-full"></span>
                      {effect}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 历史选择记录 */}
      {choiceHistory.length > 0 && (
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            历史选择记录
          </h3>
          
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {choiceHistory.slice(-5).reverse().map((history, index) => {
              const choice = moralChoices.find(c => c.id === history.choiceId);
              if (!choice) return null;
              
              const option = choice.options[history.selectedOption];
              
              return (
                <div key={index} className="bg-gray-700/30 rounded-lg p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-medium text-sm">{choice.title}</h4>
                      <p className="text-gray-400 text-xs mt-1">{option.text}</p>
                    </div>
                    <div className="flex items-center gap-1 ml-3">
                      {getImpactIcon(option)}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {new Date(history.timestamp).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 提示信息 */}
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg p-4 border border-blue-700/50">
        <p className="text-sm text-gray-300">
          💡 <strong>提示：</strong>每个选择都会影响你的善恶值、业力和声望。选择时请仔细考虑，因为这些决定将影响你的修行道路和未来的机遇。
        </p>
      </div>
    </div>
  );
};

export default MoralChoice;