import { InventoryItem } from '../store/gameStore'
import { Equipment } from './equipment'

// 仓库物品类型
export enum WarehouseItemType {
  Equipment = 'equipment',
  Consumable = 'consumable', 
  Material = 'material'
}

// 仓库物品分类
export enum WarehouseCategory {
  All = 'all',
  Equipment = 'equipment',
  Consumable = 'consumable',
  Material = 'material',
  Weapon = 'weapon',
  Armor = 'armor',
  Accessory = 'accessory'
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
export interface WarehouseItemDetail {
  inventoryItem: InventoryItem
  equipment?: Equipment
  name: string
  description: string
  icon: string
  rarity?: number
  level?: number
  category: WarehouseCategory
}

// 仓库筛选条件
export interface WarehouseFilter {
  category: WarehouseCategory
  searchText: string
  sortType: WarehouseSortType
  sortOrder: WarehouseSortOrder
  minRarity?: number
  maxRarity?: number
  minLevel?: number
  maxLevel?: number
}

// 仓库状态
export interface WarehouseState {
  capacity: number
  usedSlots: number
  filter: WarehouseFilter
  selectedItem: WarehouseItemDetail | null
  isExpanded: boolean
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
  searchText: '',
  sortType: WarehouseSortType.Recent,
  sortOrder: WarehouseSortOrder.Desc
}

// 默认仓库状态
export const DEFAULT_WAREHOUSE_STATE: WarehouseState = {
  capacity: 50,
  usedSlots: 0,
  filter: DEFAULT_WAREHOUSE_FILTER,
  selectedItem: null,
  isExpanded: false
}