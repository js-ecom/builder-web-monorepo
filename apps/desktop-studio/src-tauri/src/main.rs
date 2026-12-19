#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::path::PathBuf;

#[tauri::command]
fn export_storefront_bundle(
    output_dir: String,
    slug: String,
    html_content: String,
    ast_json: String,
) -> Result<String, String> {
    let dir = PathBuf::from(&output_dir).join(&slug);
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create export folder: {e}"))?;

    let html_path = dir.join("index.html");
    let ast_path = dir.join("storefront.ast.json");

    fs::write(&html_path, html_content)
        .map_err(|e| format!("Failed to write index.html: {e}"))?;
    fs::write(&ast_path, ast_json)
        .map_err(|e| format!("Failed to write storefront.ast.json: {e}"))?;

    Ok(dir.to_string_lossy().to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![export_storefront_bundle])
        .run(tauri::generate_context!())
        .expect("error while running JS AI Website Builder");
}
