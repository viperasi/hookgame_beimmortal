#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Mutex;
use rusqlite::{Connection, Result};
use serde::{Deserialize, Serialize};
use tauri::State;
use std::path::PathBuf;
use std::fs;
use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use base64::{encode, decode};
use std::error::Error;

// 数据库连接状态
struct DatabaseState(Mutex<Option<Connection>>);

// 数据库配置
#[derive(Deserialize)]
struct DatabaseConfig {
    path: String,
    key: String,
}

// 错误处理
#[derive(Debug, Serialize)]
struct DatabaseError {
    message: String,
}

// 初始化数据库
#[tauri::command]
async fn init_database(
    config: DatabaseConfig,
    state: State<'_, DatabaseState>,
) -> Result<(), String> {
    let db_path = PathBuf::from(&config.path);
    
    // 确保数据库目录存在
    if let Some(parent) = db_path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }

    // 创建数据库连接
    let conn = Connection::open(&db_path).map_err(|e| e.to_string())?;
    
    // 创建表
    conn.execute(
        "CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            type TEXT NOT NULL,
            rarity TEXT NOT NULL,
            stackable BOOLEAN NOT NULL,
            max_stack INTEGER NOT NULL,
            price INTEGER NOT NULL,
            effects TEXT
        )",
        [],
    ).map_err(|e| e.to_string())?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS equipment (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            type TEXT NOT NULL,
            rarity TEXT NOT NULL,
            level INTEGER NOT NULL,
            stats TEXT NOT NULL,
            requirements TEXT NOT NULL,
            price INTEGER NOT NULL
        )",
        [],
    ).map_err(|e| e.to_string())?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS enemies (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            level INTEGER NOT NULL,
            type TEXT NOT NULL,
            stats TEXT NOT NULL,
            drops TEXT NOT NULL,
            exp INTEGER NOT NULL,
            gold INTEGER NOT NULL
        )",
        [],
    ).map_err(|e| e.to_string())?;

    *state.0.lock().unwrap() = Some(conn);
    Ok(())
}

// 获取所有道具
#[tauri::command]
async fn get_all_items(state: State<'_, DatabaseState>) -> Result<Vec<serde_json::Value>, String> {
    let conn = state.0.lock().unwrap().as_ref().ok_or("Database not initialized")?;
    let mut stmt = conn.prepare("SELECT * FROM items").map_err(|e| e.to_string())?;
    let items = stmt.query_map([], |row| {
        Ok(serde_json::json!({
            "id": row.get::<_, i64>(0)?,
            "name": row.get::<_, String>(1)?,
            "description": row.get::<_, String>(2)?,
            "type": row.get::<_, String>(3)?,
            "rarity": row.get::<_, String>(4)?,
            "stackable": row.get::<_, bool>(5)?,
            "maxStack": row.get::<_, i64>(6)?,
            "price": row.get::<_, i64>(7)?,
            "effects": row.get::<_, Option<String>>(8)?
        }))
    }).map_err(|e| e.to_string())?;

    items.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

// 获取所有装备
#[tauri::command]
async fn get_all_equipment(state: State<'_, DatabaseState>) -> Result<Vec<serde_json::Value>, String> {
    let conn = state.0.lock().unwrap().as_ref().ok_or("Database not initialized")?;
    let mut stmt = conn.prepare("SELECT * FROM equipment").map_err(|e| e.to_string())?;
    let equipment = stmt.query_map([], |row| {
        Ok(serde_json::json!({
            "id": row.get::<_, i64>(0)?,
            "name": row.get::<_, String>(1)?,
            "description": row.get::<_, String>(2)?,
            "type": row.get::<_, String>(3)?,
            "rarity": row.get::<_, String>(4)?,
            "level": row.get::<_, i64>(5)?,
            "stats": serde_json::from_str(&row.get::<_, String>(6)?).unwrap_or(serde_json::json!({})),
            "requirements": serde_json::from_str(&row.get::<_, String>(7)?).unwrap_or(serde_json::json!({})),
            "price": row.get::<_, i64>(8)?
        }))
    }).map_err(|e| e.to_string())?;

    equipment.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

// 获取所有敌人
#[tauri::command]
async fn get_all_enemies(state: State<'_, DatabaseState>) -> Result<Vec<serde_json::Value>, String> {
    let conn = state.0.lock().unwrap().as_ref().ok_or("Database not initialized")?;
    let mut stmt = conn.prepare("SELECT * FROM enemies").map_err(|e| e.to_string())?;
    let enemies = stmt.query_map([], |row| {
        Ok(serde_json::json!({
            "id": row.get::<_, i64>(0)?,
            "name": row.get::<_, String>(1)?,
            "description": row.get::<_, String>(2)?,
            "level": row.get::<_, i64>(3)?,
            "type": row.get::<_, String>(4)?,
            "stats": serde_json::from_str(&row.get::<_, String>(5)?).unwrap_or(serde_json::json!({})),
            "drops": serde_json::from_str(&row.get::<_, String>(6)?).unwrap_or(serde_json::json!([])),
            "exp": row.get::<_, i64>(7)?,
            "gold": row.get::<_, i64>(8)?
        }))
    }).map_err(|e| e.to_string())?;

    enemies.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

// 添加新道具
#[tauri::command]
async fn add_item(
    item: serde_json::Value,
    state: State<'_, DatabaseState>,
) -> Result<serde_json::Value, String> {
    let conn = state.0.lock().unwrap().as_ref().ok_or("Database not initialized")?;
    
    let name = item["name"].as_str().ok_or("Name is required")?;
    let description = item["description"].as_str().unwrap_or("");
    let item_type = item["type"].as_str().ok_or("Type is required")?;
    let rarity = item["rarity"].as_str().ok_or("Rarity is required")?;
    let stackable = item["stackable"].as_bool().ok_or("Stackable is required")?;
    let max_stack = item["maxStack"].as_i64().ok_or("Max stack is required")?;
    let price = item["price"].as_i64().ok_or("Price is required")?;
    let effects = item["effects"].as_str();

    conn.execute(
        "INSERT INTO items (name, description, type, rarity, stackable, max_stack, price, effects)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        rusqlite::params![name, description, item_type, rarity, stackable, max_stack, price, effects],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    Ok(serde_json::json!({
        "id": id,
        "name": name,
        "description": description,
        "type": item_type,
        "rarity": rarity,
        "stackable": stackable,
        "maxStack": max_stack,
        "price": price,
        "effects": effects
    }))
}

// 主函数
fn main() {
    tauri::Builder::default()
        .manage(DatabaseState(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![
            init_database,
            get_all_items,
            get_all_equipment,
            get_all_enemies,
            add_item,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
} 