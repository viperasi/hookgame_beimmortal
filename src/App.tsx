import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { GameInterface } from './components/GameInterface'
import { SavePage } from './components/SavePage'
import { DatabaseInitializer } from './components/DatabaseInitializer'

const App: React.FC = () => {
  return (
    <DatabaseInitializer>
      <Router>
        <Routes>
          <Route path="/" element={<GameInterface />} />
          <Route path="/save" element={<SavePage />} />
          {/* 其他路由将在GameInterface中通过状态来控制 */}
        </Routes>
      </Router>
    </DatabaseInitializer>
  )
}

export default App 