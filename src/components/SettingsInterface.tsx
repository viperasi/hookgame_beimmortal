import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { useTheme } from '../contexts/ThemeContext'

// 定义设置选项类型
interface SettingsOption {
  id: string;
  title: string;
}

// 设置选项列表
const settingsOptions: SettingsOption[] = [
  { id: 'saveManagement', title: '存档管理' },
  { id: 'theme', title: '主题设置' },
  { id: 'about', title: '关于' }
];

export const SettingsInterface: React.FC = () => {
  // 当前选中的设置选项
  const [activeOption, setActiveOption] = useState<string>('saveManagement');
  
  // 获取主题相关功能
  const { themeMode, setThemeMode } = useTheme();
  
  // 游戏版本信息
  const gameVersion = 'v0.1.0';
  const gameReleaseDate = '2023年12月25日';
  
  // 渲染设置选项
  const renderSettingOption = (option: SettingsOption) => (
    <button
      key={option.id}
      className={`w-full py-3 px-4 text-left rounded-md mb-2 transition-colors ${
        activeOption === option.id 
          ? 'bg-amber-700 text-white font-medium' 
          : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
      }`}
      onClick={() => setActiveOption(option.id)}
    >
      {option.title}
    </button>
  );
  
  // 渲染存档管理内容
  const renderSaveManagement = () => (
    <div>
      <h3 className="text-xl font-bold mb-4">存档管理</h3>
      <p className="text-gray-300 mb-6">
        在这里管理您的游戏存档，您可以创建新存档、加载已有存档或删除不需要的存档。
      </p>
      
      <Link 
        to="/save" 
        className="inline-block px-6 py-3 bg-amber-700 hover:bg-amber-600 text-white font-medium rounded-md shadow-md transition-colors"
      >
        打开存档管理
      </Link>
    </div>
  );
  
  // 渲染主题设置内容
  const renderThemeSettings = () => (
    <div>
      <h3 className="text-xl font-bold mb-4">主题设置</h3>
      <p className="text-gray-300 mb-6">
        选择您喜欢的界面主题模式。
      </p>
      
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <button 
            className={`px-6 py-3 rounded-md transition-colors ${
              themeMode === 'light' 
                ? 'bg-amber-500 text-white font-medium' 
                : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
            }`}
            onClick={() => setThemeMode('light')}
          >
            浅色模式
          </button>
          
          <button 
            className={`px-6 py-3 rounded-md transition-colors ${
              themeMode === 'dark' 
                ? 'bg-amber-700 text-white font-medium' 
                : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
            }`}
            onClick={() => setThemeMode('dark')}
          >
            深色模式
          </button>
        </div>
        
        <div className="p-4 bg-gray-700 rounded-md">
          <p className="text-sm text-gray-300">
            当前选择: <span className="font-medium text-amber-400">{themeMode === 'light' ? '浅色模式' : '深色模式'}</span>
          </p>
          <p className="text-sm text-gray-400 mt-2">
            注意: 主题设置将在下次加载游戏时生效
          </p>
        </div>
      </div>
    </div>
  );
  
  // 渲染关于内容
  const renderAbout = () => (
    <div>
      <h3 className="text-xl font-bold mb-4">关于游戏</h3>
      
      <div className="bg-gray-700 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-red-600 rounded-xl flex items-center justify-center text-white text-3xl font-bold">
            修
          </div>
        </div>
        
        <h4 className="text-center text-2xl font-bold text-amber-400 mb-2">修仙之路</h4>
        <p className="text-center text-gray-300 mb-4">成为不朽之路的修仙模拟器</p>
        
        <div className="border-t border-gray-600 pt-4 mt-4">
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">版本</span>
            <span className="text-gray-200">{gameVersion}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">发布日期</span>
            <span className="text-gray-200">{gameReleaseDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">开发者</span>
            <span className="text-gray-200">修仙之路团队</span>
          </div>
        </div>
      </div>
      
      <div>
        <h4 className="text-lg font-medium mb-3">联系我们</h4>
        <div className="grid grid-cols-2 gap-4">
          <a 
            href="#" 
            className="flex items-center p-3 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
            onClick={(e) => e.preventDefault()}
          >
            <span className="mr-2">🌐</span>
            <span>官方网站</span>
          </a>
          <a 
            href="#" 
            className="flex items-center p-3 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
            onClick={(e) => e.preventDefault()}
          >
            <span className="mr-2">📧</span>
            <span>电子邮件</span>
          </a>
          <a 
            href="#" 
            className="flex items-center p-3 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
            onClick={(e) => e.preventDefault()}
          >
            <span className="mr-2">📱</span>
            <span>微博</span>
          </a>
          <a 
            href="#" 
            className="flex items-center p-3 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
            onClick={(e) => e.preventDefault()}
          >
            <span className="mr-2">🎮</span>
            <span>哔哩哔哩</span>
          </a>
        </div>
      </div>
    </div>
  );
  
  // 根据当前选中的选项渲染对应内容
  const renderContent = () => {
    switch (activeOption) {
      case 'saveManagement':
        return renderSaveManagement();
      case 'theme':
        return renderThemeSettings();
      case 'about':
        return renderAbout();
      default:
        return renderSaveManagement();
    }
  };
  
  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h2 className="text-2xl font-bold mb-6">设置</h2>
      
      <div className="flex space-x-6">
        {/* 设置选项列表 */}
        <div className="w-64">
          <div className="space-y-2">
            {settingsOptions.map(option => renderSettingOption(option))}
          </div>
        </div>
        
        {/* 设置内容区域 */}
        <div className="flex-1 bg-gray-750 p-6 rounded-lg">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}; 