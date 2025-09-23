// 数据统计系统类型定义

// 统计分类枚举
export enum StatisticsCategory {
  CULTIVATION = 'cultivation',
  COMBAT = 'combat',
  RESOURCES = 'resources',
  CRAFTING = 'crafting',
  QUESTS = 'quests',
  SOCIAL = 'social'
}

// 时间周期枚举
export enum TimePeriod {
  HOUR = 'hour',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

// 趋势方向枚举
export enum TrendDirection {
  UP = 'up',
  DOWN = 'down',
  STABLE = 'stable'
}

// 图表类型枚举
export enum ChartType {
  LINE = 'line',
  BAR = 'bar',
  PIE = 'pie',
  RADAR = 'radar',
  AREA = 'area',
  DOUGHNUT = 'doughnut'
}

// 导出格式枚举
export enum ExportFormat {
  PNG = 'png',
  JPG = 'jpg',
  CSV = 'csv',
  JSON = 'json',
  PDF = 'pdf'
}

// 基础统计记录接口
export interface StatisticsRecord {
  id: string
  userId: string
  category: StatisticsCategory
  type: string
  value: number | string | object
  timestamp: number
  metadata?: Record<string, unknown>
}

// 趋势数据接口
export interface TrendData {
  direction: TrendDirection
  percentage: number
  period: TimePeriod
  strength?: number
  confidence?: number
}

// 对比数据接口
export interface ComparisonData {
  previous: number
  current: number
  change: number
  changePercentage: number
}

// 统计指标接口
export interface StatisticsMetric {
  name: string
  value: number
  unit: string
  trend?: TrendData
  comparison?: ComparisonData
  description?: string
}

// 聚合统计数据接口
export interface AggregatedStats {
  id: string
  category: StatisticsCategory
  period: TimePeriod
  metrics: Record<string, StatisticsMetric>
  calculatedAt: number
  startTime: number
  endTime: number
}

// 基础统计数据接口
export interface BasicStats {
  count: number
  sum: number
  average: number
  min: number
  max: number
  median: number
  standardDeviation: number
}

// 时间序列数据点接口
export interface TimeSeriesDataPoint {
  timestamp: number
  value: number
  label?: string
}

// 时间序列数据接口
export interface TimeSeriesData {
  name: string
  data: TimeSeriesDataPoint[]
  color?: string
  unit?: string
}

// 趋势分析接口
export interface TrendAnalysis {
  direction: TrendDirection
  strength: number
  confidence: number
  prediction: TimeSeriesDataPoint[]
  slope?: number
}

// 图表数据接口
export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string | string[]
    borderColor?: string | string[]
    borderWidth?: number
    fill?: boolean
  }[]
}

// 图表配置接口
export interface ChartConfig {
  id: string
  type: ChartType
  title: string
  data: ChartData
  options?: Record<string, unknown>
  width?: number
  height?: number
}

// 统计查询接口
export interface StatisticsQuery {
  category?: StatisticsCategory
  type?: string
  startTime?: number
  endTime?: number
  userId?: string
  limit?: number
  offset?: number
}

// 时间序列查询接口
export interface TimeSeriesQuery extends StatisticsQuery {
  period: TimePeriod
  aggregation?: 'sum' | 'avg' | 'min' | 'max' | 'count'
}

// 聚合查询接口
export interface AggregationQuery extends StatisticsQuery {
  period: TimePeriod
  groupBy?: string[]
}

// 趋势查询接口
export interface TrendQuery extends StatisticsQuery {
  period: TimePeriod
  windowSize?: number
}

// 收集规则接口
export interface CollectionRule {
  id: string
  category: StatisticsCategory
  type: string
  enabled: boolean
  conditions?: Record<string, unknown>
  transformations?: string[]
}

// 收集状态接口
export interface CollectionStatus {
  isActive: boolean
  lastCollectionTime: number
  totalRecords: number
  errorCount: number
  rules: CollectionRule[]
}

// 用户统计偏好接口
export interface UserStatisticsPreferences {
  userId: string
  dashboardConfig: {
    layout: string
    widgets: string[]
    refreshInterval: number
  }
  favoriteCharts: string[]
  displaySettings: {
    theme: 'light' | 'dark'
    language: string
    timezone: string
    numberFormat: string
  }
  notifications: {
    enabled: boolean
    thresholds: Record<string, number>
  }
}

// 缓存条目接口
export interface CacheEntry {
  data: unknown
  timestamp: number
  ttl?: number
}

// 错误信息接口
export interface ErrorInfo {
  message: string
  stack?: string
  context: string
  timestamp: number
  userAgent?: string
}

// 导出配置接口
export interface ExportConfig {
  format: ExportFormat
  filename?: string
  quality?: number
  includeMetadata?: boolean
  dateRange?: {
    start: number
    end: number
  }
}

// 仪表盘配置接口
export interface DashboardConfig {
  id: string
  name: string
  layout: {
    rows: number
    columns: number
  }
  widgets: DashboardWidget[]
  refreshInterval: number
  autoRefresh: boolean
}

// 仪表盘小部件接口
export interface DashboardWidget {
  id: string
  type: 'chart' | 'metric' | 'table' | 'text'
  title: string
  position: {
    x: number
    y: number
    width: number
    height: number
  }
  config: Record<string, unknown>
  dataSource: string
}

// 统计系统状态接口
export interface StatisticsSystemState {
  isInitialized: boolean
  isCollecting: boolean
  lastUpdateTime: number
  totalRecords: number
  categories: StatisticsCategory[]
  availableMetrics: string[]
  systemHealth: {
    status: 'healthy' | 'warning' | 'error'
    issues: string[]
  }
}

// 修炼统计数据接口
export interface CultivationStats {
  totalTime: number
  sessionCount: number
  breakthroughCount: number
  efficiency: number
  techniques: {
    [key: string]: {
      level: number
      experience: number
      practiceTime: number
    }
  }
}

// 战斗统计数据接口
export interface CombatStats {
  totalBattles: number
  wins: number
  losses: number
  winRate: number
  totalDamageDealt: number
  totalDamageTaken: number
  averageBattleTime: number
  skillsUsed: Record<string, number>
}

// 资源统计数据接口
export interface ResourceStats {
  acquired: Record<string, number>
  consumed: Record<string, number>
  current: Record<string, number>
  efficiency: Record<string, number>
  wasteRate: Record<string, number>
}

// 制作统计数据接口
export interface CraftingStats {
  totalCrafts: number
  successRate: number
  averageTime: number
  materialsUsed: Record<string, number>
  itemsCreated: Record<string, number>
  experienceGained: number
}

// 任务统计数据接口
export interface QuestStats {
  completed: number
  failed: number
  inProgress: number
  averageCompletionTime: number
  rewardsEarned: Record<string, number>
  categories: Record<string, number>
}

// 社交统计数据接口
export interface SocialStats {
  interactions: number
  trades: number
  guildActivities: number
  friendsCount: number
  messagesExchanged: number
}

// 默认统计状态
export const DEFAULT_STATISTICS_STATE: StatisticsSystemState = {
  isInitialized: false,
  isCollecting: false,
  lastUpdateTime: 0,
  totalRecords: 0,
  categories: Object.values(StatisticsCategory),
  availableMetrics: [],
  systemHealth: {
    status: 'healthy',
    issues: []
  }
}

// 默认用户偏好
export const DEFAULT_USER_PREFERENCES: UserStatisticsPreferences = {
  userId: '',
  dashboardConfig: {
    layout: 'grid',
    widgets: ['overview', 'cultivation', 'combat'],
    refreshInterval: 30000
  },
  favoriteCharts: [],
  displaySettings: {
    theme: 'dark',
    language: 'zh-CN',
    timezone: 'Asia/Shanghai',
    numberFormat: 'zh-CN'
  },
  notifications: {
    enabled: true,
    thresholds: {}
  }
}