import React, { useState, useEffect } from 'react';
import { useStatisticsStore } from '../store/statisticsStore';
import { useGameStore } from '../store/gameStore';
import { StatisticsCategory, TimePeriod, TrendDirection } from '../types/statistics';
import { StatisticsCalculator, StatisticsExporter } from '../utils/statisticsCalculator';
import { StatisticsChart, MultiChart } from './StatisticsChart';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Download, 
  RefreshCw,
  Calendar,
  Filter,
  Eye,
  Settings
} from 'lucide-react';

interface StatisticsInterfaceProps {
  onClose: () => void;
}

export const StatisticsInterface: React.FC<StatisticsInterfaceProps> = ({ onClose }) => {
  const { 
    records, 
    aggregatedData, 
    userPreferences,
    collectData,
    calculateAggregatedData,
    updateUserPreferences,
    clearOldData
  } = useStatisticsStore();
  
  const gameState = useGameStore();
  const [selectedCategory, setSelectedCategory] = useState<StatisticsCategory>(StatisticsCategory.BASIC_ATTRIBUTES);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(TimePeriod.DAY);
  const [selectedMetric, setSelectedMetric] = useState<string>('health');
  const [isCollecting, setIsCollecting] = useState(false);

  // 自动数据收集
  useEffect(() => {
    const interval = setInterval(() => {
      if (userPreferences.autoCollect) {
        collectData(gameState);
      }
    }, userPreferences.collectInterval);

    return () => clearInterval(interval);
  }, [userPreferences.autoCollect, userPreferences.collectInterval, collectData, gameState]);

  // 手动收集数据
  const handleManualCollect = async () => {
    setIsCollecting(true);
    try {
      await collectData(gameState);
      // 重新计算聚合数据
      await calculateAggregatedData(selectedCategory, selectedMetric, selectedPeriod);
    } finally {
      setIsCollecting(false);
    }
  };

  // 获取当前类别的可用指标
  const getAvailableMetrics = (category: StatisticsCategory): string[] => {
    switch (category) {
      case StatisticsCategory.BASIC_ATTRIBUTES:
        return ['health', 'energy', 'experience'];
      case StatisticsCategory.RESOURCES:
        return ['wood', 'stone', 'food', 'gold'];
      case StatisticsCategory.BODY_TRAINING:
        return ['strength', 'constitution', 'agility'];
      case StatisticsCategory.INTERNAL_ENERGY:
        return ['currentEnergy', 'level', 'efficiency'];
      case StatisticsCategory.ACHIEVEMENTS:
        return ['completedCount', 'completionRate'];
      default:
        return [];
    }
  };

  // 获取趋势图标
  const getTrendIcon = (trend: TrendDirection) => {
    switch (trend) {
      case TrendDirection.INCREASING:
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case TrendDirection.DECREASING:
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  // 获取趋势颜色
  const getTrendColor = (trend: TrendDirection) => {
    switch (trend) {
      case TrendDirection.INCREASING:
        return 'text-green-500';
      case TrendDirection.DECREASING:
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  // 导出数据
  const handleExport = (format: 'csv' | 'json') => {
    const filteredRecords = records.filter(r => 
      r.category === selectedCategory && 
      r.metric === selectedMetric
    );

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `statistics_${selectedCategory}_${selectedMetric}_${timestamp}.${format}`;

    if (format === 'csv') {
      const csvContent = StatisticsExporter.exportToCSV(filteredRecords);
      StatisticsExporter.downloadFile(csvContent, filename, 'text/csv');
    } else {
      const jsonContent = StatisticsExporter.exportToJSON(filteredRecords);
      StatisticsExporter.downloadFile(jsonContent, filename, 'application/json');
    }
  };

  // 当前聚合数据
  const currentAggregatedData = aggregatedData.find(data => 
    data.category === selectedCategory && 
    data.metric === selectedMetric && 
    data.period === selectedPeriod
  );

  // 性能指标
  const performanceMetrics = StatisticsCalculator.calculatePerformanceMetrics(records);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-5/6 flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800">数据统计系统</h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleManualCollect}
              disabled={isCollecting}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isCollecting ? 'animate-spin' : ''}`} />
              <span>{isCollecting ? '收集中...' : '收集数据'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
            >
              关闭
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* 左侧控制面板 */}
          <div className="w-80 bg-gray-50 p-6 border-r overflow-y-auto">
            {/* 类别选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-1" />
                数据类别
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  const newCategory = e.target.value as StatisticsCategory;
                  setSelectedCategory(newCategory);
                  const metrics = getAvailableMetrics(newCategory);
                  if (metrics.length > 0) {
                    setSelectedMetric(metrics[0]);
                  }
                }}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {Object.values(StatisticsCategory).map(category => (
                  <option key={category} value={category}>
                    {category === StatisticsCategory.BASIC_ATTRIBUTES && '基础属性'}
                    {category === StatisticsCategory.RESOURCES && '资源统计'}
                    {category === StatisticsCategory.BODY_TRAINING && '体修数据'}
                    {category === StatisticsCategory.INTERNAL_ENERGY && '内力统计'}
                    {category === StatisticsCategory.ACHIEVEMENTS && '成就统计'}
                  </option>
                ))}
              </select>
            </div>

            {/* 指标选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Eye className="w-4 h-4 inline mr-1" />
                统计指标
              </label>
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {getAvailableMetrics(selectedCategory).map(metric => (
                  <option key={metric} value={metric}>
                    {metric}
                  </option>
                ))}
              </select>
            </div>

            {/* 时间周期选择 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                时间周期
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value as TimePeriod)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {Object.values(TimePeriod).map(period => (
                  <option key={period} value={period}>
                    {period === TimePeriod.HOUR && '最近1小时'}
                    {period === TimePeriod.DAY && '最近1天'}
                    {period === TimePeriod.WEEK && '最近1周'}
                    {period === TimePeriod.MONTH && '最近1月'}
                    {period === TimePeriod.YEAR && '最近1年'}
                  </option>
                ))}
              </select>
            </div>

            {/* 数据导出 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Download className="w-4 h-4 inline mr-1" />
                数据导出
              </label>
              <div className="space-y-2">
                <button
                  onClick={() => handleExport('csv')}
                  className="w-full px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  导出为 CSV
                </button>
                <button
                  onClick={() => handleExport('json')}
                  className="w-full px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                >
                  导出为 JSON
                </button>
              </div>
            </div>

            {/* 设置 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Settings className="w-4 h-4 inline mr-1" />
                收集设置
              </label>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={userPreferences.autoCollect}
                    onChange={(e) => updateUserPreferences({ autoCollect: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm">自动收集数据</span>
                </label>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">收集间隔（毫秒）</label>
                  <input
                    type="number"
                    value={userPreferences.collectInterval}
                    onChange={(e) => updateUserPreferences({ collectInterval: parseInt(e.target.value) })}
                    min="1000"
                    max="60000"
                    step="1000"
                    className="w-full p-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
            </div>

            {/* 性能指标 */}
            <div className="bg-white rounded-lg p-4 border">
              <h3 className="text-sm font-medium text-gray-700 mb-3">系统性能</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>总数据点:</span>
                  <span className="font-medium">{performanceMetrics.totalDataPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span>数据质量:</span>
                  <span className="font-medium">{performanceMetrics.dataQualityScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span>平均间隔:</span>
                  <span className="font-medium">
                    {Math.round(performanceMetrics.averageCollectionInterval / 1000)}s
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧主要内容区域 */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* 统计概览卡片 */}
            {currentAggregatedData && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">平均值</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {currentAggregatedData.average.toFixed(2)}
                      </p>
                    </div>
                    {getTrendIcon(currentAggregatedData.trend)}
                  </div>
                </div>

                <div className="bg-white rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">最大值</p>
                      <p className="text-2xl font-bold text-green-600">
                        {currentAggregatedData.max.toFixed(2)}
                      </p>
                    </div>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">最小值</p>
                      <p className="text-2xl font-bold text-red-600">
                        {currentAggregatedData.min.toFixed(2)}
                      </p>
                    </div>
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  </div>
                </div>

                <div className="bg-white rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">数据点数</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {currentAggregatedData.count}
                      </p>
                    </div>
                    <BarChart3 className="w-4 h-4 text-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* 主要图表区域 */}
            <div className="bg-white rounded-lg border p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  {selectedCategory === StatisticsCategory.BASIC_ATTRIBUTES && '基础属性'}
                  {selectedCategory === StatisticsCategory.RESOURCES && '资源统计'}
                  {selectedCategory === StatisticsCategory.BODY_TRAINING && '体修数据'}
                  {selectedCategory === StatisticsCategory.INTERNAL_ENERGY && '内力统计'}
                  {selectedCategory === StatisticsCategory.ACHIEVEMENTS && '成就统计'}
                  {' - '}{selectedMetric} 趋势图
                </h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => calculateAggregatedData(selectedCategory, selectedMetric, selectedPeriod)}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                  >
                    刷新数据
                  </button>
                </div>
              </div>
              <StatisticsChart
                records={records}
                category={selectedCategory}
                metric={selectedMetric}
                period={selectedPeriod}
                chartType="line"
                height={320}
              />
            </div>

            {/* 多指标对比图表 */}
            {getAvailableMetrics(selectedCategory).length > 1 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">多指标对比</h3>
                <MultiChart
                  records={records}
                  category={selectedCategory}
                  metrics={getAvailableMetrics(selectedCategory).slice(0, 4)} // 最多显示4个指标
                  period={selectedPeriod}
                />
              </div>
            )}

            {/* 详细数据表格 */}
            <div className="bg-white rounded-lg border">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-800">详细数据记录</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        时间
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        指标
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        数值
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        元数据
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {records
                      .filter(r => r.category === selectedCategory && r.metric === selectedMetric)
                      .slice(-10) // 显示最近10条记录
                      .reverse()
                      .map((record, index) => (
                        <tr key={record.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {new Date(record.timestamp).toLocaleString('zh-CN')}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {record.metric}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {record.value.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {record.metadata ? JSON.stringify(record.metadata) : '-'}
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
                {records.filter(r => r.category === selectedCategory && r.metric === selectedMetric).length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>暂无数据记录</p>
                    <p className="text-sm">请点击"收集数据"按钮开始收集统计数据</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};