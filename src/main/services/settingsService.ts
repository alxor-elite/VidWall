import { getDb } from './database'
import type { AppSettings } from '../../shared/types'

export function getSetting(key: string): string | null {
  const db = getDb()
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined
  return row?.value ?? null
}

export function setSetting(key: string, value: string): void {
  const db = getDb()
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
    key,
    value
  )
}

export function getAllSettings(): AppSettings {
  const db = getDb()
  const rows = db.prepare('SELECT key, value FROM settings').all() as {
    key: string
    value: string
  }[]

  const map = new Map(rows.map((r) => [r.key, r.value]))

  return {
    auto_start: map.get('auto_start') === 'true',
    performance_mode: (map.get('performance_mode') as AppSettings['performance_mode']) || 'balanced',
    max_fps: parseInt(map.get('max_fps') || '30', 10),
    audio_enabled: map.get('audio_enabled') === 'true',
    current_wallpaper_id: map.get('current_wallpaper_id')
      ? parseInt(map.get('current_wallpaper_id')!, 10)
      : null,
    pause_on_fullscreen: map.get('pause_on_fullscreen') !== 'false',
    pause_on_battery: map.get('pause_on_battery') !== 'false',
    theme: (map.get('theme') as AppSettings['theme']) || 'dark'
  }
}
