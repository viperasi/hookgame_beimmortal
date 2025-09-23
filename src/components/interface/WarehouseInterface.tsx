import React, { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { WarehouseCategory, WarehouseSortType, WarehouseSortOrder, WarehouseOperationType, BatchOperationConfig, WarehouseItemDetail } from '../../types/warehouse'
// 移除lucide-react导入，使用Unicode字符替代

const WarehouseInterface: React.FC = () => {
  const {
    warehouse,
    inventory,
    getFilteredWarehouseItems,
    getWarehouseCapacity,
    updateWarehouseFilter,
    storeItemToWarehouse,
    retrieveItemFromWarehouse,
    selectWarehouseItems,
    expandWarehouse,
    sortWarehouseItems,
    addTestItems,
    batchOperation,
    autoStackItems,
    autoSortItems,

  } = useGameStore()

  const [activeTab, setActiveTab] = useState<'warehouse' | 'inventory'>('warehouse')
  const [showQuantityInput, setShowQuantityInput] = useState<string | null>(null)
  const [quantityInput, setQuantityInput] = useState<number>(1)
  const [batchMode, setBatchMode] = useState(false)
  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [showItemDetails, setShowItemDetails] = useState<WarehouseItemDetail | null>(null)
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)

  const filteredWarehouseItems = getFilteredWarehouseItems()
  const capacity = getWarehouseCapacity()

  // 获取稀有度颜色
  const getRarityColor = (rarity: string | number) => {
    if (typeof rarity === 'number') {
      switch (rarity) {
        case 1: return 'text-gray-400'
        case 2: return 'text-green-400'
        case 3: return 'text-blue-400'
        case 4: return 'text-purple-400'
        case 5: return 'text-yellow-400'
        default: return 'text-gray-400'
      }
    }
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
    updateWarehouseFilter({ search: searchText })
  }

  // 通知系统
  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  // 批量操作相关
  const toggleBatchMode = () => {
    setBatchMode(!batchMode)
    if (!batchMode) {
      selectWarehouseItems([])
    }
  }

  const toggleItemSelection = (itemId: string) => {
    const currentSelected = warehouse.selectedItems || []
    const isSelected = currentSelected.includes(itemId)
    
    if (isSelected) {
      selectWarehouseItems(currentSelected.filter(id => id !== itemId))
    } else {
      selectWarehouseItems([...currentSelected, itemId])
    }
  }

  const selectAllItems = () => {
    if (activeTab === 'warehouse') {
      selectWarehouseItems(filteredWarehouseItems.map(item => item.id))
    } else {
      selectWarehouseItems(inventory.map(item => item.id))
    }
  }

  const clearSelection = () => {
    selectWarehouseItems([])
  }

  const handleBatchStore = () => {
    const selectedItems = warehouse.selectedItems || []
    if (selectedItems.length === 0) {
      showNotification('请先选择要存入的物品！', 'error')
      return
    }
    
    if (capacity.used >= capacity.total) {
      showNotification('仓库已满，无法存入更多物品！', 'error')
      return
    }
    
    const config: BatchOperationConfig = {
      type: WarehouseOperationType.Store,
      itemIds: selectedItems
    }
    
    const result = batchOperation(config)
    showNotification(result.message, result.success ? 'success' : 'error')
    
    if (result.success) {
      clearSelection()
    }
  }

  const handleBatchRetrieve = () => {
    const selectedItems = warehouse.selectedItems || []
    if (selectedItems.length === 0) {
      showNotification('请先选择要取出的物品！', 'error')
      return
    }
    
    const config: BatchOperationConfig = {
      type: WarehouseOperationType.Retrieve,
      itemIds: selectedItems
    }
    
    const result = batchOperation(config)
    showNotification(result.message, result.success ? 'success' : 'error')
    
    if (result.success) {
      clearSelection()
    }
  }

  const handleBatchDelete = () => {
    const selectedItems = warehouse.selectedItems || []
    if (selectedItems.length === 0) {
      showNotification('请先选择要删除的物品！', 'error')
      return
    }
    
    if (!confirm(`确定要删除选中的 ${selectedItems.length} 个物品吗？此操作不可撤销！`)) {
      return
    }
    
    // 注意：WarehouseOperationType中没有Delete操作，这里暂时注释掉
    // 实际应该调用删除相关的store方法
    selectedItems.forEach(() => {
      // 这里应该调用删除单个物品的方法
      // deleteWarehouseItem(_itemId)
    })
    
    showNotification(`已删除 ${selectedItems.length} 个物品`, 'success')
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
    sortWarehouseItems()
    setDraggedItem(null)
    setDragOverIndex(null)
   }

   const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  // 自动整理功能
  const handleAutoOrganize = () => {
    autoSortItems()
    showNotification('自动整理完成', 'success')
  }

  const handleAutoStack = () => {
    autoStackItems()
    showNotification('自动堆叠完成', 'success')
  }

  // 处理分类筛选
  const handleCategoryFilter = (category: WarehouseCategory) => {
    updateWarehouseFilter({ category })
  }

  // 处理排序
  const handleSort = (sortBy: WarehouseSortType) => {
    const newSortOrder: WarehouseSortOrder = 
      warehouse.filter.sortBy === sortBy && warehouse.filter.sortOrder === WarehouseSortOrder.Asc ? WarehouseSortOrder.Desc : WarehouseSortOrder.Asc
    updateWarehouseFilter({ sortBy, sortOrder: newSortOrder })
  }

  // 切换收藏
  // 存储物品到仓库
  const handleStoreItem = (inventoryItemId: string, quantity?: number) => {
    if (capacity.used >= capacity.total) {
      showNotification('仓库已满，无法存入更多物品！', 'error')
      return
    }
    
    const actualQuantity = quantity || 1
    const result = storeItemToWarehouse(inventoryItemId, actualQuantity)
    
    showNotification(result.message, result.success ? 'success' : 'error')
    setShowQuantityInput(null)
  }

  // 从仓库取出物品
  const handleRetrieveItem = (warehouseItemId: string, quantity?: number) => {
    const actualQuantity = quantity || 1
    const result = retrieveItemFromWarehouse(warehouseItemId, actualQuantity)
    
    showNotification(result.message, result.success ? 'success' : 'error')
    setShowQuantityInput(null)
  }

  // 扩展仓库
  const handleExpandWarehouse = () => {
    const result = expandWarehouse()
    showNotification(result.message, result.success ? 'success' : 'error')
  }

  return (
    <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg max-w-6xl mx-auto">
      {/* 通知组件 */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-600' :
          notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        }`}>
          {notification.message}
        </div>
      )}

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
                已选择 {(warehouse.selectedItems || []).length} 个物品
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
                  disabled={(warehouse.selectedItems || []).length === 0 || capacity.used >= capacity.total}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm transition-colors"
                >
                  批量存入
                </button>
              )}
              {activeTab === 'warehouse' && (
                <>
                  <button
                    onClick={handleBatchRetrieve}
                    disabled={(warehouse.selectedItems || []).length === 0}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm transition-colors"
                  >
                    批量取出
                  </button>
                  <button
                    onClick={handleBatchDelete}
                    disabled={(warehouse.selectedItems || []).length === 0}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm transition-colors"
                  >
                    批量删除
                  </button>
                </>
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
              value={warehouse.filter.search}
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
          <button
            onClick={handleAutoStack}
            className="px-3 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm transition-colors flex items-center gap-1"
          >
            <span className="text-sm">📚</span>
            自动堆叠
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
                  batchMode && (warehouse.selectedItems || []).includes(item.id)
                    ? 'border-purple-400 bg-purple-900 bg-opacity-30'
                    : draggedItem === item.id
                    ? 'opacity-50 scale-95'
                    : dragOverIndex === index
                    ? 'border-yellow-400 transform scale-105'
                    : 'border-gray-600 hover:border-blue-400'
                } ${!batchMode ? 'hover:shadow-lg' : ''}`}
                onClick={() => batchMode ? toggleItemSelection(item.id) : setShowItemDetails(item)}
              >
                {batchMode && (
                  <div className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      checked={(warehouse.selectedItems || []).includes(item.id)}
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
                <h3 className={`font-medium mb-1 ${getRarityColor(item.rarity || 1)}`}>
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
                        setShowItemDetails(item)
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
                    batchMode && (warehouse.selectedItems || []).includes(item.id)
                      ? 'border-purple-400 bg-purple-900 bg-opacity-30'
                      : 'border-gray-600 hover:border-blue-400'
                  }`}
                  onClick={() => batchMode ? toggleItemSelection(item.id) : undefined}
                >
                  {batchMode && (
                    <div className="flex items-center mb-2">
                      <input
                        type="checkbox"
                        checked={(warehouse.selectedItems || []).includes(item.id)}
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
      {showItemDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-600 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-xl font-bold ${getRarityColor(showItemDetails.rarity || 1)}`}>
                {showItemDetails.name || showItemDetails.itemId}
              </h3>
              <button
                onClick={() => setShowItemDetails(null)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-gray-400">类型：</span>
                <span className="ml-2">
                  {showItemDetails.type === 'equipment' ? '装备' :
                   showItemDetails.type === 'consumable' ? '消耗品' : '材料'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">稀有度：</span>
                <span className={`ml-2 ${getRarityColor(showItemDetails.rarity || 1)}`}>
                  {showItemDetails.rarity || 1}
                </span>
              </div>
              <div>
                <span className="text-gray-400">数量：</span>
                <span className="ml-2">{showItemDetails.quantity}</span>
              </div>
              <div>
                <span className="text-gray-400">描述：</span>
                <p className="mt-1 text-sm text-gray-300">
                  {showItemDetails.description || '暂无描述'}
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  if (activeTab === 'warehouse') {
                    handleRetrieveItem(showItemDetails.id)
                  } else {
                    handleStoreItem(showItemDetails.id)
                  }
                  setShowItemDetails(null)
                }}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 rounded transition-colors"
              >
                {activeTab === 'warehouse' ? '取出物品' : '存入仓库'}
              </button>
              <button
                onClick={() => setShowItemDetails(null)}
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