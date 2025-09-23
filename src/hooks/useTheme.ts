import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContextDefinition';
import { ThemeContextType } from '../contexts/theme';

// 自定义钩子，便于获取主题上下文
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};