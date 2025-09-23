// 主题类型
export type ThemeMode = 'light' | 'dark';

// 主题上下文类型
export interface ThemeContextType {
  themeMode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

// 本地存储的主题键
export const THEME_STORAGE_KEY = 'beImmortal_theme';