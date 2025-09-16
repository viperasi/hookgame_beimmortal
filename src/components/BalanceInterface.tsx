import { useGameStore } from '../store/gameStore'

const BalanceInterface = () => {
  const { player, resources } = useGameStore()

  // 计算体修对气修的加成
  const getBodyToQiBonus = () => {
    return bodyState.realm * 5; // 每个体修境界提供5%气修加成
  };

  // 计算气修对体修的加成
  const getQiToBodyBonus = () => {
    return Math.floor(player.level / 10) * 3; // 每10级气修提供3%体修经验加成
  };

  // 计算体修属性对装备效果的加成
  const getAttributeEquipmentBonus = () => {
    const totalAttributes = bodyState.strength + bodyState.constitution + bodyState.endurance;
    return Math.floor(totalAttributes / 100) * 2; // 每100点属性提供2%装备效果加成
  };

  const getBodyAttributeBonus = useGameStore(state => state.getBodyAttributeBonus)
  const getEquipmentBonus = useGameStore(state => state.getEquipmentBonus)
  
  // 计算各种平衡效果
  const bodyRealm = player.bodyCultivation.realm
  const cultivationLevel = Math.floor(player.cultivation / 100)
  const bodyAttributeBonus = getBodyAttributeBonus()
  const equipmentBonus = getEquipmentBonus()
  
  // 体修对气修的加成
  const bodyCultivationBonus = (bodyRealm - 1) * 5 // 百分比
  
  // 气修对体修的加成
  const cultivationToBodyBonus = cultivationLevel * 3 // 百分比
  const cultivationToAttributeBonus = Math.floor(cultivationLevel * 0.1)
  const cultivationBreakthroughBonus = Math.min(20, cultivationLevel * 2) // 百分比
  
  // 内力系统相关计算
  const internalEnergyLevel = player.internalEnergy.energyLevel
  const openMeridians = player.internalEnergy.meridians.filter(m => m.isUnlocked).length
  const activeTechniques = player.internalEnergy.techniques.filter(t => t.isActive).length
  
  // 内力对气修的加成
  const internalToQiBonus = Math.floor((internalEnergyLevel - 1) * 4) // 每个内力等级提供4%加成
  const meridianToQiBonus = Math.floor(openMeridians * 2) // 每条经脉提供2%加成
  
  // 内力对体修的加成
  const internalToBodyBonus = Math.floor(internalEnergyLevel * 0.8) // 内力等级提供体修属性加成
  
  // 气修和体修对内力的促进作用
  const qiToInternalBonus = Math.floor(cultivationLevel * 0.3) // 气修等级提供内力修炼效率加成
  const bodyToInternalBonus = Math.floor((bodyRealm - 1) * 2) // 体修境界提供内力容量加成
  
  // 体修对升级属性的加成
  const bodyToLevelUpBonus = {
    attack: Math.floor(bodyAttributeBonus.strength * 0.1),
    defense: Math.floor(bodyAttributeBonus.constitution * 0.1),
    speed: Math.floor(bodyAttributeBonus.agility * 0.1),
    maxHp: Math.floor(bodyAttributeBonus.endurance * 0.5)
  }
  
  // 体修对装备效果的加成
  const totalBodyAttributes = bodyAttributeBonus.strength + bodyAttributeBonus.constitution + 
                             bodyAttributeBonus.agility + bodyAttributeBonus.endurance
  const bodyToEquipmentBonus = Math.floor((totalBodyAttributes / 2000) * 100) // 百分比
  
  return (
    <div className="space-y-8">
      {/* 标题 */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 mb-4 flex items-center justify-center">
          <span className="text-3xl mr-3">⚖️</span>
          修炼平衡机制
        </h2>
        <p className="text-lg text-purple-600 bg-gradient-to-r from-purple-100 to-blue-100 p-4 rounded-2xl border border-purple-200">体修与气修相辅相成，互相促进修炼效率</p>
      </div>
      
      {/* 平衡效果展示 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* 体修对气修的加成 */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl border border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-2xl font-bold text-blue-800 mb-6 flex items-center">
            <span className="text-xl mr-3">📈</span>
            体修对气修的加成
          </h3>
          <div className="space-y-4">
            <div className="bg-white/70 p-4 rounded-xl border border-blue-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-blue-600 font-medium">境界加成:</span>
                <span className="text-2xl font-bold text-blue-800">+{bodyCultivationBonus}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-400 to-indigo-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, bodyCultivationBonus)}%` }}
                ></div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-4 rounded-xl border border-blue-200">
              <div className="text-sm text-blue-700 mb-2 flex items-center">
                <span className="text-sm mr-2">🎯</span>
                当前体修境界: {bodyRealm}级
              </div>
              <div className="text-xs text-blue-600 flex items-center">
                <span className="text-sm mr-2">✨</span>
                每个体修境界提供5%气修效率加成
              </div>
            </div>
          </div>
        </div>

        {/* 气修对体修的加成 */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-8 rounded-2xl border border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-2xl font-bold text-purple-800 mb-6 flex items-center">
            <span className="text-xl mr-3">⚡</span>
            气修对体修的加成
          </h3>
          <div className="space-y-4">
            <div className="bg-white/70 p-4 rounded-xl border border-purple-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-purple-600 font-medium">等级加成:</span>
                <span className="text-2xl font-bold text-purple-800">+{cultivationToBodyBonus}%</span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-purple-400 to-pink-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, cultivationToBodyBonus)}%` }}
                ></div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-xl border border-purple-200">
              <div className="text-sm text-purple-700 mb-2 flex items-center">
                <span className="text-sm mr-2">🎯</span>
                当前气修等级: {cultivationLevel}级
              </div>
              <div className="text-xs text-purple-600 flex items-center">
                <span className="text-sm mr-2">✨</span>
                每10级气修提供3%体修经验加成
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 体修对气修的影响 */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-lg border border-orange-200">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xl">🏋️</span>
          <h3 className="text-lg font-semibold text-orange-800">体修助力气修</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg border border-orange-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📈</span>
              <span className="font-medium text-orange-800">修炼效率提升</span>
            </div>
            <div className="text-sm text-gray-600 mb-1">
              当前体修境界：第{bodyRealm}重
            </div>
            <div className="text-lg font-bold text-orange-600">
              +{bodyCultivationBonus}% 气修获得
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-orange-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">⚔️</span>
              <span className="font-medium text-orange-800">升级属性加成</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">攻击力：</span>
                <span className="text-orange-600 font-medium">+{bodyToLevelUpBonus.attack}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">防御力：</span>
                <span className="text-orange-600 font-medium">+{bodyToLevelUpBonus.defense}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">速度：</span>
                <span className="text-orange-600 font-medium">+{bodyToLevelUpBonus.speed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">生命值：</span>
                <span className="text-orange-600 font-medium">+{bodyToLevelUpBonus.maxHp}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 bg-white p-4 rounded-lg border border-orange-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🛡️</span>
            <span className="font-medium text-orange-800">装备效果增强</span>
          </div>
          <div className="text-sm text-gray-600 mb-1">
            体修属性总和：{totalBodyAttributes.toLocaleString()}
          </div>
          <div className="text-lg font-bold text-orange-600">
            装备效果 +{bodyToEquipmentBonus}%
          </div>
        </div>
      </div>
      
      {/* 内力对气修和体修的影响 */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-lg border border-indigo-200">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xl">🌟</span>
          <h3 className="text-lg font-semibold text-indigo-800">内力助力修炼</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">⚡</span>
              <span className="font-medium text-indigo-800">内力助气修</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">内力等级：</span>
                <span className="text-indigo-600 font-medium">{internalEnergyLevel}级</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">开通经脉：</span>
                <span className="text-indigo-600 font-medium">{openMeridians}条</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">气修加成：</span>
                <span className="text-indigo-600 font-medium">+{internalToQiBonus + meridianToQiBonus}%</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🏋️</span>
              <span className="font-medium text-indigo-800">内力助体修</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">内力等级：</span>
                <span className="text-indigo-600 font-medium">{internalEnergyLevel}级</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">属性加成：</span>
                <span className="text-indigo-600 font-medium">+{internalToBodyBonus} 点</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">修炼效率：</span>
                <span className="text-indigo-600 font-medium">+{Math.floor(internalEnergyLevel * 0.5)}%</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 bg-white p-4 rounded-lg border border-indigo-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🔮</span>
            <span className="font-medium text-indigo-800">内功心法效果</span>
          </div>
          <div className="text-sm text-gray-600 mb-1">
            激活内功：{activeTechniques} 种
          </div>
          <div className="text-xs text-indigo-600 flex items-center">
            <span className="text-sm mr-2">✨</span>
            内功心法为修炼提供额外属性和效率加成
          </div>
        </div>
      </div>
      
      {/* 气修对体修的影响 */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-lg border border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xl">⚡</span>
          <h3 className="text-lg font-semibold text-blue-800">气修反哺体修</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📈</span>
              <span className="font-medium text-blue-800">体修效率</span>
            </div>
            <div className="text-sm text-gray-600 mb-1">
              气修等级：{cultivationLevel}
            </div>
            <div className="text-lg font-bold text-blue-600">
              +{cultivationToBodyBonus}% 体修获得
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🏋️</span>
              <span className="font-medium text-blue-800">属性训练</span>
            </div>
            <div className="text-sm text-gray-600 mb-1">
              额外属性获得
            </div>
            <div className="text-lg font-bold text-blue-600">
              +{cultivationToAttributeBonus} 点
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📊</span>
              <span className="font-medium text-blue-800">突破成功率</span>
            </div>
            <div className="text-sm text-gray-600 mb-1">
              境界突破加成
            </div>
            <div className="text-lg font-bold text-blue-600">
              +{cultivationBreakthroughBonus}%
            </div>
          </div>
        </div>
      </div>
      
      {/* 气修和体修对内力的促进 */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-lg border border-emerald-200">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xl">🔄</span>
          <h3 className="text-lg font-semibold text-emerald-800">双修促进内力</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">⚡</span>
              <span className="font-medium text-emerald-800">气修促内力</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">气修等级：</span>
                <span className="text-emerald-600 font-medium">{cultivationLevel}级</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">修炼效率：</span>
                <span className="text-emerald-600 font-medium">+{qiToInternalBonus}%</span>
              </div>
              <div className="text-xs text-emerald-600 mt-2">
                气修境界越高，内力修炼越顺畅
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🏋️</span>
              <span className="font-medium text-emerald-800">体修促内力</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">体修境界：</span>
                <span className="text-emerald-600 font-medium">第{bodyRealm}重</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">容量加成：</span>
                <span className="text-emerald-600 font-medium">+{bodyToInternalBonus}%</span>
              </div>
              <div className="text-xs text-emerald-600 mt-2">
                强健体魄为内力提供更大容量
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 bg-white p-4 rounded-lg border border-emerald-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🌊</span>
            <span className="font-medium text-emerald-800">三修平衡效果</span>
          </div>
          <div className="text-sm text-gray-600 mb-1">
            当前内力：{player.internalEnergy.currentEnergy}/{player.internalEnergy.maxEnergy}
          </div>
          <div className="text-xs text-emerald-600 flex items-center">
            <span className="text-sm mr-2">✨</span>
            气修、体修、内力三者相辅相成，平衡发展效果最佳
          </div>
        </div>
      </div>
      
      {/* 修炼状态总览 */}
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-8 rounded-2xl border border-amber-200 shadow-lg">
        <h3 className="text-2xl font-bold text-amber-800 mb-6 flex items-center">
          <span className="text-xl mr-3">⚡</span>
          修炼状态总览
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="text-center bg-white/70 p-4 rounded-xl border border-amber-200">
            <div className="text-3xl font-bold text-amber-800 mb-2">{bodyRealm}</div>
            <div className="text-sm text-amber-600 font-medium">体修境界</div>
          </div>
          <div className="text-center bg-white/70 p-4 rounded-xl border border-amber-200">
            <div className="text-3xl font-bold text-amber-800 mb-2">{cultivationLevel}</div>
            <div className="text-sm text-amber-600 font-medium">气修等级</div>
          </div>
          <div className="text-center bg-white/70 p-4 rounded-xl border border-amber-200">
            <div className="text-3xl font-bold text-amber-800 mb-2">{internalEnergyLevel}</div>
            <div className="text-sm text-amber-600 font-medium">内力等级</div>
          </div>
          <div className="text-center bg-white/70 p-4 rounded-xl border border-amber-200">
            <div className="text-3xl font-bold text-amber-800 mb-2">{openMeridians}</div>
            <div className="text-sm text-amber-600 font-medium">开通经脉</div>
          </div>
          <div className="text-center bg-white/70 p-4 rounded-xl border border-amber-200">
            <div className="text-3xl font-bold text-amber-800 mb-2">{totalBodyAttributes}</div>
            <div className="text-sm text-amber-600 font-medium">总属性</div>
          </div>
        </div>
      </div>
      
      {/* 修炼建议 */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl border border-green-200 shadow-lg">
        <h3 className="text-2xl font-bold text-green-800 mb-6 flex items-center">
          <span className="text-xl mr-3">🎯</span>
          修炼建议
        </h3>
        <div className="space-y-4">
          {bodyCultivationBonus < 25 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1">提升体修境界</div>
                <div className="text-sm text-green-600">当前体修境界较低，提升境界可获得更多气修加成</div>
              </div>
            </div>
          )}
          {cultivationToBodyBonus < 15 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1">提升气修等级</div>
                <div className="text-sm text-green-600">当前气修等级较低，提升等级可获得更多体修经验加成</div>
              </div>
            </div>
          )}
          {bodyToEquipmentBonus < 10 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1">强化肉身属性</div>
                <div className="text-sm text-green-600">提升力量、体质、耐力可增强装备效果</div>
              </div>
            </div>
          )}
          {internalEnergyLevel < 5 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1">提升内力等级</div>
                <div className="text-sm text-green-600">内力等级较低，提升内力可为气修和体修提供更多加成</div>
              </div>
            </div>
          )}
          {openMeridians < 3 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1">开通更多经脉</div>
                <div className="text-sm text-green-600">开通经脉可显著提升气修效率，建议优先开通主要经脉</div>
              </div>
            </div>
          )}
          {activeTechniques < 2 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1">学习内功心法</div>
                <div className="text-sm text-green-600">学习并激活更多内功心法，可获得额外的修炼加成</div>
              </div>
            </div>
          )}
          {bodyCultivationBonus >= 25 && cultivationToBodyBonus >= 15 && internalEnergyLevel >= 5 && openMeridians >= 3 && (
            <div className="bg-white/70 p-4 rounded-xl border border-green-200 flex items-start space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <div className="font-bold text-green-800 text-lg mb-1 flex items-center">
                  <span className="text-lg mr-2">✨</span>
                  三修平衡发展
                </div>
                <div className="text-sm text-green-600">气修、体修、内力三者发展均衡，继续保持当前修炼节奏</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default BalanceInterface