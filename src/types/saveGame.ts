import { GameState } from '../store/gameStore'

export interface SaveGame {
  id: string
  name: string
  date: number
  screenshot?: string
  playerLevel: number
  playerCultivation: number
  gameState: GameState
}

export interface SaveGameMetadata {
  id: string
  name: string
  date: number
  screenshot?: string
  playerLevel: number
  playerCultivation: number
} 