// Tauri environment detection and wrapper utilities

/**
 * Check if the app is running in Tauri environment
 * Always returns false since we're now a pure web app
 */
export const isTauri = (): boolean => {
  return false;
};

/**
 * Safe invoke wrapper - now always uses web fallback since we removed Tauri
 */
export const safeInvoke = async <T = unknown>(command: string, args?: Record<string, unknown>): Promise<T> => {
  // Always use web fallback behavior since this is now a pure web app
  console.log(`Web command '${command}' called with args:`, args);
  
  // Mock responses for different commands - these are no longer needed
  // since we now use webStorageService directly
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
      console.warn(`Unknown command: ${command}`);
      return Promise.resolve(null) as T;
  }
};

/**
 * Check if Tauri APIs are available
 * Always returns false since this is now a pure web app
 */
export const checkTauriAvailability = (): { available: boolean; message: string } => {
  return {
    available: false,
    message: 'Pure web application - using localStorage for data persistence'
  };
};