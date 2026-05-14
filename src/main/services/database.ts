import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { mkdirSync } from 'fs'

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export function initDatabase(): void {
  const dbPath = join(app.getPath('userData'), 'vidwall.db')
  db = new Database(dbPath)

  // Enable WAL mode for better concurrent access
  db.pragma('journal_mode = WAL')

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS wallpapers (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT NOT NULL,
      type          TEXT NOT NULL CHECK(type IN ('image', 'video', 'youtube')),
      source_path   TEXT,
      youtube_url   TEXT,
      thumbnail     TEXT,
      duration      REAL,
      width         INTEGER,
      height        INTEGER,
      file_size     INTEGER,
      created_at    TEXT DEFAULT (datetime('now')),
      last_used_at  TEXT,
      is_favorite   INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `)

  // Insert default settings if they don't exist
  const insertDefault = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  )

  const defaults: [string, string][] = [
    ['auto_start', 'false'],
    ['performance_mode', 'balanced'],
    ['max_fps', '30'],
    ['audio_enabled', 'false'],
    ['current_wallpaper_id', ''],
    ['pause_on_fullscreen', 'true'],
    ['pause_on_battery', 'true'],
    ['theme', 'dark']
  ]

  const insertMany = db.transaction((items: [string, string][]) => {
    for (const [key, value] of items) {
      insertDefault.run(key, value)
    }
  })

  insertMany(defaults)

  // Create storage directories
  const wallpapersDir = join(app.getPath('userData'), 'wallpapers')
  const thumbnailsDir = join(app.getPath('userData'), 'thumbnails')
  mkdirSync(join(wallpapersDir, 'images'), { recursive: true })
  mkdirSync(join(wallpapersDir, 'videos'), { recursive: true })
  mkdirSync(thumbnailsDir, { recursive: true })
}

export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
  }
}
