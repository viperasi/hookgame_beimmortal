import { webStorageService } from './webStorage';
import type { Item, Equipment, Enemy, DatabaseResult } from './types';

export class DatabaseService {
    private static instance: DatabaseService;

    constructor() {
        // Web环境直接使用localStorage，不需要配置
    }

    public static getInstance(): DatabaseService {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }

    public async init(): Promise<DatabaseResult<void>> {
        return await webStorageService.init();
    }

    public async getAllItems(): Promise<DatabaseResult<Item[]>> {
        return await webStorageService.getAllItems();
    }

    public async getAllEquipment(): Promise<DatabaseResult<Equipment[]>> {
        return await webStorageService.getAllEquipment();
    }

    public async getAllEnemies(): Promise<DatabaseResult<Enemy[]>> {
        return await webStorageService.getAllEnemies();
    }

    public async addItem(item: Omit<Item, 'id'>): Promise<DatabaseResult<Item>> {
        return await webStorageService.addItem(item);
    }

    // 根据ID获取道具
    public async getItemById(id: number): Promise<DatabaseResult<Item>> {
        return await webStorageService.getItemById(id);
    }

    // 根据ID获取装备
    public async getEquipmentById(id: number): Promise<DatabaseResult<Equipment>> {
        return await webStorageService.getEquipmentById(id);
    }

    // 根据ID获取敌人
    public async getEnemyById(id: number): Promise<DatabaseResult<Enemy>> {
        return await webStorageService.getEnemyById(id);
    }

    // 添加新装备
    public async addEquipment(equipment: Omit<Equipment, 'id'>): Promise<DatabaseResult<Equipment>> {
        return await webStorageService.addEquipment(equipment);
    }

    // 添加新敌人
    public async addEnemy(enemy: Omit<Enemy, 'id'>): Promise<DatabaseResult<Enemy>> {
        return await webStorageService.addEnemy(enemy);
    }

    // 更新道具
    public async updateItem(id: number, item: Partial<Item>): Promise<DatabaseResult<Item>> {
        return await webStorageService.updateItem(id, item);
    }

    // 更新装备
    public async updateEquipment(id: number, equipment: Partial<Equipment>): Promise<DatabaseResult<Equipment>> {
        return await webStorageService.updateEquipment(id, equipment);
    }

    // 更新敌人
    public async updateEnemy(id: number, enemy: Partial<Enemy>): Promise<DatabaseResult<Enemy>> {
        return await webStorageService.updateEnemy(id, enemy);
    }

    // 删除道具
    public async deleteItem(id: number): Promise<DatabaseResult<void>> {
        return await webStorageService.deleteItem(id);
    }

    // 删除装备
    public async deleteEquipment(id: number): Promise<DatabaseResult<void>> {
        return await webStorageService.deleteEquipment(id);
    }

    // 删除敌人
    public async deleteEnemy(id: number): Promise<DatabaseResult<void>> {
        return await webStorageService.deleteEnemy(id);
    }
}

export const databaseService = DatabaseService.getInstance();