// 百科系统类型定义

// 百科条目接口
export interface EncyclopediaItem {
  id: string
  title: string
  description: string
  categoryId: string
  iconUrl?: string
  attributes: Record<string, unknown>
  tags: string[]
  viewCount: number
  createdAt: number
  updatedAt: number
}

// 分类接口
export interface Category {
  id: string
  name: string
  description: string
  icon: string
  sortOrder: number
}

// 用户收藏接口
export interface UserFavorite {
  id: string
  userId: string
  itemId: string
  groupName?: string
  createdAt: number
}

// 搜索历史接口
export interface SearchHistory {
  id: string
  userId: string
  query: string
  timestamp: number
}

// 搜索结果接口
export interface SearchResult {
  item: EncyclopediaItem
  score: number
  matches: Record<string, unknown>[]
}

// 高级搜索参数接口
export interface AdvancedSearchParams {
  query?: string
  categoryId?: string
  tags?: string[]
  attributes?: Record<string, unknown>
  sortBy?: 'title' | 'viewCount' | 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

// 搜索选项接口
export interface SearchOptions {
  includeScore?: boolean
  includeMatches?: boolean
  threshold?: number
  limit?: number
}

// 验证结果接口
export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

// 缓存条目接口
export interface CacheEntry {
  data: Record<string, unknown>
  timestamp: number
}

// 搜索索引接口
export interface SearchIndex {
  titleIndex: Map<string, string[]>
  tagIndex: Map<string, string[]>
  categoryIndex: Map<string, string[]>
}

// 百科系统状态接口
export interface EncyclopediaState {
  // 数据
  categories: Category[]
  items: EncyclopediaItem[]
  favorites: UserFavorite[]
  searchHistory: SearchHistory[]
  
  // UI状态
  currentCategory: string | null
  currentItem: EncyclopediaItem | null
  searchQuery: string
  searchResults: SearchResult[]
  isLoading: boolean
  error: string | null
  
  // 分页状态
  currentPage: number
  itemsPerPage: number
  totalItems: number
  
  // 筛选状态
  selectedTags: string[]
  sortBy: 'title' | 'viewCount' | 'createdAt' | 'updatedAt'
  sortOrder: 'asc' | 'desc'
}

// 百科系统操作接口
export interface EncyclopediaActions {
  // 数据加载
  loadCategories: () => Promise<void>
  loadItems: (categoryId?: string) => Promise<void>
  loadItemById: (itemId: string) => Promise<EncyclopediaItem | null>
  
  // 搜索功能
  search: (query: string, options?: SearchOptions) => Promise<void>
  advancedSearch: (params: AdvancedSearchParams) => Promise<void>
  clearSearch: () => void
  
  // 收藏管理
  addFavorite: (itemId: string, groupName?: string) => Promise<void>
  removeFavorite: (itemId: string) => Promise<void>
  loadFavorites: () => Promise<void>
  isFavorited: (itemId: string) => boolean
  
  // 搜索历史
  saveSearchHistory: (query: string) => Promise<void>
  loadSearchHistory: () => Promise<void>
  clearSearchHistory: () => Promise<void>
  
  // UI状态管理
  setCurrentCategory: (categoryId: string | null) => void
  setCurrentItem: (item: EncyclopediaItem | null) => void
  setSearchQuery: (query: string) => void
  setSelectedTags: (tags: string[]) => void
  setSortBy: (sortBy: 'title' | 'viewCount' | 'createdAt' | 'updatedAt') => void
  setSortOrder: (order: 'asc' | 'desc') => void
  setCurrentPage: (page: number) => void
  
  // 工具方法
  incrementViewCount: (itemId: string) => Promise<void>
  getRecommendations: (itemId: string, limit?: number) => EncyclopediaItem[]
  validateItem: (item: Partial<EncyclopediaItem>) => ValidationResult
}

// 初始化数据
export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cultivation',
    name: '修炼',
    description: '功法、境界、修炼技巧',
    icon: '🧘',
    sortOrder: 1
  },
  {
    id: 'equipment',
    name: '装备',
    description: '武器、防具、法器',
    icon: '⚔️',
    sortOrder: 2
  },
  {
    id: 'items',
    name: '道具',
    description: '丹药、符箓、材料',
    icon: '💊',
    sortOrder: 3
  },
  {
    id: 'world',
    name: '世界',
    description: '地图、NPC、门派',
    icon: '🌍',
    sortOrder: 4
  },
  {
    id: 'systems',
    name: '系统',
    description: '游戏机制、规则说明',
    icon: '⚙️',
    sortOrder: 5
  }
]

// 示例百科条目数据
export const SAMPLE_ITEMS: EncyclopediaItem[] = [
  {
    id: 'basic_qi_cultivation',
    title: '基础气修',
    description: '修仙入门的基础功法，适合初学者修炼。通过调息吐纳，感悟天地灵气，为后续修炼打下坚实基础。',
    categoryId: 'cultivation',
    iconUrl: '/icons/qi-cultivation.png',
    attributes: {
      level: 1,
      rarity: 'common',
      requirements: '无',
      effects: '增加气修经验获取速度 +10%',
      location: '新手村长老处获得',
      duration: '永久',
      cooldown: '无'
    },
    tags: ['气修', '基础', '新手', '功法'],
    viewCount: 156,
    createdAt: Date.now() - 86400000 * 7,
    updatedAt: Date.now() - 86400000 * 2
  },
  {
    id: 'iron_sword',
    title: '铁剑',
    description: '普通的铁制长剑，锋利度一般，适合初学者使用。虽然材质普通，但经过精心锻造，仍有不错的实用性。',
    categoryId: 'equipment',
    iconUrl: '/icons/iron-sword.png',
    attributes: {
      level: 5,
      rarity: 'common',
      attack: 25,
      durability: 100,
      weight: 3.5,
      requirements: '力量 ≥ 10',
      location: '铁匠铺购买',
      price: '50 灵石'
    },
    tags: ['武器', '剑', '铁制', '近战'],
    viewCount: 89,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 1
  },
  {
    id: 'healing_pill',
    title: '疗伤丹',
    description: '常见的治疗丹药，能够快速恢复伤势。由多种草药炼制而成，药效温和，副作用极小。',
    categoryId: 'items',
    iconUrl: '/icons/healing-pill.png',
    attributes: {
      level: 3,
      rarity: 'common',
      effect: '恢复生命值 200点',
      duration: '瞬间',
      cooldown: '30秒',
      stackable: true,
      maxStack: 99,
      location: '炼丹师处购买',
      price: '20 灵石'
    },
    tags: ['丹药', '治疗', '消耗品', '草药'],
    viewCount: 234,
    createdAt: Date.now() - 86400000 * 10,
    updatedAt: Date.now() - 86400000 * 3
  },
  {
    id: 'mystic_forest',
    title: '神秘森林',
    description: '充满灵气的古老森林，栖息着各种灵兽和珍稀植物。深处隐藏着上古遗迹，蕴含着无数机缘与危险。',
    categoryId: 'world',
    iconUrl: '/icons/mystic-forest.png',
    attributes: {
      level: '10-30',
      danger: 'medium',
      resources: ['灵草', '木材', '兽皮'],
      monsters: ['森林狼', '树精', '灵鹿'],
      climate: '温和湿润',
      access: '需要通行证',
      specialFeatures: ['灵气浓郁', '昼夜变化']
    },
    tags: ['地图', '森林', '灵兽', '资源', '探索'],
    viewCount: 178,
    createdAt: Date.now() - 86400000 * 8,
    updatedAt: Date.now() - 86400000 * 4
  },
  {
    id: 'combat_system',
    title: '战斗系统',
    description: '游戏的核心战斗机制说明，包括攻击、防御、技能释放等基本操作，以及伤害计算和状态效果的详细规则。',
    categoryId: 'systems',
    iconUrl: '/icons/combat-system.png',
    attributes: {
      complexity: 'medium',
      learningCurve: 'moderate',
      keyFeatures: ['回合制', '技能连击', '元素克制'],
      relatedSystems: ['技能系统', '装备系统', '属性系统'],
      tips: ['合理搭配技能', '注意元素相克', '观察敌人弱点']
    },
    tags: ['系统', '战斗', '机制', '规则', '教程'],
    viewCount: 312,
    createdAt: Date.now() - 86400000 * 12,
    updatedAt: Date.now() - 86400000 * 1
  }
]

// 默认状态
export const DEFAULT_ENCYCLOPEDIA_STATE: EncyclopediaState = {
  categories: INITIAL_CATEGORIES,
  items: SAMPLE_ITEMS,
  favorites: [],
  searchHistory: [],
  currentCategory: null,
  currentItem: null,
  searchQuery: '',
  searchResults: [],
  isLoading: false,
  error: null,
  currentPage: 1,
  itemsPerPage: 12,
  totalItems: 0,
  selectedTags: [],
  sortBy: 'viewCount',
  sortOrder: 'desc'
}