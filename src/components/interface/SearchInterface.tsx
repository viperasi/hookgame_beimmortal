import React, { useState, useEffect, useMemo } from 'react'
import { Search, Filter, X, SortAsc, SortDesc, Eye, Star, Tag, Grid, List } from 'lucide-react'
import { useEncyclopediaStore } from '../store/encyclopediaStore'
import { EncyclopediaItem } from '../types/encyclopedia'

interface SearchInterfaceProps {
  onItemSelect?: (item: EncyclopediaItem) => void
  className?: string
}

interface SearchFilters {
  category: string
  tags: string[]
  dateRange: {
    start: string
    end: string
  }
  rating: {
    min: number
    max: number
  }
  viewCount: {
    min: number
    max: number
  }
}

const SearchInterface: React.FC<SearchInterfaceProps> = ({ onItemSelect, className = '' }) => {
  const {
    items,
    categories,
    searchQuery,
    searchResults,
    isLoading,
    setSearchQuery,
    searchItems,
    loadCategories
  } = useEncyclopediaStore()

  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'rating' | 'views'>('relevance')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [filters, setFilters] = useState<SearchFilters>({
    category: '',
    tags: [],
    dateRange: { start: '', end: '' },
    rating: { min: 0, max: 5 },
    viewCount: { min: 0, max: 1000 }
  })

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  // 获取所有可用标签
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>()
    items.forEach(item => {
      item.tags?.forEach(tag => tagSet.add(tag))
    })
    return Array.from(tagSet).sort()
  }, [items])

  // 应用筛选和排序
  const filteredAndSortedResults = useMemo(() => {
    let results = searchQuery ? searchResults : items

    // 应用筛选器
    results = results.filter(item => {
      // 分类筛选
      if (filters.category && item.categoryId !== filters.category) {
        return false
      }

      // 标签筛选
      if (filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => 
          item.tags?.includes(tag)
        )
        if (!hasMatchingTag) return false
      }

      // 日期范围筛选
      if (filters.dateRange.start) {
        const startDate = new Date(filters.dateRange.start).getTime()
        if (item.updatedAt < startDate) return false
      }
      if (filters.dateRange.end) {
        const endDate = new Date(filters.dateRange.end).getTime()
        if (item.updatedAt > endDate) return false
      }

      // 评分筛选
      if (item.rating < filters.rating.min || item.rating > filters.rating.max) {
        return false
      }

      // 浏览次数筛选
      if (item.viewCount < filters.viewCount.min || item.viewCount > filters.viewCount.max) {
        return false
      }

      return true
    })

    // 排序
    results.sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'date':
          comparison = a.updatedAt - b.updatedAt
          break
        case 'rating':
          comparison = a.rating - b.rating
          break
        case 'views':
          comparison = a.viewCount - b.viewCount
          break
        case 'relevance':
        default:
          // 相关性排序（基于标题匹配度）
          if (searchQuery) {
            const aRelevance = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0
            const bRelevance = b.title.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0
            comparison = bRelevance - aRelevance
          } else {
            comparison = a.title.localeCompare(b.title)
          }
          break
      }
      
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return results
  }, [searchResults, items, searchQuery, filters, sortBy, sortOrder])

  // 处理搜索
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.trim()) {
      searchItems(query)
    }
  }

  // 清除筛选器
  const clearFilters = () => {
    setFilters({
      category: '',
      tags: [],
      dateRange: { start: '', end: '' },
      rating: { min: 0, max: 5 },
      viewCount: { min: 0, max: 1000 }
    })
  }

  // 添加标签筛选
  const addTagFilter = (tag: string) => {
    if (!filters.tags.includes(tag)) {
      setFilters(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
    }
  }

  // 移除标签筛选
  const removeTagFilter = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  // 格式化日期
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN')
  }

  return (
    <div className={`search-interface bg-white rounded-lg shadow-lg ${className}`}>
      {/* 搜索头部 */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="搜索百科条目..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 rounded-lg border transition-colors ${
              showFilters ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* 活跃筛选器显示 */}
        {(filters.category || filters.tags.length > 0 || filters.dateRange.start || filters.dateRange.end) && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-sm text-gray-600">活跃筛选器:</span>
            
            {filters.category && (
              <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                分类: {categories.find(c => c.id === filters.category)?.name}
                <button
                  onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.tags.map(tag => (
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
              清除所有筛选器
            </button>
          </div>
        )}

        {/* 筛选器面板 */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 分类筛选 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">所有分类</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              {/* 日期范围 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">更新日期</label>
                <div className="flex space-x-2">
                  <input
                    type="date"
                    value={filters.dateRange.start}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, start: e.target.value }
                    }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="date"
                    value={filters.dateRange.end}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, end: e.target.value }
                    }))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* 评分范围 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  评分范围: {filters.rating.min} - {filters.rating.max}
                </label>
                <div className="flex space-x-2">
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.1"
                    value={filters.rating.min}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      rating: { ...prev.rating, min: parseFloat(e.target.value) }
                    }))}
                    className="flex-1"
                  />
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.1"
                    value={filters.rating.max}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      rating: { ...prev.rating, max: parseFloat(e.target.value) }
                    }))}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            {/* 标签筛选 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">标签</label>
              <div className="flex flex-wrap gap-2">
                {availableTags.slice(0, 20).map(tag => (
                  <button
                    key={tag}
                    onClick={() => addTagFilter(tag)}
                    disabled={filters.tags.includes(tag)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      filters.tags.includes(tag)
                        ? 'bg-green-100 text-green-800 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 排序和视图控制 */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">排序:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'relevance' | 'date' | 'rating' | 'views')}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="relevance">相关性</option>
                <option value="date">更新时间</option>
                <option value="rating">评分</option>
                <option value="views">浏览量</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-1 text-gray-600 hover:text-gray-900"
              >
                {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </button>
            </div>
            
            <span className="text-sm text-gray-600">
              共找到 {filteredAndSortedResults.length} 个结果
            </span>
          </div>
          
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
      </div>

      {/* 搜索结果 */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredAndSortedResults.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 mb-2">没有找到匹配的结果</p>
            <p className="text-sm text-gray-400">尝试调整搜索关键词或筛选条件</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredAndSortedResults.map((item) => (
              <div
                key={item.id}
                onClick={() => onItemSelect?.(item)}
                className={`bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
                  viewMode === 'list' ? 'flex items-start space-x-4' : ''
                }`}
              >
                {viewMode === 'grid' ? (
                  <>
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
                  </>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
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

export default SearchInterface