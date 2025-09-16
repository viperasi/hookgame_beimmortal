import { safeInvoke } from '../utils/tauri';
import type { Item, Equipment, Enemy, DatabaseConfig, DatabaseResult } from './types';

class DatabaseService {
    private static instance: DatabaseService;
    private config: DatabaseConfig;

    private constructor() {
        this.config = {
            path: 'game.db',
            key: 'your-secret-key-here' // 在实际应用中应该使用更安全的方式存储
        };
    }

    public static getInstance(): DatabaseService {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }

    public async init(): Promise<DatabaseResult<void>> {
        try {
            await safeInvoke('init_database', { config: this.config });
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async getAllItems(): Promise<DatabaseResult<Item[]>> {
        try {
            const items = await safeInvoke<Item[]>('get_all_items');
            return { success: true, data: items };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async getAllEquipment(): Promise<DatabaseResult<Equipment[]>> {
        try {
            const equipment = await safeInvoke<Equipment[]>('get_all_equipment');
            return { success: true, data: equipment };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async getAllEnemies(): Promise<DatabaseResult<Enemy[]>> {
        try {
            const enemies = await safeInvoke<Enemy[]>('get_all_enemies');
            return { success: true, data: enemies };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async addItem(item: Omit<Item, 'id'>): Promise<DatabaseResult<Item>> {
        try {
            const newItem = await safeInvoke<Item>('add_item', { item });
            return { success: true, data: newItem };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 根据ID获取道具
    public async getItemById(id: number): Promise<DatabaseResult<Item>> {
        try {
            const item = await safeInvoke<Item>('get_item_by_id', { id });
            return { success: true, data: item };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 根据ID获取装备
    public async getEquipmentById(id: number): Promise<DatabaseResult<Equipment>> {
        try {
            const equipment = await safeInvoke<Equipment>('get_equipment_by_id', { id });
            return { success: true, data: equipment };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 根据ID获取敌人
    public async getEnemyById(id: number): Promise<DatabaseResult<Enemy>> {
        try {
            const enemy = await safeInvoke<Enemy>('get_enemy_by_id', { id });
            return { success: true, data: enemy };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 添加新装备
    public async addEquipment(equipment: Omit<Equipment, 'id'>): Promise<DatabaseResult<Equipment>> {
        try {
            const newEquipment = await safeInvoke<Equipment>('add_equipment', { equipment });
            return { success: true, data: newEquipment };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 添加新敌人
    public async addEnemy(enemy: Omit<Enemy, 'id'>): Promise<DatabaseResult<Enemy>> {
        try {
            const newEnemy = await safeInvoke<Enemy>('add_enemy', { enemy });
            return { success: true, data: newEnemy };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 更新道具
    public async updateItem(id: number, item: Partial<Item>): Promise<DatabaseResult<Item>> {
        try {
            const updatedItem = await safeInvoke<Item>('update_item', { id, item });
            return { success: true, data: updatedItem };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 更新装备
    public async updateEquipment(id: number, equipment: Partial<Equipment>): Promise<DatabaseResult<Equipment>> {
        try {
            const updatedEquipment = await safeInvoke<Equipment>('update_equipment', { id, equipment });
            return { success: true, data: updatedEquipment };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 更新敌人
    public async updateEnemy(id: number, enemy: Partial<Enemy>): Promise<DatabaseResult<Enemy>> {
        try {
            const updatedEnemy = await safeInvoke<Enemy>('update_enemy', { id, enemy });
            return { success: true, data: updatedEnemy };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 删除道具
    public async deleteItem(id: number): Promise<DatabaseResult<void>> {
        try {
            await safeInvoke('delete_item', { id });
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 删除装备
    public async deleteEquipment(id: number): Promise<DatabaseResult<void>> {
        try {
            await safeInvoke('delete_equipment', { id });
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // 删除敌人
    public async deleteEnemy(id: number): Promise<DatabaseResult<void>> {
        try {
            await safeInvoke('delete_enemy', { id });
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }
}

export const databaseService = DatabaseService.getInstance();