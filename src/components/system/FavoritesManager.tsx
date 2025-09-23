import React, { useState, useEffect, useMemo } from 'react'
import { Heart, Search, Filter, Trash2, Grid, List, Star, Eye, Tag, X } from 'lucide-react'
import { useEncyclopediaStore } from '../store/encyclopediaStore'
import { EncyclopediaItem } from '../types/encyclopedia'

interface FavoritesManagerProps {
  onItemSelect?: (item: EncyclopediaItem) => void
  className?: string
}

const FavoritesManager: React.FC<FavoritesManagerProps> = ({ onItemSelect, className = '' }) => {
  const {
    items,
    categories,
    favorites,
    removeFromFavorites,
    clearFavorites,
    loadCategories
  } = useEncyclopediaStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'added' | 'title' | 'rating' | 'views' | 'updated'>('added')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  // 获取收藏的条目
  const favoriteItems = useMemo(() => {
    return items.filter(item => favorites.includes(item.id))
  }, [items, favorites])

  // 获取所有可用标签
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>()
    favoriteItems.forEach(item => {
      item.tags?.forEach(tag => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  }, [favoriteItems])

  // 过滤和排序收藏条目
  const filteredAndSortedItems = useMemo(() => {
    let filtered = favoriteItems

    // 搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(item => 
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query)
      )
    }

    // 分类过滤
    if (selectedCategory) {
      filtered = filtered.filter(item => item.categoryId === selectedCategory)
    }

    // 标签过滤
    if (selectedTags.length > 0) {
      filtered = filtered.filter(item => 
        selectedTags.some(tag => item.tags?.includes(tag))
      )
    }

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'rating':
          return b.rating - a.rating
        case 'views':
          return b.viewCount - a.viewCount
        case 'updated':
          return b.updatedAt - a.updatedAt
        case 'added':
        default: {
          // 按收藏添加顺序（最新收藏的在前）
          const aIndex = favorites.indexOf(a.id)
          const bIndex = favorites.indexOf(b.id)
          return bIndex - aIndex
        }
      }
    })

    return filtered
  }, [favoriteItems, searchQuery, selectedCategory, selectedTags, sortBy, favorites])

  // 处理条目选择
  const handleItemSelect = (item: EncyclopediaItem) => {
    onItemSelect?.(item)
  }

  // 处理批量选择
  const handleItemCheck = (itemId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => [...prev, itemId])
    } else {
      setSelectedItems(prev => prev.filter(id => id !== itemId))
    }
  }

  // 全选/取消全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(filteredAndSortedItems.map(item => item.id))
    } else {
      setSelectedItems([])
    }
  }

  // 批量删除收藏
  const handleBatchRemove = () => {
    selectedItems.forEach(itemId => {
      removeFromFavorites(itemId)
    })
    setSelectedItems([])
  }

  // 添加标签筛选
  const addTagFilter = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags(prev => [...prev, tag])
    }
  }

  // 移除标签筛选
  const removeTagFilter = (tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag))
  }

  // 清除所有筛选
  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('')
    setSelectedTags([])
  }

  // 格式化日期
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN')
  }

  return (
    <div className={`favorites-manager bg-white rounded-lg shadow-lg ${className}`}>
      {/* 头部 */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Heart className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-bold text-gray-900">我的收藏</h2>
            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-sm">
              {favoriteItems.length}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {selectedItems.length > 0 && (
              <button
                onClick={handleBatchRemove}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>删除选中 ({selectedItems.length})</span>
              </button>
            )}
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg transition-colors ${
                showFilters ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${
                viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${
                viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 搜索栏 */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索收藏的条目..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* 活跃筛选器 */}
        {(selectedCategory || selectedTags.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-sm text-gray-600">筛选器:</span>
            
            {selectedCategory && (
              <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {categories.find(c => c.id === selectedCategory)?.name}
                <button
                  onClick={() => setSelectedCategory('')}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {selectedTags.map(tag => (
              <span key={tag} className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                {tag}
                <button
                  onClick={() => removeTagFilter(tag)}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              清除筛选
            </button>
          </div>
        )}

        {/* 筛选器面板 */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 分类筛选 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">所有分类</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              {/* 排序 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">排序方式</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'added' | 'title' | 'rating' | 'views' | 'updated')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="added">收藏时间</option>
                  <option value="title">标题</option>
                  <option value="rating">评分</option>
                  <option value="views">浏览量</option>
                  <option value="updated">更新时间</option>
                </select>
              </div>
            </div>

            {/* 标签筛选 */}
            {availableTags.length > 0 && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">标签</label>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => addTagFilter(tag)}
                      disabled={selectedTags.includes(tag)}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        selectedTags.includes(tag)
                          ? 'bg-green-100 text-green-800 cursor-not-allowed'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 批量操作控制 */}
        {filteredAndSortedItems.length > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedItems.length === filteredAndSortedItems.length}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600">全选</span>
              </label>
              
              <span className="text-sm text-gray-600">
                共 {filteredAndSortedItems.length} 个收藏
              </span>
            </div>
            
            {favoriteItems.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('确定要清空所有收藏吗？此操作不可撤销。')) {
                    clearFavorites()
                    setSelectedItems([])
                  }
                }}
                className="text-sm text-red-600 hover:text-red-800 underline"
              >
                清空所有收藏
              </button>
            )}
          </div>
        )}
      </div>

      {/* 收藏列表 */}
      <div className="p-6">
        {favoriteItems.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 mb-2">还没有收藏任何条目</p>
            <p className="text-sm text-gray-400">浏览百科内容时点击心形图标即可收藏</p>
          </div>
        ) : filteredAndSortedItems.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 mb-2">没有找到匹配的收藏</p>
            <p className="text-sm text-gray-400">尝试调整搜索关键词或筛选条件</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredAndSortedItems.map((item) => (
              <div
                key={item.id}
                className={`bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow ${
                  viewMode === 'list' ? 'flex items-start space-x-4' : ''
                }`}
              >
                {viewMode === 'grid' ? (
                  <>
                    {/* 网格视图 */}
                    <div className="flex items-start justify-between mb-3">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={(e) => handleItemCheck(item.id, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => removeFromFavorites(item.id)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        <Heart className="w-5 h-5 fill-current" />
                      </button>
                    </div>
                    
                    <div
                      onClick={() => handleItemSelect(item)}
                      className="cursor-pointer"
                    >
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{item.title}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-3">{item.summary}</p>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <div className="flex items-center space-x-3">
                          <span className="flex items-center">
                            <Eye className="w-3 h-3 mr-1" />
                            {item.viewCount}
                          </span>
                          <span className="flex items-center">
                            <Star className="w-3 h-3 mr-1" />
                            {item.rating.toFixed(1)}
                          </span>
                        </div>
                        <span>{formatDate(item.updatedAt)}</span>
                      </div>
                      
                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                              {tag}
                            </span>
                          ))}
                          {item.tags.length > 3 && (
                            <span className="text-xs text-gray-400">+{item.tags.length - 3}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {/* 列表视图 */}
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={(e) => handleItemCheck(item.id, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
                      />
                      
                      <div
                        onClick={() => handleItemSelect(item)}
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{item.title}</h3>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{item.summary}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span className="flex items-center">
                              <Eye className="w-3 h-3 mr-1" />
                              {item.viewCount}
                            </span>
                            <span className="flex items-center">
                              <Star className="w-3 h-3 mr-1" />
                              {item.rating.toFixed(1)}
                            </span>
                            <span>{formatDate(item.updatedAt)}</span>
                          </div>
                          
                          {item.tags && item.tags.length > 0 && (
                            <div className="flex items-center space-x-1">
                              <Tag className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {item.tags.slice(0, 2).join(', ')}
                                {item.tags.length > 2 && ` +${item.tags.length - 2}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => removeFromFavorites(item.id)}
                        className="text-red-500 hover:text-red-700 transition-colors flex-shrink-0"
                      >
                        <Heart className="w-5 h-5 fill-current" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default FavoritesManager