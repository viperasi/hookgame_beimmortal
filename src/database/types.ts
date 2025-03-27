// 道具类型定义
export interface Item {
  id: number;
  name: string;
  description: string;
  type: 'consumable' | 'material' | 'quest';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  stackable: boolean;
  maxStack: number;
  price: number;
  effects?: {
    type: string;
    value: number;
  }[];
}

// 装备类型定义
export interface Equipment {
  id: number;
  name: string;
  description: string;
  type: 'weapon' | 'armor' | 'accessory';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  level: number;
  stats: {
    attack?: number;
    defense?: number;
    speed?: number;
    hp?: number;
    mp?: number;
    [key: string]: number | undefined;
  };
  requirements: {
    level?: number;
    strength?: number;
    agility?: number;
    intelligence?: number;
    [key: string]: number | undefined;
  };
  price: number;
}

// 敌人类型定义
export interface Enemy {
  id: number;
  name: string;
  description: string;
  level: number;
  type: 'normal' | 'elite' | 'boss';
  stats: {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    [key: string]: number;
  };
  drops: {
    itemId: number;
    chance: number;
  }[];
  exp: number;
  gold: number;
}

// 数据库配置
export interface DatabaseConfig {
  path: string;
  key: string; // 加密密钥
}

// 数据库操作结果
export interface DatabaseResult<T> {
  success: boolean;
  data?: T;
  error?: string;
} 