import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  EncyclopediaState,
  EncyclopediaActions,
  EncyclopediaItem,
  UserFavorite,
  SearchHistory,
  SearchResult,
  AdvancedSearchParams,
  SearchOptions,
  ValidationResult,
  DEFAULT_ENCYCLOPEDIA_STATE,
  INITIAL_CATEGORIES,
  SAMPLE_ITEMS
} from '../types/encyclopedia'

// 搜索引擎类
class EncyclopediaSearchEngine {
  private items: EncyclopediaItem[]

  constructor(items: EncyclopediaItem[]) {
    this.items = items
  }

  // 基础搜索
  search(query: string, options: SearchOptions = {}): SearchResult[] {
    if (!query.trim()) return []

    const { threshold = 0.3, limit = 50 } = options
    const searchTerms = query.toLowerCase().split(/\s+/)
    
    const results = this.items.map(item => {
      let score = 0
      const matches: Array<{ key: string; value: string | string[]; indices: number[][] }> = []

      // 标题匹配 (权重: 0.7)
      const titleMatch = this.calculateMatch(item.title.toLowerCase(), searchTerms)
      if (titleMatch.score > 0) {
        score += titleMatch.score * 0.7
        matches.push({ key: 'title', value: item.title, indices: titleMatch.indices })
      }

      // 描述匹配 (权重: 0.3)
      const descMatch = this.calculateMatch(item.description.toLowerCase(), searchTerms)
      if (descMatch.score > 0) {
        score += descMatch.score * 0.3
        matches.push({ key: 'description', value: item.description, indices: descMatch.indices })
      }

      // 标签匹配 (权重: 0.5)
      const tagMatch = this.calculateTagMatch(item.tags, searchTerms)
      if (tagMatch.score > 0) {
        score += tagMatch.score * 0.5
        matches.push({ key: 'tags', value: item.tags, indices: tagMatch.indices })
      }

      return { item, score, matches }
    })
    .filter(result => result.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)

    return results
  }

  // 高级搜索
  advancedSearch(params: AdvancedSearchParams): EncyclopediaItem[] {
    let results = [...this.items]

    // 分类筛选
    if (params.categoryId) {
      results = results.filter(item => item.categoryId === params.categoryId)
    }

    // 标签筛选
    if (params.tags && params.tags.length > 0) {
      results = results.filter(item => 
        params.tags!.some(tag => item.tags.includes(tag))
      )
    }

    // 属性筛选
    if (params.attributes) {
      results = results.filter(item => {
        return Object.entries(params.attributes!).every(([key, value]) => {
          return item.attributes[key] === value
        })
      })
    }

    // 关键词搜索
    if (params.query) {
      const searchResults = this.search(params.query)
      const searchIds = new Set(searchResults.map(r => r.item.id))
      results = results.filter(item => searchIds.has(item.id))
    }

    // 排序
    const sortBy = params.sortBy || 'viewCount'
    const sortOrder = params.sortOrder || 'desc'
    
    results.sort((a, b) => {
      let aValue = a[sortBy as keyof EncyclopediaItem]
      let bValue = b[sortBy as keyof EncyclopediaItem]
      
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
    if (params.offset !== undefined && params.limit !== undefined) {
      results = results.slice(params.offset, params.offset + params.limit)
    }

    return results
  }

  private calculateMatch(text: string, searchTerms: string[]): { score: number; indices: number[][] } {
    let score = 0
    const indices: number[][] = []
    
    searchTerms.forEach(term => {
      if (text.includes(term)) {
        const exactMatch = text === term
        const startsWith = text.startsWith(term)
        const wordMatch = new RegExp(`\\b${term}\\b`).test(text)
        
        if (exactMatch) {
          score += 1.0
        } else if (startsWith) {
          score += 0.8
        } else if (wordMatch) {
          score += 0.6
        } else {
          score += 0.3
        }
        
        const index = text.indexOf(term)
        if (index !== -1) {
          indices.push([index, index + term.length])
        }
      }
    })
    
    return { score: score / searchTerms.length, indices }
  }

  private calculateTagMatch(tags: string[], searchTerms: string[]): { score: number; indices: number[][] } {
    let score = 0
    const indices: number[][] = []
    
    searchTerms.forEach(term => {
      tags.forEach((tag, tagIndex) => {
        if (tag.toLowerCase().includes(term)) {
          score += tag.toLowerCase() === term ? 1.0 : 0.7
          indices.push([tagIndex, tagIndex])
        }
      })
    })
    
    return { score: score / searchTerms.length, indices }
  }
}

// 推荐引擎类
class RecommendationEngine {
  // 基于内容的推荐
  getContentBasedRecommendations(
    targetItem: EncyclopediaItem,
    allItems: EncyclopediaItem[],
    limit: number = 5
  ): EncyclopediaItem[] {
    const scores = allItems
      .filter(item => item.id !== targetItem.id)
      .map(item => ({
        item,
        score: this.calculateSimilarity(targetItem, item)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)

    return scores.map(s => s.item)
  }

  private calculateSimilarity(item1: EncyclopediaItem, item2: EncyclopediaItem): number {
    let score = 0

    // 同分类加分
    if (item1.categoryId === item2.categoryId) {
      score += 0.5
    }

    // 标签相似度
    const commonTags = item1.tags.filter(tag => item2.tags.includes(tag))
    const tagSimilarity = commonTags.length / Math.max(item1.tags.length, item2.tags.length)
    score += tagSimilarity * 0.3

    // 属性相似度
    const attributeSimilarity = this.calculateAttributeSimilarity(
      item1.attributes,
      item2.attributes
    )
    score += attributeSimilarity * 0.2

    return score
  }

  private calculateAttributeSimilarity(attr1: Record<string, unknown>, attr2: Record<string, unknown>): number {
    const keys1 = Object.keys(attr1)
    const keys2 = Object.keys(attr2)
    const commonKeys = keys1.filter(key => keys2.includes(key))
    
    if (commonKeys.length === 0) return 0
    
    let similarity = 0
    commonKeys.forEach(key => {
      if (attr1[key] === attr2[key]) {
        similarity += 1
      }
    })
    
    return similarity / commonKeys.length
  }
}

// 数据验证器
class DataValidator {
  static validateItem(item: Partial<EncyclopediaItem>): ValidationResult {
    const errors: string[] = []

    if (!item.title || item.title.trim().length === 0) {
      errors.push('标题不能为空')
    }

    if (!item.description || item.description.trim().length === 0) {
      errors.push('描述不能为空')
    }

    if (!item.categoryId) {
      errors.push('必须指定分类')
    }

    if (!item.tags || item.tags.length === 0) {
      errors.push('至少需要一个标签')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  static sanitizeSearchQuery(query: string): string {
    return query
      .replace(/[<>"'&]/g, '') // 移除危险字符
      .trim()
      .substring(0, 100) // 长度限制
  }
}

// 本地存储管理
class LocalStorageManager {
  private static readonly STORAGE_KEYS = {
    FAVORITES: 'encyclopedia_favorites',
    SEARCH_HISTORY: 'encyclopedia_search_history',
    VIEW_HISTORY: 'encyclopedia_view_history'
  }

  static saveFavorites(favorites: UserFavorite[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEYS.FAVORITES, JSON.stringify(favorites))
    } catch (error) {
      console.error('Failed to save favorites:', error)
    }
  }

  static loadFavorites(): UserFavorite[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEYS.FAVORITES)
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error('Failed to load favorites:', error)
      return []
    }
  }

  static saveSearchHistory(history: SearchHistory[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history))
    } catch (error) {
      console.error('Failed to save search history:', error)
    }
  }

  static loadSearchHistory(): SearchHistory[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEYS.SEARCH_HISTORY)
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error('Failed to load search history:', error)
      return []
    }
  }
}

// 创建百科系统Store
export const useEncyclopediaStore = create<EncyclopediaState & EncyclopediaActions>()(persist(
  (set, get) => {
    const searchEngine = new EncyclopediaSearchEngine(SAMPLE_ITEMS)
    const recommendationEngine = new RecommendationEngine()

    return {
      ...DEFAULT_ENCYCLOPEDIA_STATE,

      // 数据加载
      loadCategories: async () => {
        set({ isLoading: true, error: null })
        try {
          // 模拟异步加载
          await new Promise(resolve => setTimeout(resolve, 100))
          set({ categories: INITIAL_CATEGORIES, isLoading: false })
        } catch (error) {
          set({ error: '加载分类失败', isLoading: false })
        }
      },

      loadItems: async (categoryId?: string) => {
        set({ isLoading: true, error: null })
        try {
          await new Promise(resolve => setTimeout(resolve, 200))
          let items = SAMPLE_ITEMS
          if (categoryId) {
            items = items.filter(item => item.categoryId === categoryId)
          }
          set({ items, totalItems: items.length, isLoading: false })
        } catch (error) {
          set({ error: '加载条目失败', isLoading: false })
        }
      },

      loadItemById: async (itemId: string) => {
        const { items } = get()
        const item = items.find(item => item.id === itemId)
        if (item) {
          set({ currentItem: item })
          // 增加浏览次数
          get().incrementViewCount(itemId)
        }
        return item || null
      },

      // 搜索功能
      search: async (query: string, options?: SearchOptions) => {
        const sanitizedQuery = DataValidator.sanitizeSearchQuery(query)
        if (!sanitizedQuery) {
          set({ searchResults: [], searchQuery: '' })
          return
        }

        set({ isLoading: true, searchQuery: sanitizedQuery })
        try {
          await new Promise(resolve => setTimeout(resolve, 300))
          const results = searchEngine.search(sanitizedQuery, options)
          set({ searchResults: results, isLoading: false })
          
          // 保存搜索历史
          get().saveSearchHistory(sanitizedQuery)
        } catch (error) {
          set({ error: '搜索失败', isLoading: false })
        }
      },

      advancedSearch: async (params: AdvancedSearchParams) => {
        set({ isLoading: true })
        try {
          await new Promise(resolve => setTimeout(resolve, 300))
          const results = searchEngine.advancedSearch(params)
          const searchResults = results.map(item => ({ item, score: 1, matches: [] }))
          set({ searchResults, isLoading: false })
        } catch (error) {
          set({ error: '高级搜索失败', isLoading: false })
        }
      },

      clearSearch: () => {
        set({ searchQuery: '', searchResults: [] })
      },

      // 收藏管理
      addFavorite: async (itemId: string, groupName?: string) => {
        const { favorites } = get()
        const userId = 'current_user' // 实际应用中从用户状态获取
        
        const existingFavorite = favorites.find(
          fav => fav.userId === userId && fav.itemId === itemId
        )
        
        if (!existingFavorite) {
          const newFavorite: UserFavorite = {
            id: `fav_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId,
            itemId,
            groupName,
            createdAt: Date.now()
          }
          
          const updatedFavorites = [...favorites, newFavorite]
          set({ favorites: updatedFavorites })
          LocalStorageManager.saveFavorites(updatedFavorites)
        }
      },

      removeFavorite: async (itemId: string) => {
        const { favorites } = get()
        const userId = 'current_user'
        
        const updatedFavorites = favorites.filter(
          fav => !(fav.userId === userId && fav.itemId === itemId)
        )
        
        set({ favorites: updatedFavorites })
        LocalStorageManager.saveFavorites(updatedFavorites)
      },

      loadFavorites: async () => {
        try {
          const favorites = LocalStorageManager.loadFavorites()
          set({ favorites })
        } catch (error) {
          set({ error: '加载收藏失败' })
        }
      },

      isFavorited: (itemId: string) => {
        const { favorites } = get()
        const userId = 'current_user'
        return favorites.some(fav => fav.userId === userId && fav.itemId === itemId)
      },

      // 搜索历史
      saveSearchHistory: async (query: string) => {
        const { searchHistory } = get()
        const userId = 'current_user'
        
        // 避免重复记录
        const existingIndex = searchHistory.findIndex(
          history => history.userId === userId && history.query === query
        )
        
        let updatedHistory = [...searchHistory]
        
        if (existingIndex !== -1) {
          // 更新时间戳并移到最前面
          updatedHistory.splice(existingIndex, 1)
        }
        
        const newHistory: SearchHistory = {
          id: `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId,
          query,
          timestamp: Date.now()
        }
        
        updatedHistory.unshift(newHistory)
        
        // 限制历史记录数量
        if (updatedHistory.length > 50) {
          updatedHistory = updatedHistory.slice(0, 50)
        }
        
        set({ searchHistory: updatedHistory })
        LocalStorageManager.saveSearchHistory(updatedHistory)
      },

      loadSearchHistory: async () => {
        try {
          const searchHistory = LocalStorageManager.loadSearchHistory()
          set({ searchHistory })
        } catch (error) {
          set({ error: '加载搜索历史失败' })
        }
      },

      clearSearchHistory: async () => {
        set({ searchHistory: [] })
        LocalStorageManager.saveSearchHistory([])
      },

      // UI状态管理
      setCurrentCategory: (categoryId: string | null) => {
        set({ currentCategory: categoryId, currentPage: 1 })
        if (categoryId) {
          get().loadItems(categoryId)
        } else {
          get().loadItems()
        }
      },

      setCurrentItem: (item: EncyclopediaItem | null) => {
        set({ currentItem: item })
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query })
      },

      setSelectedTags: (tags: string[]) => {
        set({ selectedTags: tags, currentPage: 1 })
      },

      setSortBy: (sortBy: 'title' | 'viewCount' | 'createdAt' | 'updatedAt') => {
        set({ sortBy, currentPage: 1 })
      },

      setSortOrder: (order: 'asc' | 'desc') => {
        set({ sortOrder: order, currentPage: 1 })
      },

      setCurrentPage: (page: number) => {
        set({ currentPage: page })
      },

      // 工具方法
      incrementViewCount: async (itemId: string) => {
        const { items } = get()
        const updatedItems = items.map(item => 
          item.id === itemId 
            ? { ...item, viewCount: item.viewCount + 1 }
            : item
        )
        set({ items: updatedItems })
      },

      getRecommendations: (itemId: string, limit: number = 5) => {
        const { items } = get()
        const targetItem = items.find(item => item.id === itemId)
        if (!targetItem) return []
        
        return recommendationEngine.getContentBasedRecommendations(targetItem, items, limit)
      },

      validateItem: (item: Partial<EncyclopediaItem>) => {
        return DataValidator.validateItem(item)
      }
    }
  },
  {
    name: 'encyclopedia-store',
    partialize: (state) => ({
      favorites: state.favorites,
      searchHistory: state.searchHistory,
      selectedTags: state.selectedTags,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
      itemsPerPage: state.itemsPerPage
    })
  }
))

// 导出搜索引擎和推荐引擎供其他组件使用
export { EncyclopediaSearchEngine, RecommendationEngine, DataValidator }