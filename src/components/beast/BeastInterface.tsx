import React, { useState } from 'react'
import { ArrowLeft, Zap, Heart, Shield, Swords, Crown, MapPin } from 'lucide-react'
import Beast from '../../pages/Beast'
import BeastCapture from '../../pages/BeastCapture'
import BeastTraining from '../../pages/BeastTraining'
import BeastBattle from '../../pages/BeastBattle'
import { useBeastStore } from '../../store/beastStore'

interface BeastInterfaceProps {
  onBack?: () => void
}

type BeastTab = 'manage' | 'capture' | 'training' | 'battle' | 'mount'

export const BeastInterface: React.FC<BeastInterfaceProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<BeastTab>('manage')
  const { beasts, player } = useBeastStore()

  // 根据当前标签页渲染对应的界面
  const renderTabContent = () => {
    switch (activeTab) {
      case 'manage':
        return <Beast />
      case 'capture':
        return <BeastCapture />
      case 'training':
        return <BeastTraining />
      case 'battle':
        return <BeastBattle />
      case 'mount':
        return (
          <div className="text-center py-12">
            <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">坐骑系统</h3>
            <p className="text-gray-400">坐骑功能开发中...</p>
          </div>
        )
      default:
        return null
    }
  }

  // 标签页配置
  const tabs = [
    { id: 'manage' as BeastTab, name: '神兽管理', icon: Heart, description: '查看和管理你的神兽' },
    { id: 'capture' as BeastTab, name: '神兽获取', icon: MapPin, description: '探索野外，捕获新的神兽' },
    { id: 'training' as BeastTab, name: '神兽培养', icon: Zap, description: '训练神兽，提升属性和技能' },
    { id: 'battle' as BeastTab, name: '神兽战斗', icon: Swords, description: '配置神兽进行战斗' },
    { id: 'mount' as BeastTab, name: '坐骑系统', icon: Crown, description: '将神兽作为坐骑使用' }
  ]

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      {/* 头部导航 */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>返回</span>
              </button>
            )}
            <h1 className="text-2xl font-bold text-amber-400">神兽系统</h1>
          </div>
          
          {/* 玩家神兽统计 */}
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-red-400" />
              <span>拥有神兽: {beasts.length}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Crown className="w-4 h-4 text-yellow-400" />
              <span>当前坐骑: {player.currentMount ? '已装备' : '未装备'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-blue-400" />
              <span>战斗神兽: {player.battleBeasts.length}/3</span>
            </div>
          </div>
        </div>
        
        {/* 标签页导航 */}
        <div className="flex space-x-1 mt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-amber-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
                title={tab.description}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            )
          })}
        </div>
      </div>
      
      {/* 主要内容区域 */}
      <div className="p-6">
        {renderTabContent()}
      </div>
    </div>
  )
}

export default BeastInterface