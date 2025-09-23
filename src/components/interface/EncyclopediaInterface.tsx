import React, { useState, useEffect, useMemo } from 'react'
import { Search, Filter, Heart, BookOpen, Grid, List, ChevronRight, Eye, Calendar } from 'lucide-react'
import { useEncyclopediaStore } from '../../store/encyclopediaStore'
import { EncyclopediaItem, SearchOptions } from '../../types/encyclopedia'

interface EncyclopediaInterfaceProps {
  className?: string
}

const EncyclopediaInterface: React.FC<EncyclopediaInterfaceProps> = ({ className = '' }) => {
  const {
    // 状态
    categories,
    items,
    currentCategory,
    currentItem,
    searchQuery,
    searchResults,
    selectedTags,
    sortBy,
    sortOrder,
    currentPage,
    itemsPerPage,
    totalItems,
    isLoading,
    error,
    favorites,
    
    // 操作
    loadCategories,
    loadItems,
    search,
    clearSearch,
    setCurrentCategory,
    setCurrentItem,
    setSearchQuery,
    setSelectedTags,
    setSortBy,
    setSortOrder,
    setCurrentPage,
    addToFavorites,
    removeFromFavorites,
    isFavorited,
    getRecommendations,
    incrementViewCount
  } = useEncyclopediaStore()

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [searchOptions] = useState<SearchOptions>({})
  const [activeTab, setActiveTab] = useState<'browse' | 'search' | 'favorites'>('browse')

  // 初始化数据
  useEffect(() => {
    loadCategories()
    loadItems()
  }, [loadCategories, loadItems])

  // 处理搜索
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.trim()) {
      search(query, searchOptions)
      setActiveTab('search')
    } else {
      clearSearch()
      setActiveTab('browse')
    }
  }

  // 处理分类选择
  const handleCategorySelect = (categoryId: string | null) => {
    setCurrentCategory(categoryId)
    setActiveTab('browse')
    clearSearch()
  }

  // 处理条目选择
  const handleItemSelect = (item: EncyclopediaItem) => {
    setCurrentItem(item)
    incrementViewCount(item.id)
  }

  // 处理收藏切换
  const handleFavoriteToggle = (itemId: string) => {
    if (isFavorited(itemId)) {
      removeFromFavorites(itemId)
    } else {
      addToFavorites(itemId)
    }
  }

  // 获取当前显示的条目列表
  const displayItems = useMemo(() => {
    let itemsToShow: EncyclopediaItem[] = []
    
    if (activeTab === 'search' && searchResults.length > 0) {
      itemsToShow = searchResults.map(result => result.item)
    } else if (activeTab === 'favorites') {
      const favoriteIds = favorites.map(fav => fav.itemId)
      itemsToShow = items.filter(item => favoriteIds.includes(item.id))
    } else {
      itemsToShow = currentCategory 
        ? items.filter(item => item.categoryId === currentCategory)
        : items
    }

    // 应用标签筛选
    if (selectedTags.length > 0) {
      itemsToShow = itemsToShow.filter(item => 
        selectedTags.some(tag => item.tags.includes(tag))
      )
    }

    // 排序
    itemsToShow.sort((a, b) => {
      let aValue = a[sortBy]
      let bValue = b[sortBy]
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase()
        bValue = (bValue as string).toLowerCase()
      }
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    // 分页
    const startIndex = (currentPage - 1) * itemsPerPage
    return itemsToShow.slice(startIndex, startIndex + itemsPerPage)
  }, [activeTab, searchResults, favorites, items, currentCategory, selectedTags, sortBy, sortOrder, currentPage, itemsPerPage])

  // 获取所有可用标签
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>()
    items.forEach(item => {
      item.tags.forEach(tag => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  }, [items])

  // 获取推荐条目
  const recommendations = useMemo(() => {
    return currentItem ? getRecommendations(currentItem.id, 5) : []
  }, [currentItem, getRecommendations])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <div className="text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">加载失败</p>
          <p className="text-sm text-gray-500 mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`encyclopedia-interface bg-white rounded-lg shadow-lg ${className}`}>
      {/* 头部搜索栏 */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="搜索百科条目..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* 高级搜索选项 */}
        {showAdvancedSearch && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">排序方式</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'title' | 'viewCount' | 'createdAt' | 'updatedAt')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="title">标题</option>
                  <option value="viewCount">浏览次数</option>
                  <option value="createdAt">创建时间</option>
                  <option value="updatedAt">更新时间</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">排序顺序</label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="asc">升序</option>
                  <option value="desc">降序</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">视图模式</label>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`flex-1 px-3 py-2 rounded-md flex items-center justify-center ${
                      viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white border border-gray-300 text-gray-700'
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`flex-1 px-3 py-2 rounded-md flex items-center justify-center ${
                      viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-white border border-gray-300 text-gray-700'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex h-[600px]">
        {/* 左侧边栏 */}
        <div className="w-64 border-r border-gray-200 bg-gray-50">
          {/* 标签页切换 */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('browse')}
                className={`flex-1 px-3 py-2 text-sm rounded-md ${
                  activeTab === 'browse' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                浏览
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`flex-1 px-3 py-2 text-sm rounded-md ${
                  activeTab === 'search' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                搜索
              </button>
              <button
                onClick={() => setActiveTab('favorites')}
                className={`flex-1 px-3 py-2 text-sm rounded-md ${
                  activeTab === 'favorites' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                收藏
              </button>
            </div>
          </div>

          {/* 分类列表 */}
          {activeTab === 'browse' && (
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">分类</h3>
              <div className="space-y-1">
                <button
                  onClick={() => handleCategorySelect(null)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md ${
                    currentCategory === null ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  全部分类
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => handleCategorySelect(category.id)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center justify-between ${
                      currentCategory === category.id ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <span>{category.name}</span>
                    <span className="text-xs text-gray-400">{category.itemCount}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 标签筛选 */}
          <div className="p-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-3">标签筛选</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {availableTags.map((tag) => (
                <label key={tag} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTags([...selectedTags, tag])
                      } else {
                        setSelectedTags(selectedTags.filter(t => t !== tag))
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">{tag}</span>
                </label>
              ))}
            </div>
            {selectedTags.length > 0 && (
              <button
                onClick={() => setSelectedTags([])}
                className="mt-2 text-xs text-blue-600 hover:text-blue-800"
              >
                清除筛选
              </button>
            )}
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="flex-1 flex">
          {/* 条目列表 */}
          <div className="flex-1 p-6">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-500">加载中...</p>
                </div>
              </div>
            ) : displayItems.length === 0 ? (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <div className="text-center">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">暂无条目</p>
                  <p className="text-sm text-gray-400 mt-1">
                    {activeTab === 'search' ? '没有找到匹配的条目' : 
                     activeTab === 'favorites' ? '还没有收藏任何条目' : '该分类下暂无条目'}
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* 条目网格/列表 */}
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
                  {displayItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleItemSelect(item)}
                      className={`bg-white border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow ${
                        currentItem?.id === item.id ? 'ring-2 ring-blue-500' : ''
                      } ${viewMode === 'list' ? 'flex items-center space-x-4' : ''}`}
                    >
                      {viewMode === 'grid' ? (
                        <>
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-medium text-gray-900 line-clamp-2">{item.title}</h3>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleFavoriteToggle(item.id)
                              }}
                              className={`ml-2 p-1 rounded-full ${
                                isFavorited(item.id) ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-gray-600'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${isFavorited(item.id) ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-3 mb-3">{item.description}</p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <div className="flex items-center space-x-2">
                              <Eye className="w-3 h-3" />
                              <span>{item.viewCount}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              {item.tags.slice(0, 2).map((tag) => (
                                <span key={tag} className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                                  {tag}
                                </span>
                              ))}
                              {item.tags.length > 2 && (
                                <span className="text-gray-400">+{item.tags.length - 2}</span>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-1">
                              <h3 className="font-medium text-gray-900">{item.title}</h3>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleFavoriteToggle(item.id)
                                }}
                                className={`ml-2 p-1 rounded-full ${
                                  isFavorited(item.id) ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-gray-600'
                                }`}
                              >
                                <Heart className={`w-4 h-4 ${isFavorited(item.id) ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-2">{item.description}</p>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-1">
                                  <Eye className="w-3 h-3" />
                                  <span>{item.viewCount}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Calendar className="w-3 h-3" />
                                  <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1">
                                {item.tags.slice(0, 3).map((tag) => (
                                  <span key={tag} className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {/* 分页 */}
                {Math.ceil(totalItems / itemsPerPage) > 1 && (
                  <div className="mt-6 flex items-center justify-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      上一页
                    </button>
                    <span className="px-3 py-2 text-sm text-gray-600">
                      第 {currentPage} 页，共 {Math.ceil(totalItems / itemsPerPage)} 页
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(Math.ceil(totalItems / itemsPerPage), currentPage + 1))}
                      disabled={currentPage === Math.ceil(totalItems / itemsPerPage)}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      下一页
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* 右侧详情面板 */}
          {currentItem && (
            <div className="w-80 border-l border-gray-200 bg-gray-50 p-6 overflow-y-auto">
              <div className="mb-4">
                <div className="flex items-start justify-between mb-2">
                  <h2 className="text-xl font-bold text-gray-900">{currentItem.title}</h2>
                  <button
                    onClick={() => handleFavoriteToggle(currentItem.id)}
                    className={`p-2 rounded-full ${
                      isFavorited(currentItem.id) ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorited(currentItem.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <p className="text-gray-600 mb-4">{currentItem.description}</p>
                
                {/* 统计信息 */}
                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{currentItem.viewCount} 次浏览</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(currentItem.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* 标签 */}
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">标签</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentItem.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 属性 */}
                {Object.keys(currentItem.attributes).length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">属性</h3>
                    <div className="space-y-2">
                      {Object.entries(currentItem.attributes).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-gray-600">{key}:</span>
                          <span className="text-gray-900">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 推荐条目 */}
                {recommendations.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">相关推荐</h3>
                    <div className="space-y-2">
                      {recommendations.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleItemSelect(item)}
                          className="p-3 bg-white rounded-lg border border-gray-200 cursor-pointer hover:shadow-sm transition-shadow"
                        >
                          <h4 className="font-medium text-gray-900 text-sm mb-1">{item.title}</h4>
                          <p className="text-xs text-gray-600 line-clamp-2">{item.description}</p>
                          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Eye className="w-3 h-3" />
                              <span>{item.viewCount}</span>
                            </div>
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EncyclopediaInterface