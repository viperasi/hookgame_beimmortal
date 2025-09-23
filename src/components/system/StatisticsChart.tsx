import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { StatisticsRecord, StatisticsCategory, TimePeriod } from '../../types/statistics';
import { StatisticsCalculator } from '../../utils/statisticsCalculator';

// 注册Chart.js组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface StatisticsChartProps {
  records: StatisticsRecord[];
  category: StatisticsCategory;
  metric: string;
  period: TimePeriod;
  chartType?: 'line' | 'bar' | 'doughnut';
  height?: number;
}

export const StatisticsChart: React.FC<StatisticsChartProps> = ({
  records,
  category,
  metric,
  period,
  chartType = 'line',
  height = 300
}) => {
  // 生成图表数据
  const chartData = useMemo(() => {
    const { labels, data } = StatisticsCalculator.generateChartData(
      records,
      category,
      metric,
      period
    );

    // 根据图表类型生成不同的数据结构
    if (chartType === 'doughnut') {
      // 饼图数据：显示最近几个数据点的分布
      const recentData = data.slice(-6); // 取最近6个数据点
      const recentLabels = labels.slice(-6);
      
      return {
        labels: recentLabels,
        datasets: [
          {
            label: metric,
            data: recentData,
            backgroundColor: [
              'rgba(255, 99, 132, 0.8)',
              'rgba(54, 162, 235, 0.8)',
              'rgba(255, 205, 86, 0.8)',
              'rgba(75, 192, 192, 0.8)',
              'rgba(153, 102, 255, 0.8)',
              'rgba(255, 159, 64, 0.8)',
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 205, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)',
              'rgba(255, 159, 64, 1)',
            ],
            borderWidth: 2,
          },
        ],
      };
    }

    // 线图和柱状图数据
    const color = getCategoryColor(category);
    
    return {
      labels,
      datasets: [
        {
          label: getMetricDisplayName(metric),
          data,
          borderColor: color.border,
          backgroundColor: chartType === 'bar' ? color.background : color.border,
          borderWidth: 2,
          fill: chartType === 'line',
          tension: 0.4,
          pointBackgroundColor: color.border,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  }, [records, category, metric, period, chartType]);

  // 图表配置选项
  const options = useMemo(() => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top' as const,
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              size: 12,
            },
          },
        },
        title: {
          display: true,
          text: `${getCategoryDisplayName(category)} - ${getMetricDisplayName(metric)}`,
          font: {
            size: 16,
            weight: 'bold' as const,
          },
          padding: {
            top: 10,
            bottom: 30,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: getCategoryColor(category).border,
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            label: function(context: { dataset: { label: string }; parsed: { y?: number } | number }) {
              const value = typeof context.parsed === 'object' ? context.parsed.y : context.parsed;
              return `${context.dataset.label}: ${typeof value === 'number' ? value.toFixed(2) : value}`;
            },
          },
        },
      },
    };

    if (chartType === 'doughnut') {
      return {
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          legend: {
            ...baseOptions.plugins.legend,
            position: 'right' as const,
          },
        },
      };
    }

    // 线图和柱状图的额外配置
    return {
      ...baseOptions,
      scales: {
        x: {
          display: true,
          title: {
            display: true,
            text: getPeriodDisplayName(period),
            font: {
              size: 12,
              weight: 'bold' as const,
            },
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)',
          },
        },
        y: {
          display: true,
          title: {
            display: true,
            text: getMetricDisplayName(metric),
            font: {
              size: 12,
              weight: 'bold' as const,
            },
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)',
          },
          beginAtZero: true,
        },
      },
      interaction: {
        intersect: false,
        mode: 'index' as const,
      },
      elements: {
        point: {
          hoverRadius: 8,
        },
      },
    };
  }, [category, metric, period, chartType]);

  // 渲染对应的图表组件
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      options,
      height,
    };

    switch (chartType) {
      case 'bar':
        return <Bar {...commonProps} />;
      case 'doughnut':
        return <Doughnut {...commonProps} />;
      case 'line':
      default:
        return <Line {...commonProps} />;
    }
  };

  // 如果没有数据，显示空状态
  if (!chartData.labels.length || !chartData.datasets[0].data.length) {
    return (
      <div 
        className="flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300"
        style={{ height }}
      >
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">📊</div>
          <p className="text-lg font-medium">暂无数据</p>
          <p className="text-sm">请收集数据后查看图表</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      {renderChart()}
    </div>
  );
};

// 辅助函数：获取类别颜色
function getCategoryColor(category: StatisticsCategory) {
  const colors = {
    [StatisticsCategory.BASIC_ATTRIBUTES]: {
      border: 'rgba(59, 130, 246, 1)',
      background: 'rgba(59, 130, 246, 0.1)',
    },
    [StatisticsCategory.RESOURCES]: {
      border: 'rgba(34, 197, 94, 1)',
      background: 'rgba(34, 197, 94, 0.1)',
    },
    [StatisticsCategory.BODY_TRAINING]: {
      border: 'rgba(239, 68, 68, 1)',
      background: 'rgba(239, 68, 68, 0.1)',
    },
    [StatisticsCategory.INTERNAL_ENERGY]: {
      border: 'rgba(168, 85, 247, 1)',
      background: 'rgba(168, 85, 247, 0.1)',
    },
    [StatisticsCategory.ACHIEVEMENTS]: {
      border: 'rgba(245, 158, 11, 1)',
      background: 'rgba(245, 158, 11, 0.1)',
    },
  };

  return colors[category] || colors[StatisticsCategory.BASIC_ATTRIBUTES];
}

// 辅助函数：获取类别显示名称
function getCategoryDisplayName(category: StatisticsCategory): string {
  const names = {
    [StatisticsCategory.BASIC_ATTRIBUTES]: '基础属性',
    [StatisticsCategory.RESOURCES]: '资源统计',
    [StatisticsCategory.BODY_TRAINING]: '体修数据',
    [StatisticsCategory.INTERNAL_ENERGY]: '内力统计',
    [StatisticsCategory.ACHIEVEMENTS]: '成就统计',
  };

  return names[category] || category;
}

// 辅助函数：获取指标显示名称
function getMetricDisplayName(metric: string): string {
  const names: Record<string, string> = {
    health: '生命值',
    energy: '能量值',
    experience: '经验值',
    wood: '木材',
    stone: '石头',
    food: '食物',
    gold: '金币',
    strength: '力量',
    constitution: '体质',
    agility: '敏捷',
    currentEnergy: '当前内力',
    level: '等级',
    efficiency: '效率',
    completedCount: '完成数量',
    completionRate: '完成率',
  };

  return names[metric] || metric;
}

// 辅助函数：获取时间周期显示名称
function getPeriodDisplayName(period: TimePeriod): string {
  const names = {
    [TimePeriod.HOUR]: '时间（小时）',
    [TimePeriod.DAY]: '时间（天）',
    [TimePeriod.WEEK]: '时间（周）',
    [TimePeriod.MONTH]: '时间（月）',
    [TimePeriod.YEAR]: '时间（年）',
  };

  return names[period] || '时间';
}

// 多图表组合组件
interface MultiChartProps {
  records: StatisticsRecord[];
  category: StatisticsCategory;
  metrics: string[];
  period: TimePeriod;
}

export const MultiChart: React.FC<MultiChartProps> = ({
  records,
  category,
  metrics,
  period
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {metrics.map((metric, index) => (
        <div key={metric} className="bg-white rounded-lg border p-4">
          <StatisticsChart
            records={records}
            category={category}
            metric={metric}
            period={period}
            chartType={index % 3 === 0 ? 'line' : index % 3 === 1 ? 'bar' : 'doughnut'}
            height={250}
          />
        </div>
      ))}
    </div>
  );
};