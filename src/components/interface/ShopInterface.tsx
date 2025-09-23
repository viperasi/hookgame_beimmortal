import React, { useState, useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import { Equipment, rarityColors } from '../../types/equipment'
import { elementColors } from '../../types/elements'

interface ResourceItem {
  id: string
  name: string
  price: number
  description: string
}

export const ShopInterface: React.FC = () => {
  const { 
    resources, 
    availableEquipments, 
    player,
    addItemToInventory,
    inventory
  } = useGameStore()
  
  const [shopItems, setShopItems] = useState<Equipment[]>([])
  
  // 体修资源商店数据
  const bodyResourceItems = [
    { id: 'bodyTempering', name: '淬体丹', price: 50, description: '提升体质的基础丹药' },
    { id: 'strengthOres', name: '力量矿石', price: 80, description: '蕴含纯净力量的矿石' },
    { id: 'agilityHerbs', name: '敏捷草药', price: 60, description: '增强身体敏捷性的珍贵草药' },
    { id: 'enduranceElixirs', name: '耐力灵液', price: 100, description: '恢复和增强耐力的神奇灵液' },
    { id: 'bodyMedicines', name: '体修丹药', price: 120, description: '专门用于体修的高级丹药' }
  ]
  const [selectedTab, setSelectedTab] = useState<'weapons' | 'armors' | 'accessories' | 'resources'>('weapons')
  
  // 根据玩家等级展示商店可购买物品
  useEffect(() => {
    // 筛选出适合玩家等级的装备
    const playerLevel = player.level
    const suitableItems = availableEquipments.filter(item => 
      item.requiredLevel <= playerLevel && 
      item.requiredLevel >= Math.max(1, playerLevel - 5)
    )
    
    // 随机选择部分装备作为商店商品
    const randomSelection = [...suitableItems]
      .sort(() => 0.5 - Math.random())
      .slice(0, 6)
    
    setShopItems(randomSelection)
  }, [player.level, availableEquipments])
  
  // 过滤当前标签对应的装备类型
  const filteredItems = shopItems.filter(item => {
    switch(selectedTab) {
      case 'weapons':
        return item.type === '武器'
      case 'armors':
        return item.type === '防具'
      case 'accessories':
        return item.type === '法宝'
      default:
        return true
    }
  })
  
  // 计算装备价格
  const calculatePrice = (equipment: Equipment) => {
    return Math.round(
      equipment.level * 
      equipment.rarity * 
      20 * 
      (1 + equipment.affixes.length * 0.3)
    )
  }
  
  // 检查是否已经拥有该装备
  const hasEquipment = (equipmentId: string) => {
    return inventory.some(item => 
      item.type === 'equipment' && 
      item.itemId === equipmentId
    )
  }
  
  // 购买装备
  const handleBuy = (equipment: Equipment) => {
    const price = calculatePrice(equipment)
    
    if (resources.spiritStones < price) {
      alert('灵石不足！')
      return
    }
    
    // 优先添加到仓库，如果仓库满了则添加到背包
    const warehouseResult = useGameStore.getState().addItemToWarehouse('equipment', equipment.id, 1)
    if (!warehouseResult.success && warehouseResult.message.includes('仓库已满')) {
      addItemToInventory('equipment', equipment.id, 1)
      alert('仓库已满，物品已添加到背包')
    } else if (warehouseResult.success) {
      alert('购买成功，物品已添加到仓库')
    }
    
    // 更新灵石数量通过gameStore完成
    useGameStore.setState({
      resources: {
        ...resources,
        spiritStones: resources.spiritStones - price
      }
    })
  }
  
  // 购买体修资源
  const handleBuyResource = (resourceItem: ResourceItem) => {
    if (resources.spiritStones < resourceItem.price) {
      alert('灵石不足！')
      return
    }
    
    // 添加资源到gameStore
    const currentAmount = (resources as Record<string, number>)[resourceItem.id] || 0
    useGameStore.setState({
      resources: {
        ...resources,
        [resourceItem.id]: currentAmount + 1,
        spiritStones: resources.spiritStones - resourceItem.price
      }
    })
    
    alert(`购买成功！获得 ${resourceItem.name} x1`)
  }
  
  return (
    <section className="bg-gray-800 p-4 rounded-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl">仙宝商铺</h2>
        <div className="px-4 py-1 bg-gray-700 rounded-lg text-yellow-400">
          灵石: {resources.spiritStones}
        </div>
      </div>
      
      <div className="mb-4 grid grid-cols-4 gap-2">
        <button
          onClick={() => setSelectedTab('weapons')}
          className={`py-2 rounded-lg text-center ${
            selectedTab === 'weapons'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          武器
        </button>
        <button
          onClick={() => setSelectedTab('armors')}
          className={`py-2 rounded-lg text-center ${
            selectedTab === 'armors'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          防具
        </button>
        <button
          onClick={() => setSelectedTab('accessories')}
          className={`py-2 rounded-lg text-center ${
            selectedTab === 'accessories'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          法宝
        </button>
        <button
          onClick={() => setSelectedTab('resources')}
          className={`py-2 rounded-lg text-center ${
            selectedTab === 'resources'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          体修资源
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {selectedTab === 'resources' ? (
          bodyResourceItems.map(item => (
            <div key={item.id} className="bg-gray-900 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-green-400">
                    {item.name}
                  </h3>
                  <p className="text-sm text-gray-400">{item.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-300">
                    拥有: {(resources as Record<string, number>)[item.id] || 0}
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex justify-between items-center">
                <div className="text-yellow-400">
                  价格: {item.price} 灵石
                </div>
                <button
                  onClick={() => handleBuyResource(item)}
                  disabled={resources.spiritStones < item.price}
                  className={`px-4 py-1.5 rounded text-sm ${
                    resources.spiritStones < item.price
                      ? 'bg-red-800 text-gray-300 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {resources.spiritStones < item.price ? '灵石不足' : '购买'}
                </button>
              </div>
            </div>
          ))
        ) : filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <div key={item.id} className="bg-gray-900 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 
                    className="text-lg font-bold" 
                    style={{ color: rarityColors[item.rarity] }}
                  >
                    {item.name}
                  </h3>
                  <p className="text-sm text-gray-400">{item.description}</p>
                </div>
                <span 
                  className="px-2 py-0.5 text-xs rounded" 
                  style={{ backgroundColor: elementColors[item.element] }}
                >
                  {item.element}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                <div>攻击: {item.baseAttack}</div>
                <div>防御: {item.baseDefense}</div>
                <div>速度: {item.baseSpeed}</div>
                <div>生命: {item.baseMaxHp}</div>
              </div>
              
              {item.affixes.length > 0 && (
                <div className="mt-2 border-t border-gray-700 pt-2">
                  <p className="text-xs text-yellow-400 mb-1">词缀:</p>
                  <div className="space-y-1">
                    {item.affixes.map((affix, index) => (
                      <div key={index} className="text-xs text-gray-300">
                        <span className="text-yellow-400">{affix.name}: </span>
                        {affix.description}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-3 flex justify-between items-center">
                <div className="text-yellow-400">
                  价格: {calculatePrice(item)} 灵石
                </div>
                <button
                  onClick={() => handleBuy(item)}
                  disabled={resources.spiritStones < calculatePrice(item) || hasEquipment(item.id)}
                  className={`px-4 py-1.5 rounded text-sm ${
                    hasEquipment(item.id)
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : resources.spiritStones < calculatePrice(item)
                      ? 'bg-red-800 text-gray-300 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {hasEquipment(item.id) 
                    ? '已拥有' 
                    : resources.spiritStones < calculatePrice(item)
                    ? '灵石不足'
                    : '购买'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400 py-4">
            暂无适合的{selectedTab === 'weapons' ? '武器' : selectedTab === 'armors' ? '防具' : selectedTab === 'accessories' ? '法宝' : '体修资源'}
          </p>
        )}
      </div>
    </section>
  )
}