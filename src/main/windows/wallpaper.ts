import { BrowserWindow, screen } from 'electron'
import { join } from 'path'

export function createWallpaperWindow(): BrowserWindow {
  const primaryDisplay = screen.getPrimaryDisplay()
  const fullSize = primaryDisplay.size

  const win = new BrowserWindow({
    width: fullSize.width,
    height: fullSize.height,
    x: 0,
    y: 0,
    frame: false,
    transparent: false,
    skipTaskbar: true,
    focusable: false,
    resizable: false,
    show: false,
    hasShadow: false,
    roundedCorners: false,
    enableLargerThanScreen: true,
    webPreferences: {
      preload: join(__dirname, '../preload/wallpaper.js'),
      sandbox: false,
      backgroundThrottling: false,
      webSecurity: false
    }
  })

  win.setAlwaysOnTop(false)

  if (process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/wallpaper/`)
  } else {
    win.loadFile(join(__dirname, '../renderer/wallpaper/index.html'))
  }

  return win
}
