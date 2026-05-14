import { app, BrowserWindow, shell, nativeImage } from 'electron'
import { join } from 'path'

export function createControlPanelWindow(): BrowserWindow {
  let icon: Electron.NativeImage | undefined
  try {
    const iconPath = app.isPackaged
      ? join(process.resourcesPath, 'icon.png')
      : join(__dirname, '../../resources/icon.png')
    icon = nativeImage.createFromPath(iconPath)
    if (icon.isEmpty()) icon = undefined
  } catch {
    icon = undefined
  }

  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 800,
    minHeight: 550,
    title: 'VidWall',
    icon,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#0D0D0D',
    webPreferences: {
      preload: join(__dirname, '../preload/controlPanel.js'),
      sandbox: false,
      webSecurity: false
    }
  })

  win.on('ready-to-show', () => {
    win.show()
  })

  win.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/control-panel/`)
  } else {
    win.loadFile(join(__dirname, '../renderer/control-panel/index.html'))
  }

  return win
}
