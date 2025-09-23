import React, { useState } from 'react'
import { useFireStore } from '../../store/fireStore'
import { FireLevel, BASIC_FUELS, FIRE_LEVEL_NAMES } from '../../types/fire'

const FireInterface: React.FC = () => {
  const {
    state,
    igniteFire,
    extinguishFire,
    addFuel,
    upgradeFurnace,
    toggleAutoRefuel,
    getFuelCount
  } = useFireStore()
  
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'furnace' | 'skills' | 'achievements'>('overview')

  // 通知系统
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }
  

  
  // 获取火焰等级颜色
  const getFireLevelColor = (level: FireLevel) => {
    const colors = {
      [FireLevel.Spark]: 'text-gray-400',
      [FireLevel.SmallFlame]: 'text-yellow-400',
      [FireLevel.MediumFlame]: 'text-orange-400',
      [FireLevel.LargeFlame]: 'text-red-400',
      [FireLevel.IntenseFlame]: 'text-red-500',
      [FireLevel.SacredFlame]: 'text-red-600',
      [FireLevel.DivineFire]: 'text-purple-500',
      [FireLevel.ImmortalFire]: 'text-white'
    }
    return colors[level] || 'text-gray-400'
  }
  
  // 处理点火
  const handleIgnite = () => {
    const result = igniteFire()
    if (result.success) {
      showNotification('成功点燃火焰！', 'success')
    } else {
      showNotification(result.message, 'error')
    }
  }
  
  // 处理熄火
  const handleExtinguish = () => {
    extinguishFire()
    showNotification('火焰已熄灭', 'info')
  }
  
  // 处理添加燃料
  const handleAddFuel = (fuel: { id: string; name: string }) => {
    const success = addFuel(fuel.id, 1)
    if (success) {
      showNotification(`成功添加${fuel.name}`, 'success')
    } else {
      showNotification('添加燃料失败', 'error')
    }
  }
  
  // 处理炉子升级
  const handleUpgradeFurnace = () => {
    const success = upgradeFurnace()
    if (success) {
      showNotification('火炉升级成功', 'success')
    } else {
      showNotification('火炉升级失败', 'error')
    }
  }
  

  
  // 切换自动管理
  const handleToggleAutoManaging = () => {
    if (state.autoRefuel) {
      showNotification('已关闭自动管理', 'info')
    } else {
      showNotification('已开启自动管理', 'info')
    }
    toggleAutoRefuel()
  }
  
  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen">
      {/* 通知组件 */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-600' :
          notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`}>
          {notification.message}
        </div>
      )}
      
      {/* 标题和基本信息 */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-4 text-center">生火系统</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* 火焰状态 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">火焰状态</h3>
            <div className={`text-2xl font-bold ${getFireLevelColor(state.progress.currentLevel)}`}>
              {state.isActive ? FIRE_LEVEL_NAMES[state.progress.currentLevel as FireLevel] : '未点燃'}
            </div>
            <div className="mt-2">
              <div className="text-sm text-gray-400">温度</div>
              <div className="text-lg font-bold text-orange-400">
                {state.progress.temperature}°C
              </div>
            </div>
          </div>
          
          {/* 燃烧时间 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">燃烧时间</h3>
            <div className="text-2xl font-bold text-blue-400">
              {Math.floor(state.progress.burnTimeRemaining / 60)}:{(state.progress.burnTimeRemaining % 60).toString().padStart(2, '0')}
            </div>
            <div className="text-sm text-gray-400 mt-2">
              总燃烧时间: {Math.floor((state.totalBurnTime || 0) / 3600)}h
            </div>
          </div>
          
          {/* 炉子信息 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">炉子</h3>
            <div className="text-xl font-bold text-purple-400">
              {state.currentFurnace ? state.furnaces[state.currentFurnace]?.name || '未知炉子' : '无'}
            </div>
            <div className="text-sm text-gray-400 mt-2">
              效率: {state.currentFurnace ? ((state.furnaces[state.currentFurnace]?.efficiency || 1) * 100).toFixed(0) : 100}%
            </div>
          </div>
          
          {/* 自动管理控制 */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">自动管理</h3>
            <button
              onClick={handleToggleAutoManaging}
              className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
                state.autoRefuel 
                  ? 'bg-red-600 hover:bg-red-700 text-white' 
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {state.autoRefuel ? '停止管理' : '开始管理'}
            </button>
            <div className="text-xs text-gray-400 mt-2">
              自动添加燃料
            </div>
          </div>
        </div>
      </div>
      
      {/* 标签页导航 */}
      <div className="flex space-x-1 mb-6 bg-gray-800 p-1 rounded-lg">
        {[
          { id: 'overview', label: '总览', icon: '🔥' },
          { id: 'furnace', label: '炉子', icon: '🏺' },
          { id: 'skills', label: '技能', icon: '📜' },
          { id: 'achievements', label: '成就', icon: '🏆' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'overview' | 'furnace' | 'skills' | 'achievements')}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* 标签页内容 */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 火焰控制 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">火焰控制</h3>
            <div className="flex space-x-4 mb-4">
              <button
                onClick={handleIgnite}
                disabled={state.isActive}
                className="px-6 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
              >
                点火 (消耗木材 x1)
              </button>
              <button
                onClick={handleExtinguish}
                disabled={!state.isActive}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
              >
                熄火
              </button>
            </div>
            {state.isActive && (
              <div className="text-sm text-gray-400">
                当前火焰等级: {FIRE_LEVEL_NAMES[state.progress.currentLevel as keyof typeof FIRE_LEVEL_NAMES]} | 温度: {state.progress.temperature}°C
              </div>
            )}
          </div>
          
          {/* 燃料管理 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">燃料管理</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {BASIC_FUELS.map(fuel => (
                <div key={fuel.id} className="bg-gray-700 p-4 rounded-lg">
                  <div className="text-center mb-2">
                    <div className="text-2xl mb-1">{fuel.icon}</div>
                    <div className="text-sm font-semibold">{fuel.name}</div>
                  </div>
                  <div className="text-xs text-gray-400 mb-2">
                    燃烧时间: {fuel.burnTime}s<br/>
                    温度: +{fuel.heatValue}°C<br/>
                    拥有: {getFuelCount(fuel.id)}
                  </div>
                  <button
                    onClick={() => handleAddFuel(fuel.id)}
                    disabled={!state.isActive || getFuelCount(fuel.id) < 1}
                    className="w-full py-1 px-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-xs font-semibold transition-colors"
                  >
                    添加燃料
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          {/* 激活的效果 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">激活效果</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 激活效果开发中... */}
              <div className="bg-gray-700 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">激活效果系统开发中...</h4>
                  <span className="text-xs bg-gray-600 px-2 py-1 rounded">待开发</span>
                </div>
                <p className="text-sm text-gray-400">激活效果功能正在开发中，敬请期待...</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'furnace' && (
        <div className="space-y-6">
          {/* 炉子信息 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">炉子信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-lg font-semibold mb-2">当前炉子</h4>
                <div className="bg-gray-700 p-4 rounded-lg">
                  <div className="text-xl font-bold text-purple-400 mb-2">
                    {state.currentFurnace ? state.furnaces[state.currentFurnace]?.name || '未知炉子' : '无'}
                  </div>
                  <div className="text-sm text-gray-400 space-y-1">
                    <div>效率: {state.currentFurnace ? ((state.furnaces[state.currentFurnace]?.efficiency || 1) * 100).toFixed(0) : 100}%</div>
                    <div>温度: {state.progress.temperature}°C</div>
                    <div>等级: {state.progress.currentLevel}</div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold mb-2">升级炉子</h4>
                <div className="bg-gray-700 p-4 rounded-lg">
                  <button
                    onClick={handleUpgradeFurnace}
                    className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition-colors"
                  >
                    升级炉子
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'skills' && (
        <div className="space-y-6">
          {/* 技能列表 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">生火技能</h3>
            <div className="text-center text-gray-400 py-8">
              技能系统开发中...
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          {/* 成就列表 */}
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">生火成就</h3>
            <div className="text-center text-gray-400 py-8">
              成就系统开发中...
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FireInterface