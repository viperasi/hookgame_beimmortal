import { StatisticsRecord, AggregatedData, StatisticsCategory, TimePeriod, TrendDirection } from '../types/statistics';
import { GameState } from '../store/gameStore';

/**
 * 数据统计计算器 - 负责数据收集和统计计算的核心逻辑
 */
export class StatisticsCalculator {
  /**
   * 收集游戏状态数据并创建统计记录
   */
  static collectGameData(gameState: GameState): StatisticsRecord[] {
    const timestamp = Date.now();
    const records: StatisticsRecord[] = [];

    // 收集基础属性数据
    records.push({
      id: `basic_${timestamp}_health`,
      category: StatisticsCategory.BASIC_ATTRIBUTES,
      metric: 'health',
      value: gameState.health,
      timestamp,
      metadata: {
        maxHealth: gameState.maxHealth,
        healthPercentage: (gameState.health / gameState.maxHealth) * 100
      }
    });

    records.push({
      id: `basic_${timestamp}_energy`,
      category: StatisticsCategory.BASIC_ATTRIBUTES,
      metric: 'energy',
      value: gameState.energy,
      timestamp,
      metadata: {
        maxEnergy: gameState.maxEnergy,
        energyPercentage: (gameState.energy / gameState.maxEnergy) * 100
      }
    });

    records.push({
      id: `basic_${timestamp}_experience`,
      category: StatisticsCategory.BASIC_ATTRIBUTES,
      metric: 'experience',
      value: gameState.experience,
      timestamp,
      metadata: {
        level: gameState.level,
        nextLevelExp: gameState.nextLevelExp
      }
    });

    // 收集资源数据
    Object.entries(gameState.resources).forEach(([resourceType, amount]) => {
      records.push({
        id: `resource_${timestamp}_${resourceType}`,
        category: StatisticsCategory.RESOURCES,
        metric: resourceType,
        value: amount,
        timestamp,
        metadata: {
          resourceType
        }
      });
    });

    // 收集体修数据
    if (gameState.bodyTraining) {
      records.push({
        id: `body_${timestamp}_strength`,
        category: StatisticsCategory.BODY_TRAINING,
        metric: 'strength',
        value: gameState.bodyTraining.strength,
        timestamp,
        metadata: {
          constitution: gameState.bodyTraining.constitution,
          agility: gameState.bodyTraining.agility,
          totalAttributes: gameState.bodyTraining.strength + gameState.bodyTraining.constitution + gameState.bodyTraining.agility
        }
      });
    }

    // 收集内力数据
    if (gameState.internalEnergy) {
      records.push({
        id: `internal_${timestamp}_current`,
        category: StatisticsCategory.INTERNAL_ENERGY,
        metric: 'currentEnergy',
        value: gameState.internalEnergy.current,
        timestamp,
        metadata: {
          maxEnergy: gameState.internalEnergy.max,
          level: gameState.internalEnergy.level,
          efficiency: gameState.internalEnergy.efficiency
        }
      });
    }

    // 收集成就数据
    if (gameState.playerAchievements) {
      const completedAchievements = gameState.playerAchievements.filter(a => a.completed).length;
      records.push({
        id: `achievement_${timestamp}_completed`,
        category: StatisticsCategory.ACHIEVEMENTS,
        metric: 'completedCount',
        value: completedAchievements,
        timestamp,
        metadata: {
          totalAchievements: gameState.playerAchievements.length,
          completionRate: (completedAchievements / gameState.playerAchievements.length) * 100
        }
      });
    }

    return records;
  }

  /**
   * 计算指定时间段内的聚合数据
   */
  static calculateAggregatedData(
    records: StatisticsRecord[],
    category: StatisticsCategory,
    metric: string,
    period: TimePeriod
  ): AggregatedData {
    const now = Date.now();
    const periodMs = this.getPeriodInMs(period);
    const startTime = now - periodMs;

    // 过滤指定时间段和类别的记录
    const filteredRecords = records.filter(record => 
      record.category === category &&
      record.metric === metric &&
      record.timestamp >= startTime &&
      record.timestamp <= now
    );

    if (filteredRecords.length === 0) {
      return {
        category,
        metric,
        period,
        startTime,
        endTime: now,
        count: 0,
        sum: 0,
        average: 0,
        min: 0,
        max: 0,
        trend: TrendDirection.STABLE
      };
    }

    const values = filteredRecords.map(r => r.value);
    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);

    // 计算趋势
    const trend = this.calculateTrend(filteredRecords);

    return {
      category,
      metric,
      period,
      startTime,
      endTime: now,
      count: filteredRecords.length,
      sum,
      average,
      min,
      max,
      trend
    };
  }

  /**
   * 计算数据趋势
   */
  private static calculateTrend(records: StatisticsRecord[]): TrendDirection {
    if (records.length < 2) {
      return TrendDirection.STABLE;
    }

    // 按时间排序
    const sortedRecords = records.sort((a, b) => a.timestamp - b.timestamp);
    const firstHalf = sortedRecords.slice(0, Math.floor(sortedRecords.length / 2));
    const secondHalf = sortedRecords.slice(Math.floor(sortedRecords.length / 2));

    const firstAvg = firstHalf.reduce((sum, r) => sum + r.value, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, r) => sum + r.value, 0) / secondHalf.length;

    const changePercentage = ((secondAvg - firstAvg) / firstAvg) * 100;

    if (changePercentage > 5) {
      return TrendDirection.INCREASING;
    } else if (changePercentage < -5) {
      return TrendDirection.DECREASING;
    } else {
      return TrendDirection.STABLE;
    }
  }

  /**
   * 获取时间段对应的毫秒数
   */
  private static getPeriodInMs(period: TimePeriod): number {
    switch (period) {
      case TimePeriod.HOUR:
        return 60 * 60 * 1000;
      case TimePeriod.DAY:
        return 24 * 60 * 60 * 1000;
      case TimePeriod.WEEK:
        return 7 * 24 * 60 * 60 * 1000;
      case TimePeriod.MONTH:
        return 30 * 24 * 60 * 60 * 1000;
      case TimePeriod.YEAR:
        return 365 * 24 * 60 * 60 * 1000;
      default:
        return 24 * 60 * 60 * 1000; // 默认一天
    }
  }

  /**
   * 生成图表数据
   */
  static generateChartData(
    records: StatisticsRecord[],
    category: StatisticsCategory,
    metric: string,
    period: TimePeriod
  ): { labels: string[], data: number[] } {
    const now = Date.now();
    const periodMs = this.getPeriodInMs(period);
    const startTime = now - periodMs;

    // 过滤记录
    const filteredRecords = records.filter(record => 
      record.category === category &&
      record.metric === metric &&
      record.timestamp >= startTime &&
      record.timestamp <= now
    ).sort((a, b) => a.timestamp - b.timestamp);

    if (filteredRecords.length === 0) {
      return { labels: [], data: [] };
    }

    // 根据时间段确定数据点数量
    const dataPoints = this.getDataPointsForPeriod(period);
    const interval = periodMs / dataPoints;

    const labels: string[] = [];
    const data: number[] = [];

    for (let i = 0; i < dataPoints; i++) {
      const pointTime = startTime + (i * interval);
      const pointEndTime = pointTime + interval;
      
      // 找到这个时间段内的记录
      const pointRecords = filteredRecords.filter(r => 
        r.timestamp >= pointTime && r.timestamp < pointEndTime
      );

      // 计算平均值
      const avgValue = pointRecords.length > 0 
        ? pointRecords.reduce((sum, r) => sum + r.value, 0) / pointRecords.length
        : 0;

      labels.push(this.formatTimeLabel(pointTime, period));
      data.push(avgValue);
    }

    return { labels, data };
  }

  /**
   * 根据时间段获取数据点数量
   */
  private static getDataPointsForPeriod(period: TimePeriod): number {
    switch (period) {
      case TimePeriod.HOUR:
        return 12; // 每5分钟一个点
      case TimePeriod.DAY:
        return 24; // 每小时一个点
      case TimePeriod.WEEK:
        return 7;  // 每天一个点
      case TimePeriod.MONTH:
        return 30; // 每天一个点
      case TimePeriod.YEAR:
        return 12; // 每月一个点
      default:
        return 24;
    }
  }

  /**
   * 格式化时间标签
   */
  private static formatTimeLabel(timestamp: number, period: TimePeriod): string {
    const date = new Date(timestamp);
    
    switch (period) {
      case TimePeriod.HOUR:
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      case TimePeriod.DAY:
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit' });
      case TimePeriod.WEEK:
      case TimePeriod.MONTH:
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
      case TimePeriod.YEAR:
        return date.toLocaleDateString('zh-CN', { month: 'short' });
      default:
        return date.toLocaleDateString('zh-CN');
    }
  }

  /**
   * 计算性能指标
   */
  static calculatePerformanceMetrics(records: StatisticsRecord[]): {
    totalDataPoints: number;
    categoryCounts: Record<StatisticsCategory, number>;
    averageCollectionInterval: number;
    dataQualityScore: number;
  } {
    const totalDataPoints = records.length;
    
    // 统计各类别数据量
    const categoryCounts = {} as Record<StatisticsCategory, number>;
    Object.values(StatisticsCategory).forEach(category => {
      categoryCounts[category] = records.filter(r => r.category === category).length;
    });

    // 计算平均收集间隔
    const timestamps = records.map(r => r.timestamp).sort((a, b) => a - b);
    let totalInterval = 0;
    for (let i = 1; i < timestamps.length; i++) {
      totalInterval += timestamps[i] - timestamps[i - 1];
    }
    const averageCollectionInterval = timestamps.length > 1 ? totalInterval / (timestamps.length - 1) : 0;

    // 计算数据质量分数（基于数据完整性和一致性）
    const dataQualityScore = this.calculateDataQuality(records);

    return {
      totalDataPoints,
      categoryCounts,
      averageCollectionInterval,
      dataQualityScore
    };
  }

  /**
   * 计算数据质量分数
   */
  private static calculateDataQuality(records: StatisticsRecord[]): number {
    if (records.length === 0) return 0;

    let qualityScore = 100;

    // 检查数据完整性（是否有缺失值）
    const invalidRecords = records.filter(r => 
      r.value === null || r.value === undefined || isNaN(r.value)
    );
    const completenessScore = ((records.length - invalidRecords.length) / records.length) * 100;
    qualityScore = Math.min(qualityScore, completenessScore);

    // 检查时间戳一致性
    const now = Date.now();
    const futureRecords = records.filter(r => r.timestamp > now);
    const timeConsistencyScore = ((records.length - futureRecords.length) / records.length) * 100;
    qualityScore = Math.min(qualityScore, timeConsistencyScore);

    return Math.round(qualityScore);
  }
}

/**
 * 数据导出工具
 */
export class StatisticsExporter {
  /**
   * 导出为CSV格式
   */
  static exportToCSV(records: StatisticsRecord[]): string {
    if (records.length === 0) {
      return 'No data to export';
    }

    const headers = ['ID', 'Category', 'Metric', 'Value', 'Timestamp', 'Date', 'Metadata'];
    const csvRows = [headers.join(',')];

    records.forEach(record => {
      const row = [
        record.id,
        record.category,
        record.metric,
        record.value.toString(),
        record.timestamp.toString(),
        new Date(record.timestamp).toISOString(),
        JSON.stringify(record.metadata || {})
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  /**
   * 导出为JSON格式
   */
  static exportToJSON(records: StatisticsRecord[]): string {
    return JSON.stringify({
      exportTime: new Date().toISOString(),
      totalRecords: records.length,
      data: records
    }, null, 2);
  }

  /**
   * 下载文件
   */
  static downloadFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }
}