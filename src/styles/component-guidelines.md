# 组件样式指南

## 设计原则

### 1. 一致性 (Consistency)
- 使用统一的颜色系统
- 保持间距和字体的一致性
- 统一的交互模式和动画效果

### 2. 层次结构 (Hierarchy)
- 明确的视觉层次
- 合理的信息架构
- 突出重要内容

### 3. 可访问性 (Accessibility)
- 足够的颜色对比度
- 键盘导航支持
- 屏幕阅读器友好

### 4. 响应式设计 (Responsive)
- 移动优先的设计理念
- 灵活的布局系统
- 适配不同屏幕尺寸

## 颜色系统

### 主色调 (Primary Colors)
```css
/* 金色系 - 修仙主题 */
primary-50: #fef7ed   /* 最浅 */
primary-500: #c9973f  /* 主色调 */
primary-900: #5c1f08  /* 最深 */
```

### 背景色 (Background Colors)
```css
bg-primary: var(--bg-primary)     /* 主背景 */
bg-secondary: var(--bg-secondary) /* 次要背景 */
bg-tertiary: var(--bg-tertiary)   /* 第三级背景 */
```

### 文本色 (Text Colors)
```css
text-primary: var(--text-primary)     /* 主要文本 */
text-secondary: var(--text-secondary) /* 次要文本 */
text-tertiary: var(--text-tertiary)   /* 辅助文本 */
```

### 状态色 (Status Colors)
```css
success: var(--success-color)  /* 成功状态 */
error: var(--error-color)      /* 错误状态 */
warning: var(--warning-color)  /* 警告状态 */
info: var(--info-color)        /* 信息状态 */
```

## 组件规范

### 按钮 (Buttons)

#### 主要按钮
```tsx
<button className="btn btn-primary">
  确认
</button>
```

#### 次要按钮
```tsx
<button className="btn btn-secondary">
  取消
</button>
```

#### 尺寸变体
```tsx
<button className="btn btn-primary btn-sm">小按钮</button>
<button className="btn btn-primary">默认按钮</button>
<button className="btn btn-primary btn-lg">大按钮</button>
```

### 输入框 (Input Fields)

#### 基础输入框
```tsx
<input 
  type="text" 
  className="input" 
  placeholder="请输入内容"
/>
```

#### 错误状态
```tsx
<input 
  type="text" 
  className="input input-error" 
  placeholder="请输入内容"
/>
```

### 卡片 (Cards)

#### 基础卡片
```tsx
<div className="card">
  <h3 className="text-heading">标题</h3>
  <p className="text-body">内容</p>
</div>
```

#### 可交互卡片
```tsx
<div className="card card-interactive">
  <h3 className="text-heading">可点击卡片</h3>
  <p className="text-body">点击查看详情</p>
</div>
```

### 标签 (Badges)

```tsx
<span className="badge badge-primary">主要</span>
<span className="badge badge-success">成功</span>
<span className="badge badge-warning">警告</span>
<span className="badge badge-error">错误</span>
```

## 布局系统

### 网格布局
```tsx
<div className="grid-responsive">
  <div className="card">项目 1</div>
  <div className="card">项目 2</div>
  <div className="card">项目 3</div>
  <div className="card">项目 4</div>
</div>
```

### 间距系统
- `p-2` (0.5rem) - 小间距
- `p-4` (1rem) - 默认间距
- `p-6` (1.5rem) - 中等间距
- `p-8` (2rem) - 大间距

## 动画效果

### 淡入动画
```tsx
<div className="animate-fade-in">
  内容
</div>
```

### 滑入动画
```tsx
<div className="animate-slide-up">
  从下方滑入
</div>
```

## 最佳实践

### 1. 组件命名
- 使用 PascalCase 命名组件文件
- 使用描述性的组件名称
- 避免过于通用的名称

### 2. 样式组织
- 优先使用设计系统中的预定义类
- 避免内联样式
- 使用 CSS 变量实现主题切换

### 3. 响应式设计
- 移动优先的设计方法
- 使用 Tailwind 的响应式前缀
- 测试不同屏幕尺寸

### 4. 性能优化
- 避免不必要的重渲染
- 使用 CSS 动画而非 JavaScript 动画
- 优化图片和资源加载

## 主题切换

### 实现方式
```tsx
import { useTheme } from '../contexts/ThemeContext';

const Component = () => {
  const { themeMode, toggleTheme } = useTheme();
  
  return (
    <button 
      onClick={toggleTheme}
      className="btn btn-secondary"
    >
      切换到 {themeMode === 'dark' ? '浅色' : '深色'} 模式
    </button>
  );
};
```

### CSS 变量使用
```css
.custom-component {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}
```

## 组件检查清单

在创建新组件时，请确保：

- [ ] 使用了设计系统中的颜色
- [ ] 遵循了间距规范
- [ ] 支持主题切换
- [ ] 具有良好的可访问性
- [ ] 在不同屏幕尺寸下正常显示
- [ ] 包含适当的交互反馈
- [ ] 使用了一致的动画效果
- [ ] 代码结构清晰易维护