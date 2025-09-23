import React, { Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { DatabaseInitializer } from './components/system/DatabaseInitializer'
import EnvironmentIndicator from './components/system/EnvironmentIndicator'

// 懒加载组件
const GameInterface = React.lazy(() => import('./components/game/GameInterface'))
const SavePage = React.lazy(() => import('./pages/SavePage'))
const BeastCapture = React.lazy(() => import('./pages/BeastCapture'))
const BeastBattle = React.lazy(() => import('./pages/BeastBattle'))
const BeastTraining = React.lazy(() => import('./pages/BeastTraining'))
const Beast = React.lazy(() => import('./pages/Beast'))
const IndexPage = React.lazy(() => import('./pages/IndexPage'))
const TestPage = React.lazy(() => import('./pages/TestPage'))

// 加载组件
const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-bg-primary">
    <div className="spinner w-8 h-8"></div>
    <span className="ml-3 text-text-secondary">加载中...</span>
  </div>
)

const App: React.FC = () => {
  return (
    <DatabaseInitializer>
      <EnvironmentIndicator />
      <Router>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<GameInterface />} />
            <Route path="/save" element={<SavePage />} />
            <Route path="/beast" element={<Beast />} />
            <Route path="/beast/capture" element={<BeastCapture />} />
            <Route path="/beast/battle" element={<BeastBattle />} />
            <Route path="/beast/training" element={<BeastTraining />} />
            <Route path="/index" element={<IndexPage />} />
            <Route path="/test" element={<TestPage />} />
            {/* 其他路由将在GameInterface中通过状态来控制 */}
          </Routes>
        </Suspense>
      </Router>
    </DatabaseInitializer>
  )
}

export default App