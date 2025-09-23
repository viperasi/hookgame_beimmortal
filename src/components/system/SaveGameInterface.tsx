import React, { useState, useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import { getSaveGames, saveGame, deleteSaveGame, formatSaveDate } from '../../services/saveGameService'
import { SaveGameMetadata } from '../../types/saveGame'

export const SaveGameInterface: React.FC = () => {
  const gameState = useGameStore()
  const [saveGames, setSaveGames] = useState<SaveGameMetadata[]>([])
  const [newSaveName, setNewSaveName] = useState('')
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [selectedSave, setSelectedSave] = useState<SaveGameMetadata | null>(null)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  
  // 加载存档列表
  useEffect(() => {
    setSaveGames(getSaveGames())
  }, [])
  
  // 保存游戏
  const handleSaveGame = () => {
    try {
      const savedGame = saveGame(gameState, newSaveName)
      setSaveGames([...saveGames, savedGame])
      setNewSaveName('')
      setShowSaveDialog(false)
    } catch (error) {
      console.error('保存游戏失败', error)
      alert('保存游戏失败')
    }
  }
  
  // 加载游戏
  const handleLoadGame = (save: SaveGameMetadata) => {
    if (confirm(`确定要加载存档 "${save.name}"？当前游戏进度将被替换。`)) {
      gameState.loadSavedGame(save.id)
    }
  }
  
  // 删除存档
  const handleDeleteGame = () => {
    if (!selectedSave) return
    
    const success = deleteSaveGame(selectedSave.id)
    if (success) {
      setSaveGames(saveGames.filter(save => save.id !== selectedSave.id))
      setSelectedSave(null)
      setShowConfirmDelete(false)
    } else {
      alert('删除存档失败')
    }
  }
  
  // 开始新游戏
  const handleNewGame = () => {
    if (confirm('确定要开始新游戏？当前游戏进度将丢失。')) {
      gameState.resetGame()
    }
  }
  
  return (
    <div>
      <div className="flex justify-between mb-6">
        <button 
          className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-amber-100 rounded-md border border-amber-500 transition-all"
          onClick={() => setShowSaveDialog(true)}
        >
          保存游戏
        </button>
        <button 
          className="px-4 py-2 bg-red-700 hover:bg-red-600 text-amber-100 rounded-md border border-red-500 transition-all"
          onClick={handleNewGame}
        >
          开始新游戏
        </button>
      </div>
      
      <h3 className="text-xl font-bold mb-4">存档列表</h3>
      
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        {saveGames.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            暂无存档记录
          </div>
        ) : (
          <div>
            {saveGames.map(save => (
              <div 
                key={save.id} 
                className={`p-4 border-b border-gray-700 hover:bg-gray-750 ${
                  selectedSave?.id === save.id 
                    ? 'bg-gray-750' 
                    : ''
                } cursor-pointer transition-colors`}
                onClick={() => setSelectedSave(save)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-bold text-amber-400">{save.name}</h4>
                    <p className="text-sm text-gray-400">{formatSaveDate(save.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">等级: <span className="text-amber-300">{save.playerLevel}</span></p>
                    <p className="text-sm">修为: <span className="text-amber-300">{save.playerCultivation}</span></p>
                  </div>
                </div>
                
                {selectedSave?.id === save.id && (
                  <div className="mt-4 flex justify-end space-x-3">
                    <button 
                      className="px-3 py-1 bg-green-700 hover:bg-green-600 text-white text-sm rounded"
                      onClick={() => handleLoadGame(save)}
                    >
                      加载
                    </button>
                    <button 
                      className="px-3 py-1 bg-red-700 hover:bg-red-600 text-white text-sm rounded"
                      onClick={() => setShowConfirmDelete(true)}
                    >
                      删除
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* 保存游戏对话框 */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">保存游戏</h3>
            
            <div className="mb-4">
              <label className="block text-gray-300 mb-2">存档名称</label>
              <input 
                type="text" 
                value={newSaveName} 
                onChange={e => setNewSaveName(e.target.value)}
                placeholder="输入存档名称"
                className="w-full bg-gray-700 border border-gray-600 text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            
            <div className="flex justify-between">
              <button 
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded"
                onClick={() => setShowSaveDialog(false)}
              >
                取消
              </button>
              <button 
                className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white rounded"
                onClick={handleSaveGame}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 确认删除对话框 */}
      {showConfirmDelete && selectedSave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">确认删除</h3>
            
            <p className="text-gray-300 mb-6">
              确定要删除存档 "{selectedSave.name}" 吗？此操作无法撤销。
            </p>
            
            <div className="flex justify-between">
              <button 
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded"
                onClick={() => setShowConfirmDelete(false)}
              >
                取消
              </button>
              <button 
                className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded"
                onClick={handleDeleteGame}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}