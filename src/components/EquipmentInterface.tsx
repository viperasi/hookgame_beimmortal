import React, { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Equipment, EquipmentType, EquipmentRarity, EquipmentSlot, rarityColors } from '../types/equipment'
import { FiveElements, elementColors } from '../types/elements'

export const EquipmentInterface: React.FC = () => {
  const { 
    player, 
    inventory, 
    getEquipmentById, 
    getInventoryItem,
    getEquippedItems,
    equipItem,
    unequipItem,
    repairEquipment,
    resources
  } = useGameStore()
  
  const [activeTab, setActiveTab] = useState<'equipped' | 'inventory'>('equipped')
  
  // 获取已装备的物品
  const equippedItems = getEquippedItems()
  
  // 获取背包中的装备物品
  const inventoryEquipments = inventory
    .filter(item => item.type === 'equipment')
    .map(item => {
      const equipment = getEquipmentById(item.itemId)
      return { inventoryItem: item, equipment }
    })
    .filter(({ equipment }) => equipment !== undefined)
  
  // 获取稀有度对应的颜色
  const getRarityColor = (rarity: EquipmentRarity) => {
    return rarityColors[rarity]
  }
  
  // 获取装备类型对应的图标
  const getEquipmentTypeIcon = (type: EquipmentType) => {
    switch (type) {
      case EquipmentType.Weapon:
        return '⚔️'
      case EquipmentType.Armor:
        return '🛡️'
      case EquipmentType.Accessory:
        return '📿'
      default:
        return '📦'
    }
  }
  
  // 获取属性条的宽度百分比（相对于该级别装备可能的最大值）
  const getStatPercentage = (value: number, maxValue: number) => {
    return Math.min(100, (value / maxValue) * 100)
  }
  
  // 装备物品
  const handleEquip = (inventoryItemId: string) => {
    equipItem(inventoryItemId)
  }
  
  // 卸下装备
  const handleUnequip = (slot: EquipmentSlot) => {
    unequipItem(slot)
  }
  
  // 修理装备
  const handleRepair = (inventoryItemId: string, cost: number) => {
    if (resources.spiritStones >= cost) {
      repairEquipment(inventoryItemId)
    }
  }
  
  // 渲染装备信息卡片
  const renderEquipmentCard = (
    equipment: Equipment, 
    inventoryItemId?: string, 
    isEquipped: boolean = false
  ) => {
    const canEquip = player.level >= equipment.requiredLevel
    const durabilityPercentage = (equipment.durability / equipment.maxDurability) * 100
    const repairCost = equipment.rarity * equipment.level * 10
    
    return (
      <div 
        key={inventoryItemId || equipment.id} 
        className={`mb-4 p-3 rounded-lg relative ${
          isEquipped 
            ? 'bg-gray-700 border-2 border-yellow-500' 
            : 'bg-gray-800'
        }`}
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <span className="mr-2 text-xl">{getEquipmentTypeIcon(equipment.type)}</span>
            <h3 
              className="text-lg font-bold" 
              style={{ color: getRarityColor(equipment.rarity) }}
            >
              {equipment.name}
            </h3>
          </div>
          <span 
            className="px-2 py-0.5 text-xs rounded" 
            style={{ backgroundColor: elementColors[equipment.element] }}
          >
            {equipment.element}
          </span>
        </div>
        
        <p className="text-sm text-gray-300 my-1">{equipment.description}</p>
        
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-xs">
            <span>攻击</span>
            <div className="w-32 bg-gray-700 rounded-full h-1.5 mt-1">
              <div 
                className="bg-red-500 h-1.5 rounded-full" 
                style={{ width: `${getStatPercentage(equipment.baseAttack, 100)}%` }}
              ></div>
            </div>
            <span>{equipment.baseAttack}</span>
          </div>
          
          <div className="flex justify-between text-xs">
            <span>防御</span>
            <div className="w-32 bg-gray-700 rounded-full h-1.5 mt-1">
              <div 
                className="bg-blue-500 h-1.5 rounded-full" 
                style={{ width: `${getStatPercentage(equipment.baseDefense, 100)}%` }}
              ></div>
            </div>
            <span>{equipment.baseDefense}</span>
          </div>
          
          <div className="flex justify-between text-xs">
            <span>速度</span>
            <div className="w-32 bg-gray-700 rounded-full h-1.5 mt-1">
              <div 
                className="bg-green-500 h-1.5 rounded-full" 
                style={{ width: `${getStatPercentage(equipment.baseSpeed, 20)}%` }}
              ></div>
            </div>
            <span>{equipment.baseSpeed}</span>
          </div>
          
          {equipment.baseMaxHp > 0 && (
            <div className="flex justify-between text-xs">
              <span>生命</span>
              <div className="w-32 bg-gray-700 rounded-full h-1.5 mt-1">
                <div 
                  className="bg-purple-500 h-1.5 rounded-full" 
                  style={{ width: `${getStatPercentage(equipment.baseMaxHp, 200)}%` }}
                ></div>
              </div>
              <span>{equipment.baseMaxHp}</span>
            </div>
          )}
        </div>
        
        {equipment.affixes.length > 0 && (
          <div className="mt-3 border-t border-gray-700 pt-2">
            <p className="text-xs text-yellow-400 mb-1">词缀:</p>
            <div className="space-y-1">
              {equipment.affixes.map((affix, index) => (
                <div key={index} className="text-xs text-gray-300">
                  <span className="text-yellow-400">{affix.name}: </span>
                  {affix.description}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="mt-3 text-xs">
          <div className="flex justify-between">
            <span>等级要求: {equipment.requiredLevel}</span>
            <span 
              className={player.level >= equipment.requiredLevel ? 'text-green-400' : 'text-red-400'}
            >
              {player.level >= equipment.requiredLevel ? '可装备' : '等级不足'}
            </span>
          </div>
          
          <div className="mt-1">
            <span>耐久度: </span>
            <div className="w-full bg-gray-700 rounded-full h-1.5 mt-1">
              <div 
                className={`h-1.5 rounded-full ${
                  durabilityPercentage > 50 
                    ? 'bg-green-500' 
                    : durabilityPercentage > 20 
                    ? 'bg-yellow-500' 
                    : 'bg-red-500'
                }`} 
                style={{ width: `${durabilityPercentage}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-400">{equipment.durability}/{equipment.maxDurability}</span>
          </div>
        </div>
        
        <div className="mt-3 flex justify-between">
          {isEquipped ? (
            <button
              onClick={() => handleUnequip(equipment.slot)}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
            >
              卸下
            </button>
          ) : inventoryItemId ? (
            <button
              onClick={() => handleEquip(inventoryItemId)}
              className={`px-3 py-1 rounded text-sm ${
                canEquip 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
              disabled={!canEquip}
            >
              装备
            </button>
          ) : null}
          
          {inventoryItemId && equipment.durability < equipment.maxDurability && (
            <button
              onClick={() => handleRepair(inventoryItemId, repairCost)}
              className={`px-3 py-1 rounded text-sm ${
                resources.spiritStones >= repairCost 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
              disabled={resources.spiritStones < repairCost}
            >
              修理 ({repairCost} 灵石)
            </button>
          )}
        </div>
      </div>
    )
  }
  
  // 渲染装备槽位
  const renderEquipmentSlot = (slot: EquipmentSlot, index: number) => {
    const equipment = equippedItems[index]
    
    return (
      <div key={slot} className="mb-4">
        <h3 className="text-md font-semibold mb-2">{slot}</h3>
        {equipment ? (
          renderEquipmentCard(equipment, undefined, true)
        ) : (
          <div className="bg-gray-800 border border-dashed border-gray-700 rounded-lg p-4 text-center text-gray-500">
            <span>未装备</span>
          </div>
        )}
      </div>
    )
  }
  
  return (
    <section className="bg-gray-800 p-4 rounded-lg">
      <h2 className="text-xl mb-4">装备</h2>
      
      <div className="mb-4 grid grid-cols-2 gap-2">
        <button
          onClick={() => setActiveTab('equipped')}
          className={`py-2 rounded-lg text-center ${
            activeTab === 'equipped'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          已装备
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`py-2 rounded-lg text-center ${
            activeTab === 'inventory'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          背包
        </button>
      </div>
      
      {activeTab === 'equipped' ? (
        <div>
          {[
            EquipmentSlot.Weapon,
            EquipmentSlot.Armor,
            EquipmentSlot.Accessory1,
            EquipmentSlot.Accessory2
          ].map((slot, index) => renderEquipmentSlot(slot, index))}
        </div>
      ) : (
        <div>
          {inventoryEquipments.length > 0 ? (
            inventoryEquipments.map(({ inventoryItem, equipment }) => 
              equipment && renderEquipmentCard(equipment, inventoryItem.id)
            )
          ) : (
            <p className="text-center text-gray-400 py-4">
              背包中没有装备
            </p>
          )}
        </div>
      )}
    </section>
  )
} 