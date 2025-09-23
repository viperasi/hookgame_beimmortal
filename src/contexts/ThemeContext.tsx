import React, { useState, useEffect, ReactNode } from 'react';
import { ThemeMode, THEME_STORAGE_KEY } from './theme';
import { ThemeContext } from './ThemeContextDefinition';

// 主题提供者属性
interface ThemeProviderProps {
  children: ReactNode;
}

// 主题提供者组件
const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // 从本地存储获取主题设置，默认为深色模式
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return (savedTheme as ThemeMode) || 'dark';
  });

  // 切换主题
  const toggleTheme = () => {
    setThemeMode(prevMode => prevMode === 'light' ? 'dark' : 'light');
  };

  // 当主题变化时，更新本地存储和文档根元素的类
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    
    // 更新根文档类，用于全局样式切换
    if (themeMode === 'light') {
      document.documentElement.classList.add('light-theme');
      document.documentElement.classList.remove('dark-theme');
    } else {
      document.documentElement.classList.add('dark-theme');
      document.documentElement.classList.remove('light-theme');
    }
  }, [themeMode]);

  // 提供主题上下文
  return (
    <ThemeContext.Provider value={{ themeMode, toggleTheme, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

ThemeProvider.displayName = 'ThemeProvider';

export { ThemeProvider };