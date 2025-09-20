import React, { useState, useEffect } from 'react'
import { useBeastStore } from '../stores/beastStore'
import { Beast as BeastType, BeastFilter, BeastSort } from '../types/beast'
// 使用原生HTML元素和Tailwind CSS，不需要额外的UI组件库
import {
  Search,
  Plus,
  Filter,
  Star,
  Zap,
  Heart,
  Shield,
  Swords,
  Wind,
  Sparkles,
  Eye,
  Settings,
  TrendingUp
} from 'lucide-react'
import { cn } from '../utils/cn'

// 神兽卡片组件
const BeastCard: React.FC<{
  beast: BeastType
  onSelect: (beast: BeastType) => void
  isSelected: boolean
}> = ({ beast, onSelect, isSelected }) => {
  const { getBeastTemplate } = useBeastStore()
  const template = getBeastTemplate(beast.templateId)

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: 'bg-gray-100 text-gray-800 border-gray-200',
      rare: 'bg-blue-100 text-blue-800 border-blue-200',
      epic: 'bg-purple-100 text-purple-800 border-purple-200',
      legendary: 'bg-orange-100 text-orange-800 border-orange-200',
      mythical: 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[rarity as keyof typeof colors] || colors.common
  }

  const getStatusColor = (status: string) => {
    const colors = {
      idle: 'bg-green-100 text-green-800',
      training: 'bg-yellow-100 text-yellow-800',
      battle: 'bg-red-100 text-red-800',
      breeding: 'bg-pink-100 text-pink-800',
      injured: 'bg-gray-100 text-gray-800'
    }
    return colors[status as keyof typeof colors] || colors.idle
  }

  const hpPercentage = (beast.attributes.hp / beast.attributes.maxHp) * 100
  const expPercentage = (beast.experience % 100) // 简化的经验计算

  return (
    <div 
      className={cn(
        'bg-white rounded-lg shadow-md cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105',
        isSelected && 'ring-2 ring-blue-500 shadow-lg'
      )}
      onClick={() => onSelect(beast)}
    >
      <div className="p-4 pb-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{beast.name}</h3>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getRarityColor(beast.rarity)}`}>
              {beast.rarity}
            </span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(beast.status)}`}>
              {beast.status}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>Lv.{beast.level}</span>
          {template && (
            <span className="text-gray-400">• {template.name}</span>
          )}
        </div>
      </div>
      
      <div className="p-4 pt-0 space-y-3">
        {/* 3D模型预览区域 */}
        <div className="h-32 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <Sparkles className="w-8 h-8 mx-auto mb-2" />
            <span className="text-sm">3D模型</span>
          </div>
        </div>

        {/* 属性条 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Heart className="w-4 h-4 text-red-500" />
              <span>HP</span>
            </div>
            <span>{beast.attributes.hp}/{beast.attributes.maxHp}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-red-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${hpPercentage}%` }}
            />
          </div>
        </div>

        {/* 经验条 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span>EXP</span>
            </div>
            <span>{beast.experience}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${expPercentage}%` }}
            />
          </div>
        </div>

        {/* 核心属性 */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-1">
            <Swords className="w-4 h-4 text-orange-500" />
            <span>{beast.attributes.attack}</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-4 h-4 text-blue-500" />
            <span>{beast.attributes.defense}</span>
          </div>
          <div className="flex items-center gap-1">
            <Wind className="w-4 h-4 text-green-500" />
            <span>{beast.attributes.speed}</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-4 h-4 text-purple-500" />
            <span>{beast.attributes.spirit}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// 神兽详情面板
const BeastDetailPanel: React.FC<{
  beast: BeastType | null
  onClose: () => void
}> = ({ beast, onClose }) => {
  const { getBeastTemplate, getSkillTemplate } = useBeastStore()
  
  if (!beast) return null

  const template = getBeastTemplate(beast.templateId)
  const skills = beast.skills.map(skillId => getSkillTemplate(skillId)).filter(Boolean)

  return (
    <div className="h-full bg-white rounded-lg shadow-md">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{beast.name}</h2>
          <button 
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            onClick={onClose}
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="p-4 space-y-6">
        {/* 3D模型展示区域 */}
        <div className="h-48 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <Sparkles className="w-12 h-12 mx-auto mb-2" />
            <span>3D模型展示</span>
          </div>
        </div>

        {/* 基本信息 */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">基本信息</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">等级：</span>
              <span className="font-medium">Lv.{beast.level}</span>
            </div>
            <div>
              <span className="text-gray-600">稀有度：</span>
              <span className="ml-1 px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm">{beast.rarity}</span>
            </div>
            <div>
              <span className="text-gray-600">状态：</span>
              <span className="ml-1 px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm">{beast.status}</span>
            </div>
            <div>
              <span className="text-gray-600">经验：</span>
              <span className="font-medium">{beast.experience}</span>
            </div>
          </div>
        </div>

        {/* 属性详情 */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">属性详情</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                <span>生命值</span>
              </div>
              <span className="font-medium">{beast.attributes.hp}/{beast.attributes.maxHp}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Swords className="w-5 h-5 text-orange-500" />
                <span>攻击力</span>
              </div>
              <span className="font-medium">{beast.attributes.attack}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-500" />
                <span>防御力</span>
              </div>
              <span className="font-medium">{beast.attributes.defense}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="w-5 h-5 text-green-500" />
                <span>速度</span>
              </div>
              <span className="font-medium">{beast.attributes.speed}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-500" />
                <span>精神力</span>
              </div>
              <span className="font-medium">{beast.attributes.spirit}</span>
            </div>
          </div>
        </div>

        {/* 技能列表 */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">掌握技能</h3>
          <div className="space-y-2">
            {skills.map((skill) => (
              <div key={skill!.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">{skill!.name}</span>
                  <span className="px-2 py-1 border border-gray-300 rounded text-xs">{skill!.type}</span>
                </div>
                <p className="text-sm text-gray-600">{skill!.description}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                  <span>MP消耗: {skill!.mpCost}</span>
                  <span>冷却: {skill!.cooldown}回合</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2">
          <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors flex items-center justify-center">
            <Settings className="w-4 h-4 mr-2" />
            训练
          </button>
          <button className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-50 transition-colors flex items-center justify-center">
            <Swords className="w-4 h-4 mr-2" />
            战斗
          </button>
        </div>
      </div>
    </div>
  )
}

// 主界面组件
const Beast: React.FC = () => {
  const {
    getUserBeasts,
    selectedBeast,
    setSelectedBeast,
    getBeastStats
  } = useBeastStore()
  
  const [searchText, setSearchText] = useState('')
  const [filter, setFilter] = useState<BeastFilter>({})
  const [sort, setSort] = useState<BeastSort>({ field: 'level', direction: 'desc' })
  const [showDetailPanel, setShowDetailPanel] = useState(false)
  
  // 模拟用户ID
  const userId = 'user_1'
  
  // 获取用户神兽列表
  const beasts = getUserBeasts(userId, {
    filter: { ...filter, searchText },
    sort
  })
  
  // 获取统计信息
  const stats = getBeastStats(userId)

  const handleBeastSelect = (beast: BeastType) => {
    setSelectedBeast(beast)
    setShowDetailPanel(true)
  }

  const handleCloseDetail = () => {
    setShowDetailPanel(false)
    setSelectedBeast(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">神兽系统</h1>
          <p className="text-gray-600">管理你的神兽伙伴，培养强大的战斗力量</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">神兽总数</p>
                <p className="text-2xl font-bold">{stats.totalBeasts}</p>
              </div>
              <Sparkles className="w-8 h-8 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">平均等级</p>
                <p className="text-2xl font-bold">{Math.floor(stats.averageLevel)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">战斗次数</p>
                <p className="text-2xl font-bold">{stats.totalBattles}</p>
              </div>
              <Swords className="w-8 h-8 text-red-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">胜率</p>
                <p className="text-2xl font-bold">{Math.floor(stats.winRate * 100)}%</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 神兽列表区域 */}
          <div className={cn(
            'space-y-6 transition-all duration-300',
            showDetailPanel ? 'lg:col-span-2' : 'lg:col-span-3'
          )}>
            {/* 搜索和过滤器 */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="搜索神兽名称..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <select 
                    value={filter.rarity || ''} 
                    onChange={(e) => setFilter(prev => ({ ...prev, rarity: e.target.value || undefined }))}
                    className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">全部稀有度</option>
                    <option value="common">普通</option>
                    <option value="rare">稀有</option>
                    <option value="epic">史诗</option>
                    <option value="legendary">传说</option>
                    <option value="mythical">神话</option>
                  </select>
                  
                  <select 
                    value={filter.status || ''} 
                    onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value || undefined }))}
                    className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">全部状态</option>
                    <option value="idle">空闲</option>
                    <option value="training">训练中</option>
                    <option value="battle">战斗中</option>
                    <option value="breeding">繁殖中</option>
                  </select>
                  
                  <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    <Filter className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 快捷操作 */}
            <div className="flex gap-4">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex-1 flex items-center justify-center">
                <Plus className="w-4 h-4 mr-2" />
                捕获神兽
              </button>
              <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex-1 flex items-center justify-center">
                <Eye className="w-4 h-4 mr-2" />
                探索
              </button>
            </div>

            {/* 神兽网格 */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {beasts.map((beast) => (
                <BeastCard
                  key={beast.id}
                  beast={beast}
                  onSelect={handleBeastSelect}
                  isSelected={selectedBeast?.id === beast.id}
                />
              ))}
            </div>

            {beasts.length === 0 && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <Sparkles className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">暂无神兽</h3>
                <p className="text-gray-500 mb-4">开始你的神兽之旅，去捕获第一只神兽吧！</p>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center">
                  <Plus className="w-4 h-4 mr-2" />
                  开始捕获
                </button>
              </div>
            )}
          </div>

          {/* 详情面板 */}
          {showDetailPanel && (
            <div className="lg:col-span-1">
              <BeastDetailPanel
                beast={selectedBeast}
                onClose={handleCloseDetail}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Beast