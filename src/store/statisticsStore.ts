import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import {
  StatisticsRecord,
  AggregatedStats,
  StatisticsCategory,
  TimePeriod,
  StatisticsQuery,
  TimeSeriesQuery,
  ChartConfig,
  UserStatisticsPreferences,
  StatisticsSystemState,
  DEFAULT_STATISTICS_STATE,
  DEFAULT_USER_PREFERENCES,
  BasicStats,
  TrendAnalysis,
  CollectionRule,
  DashboardConfig
} from '../types/statistics'

// 统计Store状态接口
interface StatisticsState {
  // 系统状态
  systemState: StatisticsSystemState
  
  // 原始数据
  records: StatisticsRecord[]
  
  // 聚合数据
  aggregatedStats: Map<string, AggregatedStats>
  
  // 图表配置
  charts: Map<string, ChartConfig>
  
  // 用户偏好
  userPreferences: UserStatisticsPreferences
  
  // 仪表盘配置
  dashboards: DashboardConfig[]
  
  // 收集规则
  collectionRules: CollectionRule[]
  
  // 缓存
  cache: Map<string, unknown>
  
  // 加载状态
  loading: boolean
  error: string | null
}

// 统计Store操作接口
interface StatisticsActions {
  // 系统初始化
  initializeSystem: () => Promise<void>
  
  // 数据收集
  collectData: (record: Omit<StatisticsRecord, 'id' | 'timestamp'>) => void
  collectBatchData: (records: Omit<StatisticsRecord, 'id' | 'timestamp'>[]) => void
  
  // 数据查询
  getRecords: (query?: StatisticsQuery) => StatisticsRecord[]
  getAggregatedStats: (category: StatisticsCategory, period: TimePeriod) => AggregatedStats | null
  getBasicStats: (data: number[]) => BasicStats
  
  // 统计计算
  calculateAggregatedStats: (category: StatisticsCategory, period: TimePeriod) => Promise<AggregatedStats>
  calculateTrend: (query: TimeSeriesQuery) => Promise<TrendAnalysis>
  
  // 图表管理
  createChart: (config: Omit<ChartConfig, 'id'>) => string
  updateChart: (id: string, config: Partial<ChartConfig>) => void
  deleteChart: (id: string) => void
  getChart: (id: string) => ChartConfig | null
  
  // 仪表盘管理
  createDashboard: (config: Omit<DashboardConfig, 'id'>) => string
  updateDashboard: (id: string, config: Partial<DashboardConfig>) => void
  deleteDashboard: (id: string) => void
  
  // 用户偏好
  updateUserPreferences: (preferences: Partial<UserStatisticsPreferences>) => void
  
  // 收集规则管理
  addCollectionRule: (rule: Omit<CollectionRule, 'id'>) => string
  updateCollectionRule: (id: string, rule: Partial<CollectionRule>) => void
  deleteCollectionRule: (id: string) => void
  
  // 数据导出
  exportData: (query: StatisticsQuery, format: 'csv' | 'json') => Promise<Blob>
  
  // 缓存管理
  setCache: (key: string, value: unknown, ttl?: number) => void
  getCache: (key: string) => unknown | null
  clearCache: () => void
  
  // 错误处理
  setError: (error: string | null) => void
  clearError: () => void
  
  // 重置状态
  reset: () => void
}

type StatisticsStore = StatisticsState & StatisticsActions

// 生成唯一ID
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// 创建统计Store
export const useStatisticsStore = create<StatisticsStore>()(subscribeWithSelector((set, get) => ({
  // 初始状态
  systemState: { ...DEFAULT_STATISTICS_STATE },
  records: [],
  aggregatedStats: new Map(),
  charts: new Map(),
  userPreferences: { ...DEFAULT_USER_PREFERENCES },
  dashboards: [],
  collectionRules: [],
  cache: new Map(),
  loading: false,
  error: null,

  // 系统初始化
  initializeSystem: async () => {
    set({ loading: true, error: null })
    
    try {
      // 从本地存储加载数据
      const savedRecords = localStorage.getItem('statistics_records')
      const savedPreferences = localStorage.getItem('statistics_preferences')
      const savedRules = localStorage.getItem('statistics_rules')
      
      const records = savedRecords ? JSON.parse(savedRecords) : []
      const preferences = savedPreferences ? JSON.parse(savedPreferences) : DEFAULT_USER_PREFERENCES
      const rules = savedRules ? JSON.parse(savedRules) : []
      
      set({
        records,
        userPreferences: preferences,
        collectionRules: rules,
        systemState: {
          ...DEFAULT_STATISTICS_STATE,
          isInitialized: true,
          isCollecting: true,
          totalRecords: records.length,
          lastUpdateTime: Date.now()
        },
        loading: false
      })
    } catch (error) {
      set({ 
        error: `初始化失败: ${error instanceof Error ? error.message : '未知错误'}`,
        loading: false 
      })
    }
  },

  // 数据收集
  collectData: (recordData) => {
    const record: StatisticsRecord = {
      ...recordData,
      id: generateId(),
      timestamp: Date.now()
    }
    
    set((state) => {
      const newRecords = [...state.records, record]
      
      // 保存到本地存储
      localStorage.setItem('statistics_records', JSON.stringify(newRecords))
      
      return {
        records: newRecords,
        systemState: {
          ...state.systemState,
          totalRecords: newRecords.length,
          lastUpdateTime: Date.now()
        }
      }
    })
  },

  collectBatchData: (recordsData) => {
    const newRecords = recordsData.map(data => ({
      ...data,
      id: generateId(),
      timestamp: Date.now()
    }))
    
    set((state) => {
      const allRecords = [...state.records, ...newRecords]
      
      // 保存到本地存储
      localStorage.setItem('statistics_records', JSON.stringify(allRecords))
      
      return {
        records: allRecords,
        systemState: {
          ...state.systemState,
          totalRecords: allRecords.length,
          lastUpdateTime: Date.now()
        }
      }
    })
  },

  // 数据查询
  getRecords: (query) => {
    const { records } = get()
    
    if (!query) return records
    
    return records.filter(record => {
      if (query.category && record.category !== query.category) return false
      if (query.type && record.type !== query.type) return false
      if (query.userId && record.userId !== query.userId) return false
      if (query.startTime && record.timestamp < query.startTime) return false
      if (query.endTime && record.timestamp > query.endTime) return false
      return true
    }).slice(query.offset || 0, (query.offset || 0) + (query.limit || records.length))
  },

  getAggregatedStats: (category, period) => {
    const { aggregatedStats } = get()
    const key = `${category}_${period}`
    return aggregatedStats.get(key) || null
  },

  getBasicStats: (data) => {
    if (data.length === 0) {
      return {
        count: 0,
        sum: 0,
        average: 0,
        min: 0,
        max: 0,
        median: 0,
        standardDeviation: 0
      }
    }
    
    const sorted = [...data].sort((a, b) => a - b)
    const sum = data.reduce((acc, val) => acc + val, 0)
    const average = sum / data.length
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)]
    
    const variance = data.reduce((acc, val) => acc + Math.pow(val - average, 2), 0) / data.length
    const standardDeviation = Math.sqrt(variance)
    
    return {
      count: data.length,
      sum,
      average,
      min: Math.min(...data),
      max: Math.max(...data),
      median,
      standardDeviation
    }
  },

  // 统计计算
  calculateAggregatedStats: async (category, period) => {
    const { getRecords } = get()
    
    // 获取指定分类的记录
    const records = getRecords({ category })
    
    // 根据时间周期分组
    const groupedData = new Map<string, StatisticsRecord[]>()
    
    records.forEach(record => {
      const date = new Date(record.timestamp)
      let key: string
      
      switch (period) {
        case TimePeriod.HOUR:
          key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`
          break
        case TimePeriod.DAILY:
          key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
          break
        case TimePeriod.WEEKLY: {
          const weekStart = new Date(date)
          weekStart.setDate(date.getDate() - date.getDay())
          key = `${weekStart.getFullYear()}-W${Math.ceil(weekStart.getDate() / 7)}`
          break
        }
        case TimePeriod.MONTHLY:
          key = `${date.getFullYear()}-${date.getMonth()}`
          break
        case TimePeriod.YEARLY:
          key = `${date.getFullYear()}`
          break
        default:
          key = 'all'
      }
      
      if (!groupedData.has(key)) {
        groupedData.set(key, [])
      }
      groupedData.get(key)!.push(record)
    })
    
    // 计算聚合指标
    const metrics: Record<string, unknown> = {}
    
    for (const [timeKey, timeRecords] of groupedData) {
      const values = timeRecords
        .map(r => typeof r.value === 'number' ? r.value : 0)
        .filter(v => !isNaN(v))
      
      if (values.length > 0) {
        const basicStats = get().getBasicStats(values)
        metrics[timeKey] = {
          name: `${category}_${timeKey}`,
          value: basicStats.sum,
          unit: 'count',
          description: `${category} statistics for ${timeKey}`
        }
      }
    }
    
    const aggregatedStats: AggregatedStats = {
      id: generateId(),
      category,
      period,
      metrics,
      calculatedAt: Date.now(),
      startTime: Math.min(...records.map(r => r.timestamp)),
      endTime: Math.max(...records.map(r => r.timestamp))
    }
    
    // 缓存结果
    set((state) => {
      const newAggregatedStats = new Map(state.aggregatedStats)
      newAggregatedStats.set(`${category}_${period}`, aggregatedStats)
      return { aggregatedStats: newAggregatedStats }
    })
    
    return aggregatedStats
  },

  calculateTrend: async (query) => {
    const { getRecords } = get()
    const records = getRecords(query)
    
    if (records.length < 2) {
      return {
        direction: 'stable' as const,
        strength: 0,
        confidence: 0,
        prediction: []
      }
    }
    
    // 简单的线性回归计算趋势
    const values = records
      .map(r => typeof r.value === 'number' ? r.value : 0)
      .filter(v => !isNaN(v))
    
    const n = values.length
    const sumX = values.reduce((acc, _, i) => acc + i, 0)
    const sumY = values.reduce((acc, val) => acc + val, 0)
    const sumXY = values.reduce((acc, val, i) => acc + i * val, 0)
    const sumXX = values.reduce((acc, _, i) => acc + i * i, 0)
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
    const direction = slope > 0.1 ? 'up' : slope < -0.1 ? 'down' : 'stable'
    
    return {
      direction: direction as 'up' | 'down' | 'stable',
      strength: Math.abs(slope),
      confidence: Math.min(n / 10, 1), // 简单的置信度计算
      prediction: [], // 预测功能待实现
      slope
    }
  },

  // 图表管理
  createChart: (config) => {
    const id = generateId()
    const chartConfig: ChartConfig = { ...config, id }
    
    set((state) => {
      const newCharts = new Map(state.charts)
      newCharts.set(id, chartConfig)
      return { charts: newCharts }
    })
    
    return id
  },

  updateChart: (id, config) => {
    set((state) => {
      const newCharts = new Map(state.charts)
      const existingChart = newCharts.get(id)
      if (existingChart) {
        newCharts.set(id, { ...existingChart, ...config })
      }
      return { charts: newCharts }
    })
  },

  deleteChart: (id) => {
    set((state) => {
      const newCharts = new Map(state.charts)
      newCharts.delete(id)
      return { charts: newCharts }
    })
  },

  getChart: (id) => {
    const { charts } = get()
    return charts.get(id) || null
  },

  // 仪表盘管理
  createDashboard: (config) => {
    const id = generateId()
    const dashboard: DashboardConfig = { ...config, id }
    
    set((state) => ({
      dashboards: [...state.dashboards, dashboard]
    }))
    
    return id
  },

  updateDashboard: (id, config) => {
    set((state) => ({
      dashboards: state.dashboards.map(d => 
        d.id === id ? { ...d, ...config } : d
      )
    }))
  },

  deleteDashboard: (id) => {
    set((state) => ({
      dashboards: state.dashboards.filter(d => d.id !== id)
    }))
  },

  // 用户偏好
  updateUserPreferences: (preferences) => {
    set((state) => {
      const newPreferences = { ...state.userPreferences, ...preferences }
      localStorage.setItem('statistics_preferences', JSON.stringify(newPreferences))
      return { userPreferences: newPreferences }
    })
  },

  // 收集规则管理
  addCollectionRule: (rule) => {
    const id = generateId()
    const newRule: CollectionRule = { ...rule, id }
    
    set((state) => {
      const newRules = [...state.collectionRules, newRule]
      localStorage.setItem('statistics_rules', JSON.stringify(newRules))
      return { collectionRules: newRules }
    })
    
    return id
  },

  updateCollectionRule: (id, rule) => {
    set((state) => {
      const newRules = state.collectionRules.map(r => 
        r.id === id ? { ...r, ...rule } : r
      )
      localStorage.setItem('statistics_rules', JSON.stringify(newRules))
      return { collectionRules: newRules }
    })
  },

  deleteCollectionRule: (id) => {
    set((state) => {
      const newRules = state.collectionRules.filter(r => r.id !== id)
      localStorage.setItem('statistics_rules', JSON.stringify(newRules))
      return { collectionRules: newRules }
    })
  },

  // 数据导出
  exportData: async (query, format) => {
    const { getRecords } = get()
    const records = getRecords(query)
    
    if (format === 'json') {
      const jsonData = JSON.stringify(records, null, 2)
      return new Blob([jsonData], { type: 'application/json' })
    } else if (format === 'csv') {
      const headers = ['ID', 'User ID', 'Category', 'Type', 'Value', 'Timestamp']
      const csvRows = [headers.join(',')]
      
      records.forEach(record => {
        const row = [
          record.id,
          record.userId,
          record.category,
          record.type,
          typeof record.value === 'object' ? JSON.stringify(record.value) : record.value,
          new Date(record.timestamp).toISOString()
        ]
        csvRows.push(row.join(','))
      })
      
      return new Blob([csvRows.join('\n')], { type: 'text/csv' })
    }
    
    throw new Error(`不支持的导出格式: ${format}`)
  },

  // 缓存管理
  setCache: (key, value, ttl) => {
    set((state) => {
      const newCache = new Map(state.cache)
      newCache.set(key, {
        data: value,
        timestamp: Date.now(),
        ttl: ttl || 5 * 60 * 1000 // 默认5分钟
      })
      return { cache: newCache }
    })
  },

  getCache: (key) => {
    const { cache } = get()
    const entry = cache.get(key)
    
    if (!entry) return null
    
    const now = Date.now()
    if (now - entry.timestamp > (entry.ttl || 5 * 60 * 1000)) {
      // 缓存过期，删除并返回null
      set((state) => {
        const newCache = new Map(state.cache)
        newCache.delete(key)
        return { cache: newCache }
      })
      return null
    }
    
    return entry.data
  },

  clearCache: () => {
    set({ cache: new Map() })
  },

  // 错误处理
  setError: (error) => {
    set({ error })
  },

  clearError: () => {
    set({ error: null })
  },

  // 重置状态
  reset: () => {
    set({
      systemState: { ...DEFAULT_STATISTICS_STATE },
      records: [],
      aggregatedStats: new Map(),
      charts: new Map(),
      userPreferences: { ...DEFAULT_USER_PREFERENCES },
      dashboards: [],
      collectionRules: [],
      cache: new Map(),
      loading: false,
      error: null
    })
    
    // 清除本地存储
    localStorage.removeItem('statistics_records')
    localStorage.removeItem('statistics_preferences')
    localStorage.removeItem('statistics_rules')
  }
})))

// 导出Store类型
export type { StatisticsStore }