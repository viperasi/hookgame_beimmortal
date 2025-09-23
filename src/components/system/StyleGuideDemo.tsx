import React, { useState } from 'react';
import { useTheme } from '../../contexts';

const StyleGuideDemo: React.FC = () => {
  const { themeMode, toggleTheme } = useTheme();
  const [inputValue, setInputValue] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [progress, setProgress] = useState(65);

  return (
    <div className="p-6 space-y-8">
      {/* 标题区域 */}
      <div className="text-center">
        <h1 className="text-heading gradient-text mb-2">
          设计系统演示
        </h1>
        <p className="text-body">
          展示统一的设计规范和组件样式
        </p>
      </div>

      {/* 主题切换 */}
      <div className="card">
        <h2 className="text-subheading mb-4">主题切换</h2>
        <div className="flex items-center gap-4">
          <span className="text-body">
            当前主题: {themeMode === 'dark' ? '深色模式' : '浅色模式'}
          </span>
          <button 
            onClick={toggleTheme}
            className="btn btn-primary"
          >
            切换主题
          </button>
        </div>
      </div>

      {/* 按钮组件 */}
      <div className="card">
        <h2 className="text-subheading mb-4">按钮组件</h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary">主要按钮</button>
            <button className="btn btn-secondary">次要按钮</button>
            <button className="btn btn-danger">危险按钮</button>
            <button className="btn btn-success">成功按钮</button>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary btn-sm">小按钮</button>
            <button className="btn btn-primary">默认按钮</button>
            <button className="btn btn-primary btn-lg">大按钮</button>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary disabled">禁用按钮</button>
          </div>
        </div>
      </div>

      {/* 输入框组件 */}
      <div className="card">
        <h2 className="text-subheading mb-4">输入框组件</h2>
        <div className="space-y-4 max-w-md">
          <input 
            type="text" 
            className="input" 
            placeholder="普通输入框"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <input 
            type="text" 
            className="input input-error" 
            placeholder="错误状态输入框"
          />
          <input 
            type="text" 
            className="input disabled" 
            placeholder="禁用状态输入框"
            disabled
          />
        </div>
      </div>

      {/* 标签组件 */}
      <div className="card">
        <h2 className="text-subheading mb-4">标签组件</h2>
        <div className="flex flex-wrap gap-2">
          <span className="badge badge-primary">主要标签</span>
          <span className="badge badge-secondary">次要标签</span>
          <span className="badge badge-success">成功标签</span>
          <span className="badge badge-warning">警告标签</span>
          <span className="badge badge-error">错误标签</span>
        </div>
      </div>

      {/* 卡片组件 */}
      <div className="card">
        <h2 className="text-subheading mb-4">卡片组件</h2>
        <div className="grid-responsive">
          <div className="card card-hover">
            <h3 className="text-subheading mb-2">悬停卡片</h3>
            <p className="text-body">鼠标悬停时会有阴影效果</p>
          </div>
          <div className="card card-interactive">
            <h3 className="text-subheading mb-2">交互卡片</h3>
            <p className="text-body">可点击的卡片组件</p>
          </div>
          <div className="card glass-effect">
            <h3 className="text-subheading mb-2">玻璃效果</h3>
            <p className="text-body">毛玻璃背景效果</p>
          </div>
        </div>
      </div>

      {/* 进度条 */}
      <div className="card">
        <h2 className="text-subheading mb-4">进度条</h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-body">修炼进度</span>
              <span className="text-caption">{progress}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => setProgress(Math.max(0, progress - 10))}
            >
              -10%
            </button>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => setProgress(Math.min(100, progress + 10))}
            >
              +10%
            </button>
          </div>
        </div>
      </div>

      {/* 状态指示器 */}
      <div className="card">
        <h2 className="text-subheading mb-4">状态指示器</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="status-online"></div>
            <span className="text-body">在线状态</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="status-busy"></div>
            <span className="text-body">忙碌状态</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="status-offline"></div>
            <span className="text-body">离线状态</span>
          </div>
        </div>
      </div>

      {/* 模态框演示 */}
      <div className="card">
        <h2 className="text-subheading mb-4">模态框</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          打开模态框
        </button>
      </div>

      {/* 文本样式 */}
      <div className="card">
        <h2 className="text-subheading mb-4">文本样式</h2>
        <div className="space-y-2">
          <h1 className="text-heading">标题文本 (Heading)</h1>
          <h2 className="text-subheading">副标题文本 (Subheading)</h2>
          <p className="text-body">正文文本 (Body) - 这是正文内容的样式</p>
          <p className="text-caption">说明文本 (Caption) - 这是辅助说明文字</p>
        </div>
      </div>

      {/* 动画效果 */}
      <div className="card">
        <h2 className="text-subheading mb-4">动画效果</h2>
        <div className="space-y-4">
          <div className="animate-fade-in p-4 bg-bg-tertiary rounded-lg">
            淡入动画效果
          </div>
          <div className="animate-slide-up p-4 bg-bg-tertiary rounded-lg">
            滑入动画效果
          </div>
          <div className="flex items-center gap-3">
            <div className="spinner w-6 h-6"></div>
            <span className="text-body">加载中...</span>
          </div>
        </div>
      </div>

      {/* 模态框 */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-subheading mb-4">模态框标题</h3>
            <p className="text-body mb-6">
              这是一个模态框的示例内容。点击外部区域或关闭按钮可以关闭模态框。
            </p>
            <div className="flex justify-end gap-3">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                取消
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => setShowModal(false)}
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StyleGuideDemo;