import React, { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { SectInterface } from '../cultivation/SectInterface'
import { TechniqueInterface } from '../cultivation/TechniqueInterface'
import { EquipmentInterface } from '../interface/EquipmentInterface'
import { ShopInterface } from '../interface/ShopInterface'
import { QuestInterface } from './QuestInterface'
import SettingsInterface from '../system/SettingsInterface'
import WarehouseInterface from '../interface/WarehouseInterface'
import BodyCultivationInterface from '../cultivation/BodyCultivationInterface'
import InternalEnergyInterface from '../cultivation/InternalEnergyInterface'
import LifeInterface from './LifeInterface'
import CombatInterface from './CombatInterface'
import AlchemyInterface from '../activities/AlchemyInterface'
import FireInterface from '../cultivation/FireInterface'
import ForgingInterface from '../activities/ForgingInterface'
import MiningInterface from '../activities/MiningInterface'
import RefiningInterface from '../activities/RefiningInterface'
import PlantingInterface from '../activities/PlantingInterface'
import LoggingInterface from '../system/LoggingInterface'
import FishingInterface from '../activities/FishingInterface'
import CookingInterface from '../activities/CookingInterface'
import { Link } from 'react-router-dom'
import '../../scrollbar.css'
import { BeastInterface } from "../beast/BeastInterface";
import AchievementInterface from '../achievement/AchievementInterface'
import { StatisticsInterface } from '../system/StatisticsInterface'
import EncyclopediaInterface from '../interface/EncyclopediaInterface'

// 定义导航项接口
interface NavItem {
  id: string;
  name: string;
  icon?: string;
}

// 定义主要导航组
const mainNavItems: NavItem[] = [
  { id: 'shop', name: '商店' },
  { id: 'warehouse', name: '仓库' }
];

// 定义个人相关导航组
const personalNavItems: NavItem[] = [
  { id: 'battle', name: '战斗' },
  { id: 'body', name: '体修' },
  { id: 'technique', name: '气修' },
  { id: 'power', name: '内力' },
  { id: 'life', name: '生命' },
  { id: 'skills', name: '功法' },
  { id: 'artifacts', name: '神器' },
  { id: 'karma', name: '善恶' }
];

// 定义家族相关导航组
const familyNavItems: NavItem[] = [
  { id: 'planting', name: '种植' },
  { id: 'sect', name: '门派' }
];

// 定义生活相关导航组
const lifeNavItems: NavItem[] = [
  { id: 'woodcutting', name: '伐木' },
  { id: 'fishing', name: '钓鱼' },
  { id: 'firemaking', name: '生火' },
  { id: 'cooking', name: '烹饪' },
  { id: 'mining', name: '采矿' },
  { id: 'smithing', name: '锻造' },
  { id: 'crafting', name: '炼器' },
  { id: 'alchemy', name: '炼丹' },
  { id: 'forging', name: '锻造' },
  { id: 'beasts', name: '神兽' }
];

// 定义其他功能导航组
const otherNavItems: NavItem[] = [
  { id: 'achievements', name: '成就' },
  { id: 'quests', name: '任务' },
  { id: 'stats', name: '数据' },
  { id: 'settings', name: '设置' }
];

// 定义社交相关导航组
const socialNavItems: NavItem[] = [
  { id: 'wiki', name: '百科' },
  { id: 'discord', name: 'Discord' },
  { id: 'weibo', name: '微博' },
  { id: 'bilibili', name: 'Bilibili' }
];

const GameInterface: React.FC = () => {
  const {
    player,
    resources
  } = useGameStore()

  // 临时设置基础属性加成
  const equipmentBonus = { maxHp: 0, attack: 0, defense: 0, speed: 0 }
  const bodyAttributeBonus = { 
    maxHp: 0, 
    attack: 0, 
    defense: 0, 
    speed: 0,
    strength: 0,
    constitution: 0,
    agility: 0,
    endurance: 0
  }
  
  // 当前选中的导航项
  const [activeSection, setActiveSection] = useState<string>('battle')

  // 渲染对应的内容区域
  const renderContent = () => {
    switch (activeSection) {
      case 'shop':
        return <ShopInterface />;
      case 'warehouse':
        return <WarehouseInterface />;
      case 'sect':
        return <SectInterface />;
      case 'technique':
        return <TechniqueInterface />;
      case 'body':
        return <BodyCultivationInterface />;
      case 'power':
        return <InternalEnergyInterface />;
      case 'life':
        return <LifeInterface />;
      case 'equipment':
        return <EquipmentInterface />;
      case 'battle':
        return <CombatInterface />;
      case 'alchemy':
        return <AlchemyInterface />;
      case 'firemaking':
        return <FireInterface />;
      case 'forging':
        return <ForgingInterface />;
      case 'mining':
        return <MiningInterface />;
      case 'crafting':
        return <RefiningInterface />;
      case 'planting':
        return <PlantingInterface />;
      case 'woodcutting':
        return <LoggingInterface />;
      case 'fishing':
        return <FishingInterface />;
      case 'cooking':
        return <CookingInterface />;
      case 'beasts':
        return <BeastInterface />;
      case 'achievements':
        return <AchievementInterface />;
      case 'quests':
        return <QuestInterface />;
      case 'stats':
        return <StatisticsInterface />;
      case 'skills':
        return <TechniqueInterface />;
      case 'artifacts':
        return <EquipmentInterface />;
      case 'wiki':
        return <EncyclopediaInterface />;
      case 'settings':
        return <SettingsInterface />;
      default:
        // 对于其他未实现的功能，显示开发中提示
        return (
          <div className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl mb-4">{getMenuTitle(activeSection)}</h2>
            <p className="text-gray-400">此功能正在开发中...</p>
          </div>
        );
    }
  };
  
  // 根据菜单ID获取菜单标题
  const getMenuTitle = (menuId: string): string => {
    // 检查所有导航组，查找匹配的菜单项
    const allNavItems = [
      ...mainNavItems,
      ...personalNavItems,
      ...familyNavItems,
      ...lifeNavItems,
      ...otherNavItems,
      ...socialNavItems
    ];
    
    const menuItem = allNavItems.find(item => item.id === menuId);
    return menuItem ? menuItem.name : menuId;
  };

  // 渲染导航项
  const renderNavItem = (item: NavItem, isActive: boolean) => (
    <li 
      key={item.id} 
      className={`py-2 px-4 cursor-pointer transition-colors ${
        isActive ? 'bg-gray-800 text-amber-400' : 'hover:bg-gray-800 hover:text-amber-300'
      }`}
      onClick={() => setActiveSection(item.id)}
    >
      <div className="flex items-center">
        {item.icon && <span className="mr-2">{item.icon}</span>}
        <span>{item.name}</span>
        {/* {isActive && <span className="ml-auto">79/99</span>} */}
      </div>
    </li>
  );

  // 渲染玩家基本信息面板
  const renderPlayerInfoPanel = () => (
    <div className="bg-gray-800 p-3 rounded-lg mb-4">
      <div className="flex items-center justify-between">
        {/* 玩家基本信息 */}
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-full bg-amber-700 flex items-center justify-center text-lg">
            {player.name[0]}
          </div>
          <div>
            <div className="font-semibold">{player.name}</div>
            <div className="text-xs text-gray-400">等级 {player.level} · 修为 {player.cultivation}</div>
          </div>
        </div>
        
        {/* 属性信息 */}
        <div className="flex space-x-4">
          <div>
            <div className="text-xs text-gray-400">攻击</div>
            <div className="text-sm font-bold">
              {player.attack} 
              <span className="text-red-400 text-xs">(装备+{equipmentBonus.attack})</span>
              {bodyAttributeBonus.strength > 0 && <span className="text-orange-400 text-xs">(体修+{bodyAttributeBonus.strength})</span>}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400">防御</div>
            <div className="text-sm font-bold">
              {player.defense} 
              <span className="text-blue-400 text-xs">(装备+{equipmentBonus.defense})</span>
              {bodyAttributeBonus.constitution > 0 && <span className="text-orange-400 text-xs">(体修+{bodyAttributeBonus.constitution})</span>}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400">速度</div>
            <div className="text-sm font-bold">
              {player.speed} 
              <span className="text-green-400 text-xs">(装备+{equipmentBonus.speed})</span>
              {bodyAttributeBonus.agility > 0 && <span className="text-orange-400 text-xs">(体修+{bodyAttributeBonus.agility})</span>}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400">生命</div>
            <div className="text-sm font-bold">
              {player.hp}/{player.maxHp} 
              <span className="text-purple-400 text-xs">(装备+{equipmentBonus.maxHp})</span>
              {bodyAttributeBonus.endurance > 0 && <span className="text-orange-400 text-xs">(体修+{bodyAttributeBonus.endurance * 10})</span>}
            </div>
          </div>
        </div>
        
        {/* 资源信息 */}
        <div className="flex space-x-3">
          <div className="text-center">
            <div className="text-amber-400 font-bold">{resources.spiritStones}</div>
            <div className="text-xs text-gray-400">灵石</div>
          </div>
          <div className="text-center">
            <div className="text-green-400 font-bold">{resources.herbs}</div>
            <div className="text-xs text-gray-400">草药</div>
          </div>
          <div className="text-center">
            <div className="text-blue-400 font-bold">{resources.artifacts}</div>
            <div className="text-xs text-gray-400">法器</div>
          </div>
          <div className="text-center">
            <div className="text-orange-400 font-bold">{resources.bodyMedicines}</div>
            <div className="text-xs text-gray-400">体修丹</div>
          </div>
          <div className="text-center">
            <div className="text-red-400 font-bold">{resources.strengthOres}</div>
            <div className="text-xs text-gray-400">力量矿</div>
          </div>
          <div className="text-center">
            <div className="text-purple-400 font-bold">{resources.bodyTempering}</div>
            <div className="text-xs text-gray-400">炼体材料</div>
          </div>
          <div className="text-center">
            <div className="text-cyan-400 font-bold">{resources.internalElixirs}</div>
            <div className="text-xs text-gray-400">内力丹</div>
          </div>
          <div className="text-center">
            <div className="text-indigo-400 font-bold">{resources.meridianStones}</div>
            <div className="text-xs text-gray-400">经脉石</div>
          </div>
          <div className="text-center">
            <div className="text-pink-400 font-bold">{resources.lifeEssence}</div>
            <div className="text-xs text-gray-400">生命精华</div>
          </div>
        </div>
        
        {/* 经验条 */}
        <div className="w-36">
          <div className="text-xs text-gray-400 mb-1">经验</div>
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div 
              className="bg-blue-600 h-1.5 rounded-full" 
              style={{ width: `${(player.experience / (player.level * 100)) * 100}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-400">{player.experience}/{player.level * 100}</div>
        </div>
        
        {/* 存档按钮 */}
        <Link 
          to="/save" 
          className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-amber-100 rounded-md border border-amber-500 transition-all text-sm"
        >
          存档
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* 侧边导航 */}
      <nav className="w-52 bg-gray-850 border-r border-gray-700 flex flex-col">
        {/* 导航区域 - 移除了顶部的用户信息区域 */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <ul className="pt-2">
            {mainNavItems.map(item => renderNavItem(item, activeSection === item.id))}
          </ul>
          
          {/* 个人相关 */}
          <div className="px-4 py-2 text-xs text-gray-500 mt-4">个人</div>
          <ul>
            {personalNavItems.map(item => renderNavItem(item, activeSection === item.id))}
          </ul>
          
          {/* 家族相关 */}
          <div className="px-4 py-2 text-xs text-gray-500 mt-4">家园</div>
          <ul>
            {familyNavItems.map(item => renderNavItem(item, activeSection === item.id))}
          </ul>
          
          {/* 生活相关 */}
          <div className="px-4 py-2 text-xs text-gray-500 mt-4">生活</div>
          <ul>
            {lifeNavItems.map(item => renderNavItem(item, activeSection === item.id))}
          </ul>
          
          {/* 其他功能 */}
          <div className="px-4 py-2 text-xs text-gray-500 mt-4">其他</div>
          <ul>
            {otherNavItems.map(item => renderNavItem(item, activeSection === item.id))}
          </ul>
          
          {/* 社交媒体 */}
          <div className="px-4 py-2 text-xs text-gray-500 mt-4">社交</div>
          <ul>
            {socialNavItems.map(item => renderNavItem(item, activeSection === item.id))}
          </ul>
        </div>
      </nav>
      
      {/* 主内容区 */}
      <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
        {/* 玩家信息面板（移至顶部） */}
        {renderPlayerInfoPanel()}
        
        <header className="mb-6">
          <h1 className="text-2xl font-bold">{getMenuTitle(activeSection)}</h1>
        </header>
        
        {/* 内容区域 */}
        <div>
          {renderContent()}
        </div>
      </main>
    </div>
  )
}

export default GameInterface