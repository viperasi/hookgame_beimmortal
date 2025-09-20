import React, { useState, useEffect } from 'react';
import { useCookingStore, useInitializeCooking } from '../store/cookingStore';
import { Recipe, Ingredient, CookingTool, FoodItem } from '../types/cooking';
import { ChefHat, Flame, Clock, Star, Package, Utensils, TrendingUp, Award } from 'lucide-react';

const CookingInterface: React.FC = () => {
  useInitializeCooking();
  
  const {
    // 状态
    currentRecipe,
    selectedTool,
    isCooking,
    cookingProgress,
    heatLevel,
    cookingSession,
    
    // 数据
    recipes,
    ingredients,
    cookingTools,
    skills,
    ingredientInventory,
    foodInventory,
    cookingStats,
    
    // 方法
    selectRecipe,
    selectTool,
    startCooking,
    adjustHeat,
    completeCooking,
    cancelCooking,
    consumeFood,
    repairTool,
    canMakeRecipe,
    getOptimalTool,
    calculateSuccessRate,
    getIngredientQuantity,
    getFoodQuantity,
    getIngredientsFromWarehouse,
    storeCookingResult,
    getFishFromFishingInventory,
    getCropsFromPlantingInventory
  } = useCookingStore();
  
  const [activeTab, setActiveTab] = useState<'recipes' | 'ingredients' | 'tools' | 'foods' | 'skills'>('recipes');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  
  // 获取当前选中的菜谱详情
  const selectedRecipe = selectedRecipeId ? recipes.find(r => r.id === selectedRecipeId) : null;
  
  // 获取可用的菜谱
  const availableRecipes = recipes.filter(recipe => recipe.isUnlocked);
  
  // 获取可用的工具
  const availableTools = cookingTools.filter(tool => tool.durability > 0);
  
  // 热度等级标签
  const heatLabels = ['关火', '微火', '小火', '中火', '大火', '猛火'];
  const heatColors = ['text-gray-400', 'text-blue-400', 'text-green-400', 'text-yellow-400', 'text-orange-400', 'text-red-400'];
  
  // 品质颜色
  const getQualityColor = (quality: number) => {
    if (quality >= 90) return 'text-purple-400';
    if (quality >= 70) return 'text-blue-400';
    if (quality >= 50) return 'text-green-400';
    if (quality >= 30) return 'text-yellow-400';
    return 'text-gray-400';
  };
  
  // 新鲜度颜色
  const getFreshnessColor = (freshness: number) => {
    if (freshness >= 80) return 'text-green-400';
    if (freshness >= 60) return 'text-yellow-400';
    if (freshness >= 40) return 'text-orange-400';
    return 'text-red-400';
  };
  
  // 处理菜谱选择
  const handleRecipeSelect = (recipeId: string) => {
    setSelectedRecipeId(recipeId);
    selectRecipe(recipeId);
    
    // 自动选择最优工具
    const optimalTool = getOptimalTool(recipeId);
    if (optimalTool) {
      selectTool(optimalTool);
    }
  };
  
  // 处理开始烹饪
  const handleStartCooking = () => {
    if (currentRecipe && selectedTool && canMakeRecipe(currentRecipe)) {
      startCooking();
    }
  };

  const handleCook = (recipeId: string) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) {
      alert('菜谱不存在！');
      return;
    }

    // 检查食材是否足够
    for (const ingredient of recipe.ingredients) {
      const available = getIngredientQuantity(ingredient.id);
      if (available < ingredient.quantity) {
        const needed = ingredient.quantity - available;
        
        // 检查是否为鱼类食材，优先从钓鱼系统获取
        const fishTypes = ['carp', 'crucian_carp', 'trout', 'spiritual_carp', 'dragon_fish'];
        const cropTypes = ['lingcao', 'huichun_flower', 'juling_fruit', 'qiannian_ginseng'];
        
        if (fishTypes.includes(ingredient.id)) {
          const fishResult = getFishFromFishingInventory(ingredient.id, needed);
          if (fishResult.success) {
            alert(fishResult.message);
            continue;
          } else {
            // 钓鱼库存不足，尝试从仓库获取
            const warehouseResult = getIngredientsFromWarehouse([{ id: ingredient.id, quantity: needed }]);
            if (!warehouseResult.success) {
              alert(`食材不足: ${ingredient.id}，钓鱼库存: ${fishResult.available}条`);
              return;
            }
          }
        } else if (cropTypes.includes(ingredient.id)) {
          // 如果是种植作物，从种植系统获取
          const cropResult = getCropsFromPlantingInventory(ingredient.id, needed);
          if (!cropResult.success) {
            alert(`食材不足: ${ingredient.id}，需要${needed}个`);
            return;
          }
        } else {
          // 其他食材，直接从仓库获取
          const warehouseResult = getIngredientsFromWarehouse([{ id: ingredient.id, quantity: needed }]);
          if (!warehouseResult.success) {
            alert(`食材不足: ${ingredient.id}`);
            return;
          }
        }
      }
    }
    
    // 开始烹饪并在完成后自动存储结果
    startCooking(recipeId)
    
    // 监听烹饪完成事件
    const checkCookingComplete = setInterval(() => {
      if (!isCooking && cookingProgress >= 100) {
        const recipe = recipes.find(r => r.id === recipeId)
        if (recipe) {
          // 将烹饪结果存储到仓库
          storeCookingResult(recipe.id, 1)
          alert(`成功制作了 ${recipe.name}！已自动存储到仓库。`)
        }
        clearInterval(checkCookingComplete)
      }
    }, 100)
  }
  
  // 渲染菜谱卡片
  const renderRecipeCard = (recipe: Recipe) => {
    const canMake = canMakeRecipe(recipe.id);
    const isSelected = selectedRecipeId === recipe.id;
    
    return (
      <div
        key={recipe.id}
        className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
          isSelected
            ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20'
            : canMake
            ? 'border-gray-200 dark:border-gray-700 hover:border-amber-300 bg-white dark:bg-gray-800'
            : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 opacity-60'
        }`}
        onClick={() => canMake && handleRecipeSelect(recipe.id)}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="text-2xl">{recipe.icon}</div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white">{recipe.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{recipe.description}</p>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: recipe.difficulty }, (_, i) => (
              <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
            ))}
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">成功率:</span>
            <span className="font-medium">{recipe.successRate.base}%</span>
          </div>
          
          <div className="space-y-1">
            <span className="text-sm text-gray-600 dark:text-gray-400">所需食材:</span>
            <div className="flex flex-wrap gap-1">
              {recipe.ingredients.map(ingredient => {
                const ingredientData = ingredients.find(i => i.id === ingredient.id);
                const available = getIngredientQuantity(ingredient.id);
                const hasEnough = available >= ingredient.quantity;
                
                return (
                  <span
                    key={ingredient.id}
                    className={`px-2 py-1 rounded text-xs ${
                      hasEnough
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}
                  >
                    {ingredientData?.name} {ingredient.quantity}/{available}
                  </span>
                );
              })}
            </div>
          </div>
          
          <div className="space-y-1">
            <span className="text-sm text-gray-600 dark:text-gray-400">效果:</span>
            <div className="flex flex-wrap gap-1">
              {recipe.effects.map((effect, index) => (
                <span
                  key={index}
                  className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                >
                  {effect.type === 'health' && '生命'}
                  {effect.type === 'mana' && '法力'}
                  {effect.type === 'stamina' && '体力'}
                  {effect.type === 'experience' && '经验'}
                  +{effect.value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // 渲染食材库存
  const renderIngredientInventory = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ingredientInventory.map(inventory => {
          const ingredient = ingredients.find(i => i.id === inventory.ingredientId);
          if (!ingredient) return null;
          
          return (
            <div key={inventory.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="text-2xl">{ingredient.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{ingredient.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{ingredient.description}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">{inventory.quantity}</div>
                  <div className={`text-sm ${getFreshnessColor(inventory.averageFreshness)}`}>
                    新鲜度: {Math.round(inventory.averageFreshness)}%
                  </div>
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">类型:</span>
                  <span>{ingredient.type}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">营养值:</span>
                  <span>{ingredient.nutritionValue}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  
  // 渲染工具列表
  const renderToolsList = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cookingTools.map(tool => {
          const isSelected = selectedTool === tool.id;
          const canUse = tool.durability > 0;
          
          return (
            <div
              key={tool.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20'
                  : canUse
                  ? 'border-gray-200 dark:border-gray-700 hover:border-amber-300 bg-white dark:bg-gray-800'
                  : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 opacity-60'
              }`}
              onClick={() => canUse && selectTool(tool.id)}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="text-2xl">{tool.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{tool.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{tool.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">Lv.{tool.level}</div>
                  <div className="text-xs text-gray-500">效率: {tool.efficiency}</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">耐久度:</span>
                  <span className={tool.durability > 20 ? 'text-green-600' : 'text-red-600'}>
                    {tool.durability}/{tool.maxDurability}
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      tool.durability > 50 ? 'bg-green-500' :
                      tool.durability > 20 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${(tool.durability / tool.maxDurability) * 100}%` }}
                  />
                </div>
                
                {tool.durability <= 20 && (
                  <button
                    className="w-full mt-2 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      repairTool(tool.id);
                    }}
                  >
                    修理工具
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  
  // 渲染食物库存
  const renderFoodInventory = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {foodInventory.map(inventory => {
          const recipe = recipes.find(r => r.id === inventory.foodId.replace('food_', ''));
          
          return (
            <div key={inventory.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="text-2xl">{recipe?.icon || '🍽️'}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{recipe?.name || '未知食物'}</h3>
                  <div className={`text-sm ${getQualityColor(inventory.averageQuality)}`}>
                    品质: {Math.round(inventory.averageQuality)}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">{inventory.quantity}</div>
                  <button
                    className="mt-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-xs transition-colors"
                    onClick={() => consumeFood(inventory.foodId)}
                  >
                    食用
                  </button>
                </div>
              </div>
              
              <div className="text-xs text-gray-500">
                过期时间: {new Date(inventory.expiryDate).toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  
  // 渲染技能列表
  const renderSkillsList = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map(skill => {
          const progressPercent = (skill.experience / skill.maxExperience) * 100;
          
          return (
            <div key={skill.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="text-2xl">{skill.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{skill.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{skill.description}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">Lv.{skill.level}</div>
                  <div className="text-xs text-gray-500">
                    {skill.experience}/{skill.maxExperience}
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                
                <div className="space-y-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">技能效果:</span>
                  <div className="flex flex-wrap gap-1">
                    {skill.effects.map((effect, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 rounded text-xs bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400"
                      >
                        {effect.type} +{(effect.value * skill.level * 100).toFixed(1)}%
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  
  // 渲染烹饪控制面板
  const renderCookingPanel = () => {
    if (!selectedRecipe) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <ChefHat className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>请选择一个菜谱开始烹饪</p>
        </div>
      );
    }
    
    const canStart = currentRecipe && selectedTool && canMakeRecipe(currentRecipe) && !isCooking;
    const successRate = calculateSuccessRate();
    
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            <span className="text-2xl">{selectedRecipe.icon}</span>
            {selectedRecipe.name}
          </h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">预计成功率:</span>
              <div className="text-lg font-bold text-green-600">{successRate.toFixed(1)}%</div>
            </div>
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">难度等级:</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: selectedRecipe.difficulty }, (_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
          </div>
          
          {isCooking && cookingSession && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">烹饪进度:</span>
                <span className="font-medium">{Math.round(cookingProgress)}%</span>
              </div>
              
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="h-3 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-300"
                  style={{ width: `${cookingProgress}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">火候控制:</span>
                <div className="flex items-center gap-2">
                  {heatLabels.map((label, index) => (
                    <button
                      key={index}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        heatLevel === index
                          ? 'bg-amber-500 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                      onClick={() => adjustHeat(index)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Flame className={`w-5 h-5 ${heatColors[heatLevel]}`} />
                <span className={`text-sm ${heatColors[heatLevel]}`}>
                  当前火候: {heatLabels[heatLevel]}
                </span>
              </div>
              
              <button
                className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
                onClick={cancelCooking}
              >
                取消烹饪
              </button>
            </div>
          )}
          
          {!isCooking && (
            <button
              className={`w-full px-4 py-2 rounded transition-colors ${
                canStart
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
              onClick={handleStartCooking}
              disabled={!canStart}
            >
              {!currentRecipe ? '请选择菜谱' :
               !selectedTool ? '请选择工具' :
               !canMakeRecipe(currentRecipe) ? '食材不足' :
               '开始烹饪'}
            </button>
          )}
        </div>
        
        {selectedTool && (
          <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Utensils className="w-4 h-4" />
              当前工具
            </h4>
            <div className="flex items-center gap-3">
              <div className="text-xl">{cookingTools.find(t => t.id === selectedTool)?.icon}</div>
              <div className="flex-1">
                <div className="font-medium">{cookingTools.find(t => t.id === selectedTool)?.name}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  效率: {cookingTools.find(t => t.id === selectedTool)?.efficiency} | 
                  耐久: {cookingTools.find(t => t.id === selectedTool)?.durability}/{cookingTools.find(t => t.id === selectedTool)?.maxDurability}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 头部 */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <ChefHat className="w-8 h-8 text-amber-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">烹饪系统</h1>
          </div>
          
          {/* 统计信息 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-green-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">成功烹饪</div>
                  <div className="font-bold text-lg">{cookingStats.successfulCooks}</div>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">制作食物</div>
                  <div className="font-bold text-lg">{cookingStats.totalFoodsMade}</div>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-purple-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">最高品质</div>
                  <div className="font-bold text-lg">{cookingStats.highestQualityFood}%</div>
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-500" />
                <div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">解锁菜谱</div>
                  <div className="font-bold text-lg">{availableRecipes.length}</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* 标签页导航 */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'recipes', label: '菜谱', icon: ChefHat },
              { key: 'ingredients', label: '食材', icon: Package },
              { key: 'tools', label: '工具', icon: Utensils },
              { key: 'foods', label: '食物', icon: Star },
              { key: 'skills', label: '技能', icon: TrendingUp }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === key
                    ? 'bg-amber-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-amber-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => setActiveTab(key as any)}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 主内容区域 */}
          <div className="lg:col-span-2">
            {activeTab === 'recipes' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">可用菜谱</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableRecipes.map(renderRecipeCard)}
                </div>
              </div>
            )}
            
            {activeTab === 'ingredients' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">食材库存</h2>
                {renderIngredientInventory()}
              </div>
            )}
            
            {activeTab === 'tools' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">烹饪工具</h2>
                {renderToolsList()}
              </div>
            )}
            
            {activeTab === 'foods' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">食物库存</h2>
                {renderFoodInventory()}
              </div>
            )}
            
            {activeTab === 'skills' && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">烹饪技能</h2>
                {renderSkillsList()}
              </div>
            )}
          </div>
          
          {/* 烹饪控制面板 */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">烹饪控制台</h2>
              {renderCookingPanel()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookingInterface;