import type { Item, Equipment, Enemy, DatabaseResult } from './types';

class WebStorageService {
    private static instance: WebStorageService;
    private readonly STORAGE_KEYS = {
        ITEMS: 'beimmortal_items',
        EQUIPMENT: 'beimmortal_equipment',
        ENEMIES: 'beimmortal_enemies',
        COUNTERS: 'beimmortal_counters'
    };

    private constructor() {}

    public static getInstance(): WebStorageService {
        if (!WebStorageService.instance) {
            WebStorageService.instance = new WebStorageService();
        }
        return WebStorageService.instance;
    }

    public async init(): Promise<DatabaseResult<void>> {
        try {
            // 初始化计数器
            if (!localStorage.getItem(this.STORAGE_KEYS.COUNTERS)) {
                const counters = { items: 0, equipment: 0, enemies: 0 };
                localStorage.setItem(this.STORAGE_KEYS.COUNTERS, JSON.stringify(counters));
            }

            // 初始化空数组（如果不存在）
            if (!localStorage.getItem(this.STORAGE_KEYS.ITEMS)) {
                localStorage.setItem(this.STORAGE_KEYS.ITEMS, JSON.stringify([]));
            }
            if (!localStorage.getItem(this.STORAGE_KEYS.EQUIPMENT)) {
                localStorage.setItem(this.STORAGE_KEYS.EQUIPMENT, JSON.stringify([]));
            }
            if (!localStorage.getItem(this.STORAGE_KEYS.ENEMIES)) {
                localStorage.setItem(this.STORAGE_KEYS.ENEMIES, JSON.stringify([]));
            }

            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    private getNextId(type: 'items' | 'equipment' | 'enemies'): number {
        const counters = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.COUNTERS) || '{}');
        counters[type] = (counters[type] || 0) + 1;
        localStorage.setItem(this.STORAGE_KEYS.COUNTERS, JSON.stringify(counters));
        return counters[type];
    }

    // Items methods
    public async getAllItems(): Promise<DatabaseResult<Item[]>> {
        try {
            const items = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ITEMS) || '[]');
            return { success: true, data: items };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async getItemById(id: number): Promise<DatabaseResult<Item>> {
        try {
            const items = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ITEMS) || '[]');
            const item = items.find((item: Item) => item.id === id);
            if (!item) {
                return { success: false, error: 'Item not found' };
            }
            return { success: true, data: item };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async addItem(item: Omit<Item, 'id'>): Promise<DatabaseResult<Item>> {
        try {
            const items = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ITEMS) || '[]');
            const newItem = { ...item, id: this.getNextId('items') };
            items.push(newItem);
            localStorage.setItem(this.STORAGE_KEYS.ITEMS, JSON.stringify(items));
            return { success: true, data: newItem };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async updateItem(id: number, item: Partial<Item>): Promise<DatabaseResult<Item>> {
        try {
            const items = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ITEMS) || '[]');
            const index = items.findIndex((i: Item) => i.id === id);
            if (index === -1) {
                return { success: false, error: 'Item not found' };
            }
            items[index] = { ...items[index], ...item };
            localStorage.setItem(this.STORAGE_KEYS.ITEMS, JSON.stringify(items));
            return { success: true, data: items[index] };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async deleteItem(id: number): Promise<DatabaseResult<void>> {
        try {
            const items = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ITEMS) || '[]');
            const filteredItems = items.filter((item: Item) => item.id !== id);
            localStorage.setItem(this.STORAGE_KEYS.ITEMS, JSON.stringify(filteredItems));
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // Equipment methods
    public async getAllEquipment(): Promise<DatabaseResult<Equipment[]>> {
        try {
            const equipment = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.EQUIPMENT) || '[]');
            return { success: true, data: equipment };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async getEquipmentById(id: number): Promise<DatabaseResult<Equipment>> {
        try {
            const equipment = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.EQUIPMENT) || '[]');
            const item = equipment.find((eq: Equipment) => eq.id === id);
            if (!item) {
                return { success: false, error: 'Equipment not found' };
            }
            return { success: true, data: item };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async addEquipment(equipment: Omit<Equipment, 'id'>): Promise<DatabaseResult<Equipment>> {
        try {
            const equipmentList = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.EQUIPMENT) || '[]');
            const newEquipment = { ...equipment, id: this.getNextId('equipment') };
            equipmentList.push(newEquipment);
            localStorage.setItem(this.STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipmentList));
            return { success: true, data: newEquipment };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async updateEquipment(id: number, equipment: Partial<Equipment>): Promise<DatabaseResult<Equipment>> {
        try {
            const equipmentList = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.EQUIPMENT) || '[]');
            const index = equipmentList.findIndex((eq: Equipment) => eq.id === id);
            if (index === -1) {
                return { success: false, error: 'Equipment not found' };
            }
            equipmentList[index] = { ...equipmentList[index], ...equipment };
            localStorage.setItem(this.STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipmentList));
            return { success: true, data: equipmentList[index] };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async deleteEquipment(id: number): Promise<DatabaseResult<void>> {
        try {
            const equipmentList = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.EQUIPMENT) || '[]');
            const filteredEquipment = equipmentList.filter((eq: Equipment) => eq.id !== id);
            localStorage.setItem(this.STORAGE_KEYS.EQUIPMENT, JSON.stringify(filteredEquipment));
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    // Enemies methods
    public async getAllEnemies(): Promise<DatabaseResult<Enemy[]>> {
        try {
            const enemies = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ENEMIES) || '[]');
            return { success: true, data: enemies };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async getEnemyById(id: number): Promise<DatabaseResult<Enemy>> {
        try {
            const enemies = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ENEMIES) || '[]');
            const enemy = enemies.find((enemy: Enemy) => enemy.id === id);
            if (!enemy) {
                return { success: false, error: 'Enemy not found' };
            }
            return { success: true, data: enemy };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async addEnemy(enemy: Omit<Enemy, 'id'>): Promise<DatabaseResult<Enemy>> {
        try {
            const enemies = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ENEMIES) || '[]');
            const newEnemy = { ...enemy, id: this.getNextId('enemies') };
            enemies.push(newEnemy);
            localStorage.setItem(this.STORAGE_KEYS.ENEMIES, JSON.stringify(enemies));
            return { success: true, data: newEnemy };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async updateEnemy(id: number, enemy: Partial<Enemy>): Promise<DatabaseResult<Enemy>> {
        try {
            const enemies = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ENEMIES) || '[]');
            const index = enemies.findIndex((e: Enemy) => e.id === id);
            if (index === -1) {
                return { success: false, error: 'Enemy not found' };
            }
            enemies[index] = { ...enemies[index], ...enemy };
            localStorage.setItem(this.STORAGE_KEYS.ENEMIES, JSON.stringify(enemies));
            return { success: true, data: enemies[index] };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }

    public async deleteEnemy(id: number): Promise<DatabaseResult<void>> {
        try {
            const enemies = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.ENEMIES) || '[]');
            const filteredEnemies = enemies.filter((enemy: Enemy) => enemy.id !== id);
            localStorage.setItem(this.STORAGE_KEYS.ENEMIES, JSON.stringify(filteredEnemies));
            return { success: true };
        } catch (error) {
            return { success: false, error: String(error) };
        }
    }
}

export const webStorageService = WebStorageService.getInstance();