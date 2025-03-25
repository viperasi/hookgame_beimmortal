import { SaveGame, SaveGameMetadata } from '../types/saveGame'
import { GameState } from '../store/gameStore'

const SAVE_GAMES_KEY = 'beImmortalSaveGames'

// 获取所有存档的元数据
export const getSaveGames = (): SaveGameMetadata[] => {
  try {
    const savedGames = localStorage.getItem(SAVE_GAMES_KEY)
    if (!savedGames) return []
    return JSON.parse(savedGames) as SaveGameMetadata[]
  } catch (error) {
    console.error('获取存档失败:', error)
    return []
  }
}

// 保存当前游戏状态
export const saveGame = (gameState: GameState, name: string): SaveGameMetadata => {
  try {
    const saveGames = getSaveGames()
    
    // 创建新存档
    const newSaveGame: SaveGame = {
      id: `save_${Date.now()}`,
      name: name || `存档 ${saveGames.length + 1}`,
      date: Date.now(),
      playerLevel: gameState.player.level,
      playerCultivation: gameState.player.cultivation,
      gameState
    }
    
    // 创建元数据
    const metadata: SaveGameMetadata = {
      id: newSaveGame.id,
      name: newSaveGame.name,
      date: newSaveGame.date,
      playerLevel: newSaveGame.playerLevel,
      playerCultivation: newSaveGame.playerCultivation
    }
    
    // 更新元数据列表
    const updatedSaveGames = [...saveGames, metadata]
    localStorage.setItem(SAVE_GAMES_KEY, JSON.stringify(updatedSaveGames))
    
    // 保存完整游戏状态
    localStorage.setItem(newSaveGame.id, JSON.stringify(newSaveGame))
    
    return metadata
  } catch (error) {
    console.error('保存游戏失败:', error)
    throw new Error('保存游戏失败')
  }
}

// 加载指定存档
export const loadGame = (saveId: string): GameState | null => {
  try {
    const savedGame = localStorage.getItem(saveId)
    if (!savedGame) return null
    
    const parsedSave = JSON.parse(savedGame) as SaveGame
    return parsedSave.gameState
  } catch (error) {
    console.error('加载存档失败:', error)
    return null
  }
}

// 删除指定存档
export const deleteSaveGame = (saveId: string): boolean => {
  try {
    const saveGames = getSaveGames()
    const updatedSaveGames = saveGames.filter(save => save.id !== saveId)
    
    localStorage.setItem(SAVE_GAMES_KEY, JSON.stringify(updatedSaveGames))
    localStorage.removeItem(saveId)
    
    return true
  } catch (error) {
    console.error('删除存档失败:', error)
    return false
  }
}

// 格式化日期显示
export const formatSaveDate = (timestamp: number): string => {
  const date = new Date(timestamp)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
} 