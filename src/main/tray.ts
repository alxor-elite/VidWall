import { Tray, Menu, nativeImage, app, BrowserWindow } from 'electron'
import { join } from 'path'

let tray: Tray | null = null
let isPaused = false

export function createTray(
  controlPanelWindow: BrowserWindow,
  onPauseToggle: (paused: boolean) => void
): Tray {
  let icon: Electron.NativeImage
  const pngPath = app.isPackaged
    ? join(process.resourcesPath, 'icon.png')
    : join(__dirname, '../../resources/icon.png')
  try {
    icon = nativeImage.createFromPath(pngPath)
    if (icon.isEmpty()) icon = nativeImage.createEmpty()
  } catch {
    icon = nativeImage.createEmpty()
  }

  tray = new Tray(icon)
  tray.setToolTip('VidWall')

  const updateContextMenu = (): void => {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show VidWall',
        click: (): void => {
          controlPanelWindow.show()
          controlPanelWindow.focus()
        }
      },
      { type: 'separator' },
      {
        label: isPaused ? 'Resume Wallpaper' : 'Pause Wallpaper',
        click: (): void => {
          isPaused = !isPaused
          onPauseToggle(isPaused)
          updateContextMenu()
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: (): void => {
          app.exit(0)
        }
      }
    ])
    tray!.setContextMenu(contextMenu)
  }

  updateContextMenu()

  tray.on('double-click', () => {
    controlPanelWindow.show()
    controlPanelWindow.focus()
  })

  return tray
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy()
    tray = null
  }
}
