import React, { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { WarehouseCategory, WarehouseSortType, WarehouseSortOrder } from '../types/warehouse'
// 移除lucide-react导入，使用Unicode字符替代

const WarehouseInterface: React.FC = () => {
  const {
    warehouse,
    warehouseItems,
    inventory,
    resources,
    getFilteredWarehouseItems,
    getWarehouseCapacity,
    updateWarehouseFilter,
    storeItemToWarehouse,
    retrieveItemFromWarehouse,
    selectWarehouseItem,
    expandWarehouse,
    addTestItems
  } = useGameStore()

  const [activeTab, setActiveTab] = useState<'warehouse' | 'inventory'>('warehouse')
  const [showQuantityInput, setShowQuantityInput] = useState<string | null>(null)
  const [quantityInput, setQuantityInput] = useState<number>(1)
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [batchMode, setBatchMode] = useState(false)
  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const filteredWarehouseItems = getFilteredWarehouseItems()
  const capacity = getWarehouseCapacity()

  // 获取稀有度颜色
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400'
      case 'uncommon': return 'text-green-400'
      case 'rare': return 'text-blue-400'
      case 'epic': return 'text-purple-400'
      case 'legendary': return 'text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  // 获取类型图标
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'equipment': return '⚔️'
      case 'consumable': return '🧪'
      case 'material': return '🔨'
      default: return '📦'
    }
  }

  // 处理搜索
  const handleSearch = (searchText: string) => {
    updateWarehouseFilter({ searchText })
  }

  // 批量操作相关
  const toggleBatchMode = () => {
    setBatchMode(!batchMode)
    setSelectedItems(new Set())
  }

  const toggleItemSelection = (itemId: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId)
    } else {
      newSelected.add(itemId)
    }
    setSelectedItems(newSelected)
  }

  const selectAllItems = () => {
    if (activeTab === 'warehouse') {
      setSelectedItems(new Set(filteredWarehouseItems.map(item => item.id)))
    } else {
      setSelectedItems(new Set(inventory.map(item => item.id)))
    }
  }

  const clearSelection = () => {
    setSelectedItems(new Set())
  }

  const handleBatchStore = () => {
    if (selectedItems.size === 0) {
      alert('请先选择要存入的物品！')
      return
    }
    
    if (capacity.used >= capacity.total) {
      alert('仓库已满，无法存入更多物品！')
      return
    }
    
    let successCount = 0
     selectedItems.forEach(itemId => {
       const result = storeItemToWarehouse(itemId, 1)
       if (result) {
         successCount++
       }
     })
    
    if (successCount > 0) {
      console.log(`成功批量存入 ${successCount} 个物品`)
    }
    
    setSelectedItems(new Set())
  }

  const handleBatchRetrieve = () => {
    if (selectedItems.size === 0) {
      alert('请先选择要取出的物品！')
      return
    }
    
    let successCount = 0
     selectedItems.forEach(itemId => {
       const result = retrieveItemFromWarehouse(itemId, 1)
       if (result) {
         successCount++
       }
     })
    
    if (successCount > 0) {
      console.log(`成功批量取出 ${successCount} 个物品`)
    }
    
    clearSelection()
  }

  // 拖拽排序功能
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverIndex(index)
  }

  const handleDragLeave = () => {
    setDragOverIndex(null)
  }

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault()
    if (!draggedItem) return

    const sourceIndex = filteredWarehouseItems.findIndex(item => item.id === draggedItem)
    if (sourceIndex === -1 || sourceIndex === targetIndex) {
      setDraggedItem(null)
      setDragOverIndex(null)
      return
    }

    // 重新排序仓库物品
    const newItems = [...filteredWarehouseItems]
    const [movedItem] = newItems.splice(sourceIndex, 1)
    newItems.splice(targetIndex, 0, movedItem)

    // 更新仓库物品顺序
     sortWarehouseItems('custom')
     setDraggedItem(null)
     setDragOverIndex(null)
   }

   const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  // 自动整理功能
   const handleAutoOrganize = () => {
     // 按类型 -> 品质 -> 名称的顺序自动整理
     sortWarehouseItems('type')
     // 显示整理完成提示
     // 这里可以添加toast提示
   }

   const handleQuickSort = (sortType: 'type' | 'quality' | 'name' | 'quantity') => {
     sortWarehouseItems(sortType)
   }

  // 处理分类筛选
  const handleCategoryFilter = (category: WarehouseCategory) => {
    updateWarehouseFilter({ category })
  }

  // 处理排序
  const handleSort = (sortBy: WarehouseSortType) => {
    const newSortOrder: WarehouseSortOrder = 
      warehouse.filter.sortBy === sortBy && warehouse.filter.sortOrder === 'asc' ? 'desc' : 'asc'
    updateWarehouseFilter({ sortBy, sortOrder: newSortOrder })
  }

  // 存储物品到仓库
  const handleStoreItem = (inventoryItemId: string, quantity?: number) => {
    // 检查仓库容量
    if (capacity.used >= capacity.total) {
      alert('仓库已满，无法存入更多物品！')
      return
    }
    
    const success = storeItemToWarehouse(inventoryItemId, quantity)
    if (!success) {
      alert('存储失败：仓库容量不足或物品不存在')
    } else {
      // 存储成功提示
      console.log(`成功存入 ${quantity || 1} 个物品到仓库`)
    }
    setShowQuantityInput(null)
  }

  // 从仓库取出物品
  const handleRetrieveItem = (warehouseItemId: string, quantity?: number) => {
    const warehouseItem = filteredWarehouseItems.find(item => item.id === warehouseItemId)
    if (!warehouseItem) {
      alert('物品不存在！')
      return
    }
    
    if (quantity && quantity > warehouseItem.quantity) {
      alert(`取出数量不能超过现有数量 ${warehouseItem.quantity}`)
      return
    }
    
    const success = retrieveItemFromWarehouse(warehouseItemId, quantity)
    if (!success) {
      alert('取出失败：物品不存在或数量不足')
    } else {
      // 取出成功提示
      console.log(`成功从仓库取出 ${quantity || 1} 个物品`)
    }
    setShowQuantityInput(null)
  }

  // 扩展仓库
  const handleExpandWarehouse = () => {
    const success = expandWarehouse()
    if (!success) {
      alert('扩展失败：灵石不足或已达到最大容量')
    }
  }

  return (
    <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg max-w-6xl mx-auto">
      {/* 标题和容量信息 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl text-blue-400">📦</span>
          <h2 className="text-2xl font-bold text-blue-400">仓库系统</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm">
            <span className="text-gray-400">容量：</span>
            <span className={`font-bold ${
              capacity.used >= capacity.total ? 'text-red-400' : 'text-green-400'
            }`}>
              {capacity.used}/{capacity.total}
            </span>
          </div>
          <button
            onClick={toggleBatchMode}
            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
              batchMode
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-gray-600 hover:bg-gray-700 text-white'
            }`}
          >
            {batchMode ? '退出批量' : '批量操作'}
          </button>
          <button
            onClick={addTestItems}
            className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm transition-colors"
          >
            添加测试数据
          </button>
          <button
            onClick={handleExpandWarehouse}
            className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-sm transition-colors"
          >
            扩展仓库
          </button>
        </div>
      </div>

      {/* 标签页切换 */}
      <div className="flex mb-6 border-b border-gray-700">
        <button
          onClick={() => setActiveTab('warehouse')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'warehouse'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          仓库物品
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-6 py-3 font-medium transition-colors ${
            activeTab === 'inventory'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          背包物品
        </button>
      </div>

      {/* 批量操作栏 */}
      {batchMode && (
        <div className="mb-4 p-4 bg-purple-900 bg-opacity-50 rounded-lg border border-purple-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-purple-200">
                已选择 {selectedItems.size} 个物品
              </span>
              <button
                onClick={selectAllItems}
                className="px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-sm transition-colors"
              >
                全选
              </button>
              <button
                onClick={clearSelection}
                className="px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                清空
              </button>
            </div>
            <div className="flex gap-2">
              {activeTab === 'inventory' && (
                <button
                  onClick={handleBatchStore}
                  disabled={selectedItems.size === 0 || capacity.used >= capacity.total}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm transition-colors"
                >
                  批量存入
                </button>
              )}
              {activeTab === 'warehouse' && (
                <button
                  onClick={handleBatchRetrieve}
                  disabled={selectedItems.size === 0}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm transition-colors"
                >
                  批量取出
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 搜索和筛选栏 */}
      <div className="flex flex-wrap gap-4 mb-6">
        {/* 搜索框 */}
        <div className="flex-1 min-w-64">
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            <input
              type="text"
              placeholder="搜索物品..."
              value={warehouse.filter.searchText}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        {/* 分类筛选 */}
        <div className="flex gap-2">
          {[
            { key: 'all', label: '全部' },
            { key: 'equipment', label: '装备' },
            { key: 'consumable', label: '消耗品' },
            { key: 'material', label: '材料' }
          ].map(category => (
            <button
              key={category.key}
              onClick={() => handleCategoryFilter(category.key as WarehouseCategory)}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                warehouse.filter.category === category.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* 排序按钮 */}
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'name', label: '名称' },
            { key: 'type', label: '类型' },
            { key: 'quantity', label: '数量' },
            { key: 'rarity', label: '稀有度' }
          ].map(sort => (
            <button
              key={sort.key}
              onClick={() => handleSort(sort.key as WarehouseSortType)}
              className={`px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-1 ${
                warehouse.filter.sortBy === sort.key
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {sort.label}
              <span className="text-xs">↕️</span>
            </button>
          ))}
          <button
            onClick={handleAutoOrganize}
            className="px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm transition-colors flex items-center gap-1"
          >
            <span className="text-sm">📦</span>
            自动整理
          </button>
        </div>
      </div>

      {/* 物品列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {activeTab === 'warehouse' ? (
          // 仓库物品
          filteredWarehouseItems.length > 0 ? (
            filteredWarehouseItems.map((item, index) => (
              <div
                key={item.id}
                draggable={!batchMode}
                onDragStart={(e) => handleDragStart(e, item.id)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`bg-gray-800 border rounded-lg p-4 transition-all duration-200 cursor-pointer ${
                  batchMode && selectedItems.has(item.id)
                    ? 'border-purple-400 bg-purple-900 bg-opacity-30'
                    : draggedItem === item.id
                    ? 'opacity-50 scale-95'
                    : dragOverIndex === index
                    ? 'border-yellow-400 transform scale-105'
                    : 'border-gray-600 hover:border-blue-400'
                } ${!batchMode ? 'hover:shadow-lg' : ''}`}
                onClick={() => batchMode ? toggleItemSelection(item.id) : selectWarehouseItem(item)}
              >
                {batchMode && (
                  <div className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleItemSelection(item.id)}
                      className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                )}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{getTypeIcon(item.type)}</span>
                  <span className="text-sm text-gray-400">x{item.quantity}</span>
                </div>
                <h3 className={`font-medium mb-1 ${getRarityColor(item.rarity)}`}>
                  {item.name}
                </h3>
                <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                  {item.description}
                </p>
                {!batchMode && (
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (item.quantity === 1) {
                          handleRetrieveItem(item.id)
                        } else {
                          setShowQuantityInput(item.id)
                          setQuantityInput(1)
                        }
                      }}
                      className="flex-1 px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm transition-colors"
                    >
                      取出
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        selectWarehouseItem(item)
                      }}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
                    >
                      <span className="text-sm">👁️</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <span className="text-6xl text-gray-600 block mx-auto mb-4">📦</span>
              <p className="text-gray-400 text-lg mb-2">仓库空空如也</p>
              <p className="text-gray-500 text-sm">从背包中存入一些物品吧</p>
            </div>
          )
        ) : (
          // 背包物品
          inventory.length > 0 ? (
            inventory.map(item => {
              // 这里需要获取物品详细信息，简化处理
              const itemName = item.itemId
              return (
                <div
                  key={item.id}
                  className={`bg-gray-800 border rounded-lg p-4 transition-colors cursor-pointer ${
                    batchMode && selectedItems.has(item.id)
                      ? 'border-purple-400 bg-purple-900 bg-opacity-30'
                      : 'border-gray-600 hover:border-blue-400'
                  }`}
                  onClick={() => batchMode ? toggleItemSelection(item.id) : undefined}
                >
                  {batchMode && (
                    <div className="flex items-center mb-2">
                      <input
                        type="checkbox"
                        checked={selectedItems.has(item.id)}
                        onChange={() => toggleItemSelection(item.id)}
                        className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg">{getTypeIcon(item.type)}</span>
                    <span className="text-sm text-gray-400">x{item.quantity}</span>
                  </div>
                  <h3 className="font-medium mb-1 text-white">
                    {itemName}
                  </h3>
                  <p className="text-sm text-gray-400 mb-3">
                    {item.type === 'equipment' ? '装备' : item.type === 'consumable' ? '消耗品' : '材料'}
                  </p>
                  {!batchMode && (
                    <button
                      onClick={() => {
                        if (item.quantity === 1) {
                          handleStoreItem(item.id)
                        } else {
                          setShowQuantityInput(item.id)
                          setQuantityInput(1)
                        }
                      }}
                      className="w-full px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
                      disabled={capacity.used >= capacity.total}
                    >
                      存入仓库
                    </button>
                  )}
                </div>
              )
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <span className="text-6xl text-gray-600 block mx-auto mb-4">📦</span>
              <p className="text-gray-400 text-lg mb-2">背包空空如也</p>
              <p className="text-gray-500 text-sm">去商店购买一些物品吧</p>
            </div>
          )
        )}
      </div>

      {/* 数量输入弹窗 */}
      {showQuantityInput && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-600">
            <h3 className="text-lg font-medium mb-4">选择数量</h3>
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => setQuantityInput(Math.max(1, quantityInput - 1))}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
              >
                <span className="text-sm">➖</span>
              </button>
              <input
                type="number"
                min="1"
                value={quantityInput}
                onChange={(e) => setQuantityInput(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-center"
              />
              <button
                onClick={() => setQuantityInput(quantityInput + 1)}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
              >
                <span className="text-sm">➕</span>
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (activeTab === 'warehouse') {
                    handleRetrieveItem(showQuantityInput, quantityInput)
                  } else {
                    handleStoreItem(showQuantityInput, quantityInput)
                  }
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition-colors"
              >
                确认
              </button>
              <button
                onClick={() => setShowQuantityInput(null)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 物品详情面板 */}
      {warehouse.selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-600 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-xl font-bold ${getRarityColor(warehouse.selectedItem.rarity)}`}>
                {warehouse.selectedItem.name}
              </h3>
              <button
                onClick={() => selectWarehouseItem(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-gray-400">类型：</span>
                <span className="ml-2">
                  {warehouse.selectedItem.type === 'equipment' ? '装备' : 
                   warehouse.selectedItem.type === 'consumable' ? '消耗品' : '材料'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">稀有度：</span>
                <span className={`ml-2 ${getRarityColor(warehouse.selectedItem.rarity)}`}>
                  {warehouse.selectedItem.rarity}
                </span>
              </div>
              <div>
                <span className="text-gray-400">数量：</span>
                <span className="ml-2">{warehouse.selectedItem.quantity}</span>
              </div>
              <div>
                <span className="text-gray-400">描述：</span>
                <p className="mt-1 text-sm text-gray-300">
                  {warehouse.selectedItem.description}
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  handleRetrieveItem(warehouse.selectedItem!.id)
                  selectWarehouseItem(null)
                }}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition-colors"
              >
                取出物品
              </button>
              <button
                onClick={() => selectWarehouseItem(null)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WarehouseInterface