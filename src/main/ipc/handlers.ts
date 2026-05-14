import { ipcMain, dialog, BrowserWindow } from 'electron'
import { IPC } from '../../shared/channels'
import {
  getAllWallpapers,
  getWallpaper,
  addWallpaper,
  removeWallpaper,
  setActiveWallpaper,
  toggleFavorite,
  stopWallpaper
} from '../services/wallpaperService'
import { getAllSettings, setSetting } from '../services/settingsService'
import { setAutoStart } from '../services/autoLaunchService'
import type { AddWallpaperRequest } from '../../shared/types'

export function registerIpcHandlers(
  controlPanelWindow: BrowserWindow,
  wallpaperWindow: BrowserWindow
): void {
  // Wallpaper CRUD
  ipcMain.handle(IPC.WALLPAPER_GET_ALL, () => {
    return getAllWallpapers()
  })

  ipcMain.handle(IPC.WALLPAPER_GET, (_event, id: number) => {
    return getWallpaper(id)
  })

  ipcMain.handle(IPC.WALLPAPER_ADD, (_event, request: AddWallpaperRequest) => {
    return addWallpaper(request)
  })

  ipcMain.handle(IPC.WALLPAPER_REMOVE, (_event, id: number) => {
    return removeWallpaper(id)
  })

  ipcMain.handle(IPC.WALLPAPER_SET_ACTIVE, (_event, id: number) => {
    const wallpaper = setActiveWallpaper(id, wallpaperWindow)
    return wallpaper
  })

  ipcMain.handle(IPC.WALLPAPER_TOGGLE_FAV, (_event, id: number) => {
    return toggleFavorite(id)
  })

  ipcMain.handle(IPC.WALLPAPER_STOP_ACTIVE, () => {
    stopWallpaper(wallpaperWindow)
    return true
  })

  // Settings
  ipcMain.handle(IPC.SETTINGS_GET_ALL, () => {
    return getAllSettings()
  })

  ipcMain.handle(IPC.SETTINGS_SET, async (_event, key: string, value: string) => {
    setSetting(key, value)

    // Handle auto-start toggle
    if (key === 'auto_start') {
      await setAutoStart(value === 'true')
    }

    // Broadcast setting change to both windows
    const settings = getAllSettings()
    controlPanelWindow.webContents.send(IPC.SETTINGS_CHANGED, settings)
    wallpaperWindow.webContents.send(IPC.SETTINGS_CHANGED, settings)
    return settings
  })

  // File dialog
  ipcMain.handle(IPC.FILE_OPEN_DIALOG, async () => {
    const result = await dialog.showOpenDialog(controlPanelWindow, {
      properties: ['openFile'],
      filters: [
        {
          name: 'Media Files',
          extensions: [
            'mp4', 'webm', 'mkv', 'avi', 'mov',
            'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'
          ]
        },
        { name: 'Videos', extensions: ['mp4', 'webm', 'mkv', 'avi', 'mov'] },
        { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] }
      ]
    })
    return result.canceled ? null : result.filePaths[0]
  })

  // App lifecycle
  ipcMain.on(IPC.APP_MINIMIZE_TO_TRAY, () => {
    controlPanelWindow.hide()
  })

  ipcMain.on(IPC.APP_QUIT, () => {
    const { app } = require('electron')
    app.exit(0)
  })
}
