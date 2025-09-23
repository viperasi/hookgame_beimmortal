import React, { useState, useEffect, useMemo } from 'react'
import { ChevronRight, Grid, List, Search, BookOpen, Tag, TrendingUp } from 'lucide-react'
import { useEncyclopediaStore } from '../store/encyclopediaStore'
import { Category, EncyclopediaItem } from '../types/encyclopedia'

interface CategoryBrowserProps {
  onItemSelect?: (item: EncyclopediaItem) => void
  className?: string
}

const CategoryBrowser: React.FC<CategoryBrowserProps> = ({ onItemSelect, className = '' }) => {
  const {
    categories,
    items,
    currentCategory,
    isLoading,
    setCurrentCategory,
    loadCategories,
    loadItems
  } = useEncyclopediaStore()

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'itemCount' | 'recent'>('name')

  useEffect(() => {
    loadCategories()
    loadItems()
  }, [loadCategories, loadItems])

  // 过滤和排序分类
  const filteredCategories = useMemo(() => {
    const filtered = categories.filter(category => 
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'itemCount':
          return b.itemCount - a.itemCount
        case 'recent':
          return b.updatedAt - a.updatedAt
        case 'name':
        default:
          return a.name.localeCompare(b.name)
      }
    })

    return filtered
  }, [categories, searchQuery, sortBy])

  // 获取分类下的热门条目
  const getCategoryPopularItems = (categoryId: string, limit: number = 3) => {
    return items
      .filter(item => item.categoryId === categoryId)
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, limit)
  }

  // 处理分类选择
  const handleCategorySelect = (category: Category) => {
    setCurrentCategory(category.id)
  }

  // 处理条目选择
  const handleItemSelect = (item: EncyclopediaItem) => {
    onItemSelect?.(item)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-500">加载分类中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`category-browser bg-white rounded-lg shadow-lg ${className}`}>
      {/* 头部控制栏 */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">分类浏览</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md ${
                viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md ${
                viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="搜索分类..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'itemCount' | 'recent')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="name">按名称排序</option>
            <option value="itemCount">按条目数量排序</option>
            <option value="recent">按更新时间排序</option>
          </select>
        </div>
      </div>

      {/* 分类列表 */}
      <div className="p-6">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">没有找到匹配的分类</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredCategories.map((category) => {
              const popularItems = getCategoryPopularItems(category.id)
              
              return (
                <div
                  key={category.id}
                  className={`bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer ${
                    currentCategory === category.id ? 'ring-2 ring-blue-500' : ''
                  } ${viewMode === 'list' ? 'flex items-start space-x-6' : ''}`}
                  onClick={() => handleCategorySelect(category)}
                >
                  {viewMode === 'grid' ? (
                    <>
                      {/* 网格视图 */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {category.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{category.name}</h3>
                            <p className="text-sm text-gray-500">{category.itemCount} 个条目</p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{category.description}</p>
                      
                      {/* 热门条目预览 */}
                      {popularItems.length > 0 && (
                        <div>
                          <h4 className="text-xs font-medium text-gray-700 mb-2 flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            热门条目
                          </h4>
                          <div className="space-y-1">
                            {popularItems.map((item) => (
                              <div
                                key={item.id}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleItemSelect(item)
                                }}
                                className="text-xs text-blue-600 hover:text-blue-800 cursor-pointer truncate"
                              >
                                {item.title}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* 标签 */}
                      {category.tags && category.tags.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="flex flex-wrap gap-1">
                            {category.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                {tag}
                              </span>
                            ))}
                            {category.tags.length > 3 && (
                              <span className="text-xs text-gray-400">+{category.tags.length - 3}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {/* 列表视图 */}
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold">
                            {category.name.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-gray-900">{category.name}</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span>{category.itemCount} 个条目</span>
                              <span>{new Date(category.updatedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-1 mb-2">{category.description}</p>
                          
                          {/* 热门条目和标签 */}
                          <div className="flex items-center justify-between">
                            {popularItems.length > 0 && (
                              <div className="flex items-center space-x-2">
                                <TrendingUp className="w-3 h-3 text-gray-400" />
                                <div className="flex items-center space-x-1 text-xs text-blue-600">
                                  {popularItems.slice(0, 2).map((item, index) => (
                                    <span key={item.id}>
                                      <span
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          handleItemSelect(item)
                                        }}
                                        className="hover:text-blue-800 cursor-pointer"
                                      >
                                        {item.title}
                                      </span>
                                      {index < popularItems.slice(0, 2).length - 1 && <span className="text-gray-400 mx-1">·</span>}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {category.tags && category.tags.length > 0 && (
                              <div className="flex items-center space-x-1">
                                <Tag className="w-3 h-3 text-gray-400" />
                                <div className="flex space-x-1">
                                  {category.tags.slice(0, 2).map((tag) => (
                                    <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoryBrowser