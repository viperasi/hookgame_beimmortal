import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { GameInterface } from './components/GameInterface'
import SavePage from './pages/SavePage'
import { ThemeProvider } from './contexts/ThemeContext'

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<GameInterface />} />
          <Route path="/save" element={<SavePage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App 