import { app, BrowserWindow, nativeImage } from 'electron'
import { join, extname, basename } from 'path'
import { copyFileSync, unlinkSync, existsSync, writeFileSync, statSync } from 'fs'
import { execFileSync } from 'child_process'
import { v4 as uuidv4 } from 'uuid'
import { getDb } from './database'
import { setSetting } from './settingsService'
import { IPC } from '../../shared/channels'
import type { Wallpaper, AddWallpaperRequest } from '../../shared/types'

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mkv', '.avi', '.mov']

function getFfmpegPath(): string | null {
  try {
    return require('ffmpeg-static')
  } catch {
    return null
  }
}

function detectType(filePath: string): 'image' | 'video' {
  const ext = extname(filePath).toLowerCase()
  if (IMAGE_EXTENSIONS.includes(ext)) return 'image'
  if (VIDEO_EXTENSIONS.includes(ext)) return 'video'
  return 'video'
}

function generateImageThumbnail(sourcePath: string): string | null {
  try {
    const thumbId = uuidv4()
    const thumbPath = join(app.getPath('userData'), 'thumbnails', `${thumbId}.jpg`)
    const img = nativeImage.createFromPath(sourcePath)
    if (img.isEmpty()) return null
    const resized = img.resize({ width: 320, quality: 'good' })
    writeFileSync(thumbPath, resized.toJPEG(80))
    return thumbPath
  } catch {
    return null
  }
}

function generateVideoThumbnail(sourcePath: string): string | null {
  const ffmpeg = getFfmpegPath()
  if (!ffmpeg) return null
  try {
    const thumbId = uuidv4()
    const thumbPath = join(app.getPath('userData'), 'thumbnails', `${thumbId}.jpg`)
    execFileSync(ffmpeg, [
      '-i', sourcePath,
      '-ss', '00:00:01',
      '-frames:v', '1',
      '-vf', 'scale=320:-1',
      '-q:v', '5',
      '-y',
      thumbPath
    ], { timeout: 15000, windowsHide: true })
    return existsSync(thumbPath) ? thumbPath : null
  } catch {
    return null
  }
}

function getFileSize(filePath: string): number | null {
  try {
    return statSync(filePath).size
  } catch {
    return null
  }
}

export function getAllWallpapers(): Wallpaper[] {
  const db = getDb()
  return db
    .prepare('SELECT * FROM wallpapers ORDER BY created_at DESC')
    .all() as Wallpaper[]
}

export function getWallpaper(id: number): Wallpaper | undefined {
  const db = getDb()
  return db
    .prepare('SELECT * FROM wallpapers WHERE id = ?')
    .get(id) as Wallpaper | undefined
}

export function addWallpaper(request: AddWallpaperRequest): Wallpaper {
  const db = getDb()
  const type = request.type || detectType(request.filePath)
  const ext = extname(request.filePath)
  const subDir = type === 'image' ? 'images' : 'videos'
  const destFileName = `${uuidv4()}${ext}`
  const destPath = join(
    app.getPath('userData'),
    'wallpapers',
    subDir,
    destFileName
  )

  copyFileSync(request.filePath, destPath)

  const name = request.name || basename(request.filePath, ext)
  const fileSize = getFileSize(destPath)

  // Generate thumbnail for all types
  let thumbnail: string | null = null
  if (type === 'image') {
    thumbnail = generateImageThumbnail(destPath)
  } else if (type === 'video') {
    thumbnail = generateVideoThumbnail(destPath)
  }

  const result = db
    .prepare(
      `INSERT INTO wallpapers (name, type, source_path, thumbnail, file_size) VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, type, destPath, thumbnail, fileSize)

  return getWallpaper(result.lastInsertRowid as number)!
}

export function removeWallpaper(id: number): boolean {
  const db = getDb()
  const wallpaper = getWallpaper(id)
  if (!wallpaper) return false

  if (wallpaper.source_path && existsSync(wallpaper.source_path)) {
    try { unlinkSync(wallpaper.source_path) } catch { /* ignore */ }
  }

  if (wallpaper.thumbnail && existsSync(wallpaper.thumbnail)) {
    try { unlinkSync(wallpaper.thumbnail) } catch { /* ignore */ }
  }

  db.prepare('DELETE FROM wallpapers WHERE id = ?').run(id)
  return true
}

export function setActiveWallpaper(
  id: number,
  wallpaperWindow: BrowserWindow
): Wallpaper | undefined {
  const wallpaper = getWallpaper(id)
  if (!wallpaper) return undefined

  setSetting('current_wallpaper_id', String(id))

  const db = getDb()
  db.prepare(
    "UPDATE wallpapers SET last_used_at = datetime('now') WHERE id = ?"
  ).run(id)

  wallpaperWindow.webContents.send(IPC.WALLPAPER_PLAY, {
    wallpaper,
    action: 'play'
  })

  return wallpaper
}

export function stopWallpaper(wallpaperWindow: BrowserWindow): void {
  setSetting('current_wallpaper_id', '')
  wallpaperWindow.webContents.send(IPC.WALLPAPER_STOP)
}

/**
 * Generate thumbnails for any wallpapers that are missing them.
 * Called on startup to backfill older imports.
 */
export function regenerateMissingThumbnails(): void {
  const db = getDb()
  const wallpapers = db
    .prepare('SELECT * FROM wallpapers')
    .all() as Wallpaper[]

  for (const wp of wallpapers) {
    // Skip if thumbnail exists and file is valid
    if (wp.thumbnail && existsSync(wp.thumbnail)) continue

    if (!wp.source_path || !existsSync(wp.source_path)) continue

    console.log('[WallpaperService] Generating thumbnail for:', wp.name)

    let thumbnail: string | null = null
    if (wp.type === 'image') {
      thumbnail = generateImageThumbnail(wp.source_path)
    } else if (wp.type === 'video') {
      thumbnail = generateVideoThumbnail(wp.source_path)
    }

    if (thumbnail) {
      db.prepare('UPDATE wallpapers SET thumbnail = ? WHERE id = ?').run(thumbnail, wp.id)
      console.log('[WallpaperService] Thumbnail generated:', thumbnail)
    }
  }
}

export function toggleFavorite(id: number): Wallpaper | undefined {
  const db = getDb()
  const wallpaper = getWallpaper(id)
  if (!wallpaper) return undefined

  const newValue = wallpaper.is_favorite ? 0 : 1
  db.prepare('UPDATE wallpapers SET is_favorite = ? WHERE id = ?').run(newValue, id)

  return getWallpaper(id)
}
