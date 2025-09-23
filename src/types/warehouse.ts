import { InventoryItem } from '../store/gameStore'
import { Equipment } from './equipment'
// import { AlchemyMaterial, Pill } from './alchemy'

// 仓库物品类型
export enum WarehouseItemType {
  Equipment = 'equipment',
  Consumable = 'consumable', 
  Material = 'material',
  AlchemyMaterial = 'alchemy_material',
  Pill = 'pill',
  Treasure = 'treasure',
  Book = 'book'
}

// 仓库物品分类
export enum WarehouseCategory {
  All = 'all',
  Equipment = 'equipment',
  Consumable = 'consumable',
  Material = 'material',
  Weapon = 'weapon',
  Armor = 'armor',
  Accessory = 'accessory',
  AlchemyMaterial = 'alchemy_material',
  Pill = 'pill',
  Treasure = 'treasure',
  Book = 'book',
  Quest = 'quest',
  Other = 'other',
  // 细分装备类别
  Sword = 'sword',
  Blade = 'blade',
  Spear = 'spear',
  Bow = 'bow',
  Shield = 'shield',
  Helmet = 'helmet',
  Chestplate = 'chestplate',
  Leggings = 'leggings',
  Boots = 'boots',
  Ring = 'ring',
  Necklace = 'necklace',
  Bracelet = 'bracelet',
  // 细分材料类别
  Herb = 'herb',
  Ore = 'ore',
  Gem = 'gem',
  Crystal = 'crystal',
  Essence = 'essence'
}

// 仓库排序方式
export enum WarehouseSortType {
  Name = 'name',
  Type = 'type',
  Rarity = 'rarity',
  Level = 'level',
  Quantity = 'quantity',
  Recent = 'recent'
}

// 仓库排序方向
export enum WarehouseSortOrder {
  Asc = 'asc',
  Desc = 'desc'
}

// 仓库物品详细信息
export interface WarehouseItemInfo {
  id: string
  name: string
  type: WarehouseItemType
  category: WarehouseCategory
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythical'
  quantity: number
  maxStack: number
  description: string
  icon?: string
  value: number
  weight?: number
  level?: number
  grade?: number // 品阶
  quality?: number // 品质
  requirements?: {
    level?: number
    cultivation?: string
    attributes?: Record<string, number>
    skills?: Record<string, number>
  }
  effects?: Array<{
    type: string
    value: number
    duration?: number
    target?: string
  }>
  tags?: string[]
  tradeable: boolean
  consumable: boolean
  stackable: boolean
  sellable: boolean
  repairable?: boolean
  enhanceable?: boolean
  socketable?: boolean
  sockets?: number
  gems?: string[]
  durability?: {
    current: number
    max: number
  }
  enhancement?: {
    level: number
    success_rate: number
    materials: Array<{
      id: string
      quantity: number
    }>
  }
  origin?: {
    source: string // 来源：战斗、商店、炼丹等
    timestamp: number
    location?: string
  }
  data?: Record<string, unknown> // 额外数据，如装备属性、丹药效果等
}

// 向后兼容的别名
export interface WarehouseItemDetail extends WarehouseItemInfo {
  inventoryItem?: InventoryItem
  equipment?: Equipment
}

// 仓库筛选条件
export interface WarehouseFilter {
  category: WarehouseCategory
  rarity?: string[]
  search: string
  minLevel?: number
  maxLevel?: number
  minGrade?: number
  maxGrade?: number
  minQuality?: number
  maxQuality?: number
  tags?: string[]
  sortBy: WarehouseSortType
  sortOrder: 'asc' | 'desc'
  showOnlyStackable?: boolean
  showOnlyTradeable?: boolean
  showOnlyConsumable?: boolean
  showOnlyEquipment?: boolean
  showOnlyEnhanceable?: boolean
  showOnlyRepairable?: boolean
  hasEffects?: boolean
  hasSockets?: boolean
  source?: string[] // 来源筛选
  dateRange?: {
    start: number
    end: number
  }
}

// 仓库状态
export interface WarehouseState {
  items: WarehouseItemDetail[]
  capacity: number
  usedSlots: number
  filter: WarehouseFilter
  selectedItems: string[]
  isLoading: boolean
  error?: string
  lastUpdated: number
  // 新增状态
  viewMode: 'grid' | 'list'
  itemsPerPage: number
  currentPage: number
  totalPages: number
  autoSort: boolean
  autoStack: boolean
  showTooltips: boolean
  compactMode: boolean
  // 批量操作
  batchMode: boolean
  batchOperations: {
    sell: boolean
    enhance: boolean
    repair: boolean
    stack: boolean
  }
  // 快速访问
  favorites: string[]
  recentlyUsed: string[]
  // 统计信息
  stats: {
    totalValue: number
    totalWeight: number
    itemsByCategory: Record<WarehouseCategory, number>
    itemsByRarity: Record<string, number>
  }
}

// 仓库操作类型
export enum WarehouseActionType {
  Store = 'store',        // 存入仓库
  Retrieve = 'retrieve',  // 取出仓库
  Sort = 'sort',          // 整理仓库
  Expand = 'expand',      // 扩展容量
  Search = 'search',      // 搜索物品
  Filter = 'filter'       // 筛选物品
}

// 仓库操作类型
export enum WarehouseOperationType {
  Store = 'store',
  Retrieve = 'retrieve',
  Sort = 'sort',
  Stack = 'stack',
  Sell = 'sell',
  Enhance = 'enhance',
  Repair = 'repair',
  Split = 'split',
  Merge = 'merge',
  Favorite = 'favorite',
  Unfavorite = 'unfavorite'
}

// 仓库操作结果
export interface WarehouseOperationResult {
  success: boolean
  message: string
  data?: Record<string, unknown>
  affectedItems?: string[]
  newItems?: WarehouseItemInfo[]
  removedItems?: string[]
}

// 批量操作配置
export interface BatchOperationConfig {
  type: WarehouseOperationType
  itemIds: string[]
  options?: Record<string, unknown>
  confirmRequired?: boolean
}

// 仓库扩展配置
export interface WarehouseExpansion {
  level: number
  capacity: number
  cost: number
  requiredLevel: number
  description: string
}

// 仓库扩展等级配置
export const WAREHOUSE_EXPANSIONS: WarehouseExpansion[] = [
  {
    level: 1,
    capacity: 50,
    cost: 0,
    requiredLevel: 1,
    description: '基础仓库容量'
  },
  {
    level: 2,
    capacity: 100,
    cost: 1000,
    requiredLevel: 10,
    description: '扩展仓库容量至100格'
  },
  {
    level: 3,
    capacity: 200,
    cost: 5000,
    requiredLevel: 25,
    description: '扩展仓库容量至200格'
  },
  {
    level: 4,
    capacity: 500,
    cost: 20000,
    requiredLevel: 50,
    description: '扩展仓库容量至500格'
  },
  {
    level: 5,
    capacity: 1000,
    cost: 100000,
    requiredLevel: 100,
    description: '扩展仓库容量至1000格'
  }
]

// 默认仓库筛选条件
export const DEFAULT_WAREHOUSE_FILTER: WarehouseFilter = {
  category: WarehouseCategory.All,
  search: '',
  sortBy: WarehouseSortType.Recent,
  sortOrder: 'desc'
}

// 默认仓库状态
export const DEFAULT_WAREHOUSE_STATE: WarehouseState = {
  items: [],
  capacity: 50,
  usedSlots: 0,
  filter: DEFAULT_WAREHOUSE_FILTER,
  selectedItems: [],
  isLoading: false,
  lastUpdated: Date.now(),
  viewMode: 'grid',
  itemsPerPage: 20,
  currentPage: 1,
  totalPages: 1,
  autoSort: true,
  autoStack: true,
  showTooltips: true,
  compactMode: false,
  batchMode: false,
  batchOperations: {
    sell: false,
    enhance: false,
    repair: false,
    stack: false
  },
  favorites: [],
  recentlyUsed: [],
  stats: {
    totalValue: 0,
    totalWeight: 0,
    itemsByCategory: {
      [WarehouseCategory.All]: 0,
      [WarehouseCategory.Equipment]: 0,
      [WarehouseCategory.Consumable]: 0,
      [WarehouseCategory.Material]: 0,
      [WarehouseCategory.Weapon]: 0,
      [WarehouseCategory.Armor]: 0,
      [WarehouseCategory.Accessory]: 0,
      [WarehouseCategory.AlchemyMaterial]: 0,
      [WarehouseCategory.Pill]: 0,
      [WarehouseCategory.Treasure]: 0,
      [WarehouseCategory.Book]: 0,
      [WarehouseCategory.Quest]: 0,
      [WarehouseCategory.Other]: 0,
      [WarehouseCategory.Sword]: 0,
      [WarehouseCategory.Blade]: 0,
      [WarehouseCategory.Spear]: 0,
      [WarehouseCategory.Bow]: 0,
      [WarehouseCategory.Shield]: 0,
      [WarehouseCategory.Helmet]: 0,
      [WarehouseCategory.Chestplate]: 0,
      [WarehouseCategory.Leggings]: 0,
      [WarehouseCategory.Boots]: 0,
      [WarehouseCategory.Ring]: 0,
      [WarehouseCategory.Necklace]: 0,
      [WarehouseCategory.Bracelet]: 0,
      [WarehouseCategory.Herb]: 0,
      [WarehouseCategory.Ore]: 0,
      [WarehouseCategory.Gem]: 0,
      [WarehouseCategory.Crystal]: 0,
      [WarehouseCategory.Essence]: 0
    },
    itemsByRarity: {}
  }
}