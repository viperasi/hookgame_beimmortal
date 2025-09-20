import React, { useState, useEffect } from 'react';
import { useBeastStore } from '../store/beastStore';
import { Beast, BeastSkill, BattleStats } from '../types/beast';
import { skillTemplates } from '../data/beastData';
import { 
  ArrowLeft,
  Sword,
  Shield,
  Heart,
  Zap,
  Star,
  Play,
  Pause,
  RotateCcw,
  Flame,
  Droplets,
  Mountain,
  Wind,
  Sun,
  Moon,
  Users,
  Bot,
  Trophy,
  CheckCircle,
  XCircle,
  Sparkles,
  Brain
} from 'lucide-react';

interface BattleAction {
  id: string;
  type: 'attack' | 'defend' | 'skill' | 'item';
  skillId?: string;
  target: 'enemy' | 'self';
  damage?: number;
  healing?: number;
  effect?: string;
}

interface BattleLog {
  id: string;
  timestamp: number;
  action: BattleAction;
  attacker: string;
  target: string;
  result: string;
  damage?: number;
  healing?: number;
}

interface BattleResult {
  winner: 'player' | 'enemy' | 'draw';
  playerBeast: Beast;
  enemyBeast: Beast;
  experience: number;
  coins: number;
  duration: number;
  logs: BattleLog[];
}

const BeastBattleInterface: React.FC = () => {
  const {
    beasts,
    selectedBeast,
    setSelectedBeast,
    setCurrentView,
    updateBeast,
    playerCoins,
    addCoins,
    playerLevel
  } = useBeastStore();

  const [battleMode, setBattleMode] = useState<'pve' | 'pvp' | 'arena'>('pve');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [battleState, setBattleState] = useState<'setup' | 'fighting' | 'result'>('setup');
  const [currentBattle, setCurrentBattle] = useState<{
    playerBeast: Beast;
    enemyBeast: Beast;
    playerHP: number;
    enemyHP: number;
    turn: 'player' | 'enemy';
    round: number;
  } | null>(null);
  const [battleLogs, setBattleLogs] = useState<BattleLog[]>([]);
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [battleSpeed, setBattleSpeed] = useState(1);
  const [enemyBeasts, setEnemyBeasts] = useState<Beast[]>([]);

  const currentBeast = selectedBeast ? beasts.find(b => b.id === selectedBeast) : null;

  // 生成敌方神兽
  useEffect(() => {
    const generateEnemyBeasts = () => {
      const enemies: Beast[] = [];
      const types = ['火龙', '水龟', '风鹰', '土熊', '雷豹'];
      
      for (let i = 0; i < 5; i++) {
        const level = Math.max(1, (currentBeast?.level || 1) + Math.floor(Math.random() * 6) - 3);
        const enemy: Beast = {
          id: `enemy_${i}`,
          name: `野生${types[i]}`,
          type: types[i],
          element: ['fire', 'water', 'air', 'earth', 'lightning'][i] as any,
          level,
          experience: 0,
          attributes: {
            attack: 50 + level * 5 + Math.floor(Math.random() * 20),
            defense: 40 + level * 4 + Math.floor(Math.random() * 15),
            health: 80 + level * 8 + Math.floor(Math.random() * 30),
            speed: 30 + level * 3 + Math.floor(Math.random() * 20),
            intelligence: 25 + level * 2 + Math.floor(Math.random() * 15),
            luck: 10 + level * 1 + Math.floor(Math.random() * 10)
          },
          status: {
            health: 100,
            happiness: 80,
            energy: 100,
            hunger: 50
          },
          skills: skillTemplates.slice(0, 2).map(skill => ({
            ...skill,
            level: Math.max(1, level - 2)
          })),
          evolutionStage: 1,
          battleStats: {
            wins: Math.floor(Math.random() * 10),
            losses: Math.floor(Math.random() * 5),
            totalBattles: 0,
            totalDamageDealt: 0,
            totalDamageTaken: 0,
            totalHealingDone: 0,
            criticalHits: 0,
            perfectDefenses: 0
          },
          growthRates: {
            attack: 1.0,
            defense: 1.0,
            health: 1.0,
            speed: 1.0,
            intelligence: 1.0,
            luck: 1.0
          },
          capturedAt: Date.now(),
          lastFed: Date.now(),
          lastTrained: Date.now()
        };
        
        enemy.battleStats.totalBattles = enemy.battleStats.wins + enemy.battleStats.losses;
        enemies.push(enemy);
      }
      
      setEnemyBeasts(enemies);
    };
    
    if (currentBeast) {
      generateEnemyBeasts();
    }
  }, [currentBeast]);

  const getElementIcon = (element: string) => {
    const icons = {
      fire: Flame,
      water: Droplets,
      earth: Mountain,
      air: Wind,
      lightning: Zap,
      light: Sun,
      dark: Moon
    };
    return icons[element as keyof typeof icons] || Flame;
  };

  const getElementColor = (element: string) => {
    const colors = {
      fire: 'from-red-500 to-orange-500',
      water: 'from-blue-500 to-cyan-500',
      earth: 'from-green-500 to-yellow-500',
      air: 'from-gray-300 to-blue-300',
      lightning: 'from-yellow-400 to-purple-500',
      light: 'from-yellow-300 to-white',
      dark: 'from-purple-500 to-black'
    };
    return colors[element as keyof typeof colors] || 'from-gray-400 to-gray-600';
  };

  const calculateDamage = (attacker: Beast, defender: Beast, skill?: BeastSkill) => {
    const baseAttack = attacker.attributes.attack;
    const defense = defender.attributes.defense;
    const skillMultiplier = skill ? skill.power / 100 : 1;
    const levelMultiplier = 1 + (attacker.level - defender.level) * 0.1;
    const randomFactor = 0.8 + Math.random() * 0.4; // 0.8-1.2
    
    let damage = Math.floor((baseAttack * skillMultiplier * levelMultiplier * randomFactor) - defense * 0.5);
    damage = Math.max(1, damage); // 最少1点伤害
    
    // 暴击判定
    const critChance = (attacker.attributes.luck / 100) * 0.2; // 最高20%暴击率
    const isCrit = Math.random() < critChance;
    if (isCrit) {
      damage = Math.floor(damage * 1.5);
    }
    
    return { damage, isCrit };
  };

  const executeAction = (action: BattleAction, attacker: Beast, defender: Beast) => {
    let damage = 0;
    let healing = 0;
    let effect = '';
    let isCrit = false;
    
    switch (action.type) {
      case 'attack': {
        const attackResult = calculateDamage(attacker, defender);
        damage = attackResult.damage;
        isCrit = attackResult.isCrit;
        effect = isCrit ? '暴击！' : '';
        break;
      }
        
      case 'skill': {
        if (action.skillId) {
          const skill = attacker.skills.find(s => s.id === action.skillId);
          if (skill) {
            if (skill.type === 'attack') {
              const skillResult = calculateDamage(attacker, defender, skill);
              damage = skillResult.damage;
              isCrit = skillResult.isCrit;
              effect = `${skill.name}${isCrit ? ' 暴击！' : ''}`;
            } else if (skill.type === 'heal') {
              healing = Math.floor(attacker.attributes.health * 0.3);
              effect = `${skill.name} 恢复生命`;
            } else if (skill.type === 'buff') {
              effect = `${skill.name} 增强属性`;
            }
          }
        }
        break;
      }
        
      case 'defend': {
        effect = '防御姿态';
        break;
      }
    }
    
    return { damage, healing, effect, isCrit };
  };

  const startBattle = (enemy: Beast) => {
    if (!currentBeast) return;
    
    const playerHP = currentBeast.attributes.health;
    const enemyHP = enemy.attributes.health;
    
    setCurrentBattle({
      playerBeast: currentBeast,
      enemyBeast: enemy,
      playerHP,
      enemyHP,
      turn: currentBeast.attributes.speed >= enemy.attributes.speed ? 'player' : 'enemy',
      round: 1
    });
    
    setBattleLogs([]);
    setBattleState('fighting');
  };

  const executeTurn = (action: BattleAction) => {
    if (!currentBattle) return;
    
    const isPlayerTurn = currentBattle.turn === 'player';
    const attacker = isPlayerTurn ? currentBattle.playerBeast : currentBattle.enemyBeast;
    const defender = isPlayerTurn ? currentBattle.enemyBeast : currentBattle.playerBeast;
    
    const result = executeAction(action, attacker, defender);
    
    // 更新HP
    let newPlayerHP = currentBattle.playerHP;
    let newEnemyHP = currentBattle.enemyHP;
    
    if (isPlayerTurn) {
      if (action.target === 'enemy') {
        newEnemyHP = Math.max(0, newEnemyHP - result.damage);
      } else {
        newPlayerHP = Math.min(currentBattle.playerBeast.attributes.health, newPlayerHP + result.healing);
      }
    } else {
      if (action.target === 'enemy') {
        newPlayerHP = Math.max(0, newPlayerHP - result.damage);
      } else {
        newEnemyHP = Math.min(currentBattle.enemyBeast.attributes.health, newEnemyHP + result.healing);
      }
    }
    
    // 添加战斗日志
    const log: BattleLog = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      action,
      attacker: attacker.name,
      target: defender.name,
      result: result.effect,
      damage: result.damage,
      healing: result.healing
    };
    
    setBattleLogs(prev => [...prev, log]);
    
    // 更新战斗状态
    const updatedBattle = {
      ...currentBattle,
      playerHP: newPlayerHP,
      enemyHP: newEnemyHP,
      turn: isPlayerTurn ? 'enemy' as const : 'player' as const,
      round: isPlayerTurn ? currentBattle.round : currentBattle.round + 1
    };
    
    setCurrentBattle(updatedBattle);
    
    // 检查战斗结束
    if (newPlayerHP <= 0 || newEnemyHP <= 0) {
      endBattle(updatedBattle, newPlayerHP > 0 ? 'player' : 'enemy');
    } else if (!isPlayerTurn && !isAutoPlay) {
      // AI回合
      setTimeout(() => {
        executeAITurn(updatedBattle);
      }, 1000 / battleSpeed);
    }
  };

  const executeAITurn = (battle: typeof currentBattle) => {
    if (!battle) return;
    
    // 简单AI逻辑
    const enemy = battle.enemyBeast;
    const availableSkills = enemy.skills.filter(skill => skill.type === 'attack');
    
    let action: BattleAction;
    
    if (availableSkills.length > 0 && Math.random() > 0.3) {
      // 70%概率使用技能
      const skill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
      action = {
        id: Date.now().toString(),
        type: 'skill',
        skillId: skill.id,
        target: 'enemy'
      };
    } else {
      // 30%概率普通攻击
      action = {
        id: Date.now().toString(),
        type: 'attack',
        target: 'enemy'
      };
    }
    
    executeTurn(action);
  };

  const endBattle = (battle: typeof currentBattle, winner: 'player' | 'enemy') => {
    if (!battle || !currentBeast) return;
    
    const isVictory = winner === 'player';
    const experience = isVictory ? battle.enemyBeast.level * 20 : battle.enemyBeast.level * 5;
    const coins = isVictory ? battle.enemyBeast.level * 10 : 0;
    
    // 更新神兽经验和战斗统计
    const updatedBeast = { ...currentBeast };
    updatedBeast.experience += experience;
    updatedBeast.battleStats.totalBattles += 1;
    
    if (isVictory) {
      updatedBeast.battleStats.wins += 1;
      addCoins(coins);
    } else {
      updatedBeast.battleStats.losses += 1;
    }
    
    // 检查升级
    const expNeeded = updatedBeast.level * 100;
    if (updatedBeast.experience >= expNeeded) {
      updatedBeast.level += 1;
      updatedBeast.experience -= expNeeded;
    }
    
    updateBeast(updatedBeast);
    
    const result: BattleResult = {
      winner,
      playerBeast: updatedBeast,
      enemyBeast: battle.enemyBeast,
      experience,
      coins,
      duration: battle.round,
      logs: battleLogs
    };
    
    setBattleResult(result);
    setBattleState('result');
  };

  const resetBattle = () => {
    setCurrentBattle(null);
    setBattleLogs([]);
    setBattleResult(null);
    setBattleState('setup');
    setIsAutoPlay(false);
  };

  const playerAttack = () => {
    const action: BattleAction = {
      id: Date.now().toString(),
      type: 'attack',
      target: 'enemy'
    };
    executeTurn(action);
  };

  const playerSkill = (skillId: string) => {
    const action: BattleAction = {
      id: Date.now().toString(),
      type: 'skill',
      skillId,
      target: 'enemy'
    };
    executeTurn(action);
  };

  const playerDefend = () => {
    const action: BattleAction = {
      id: Date.now().toString(),
      type: 'defend',
      target: 'self'
    };
    executeTurn(action);
  };

  if (!currentBeast) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 p-6">
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-4">请先选择一只神兽</div>
          <button
            onClick={() => setCurrentView('manage')}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors duration-200"
          >
            返回管理
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 p-6">
      {/* 返回按钮 */}
      <div className="mb-6">
        <button
          onClick={() => setCurrentView('manage')}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4 text-white" />
          <span className="text-white">返回管理</span>
        </button>
      </div>

      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400 mb-2">
          神兽战斗
        </h1>
        <p className="text-gray-400">与其他神兽进行激烈的战斗</p>
      </div>

      {battleState === 'setup' && (
        <div className="space-y-6">
          {/* 当前神兽信息 */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-4">出战神兽</h2>
            <div className="flex items-center space-x-6">
              <div className={`w-20 h-20 rounded-full bg-gradient-to-r ${getElementColor(currentBeast.element)} flex items-center justify-center`}>
                <span className="text-white text-3xl font-bold">{currentBeast.name.charAt(0)}</span>
              </div>
              
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white">{currentBeast.name}</h3>
                <p className="text-gray-400 mb-2">{currentBeast.type} · 等级 {currentBeast.level}</p>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Sword className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-gray-300">攻击: {currentBeast.attributes.attack}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-gray-300">防御: {currentBeast.attributes.defense}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-gray-300">生命: {currentBeast.attributes.health}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Wind className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-gray-300">速度: {currentBeast.attributes.speed}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-gray-300">智力: {currentBeast.attributes.intelligence}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-pink-400" />
                    <span className="text-sm text-gray-300">幸运: {currentBeast.attributes.luck}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="bg-slate-700 rounded-lg p-4">
                  <h4 className="text-white font-bold mb-2">战斗记录</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">胜利:</span>
                      <span className="text-green-400">{currentBeast.battleStats.wins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">失败:</span>
                      <span className="text-red-400">{currentBeast.battleStats.losses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">胜率:</span>
                      <span className="text-blue-400">
                        {currentBeast.battleStats.totalBattles > 0 
                          ? Math.round((currentBeast.battleStats.wins / currentBeast.battleStats.totalBattles) * 100)
                          : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 战斗模式选择 */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">战斗模式</h2>
            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'pve', name: 'PVE对战', desc: '与野生神兽战斗', icon: Bot, color: 'from-green-500 to-blue-500' },
                { id: 'pvp', name: 'PVP对战', desc: '与其他玩家战斗', icon: Users, color: 'from-purple-500 to-pink-500' },
                { id: 'arena', name: '竞技场', desc: '排位赛战斗', icon: Trophy, color: 'from-yellow-500 to-red-500' }
              ].map(mode => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setBattleMode(mode.id as any)}
                    className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                      battleMode === mode.id
                        ? 'border-blue-500 bg-blue-500/20'
                        : 'border-slate-600 bg-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <div className={`w-12 h-12 mx-auto rounded-full bg-gradient-to-r ${mode.color} flex items-center justify-center mb-3`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-bold mb-1">{mode.name}</h3>
                    <p className="text-gray-400 text-sm">{mode.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 敌方神兽选择 */}
          {battleMode === 'pve' && (
            <div className="bg-slate-800 rounded-xl p-6">
              <h2 className="text-2xl font-bold text-white mb-4">选择对手</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {enemyBeasts.map(enemy => {
                  const ElementIcon = getElementIcon(enemy.element);
                  const difficulty = enemy.level > currentBeast.level ? 'hard' : 
                                   enemy.level < currentBeast.level ? 'easy' : 'normal';
                  const difficultyColor = difficulty === 'hard' ? 'text-red-400' :
                                         difficulty === 'easy' ? 'text-green-400' : 'text-yellow-400';
                  
                  return (
                    <div key={enemy.id} className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl p-4 border border-slate-600 hover:border-red-500 transition-all duration-300">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${getElementColor(enemy.element)} flex items-center justify-center`}>
                          <ElementIcon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-bold">{enemy.name}</h3>
                          <p className="text-gray-400 text-sm">等级 {enemy.level}</p>
                        </div>
                        <div className={`ml-auto px-2 py-1 rounded text-xs font-bold ${difficultyColor}`}>
                          {difficulty === 'hard' ? '困难' : difficulty === 'easy' ? '简单' : '普通'}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                        <div className="flex items-center space-x-1">
                          <Sword className="w-3 h-3 text-red-400" />
                          <span className="text-gray-300">{enemy.attributes.attack}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Shield className="w-3 h-3 text-blue-400" />
                          <span className="text-gray-300">{enemy.attributes.defense}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className="w-3 h-3 text-green-400" />
                          <span className="text-gray-300">{enemy.attributes.health}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Wind className="w-3 h-3 text-yellow-400" />
                          <span className="text-gray-300">{enemy.attributes.speed}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => startBattle(enemy)}
                        className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white font-medium transition-colors duration-200"
                      >
                        开始战斗
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 其他模式提示 */}
          {battleMode !== 'pve' && (
            <div className="bg-slate-800 rounded-xl p-6 text-center">
              <div className="text-gray-400 text-lg mb-4">{battleMode === 'pvp' ? 'PVP对战' : '竞技场'}功能</div>
              <p className="text-gray-500 mb-4">此功能正在开发中，敬请期待...</p>
            </div>
          )}
        </div>
      )}

      {battleState === 'fighting' && currentBattle && (
        <div className="space-y-6">
          {/* 战斗界面 */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 border border-red-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">战斗进行中</h2>
              <div className="flex items-center space-x-4">
                <div className="text-white">回合: {currentBattle.round}</div>
                <div className={`px-3 py-1 rounded-lg ${
                  currentBattle.turn === 'player' ? 'bg-blue-600' : 'bg-red-600'
                }`}>
                  <span className="text-white font-bold">
                    {currentBattle.turn === 'player' ? '你的回合' : '敌方回合'}
                  </span>
                </div>
              </div>
            </div>
            
            {/* 战斗双方 */}
            <div className="grid grid-cols-2 gap-8 mb-6">
              {/* 玩家神兽 */}
              <div className="text-center">
                <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-r ${getElementColor(currentBattle.playerBeast.element)} flex items-center justify-center mb-4`}>
                  <span className="text-white text-4xl font-bold">{currentBattle.playerBeast.name.charAt(0)}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{currentBattle.playerBeast.name}</h3>
                <div className="bg-slate-700 rounded-lg p-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">生命值</span>
                    <span className="text-white">{currentBattle.playerHP}/{currentBattle.playerBeast.attributes.health}</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(currentBattle.playerHP / currentBattle.playerBeast.attributes.health) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
              
              {/* 敌方神兽 */}
              <div className="text-center">
                <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-r ${getElementColor(currentBattle.enemyBeast.element)} flex items-center justify-center mb-4`}>
                  <span className="text-white text-4xl font-bold">{currentBattle.enemyBeast.name.charAt(0)}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{currentBattle.enemyBeast.name}</h3>
                <div className="bg-slate-700 rounded-lg p-3">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">生命值</span>
                    <span className="text-white">{currentBattle.enemyHP}/{currentBattle.enemyBeast.attributes.health}</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-red-500 to-orange-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(currentBattle.enemyHP / currentBattle.enemyBeast.attributes.health) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* 玩家操作按钮 */}
            {currentBattle.turn === 'player' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={playerAttack}
                  className="flex items-center justify-center space-x-2 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white font-medium transition-colors duration-200"
                >
                  <Sword className="w-4 h-4" />
                  <span>攻击</span>
                </button>
                
                {currentBeast.skills.slice(0, 2).map(skill => (
                  <button
                    key={skill.id}
                    onClick={() => playerSkill(skill.id)}
                    className="flex items-center justify-center space-x-2 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-medium transition-colors duration-200"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{skill.name}</span>
                  </button>
                ))}
                
                <button
                  onClick={playerDefend}
                  className="flex items-center justify-center space-x-2 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors duration-200"
                >
                  <Shield className="w-4 h-4" />
                  <span>防御</span>
                </button>
              </div>
            )}
            
            {/* 自动战斗控制 */}
            <div className="flex items-center justify-center space-x-4 mt-4">
              <button
                onClick={() => setIsAutoPlay(!isAutoPlay)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                  isAutoPlay ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'
                }`}
              >
                {isAutoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span className="text-white">{isAutoPlay ? '暂停自动' : '自动战斗'}</span>
              </button>
              
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">速度:</span>
                {[0.5, 1, 2, 4].map(speed => (
                  <button
                    key={speed}
                    onClick={() => setBattleSpeed(speed)}
                    className={`px-3 py-1 rounded transition-colors duration-200 ${
                      battleSpeed === speed ? 'bg-blue-600 text-white' : 'bg-slate-600 text-gray-300 hover:bg-slate-500'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
              
              <button
                onClick={resetBattle}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white transition-colors duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重置</span>
              </button>
            </div>
          </div>
          
          {/* 战斗日志 */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">战斗日志</h3>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {battleLogs.slice(-10).map(log => (
                <div key={log.id} className="flex items-center justify-between py-2 px-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-white font-medium">{log.attacker}</span>
                    <span className="text-gray-400">{log.result}</span>
                    <span className="text-white">{log.target}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {log.damage && log.damage > 0 && (
                      <span className="text-red-400">-{log.damage}</span>
                    )}
                    {log.healing && log.healing > 0 && (
                      <span className="text-green-400">+{log.healing}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {battleState === 'result' && battleResult && (
        <div className="space-y-6">
          {/* 战斗结果 */}
          <div className={`bg-gradient-to-r rounded-xl p-8 border-2 ${
            battleResult.winner === 'player' 
              ? 'from-green-800 to-blue-800 border-green-500' 
              : 'from-red-800 to-gray-800 border-red-500'
          }`}>
            <div className="text-center mb-6">
              {battleResult.winner === 'player' ? (
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
              ) : (
                <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
              )}
              
              <h2 className="text-3xl font-bold text-white mb-2">
                {battleResult.winner === 'player' ? '胜利！' : '失败！'}
              </h2>
              <p className="text-gray-300">
                战斗持续了 {battleResult.duration} 回合
              </p>
            </div>
            
            {/* 奖励信息 */}
            {battleResult.winner === 'player' && (
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-green-700/50 rounded-lg p-4 text-center">
                  <Sparkles className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-white mb-1">+{battleResult.experience}</div>
                  <div className="text-green-200">经验值</div>
                </div>
                
                <div className="bg-yellow-700/50 rounded-lg p-4 text-center">
                  <Coins className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-white mb-1">+{battleResult.coins}</div>
                  <div className="text-yellow-200">金币</div>
                </div>
              </div>
            )}
            
            {/* 神兽状态 */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-slate-700/50 rounded-lg p-4">
                <h4 className="text-white font-bold mb-3">{battleResult.playerBeast.name}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">等级:</span>
                    <span className="text-white">{battleResult.playerBeast.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">经验:</span>
                    <span className="text-white">{battleResult.playerBeast.experience}/{battleResult.playerBeast.level * 100}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">胜场:</span>
                    <span className="text-green-400">{battleResult.playerBeast.battleStats.wins}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">败场:</span>
                    <span className="text-red-400">{battleResult.playerBeast.battleStats.losses}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-700/50 rounded-lg p-4">
                <h4 className="text-white font-bold mb-3">{battleResult.enemyBeast.name}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">等级:</span>
                    <span className="text-white">{battleResult.enemyBeast.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">类型:</span>
                    <span className="text-white">{battleResult.enemyBeast.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">元素:</span>
                    <span className="text-white">{battleResult.enemyBeast.element}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 操作按钮 */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={resetBattle}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors duration-200"
              >
                再次战斗
              </button>
              
              <button
                onClick={() => setCurrentView('manage')}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-medium transition-colors duration-200"
              >
                返回管理
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BeastBattleInterface;