// Tauri environment detection and wrapper utilities

/**
 * Check if the app is running in Tauri environment
 */
export const isTauri = (): boolean => {
  return typeof window !== 'undefined' && 
         window.__TAURI_IPC__ !== undefined && 
         typeof window.__TAURI_IPC__ === 'function';
};

/**
 * Safe Tauri invoke wrapper that provides fallbacks for web environment
 */
export const safeInvoke = async <T = any>(command: string, args?: any): Promise<T> => {
  if (isTauri()) {
    // Import Tauri invoke dynamically only when in Tauri environment
    const { invoke } = await import('@tauri-apps/api/tauri');
    return invoke<T>(command, args);
  } else {
    // Provide mock/fallback behavior for web environment
    console.warn(`Tauri command '${command}' called in web environment. Providing fallback.`);
    
    // Mock responses for different commands
    switch (command) {
      case 'init_database':
        return Promise.resolve() as T;
      
      case 'get_all_items':
        return Promise.resolve([]) as T;
      
      case 'get_all_equipment':
        return Promise.resolve([]) as T;
      
      case 'get_all_enemies':
        return Promise.resolve([]) as T;
      
      case 'get_item_by_id':
      case 'get_equipment_by_id':
      case 'get_enemy_by_id':
        return Promise.resolve(null) as T;
      
      case 'add_item':
      case 'add_equipment':
      case 'add_enemy':
        // Return the input with a mock ID
        return Promise.resolve({ ...args, id: Math.floor(Math.random() * 1000) }) as T;
      
      case 'update_item':
      case 'update_equipment':
      case 'update_enemy':
        // Return the updated object
        return Promise.resolve({ ...args.item || args.equipment || args.enemy, id: args.id }) as T;
      
      case 'delete_item':
      case 'delete_equipment':
      case 'delete_enemy':
        return Promise.resolve() as T;
      
      default:
        console.warn(`Unknown Tauri command: ${command}`);
        return Promise.resolve(null) as T;
    }
  }
};

/**
 * Check if Tauri APIs are available
 */
export const checkTauriAvailability = (): { available: boolean; message: string } => {
  if (isTauri()) {
    return {
      available: true,
      message: 'Tauri APIs are available'
    };
  } else {
    return {
      available: false,
      message: 'Running in web browser - using fallback implementations'
    };
  }
};