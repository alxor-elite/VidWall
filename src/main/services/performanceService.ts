import { BrowserWindow, powerMonitor, screen } from 'electron'
import { GetForegroundWindow, GetWindowRect, getWindowClassName, SetWindowPos, SWP_NOACTIVATE, SWP_NOZORDER, SWP_NOMOVE, bufferToHwnd } from '../native/win32'
import { getSetting } from './settingsService'
import { IPC } from '../../shared/channels'

let pollInterval: ReturnType<typeof setInterval> | null = null
let desktopShowPoll: ReturnType<typeof setInterval> | null = null
let isPausedByFullscreen = false
let isPausedByBattery = false
let lastFgWasShell = false

// Windows shell class names that should never trigger fullscreen detection
const SHELL_CLASSES = new Set(['Progman', 'WorkerW', 'Shell_TrayWnd', 'Shell_SecondaryTrayWnd'])

function isFullscreenAppRunning(): boolean {
  try {
    const fgWindow = GetForegroundWindow()
    if (!fgWindow) return false

    // Skip desktop shell windows — Win+D / clicking desktop focuses these
    try {
      const className = getWindowClassName(fgWindow)
      if (SHELL_CLASSES.has(className)) return false
    } catch { /* proceed with rect check */ }

    const rect = { left: 0, top: 0, right: 0, bottom: 0 }
    const success = GetWindowRect(fgWindow, rect)
    if (!success) return false

    // GetWindowRect returns physical pixels; compare against physical screen size
    const primaryDisplay = screen.getPrimaryDisplay()
    const scaleFactor = primaryDisplay.scaleFactor
    const physW = Math.round(primaryDisplay.size.width * scaleFactor)
    const physH = Math.round(primaryDisplay.size.height * scaleFactor)

    return rect.left <= 0 && rect.top <= 0 && rect.right >= physW && rect.bottom >= physH
  } catch {
    return false
  }
}

export function startPerformanceMonitoring(wallpaperWindow: BrowserWindow): void {
  // Poll for fullscreen apps every 3 seconds
  pollInterval = setInterval(() => {
    const pauseOnFullscreen = getSetting('pause_on_fullscreen') !== 'false'

    if (pauseOnFullscreen) {
      const fullscreen = isFullscreenAppRunning()
      if (fullscreen && !isPausedByFullscreen) {
        isPausedByFullscreen = true
        wallpaperWindow.webContents.send(IPC.WALLPAPER_PAUSE)
      } else if (!fullscreen && isPausedByFullscreen) {
        isPausedByFullscreen = false
        if (!isPausedByBattery) {
          wallpaperWindow.webContents.send(IPC.WALLPAPER_RESUME)
        }
      }
    }
  }, 3000)

  // Battery monitoring
  powerMonitor.on('on-battery', () => {
    const pauseOnBattery = getSetting('pause_on_battery') !== 'false'
    if (pauseOnBattery) {
      isPausedByBattery = true
      wallpaperWindow.webContents.send(IPC.WALLPAPER_PAUSE)
    }
  })

  powerMonitor.on('on-ac', () => {
    if (isPausedByBattery) {
      isPausedByBattery = false
      if (!isPausedByFullscreen) {
        wallpaperWindow.webContents.send(IPC.WALLPAPER_RESUME)
      }
    }
  })

  // Fast poll to detect Win+D / Show Desktop and force compositor repaint.
  // When the desktop is shown, the shell animation can stall Chromium's
  // compositor for 1-2 seconds. We detect the transition and nudge it.
  desktopShowPoll = setInterval(() => {
    try {
      if (wallpaperWindow.isDestroyed()) return

      const fgWindow = GetForegroundWindow()
      if (!fgWindow) return

      let isShell = false
      try {
        const className = getWindowClassName(fgWindow)
        isShell = SHELL_CLASSES.has(className)
      } catch { return }

      if (isShell && !lastFgWasShell) {
        // Desktop was just shown — force Chromium to repaint at staggered
        // intervals to cover the shell animation duration
        const nudge = (): void => {
          try {
            if (wallpaperWindow.isDestroyed()) return
            wallpaperWindow.webContents.invalidate()
            const hwndBuf = wallpaperWindow.getNativeWindowHandle()
            const hwnd = bufferToHwnd(hwndBuf)
            // Read current physical size so we don't break scaling
            const rect = { left: 0, top: 0, right: 0, bottom: 0 }
            GetWindowRect(hwnd, rect)
            const w = rect.right - rect.left
            const h = rect.bottom - rect.top
            if (w > 0 && h > 0) {
              SetWindowPos(hwnd, null, 0, 0, w + 1, h, SWP_NOACTIVATE | SWP_NOZORDER | SWP_NOMOVE)
              SetWindowPos(hwnd, null, 0, 0, w, h, SWP_NOACTIVATE | SWP_NOZORDER | SWP_NOMOVE)
            }
          } catch { /* non-fatal */ }
        }
        nudge()
        setTimeout(nudge, 150)
        setTimeout(nudge, 400)
      }

      lastFgWasShell = isShell
    } catch { /* ignore */ }
  }, 200)
}

export function stopPerformanceMonitoring(): void {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
  if (desktopShowPoll) {
    clearInterval(desktopShowPoll)
    desktopShowPoll = null
  }
}
