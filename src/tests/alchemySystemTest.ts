// 炼丹系统功能测试
import { useAlchemyStore } from '../store/alchemyStore'
import { useGameStore } from '../store/gameStore'
import { useFireStore } from '../store/fireStore'

// 测试炼丹系统基本功能
export const testAlchemySystem = () => {
  console.log('=== 炼丹系统功能测试 ===')
  
  const alchemyStore = useAlchemyStore.getState()
  const gameStore = useGameStore.getState()
  const fireStore = useFireStore.getState()
  
  // 1. 测试初始化
  console.log('1. 测试系统初始化...')
  alchemyStore.initializeAlchemy()
  console.log('✓ 炼丹系统初始化完成')
  
  // 2. 测试配方学习
  console.log('2. 测试配方学习...')
  const knownRecipes = alchemyStore.getKnownRecipes()
  console.log(`✓ 已知配方数量: ${knownRecipes.length}`)
  
  // 3. 测试材料检查
  console.log('3. 测试材料检查...')
  if (knownRecipes.length > 0) {
    const firstRecipe = knownRecipes[0]
    const canCraft = alchemyStore.checkMaterialsForRecipe(firstRecipe.id)
    console.log(`✓ 配方 ${firstRecipe.id} 材料充足: ${canCraft}`)
  }
  
  // 4. 测试仓库集成
  console.log('4. 测试仓库集成...')
  const warehouseItems = gameStore.warehouse.items.filter(item => 
    item.inventoryItem?.type === 'alchemy_material'
  )
  console.log(`✓ 仓库中炼丹材料数量: ${warehouseItems.length}`)
  
  // 5. 测试火焰系统集成
  console.log('5. 测试火焰系统集成...')
  const alchemyBonus = fireStore.getAlchemyBonus()
  console.log(`✓ 火焰炼丹加成: ${alchemyBonus}`)
  
  // 6. 测试自动炼丹功能
  console.log('6. 测试自动炼丹功能...')
  const autoMode = alchemyStore.autoMode
  console.log(`✓ 自动炼丹模式: ${autoMode ? '开启' : '关闭'}`)
  
  // 7. 测试炼丹师等级
  console.log('7. 测试炼丹师等级...')
  const alchemistLevel = alchemyStore.getAlchemistLevel()
  console.log(`✓ 炼丹师等级: ${alchemistLevel.level}, 经验: ${alchemistLevel.experience}/${alchemistLevel.maxExperience}`)
  
  // 8. 测试丹炉信息
  console.log('8. 测试丹炉信息...')
  const furnaceInfo = alchemyStore.getFurnaceInfo()
  console.log(`✓ 丹炉: ${furnaceInfo.name} (等级 ${furnaceInfo.level})`)
  
  console.log('=== 炼丹系统测试完成 ===')
  
  return {
    initialized: true,
    knownRecipesCount: knownRecipes.length,
    warehouseMaterialsCount: warehouseItems.length,
    alchemyBonus,
    autoMode,
    alchemistLevel: alchemistLevel.level,
    furnaceLevel: furnaceInfo.level
  }
}

// 测试炼制流程
export const testCraftingProcess = async () => {
  console.log('=== 炼制流程测试 ===')
  
  const alchemyStore = useAlchemyStore.getState()
  const knownRecipes = alchemyStore.getKnownRecipes()
  
  if (knownRecipes.length === 0) {
    console.log('❌ 没有可用的配方')
    return false
  }
  
  const firstRecipe = knownRecipes[0]
  console.log(`测试配方: ${firstRecipe.id}`)
  
  // 1. 选择配方
  alchemyStore.selectRecipe(firstRecipe.id)
  console.log('✓ 配方已选择')
  
  // 2. 检查材料
  const canCraft = alchemyStore.checkMaterialsForRecipe(firstRecipe.id)
  console.log(`✓ 材料检查: ${canCraft ? '充足' : '不足'}`)
  
  // 3. 计算成功率和时间
  try {
    const successRate = await alchemyStore.calculateSuccessRate(firstRecipe.id)
    const craftTime = await alchemyStore.calculateCraftTime(firstRecipe.id)
    console.log(`✓ 成功率: ${Math.round(successRate * 100)}%`)
    console.log(`✓ 炼制时间: ${craftTime}秒`)
  } catch (error) {
    console.log('❌ 计算失败:', error)
  }
  
  // 4. 如果材料充足，尝试开始炼制
  if (canCraft) {
    try {
      const started = await alchemyStore.startCrafting(firstRecipe.id)
      console.log(`✓ 炼制开始: ${started ? '成功' : '失败'}`)
      
      // 检查炼制状态
      const progress = alchemyStore.currentProgress
      if (progress) {
        console.log(`✓ 炼制状态: ${progress.status}, 进度: ${Math.round(progress.progress * 100)}%`)
      }
    } catch (error) {
      console.log('❌ 开始炼制失败:', error)
    }
  }
  
  console.log('=== 炼制流程测试完成 ===')
  return true
}

// 在浏览器控制台中运行测试
if (typeof window !== 'undefined') {
  (window as Record<string, unknown>).testAlchemySystem = testAlchemySystem;
  (window as Record<string, unknown>).testCraftingProcess = testCraftingProcess;
  console.log('炼丹系统测试函数已加载到 window 对象');
  console.log('运行 testAlchemySystem() 测试基本功能');
  console.log('运行 testCraftingProcess() 测试炼制流程');
}