import { app, BrowserWindow, screen, protocol, net } from 'electron'
import { readFileSync, statSync, createReadStream } from 'fs'
import { extname } from 'path'
import { pathToFileURL } from 'url'
import { Readable } from 'stream'
import { createControlPanelWindow } from './windows/controlPanel'
import { createWallpaperWindow } from './windows/wallpaper'
import { createTray, destroyTray } from './tray'
import { registerIpcHandlers } from './ipc/handlers'
import { initDatabase } from './services/database'
import { attachToDesktop, detachFromDesktop, reattachToDesktop } from './native/wallpaperAttach'
import { startPerformanceMonitoring, stopPerformanceMonitoring } from './services/performanceService'
import { getAllSettings } from './services/settingsService'
import { getWallpaper, regenerateMissingThumbnails } from './services/wallpaperService'
import { IPC } from '../shared/channels'

// Register custom protocol for serving local media files reliably in packaged builds.
// Must be called before app.whenReady().
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'media',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      bypassCSP: true,
      corsEnabled: true
    }
  }
])

// Use GPU compositing for proper rendering inside the desktop parent window.
// Software-only mode causes blank frames when the BrowserWindow is reparented.


let controlPanelWindow: BrowserWindow | null = null
let wallpaperWindow: BrowserWindow | null = null
const startHidden = process.argv.includes('--hidden')

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (controlPanelWindow) {
      if (controlPanelWindow.isMinimized()) controlPanelWindow.restore()
      controlPanelWindow.show()
      controlPanelWindow.focus()
    }
  })

  app.whenReady().then(() => {
    // Handle media:// protocol — serves local files with proper MIME types
    // and range request support for video streaming.
    protocol.handle('media', (request) => {
      try {
        const filePath = decodeURIComponent(request.url.slice('media:///'.length))

        const ext = extname(filePath).toLowerCase()
        const mimeTypes: Record<string, string> = {
          '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
          '.gif': 'image/gif', '.webp': 'image/webp', '.bmp': 'image/bmp',
          '.svg': 'image/svg+xml',
          '.mp4': 'video/mp4', '.webm': 'video/webm', '.mkv': 'video/x-matroska',
          '.avi': 'video/x-msvideo', '.mov': 'video/quicktime'
        }
        const contentType = mimeTypes[ext] || 'application/octet-stream'
        const stat = statSync(filePath)

        // Handle Range requests (needed for video seeking)
        const rangeHeader = request.headers.get('Range')
        if (rangeHeader) {
          const match = rangeHeader.match(/bytes=(\d+)-(\d*)/)
          if (match) {
            const start = parseInt(match[1], 10)
            const end = match[2] ? parseInt(match[2], 10) : stat.size - 1
            const chunkSize = end - start + 1
            const stream = createReadStream(filePath, { start, end })
            return new Response(Readable.toWeb(stream) as ReadableStream, {
              status: 206,
              headers: {
                'Content-Type': contentType,
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Content-Length': String(chunkSize),
                'Accept-Ranges': 'bytes'
              }
            })
          }
        }

        // Full file: small files (images/thumbnails) read synchronously,
        // large files (videos) streamed.
        if (stat.size < 10 * 1024 * 1024) {
          const data = readFileSync(filePath)
          return new Response(data, {
            headers: {
              'Content-Type': contentType,
              'Content-Length': String(data.length),
              'Accept-Ranges': 'bytes'
            }
          })
        }

        const stream = createReadStream(filePath)
        return new Response(Readable.toWeb(stream) as ReadableStream, {
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(stat.size),
            'Accept-Ranges': 'bytes'
          }
        })
      } catch (err) {
        console.error('[media protocol] Error serving file:', err)
        return new Response('Not found', { status: 404 })
      }
    })

    // Initialize database and backfill thumbnails
    initDatabase()
    regenerateMissingThumbnails()

    // Create windows
    controlPanelWindow = createControlPanelWindow()
    wallpaperWindow = createWallpaperWindow()

    // Register IPC handlers
    registerIpcHandlers(controlPanelWindow, wallpaperWindow)

    // System tray
    createTray(controlPanelWindow, (paused) => {
      if (wallpaperWindow) {
        wallpaperWindow.webContents.send(
          paused ? IPC.WALLPAPER_PAUSE : IPC.WALLPAPER_RESUME
        )
      }
    })

    // If started hidden (auto-launch), don't show control panel
    if (startHidden) {
      controlPanelWindow.hide()
    }

    // Hide control panel to tray instead of closing
    controlPanelWindow.on('close', (event) => {
      if (!app.isQuitting) {
        event.preventDefault()
        controlPanelWindow?.hide()
      }
    })

    // Attach wallpaper window behind desktop icons after it loads
    wallpaperWindow.webContents.on('did-finish-load', () => {
      if (wallpaperWindow) {
        const attached = attachToDesktop(wallpaperWindow)
        if (!attached) {
          console.warn('[VidWall] Failed to attach to desktop — wallpaper will not be visible')
        }

        // Give the compositor time to settle after attachment, then send wallpaper
        setTimeout(() => {
          if (!wallpaperWindow) return

          // Force another Chromium repaint after the compositor settles
          wallpaperWindow.webContents.invalidate()

          // Auto-restore last active wallpaper
          const settings = getAllSettings()
          if (settings.current_wallpaper_id) {
            const wp = getWallpaper(settings.current_wallpaper_id)
            if (wp) {
              console.log('[VidWall] Restoring wallpaper:', wp.name)
              wallpaperWindow.webContents.send(IPC.WALLPAPER_PLAY, {
                wallpaper: wp,
                action: 'play'
              })
            }
          }
        }, 500)
      }
    })

    // Start performance monitoring (fullscreen detection, battery)
    startPerformanceMonitoring(wallpaperWindow)

    // Handle display changes
    screen.on('display-metrics-changed', () => {
      if (wallpaperWindow) {
        reattachToDesktop(wallpaperWindow)
      }
    })
  })

  // Custom property to track quit state
  app.isQuitting = false

  app.on('before-quit', () => {
    app.isQuitting = true
    stopPerformanceMonitoring()
    if (wallpaperWindow) {
      detachFromDesktop(wallpaperWindow)
    }
    destroyTray()
  })

  app.on('window-all-closed', () => {
    app.quit()
  })
}

// Extend Electron App type
declare module 'electron' {
  interface App {
    isQuitting: boolean
  }
}
