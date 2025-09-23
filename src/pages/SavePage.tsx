import React from 'react'
import { SaveGameInterface } from '../components/system/SaveGameInterface'
import { Link } from 'react-router-dom'

const SavePage: React.FC = () => {
  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* 侧边导航栏占位 */}
      <div className="w-52 bg-gray-850 border-r border-gray-700">
        <div className="p-4 border-b border-gray-700 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-amber-700 flex items-center justify-center text-xl">
            J
          </div>
          <div>
            <div className="font-semibold">Jane Smith</div>
            <div className="text-xs text-gray-400">Logged in</div>
          </div>
        </div>
      </div>
      
      {/* 主内容区 */}
      <main className="flex-1 overflow-y-auto p-6">
        <header className="mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-amber-500">存档管理</h1>
            <Link 
              to="/" 
              className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-amber-100 rounded-md border border-amber-500 transition-all"
            >
              返回游戏
            </Link>
          </div>
          <div className="w-32 h-1 bg-gradient-to-r from-amber-700 to-red-700 my-4"></div>
        </header>
        
        <div className="relative">
          <SaveGameInterface />
        </div>
      </main>
    </div>
  )
}

export default SavePage