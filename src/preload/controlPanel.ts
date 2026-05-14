import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/channels'
import type {
  Wallpaper,
  AppSettings,
  AddWallpaperRequest
} from '../shared/types'

const api = {
  // Wallpaper library
  getWallpapers: (): Promise<Wallpaper[]> =>
    ipcRenderer.invoke(IPC.WALLPAPER_GET_ALL),

  getWallpaper: (id: number): Promise<Wallpaper | undefined> =>
    ipcRenderer.invoke(IPC.WALLPAPER_GET, id),

  addWallpaper: (request: AddWallpaperRequest): Promise<Wallpaper> =>
    ipcRenderer.invoke(IPC.WALLPAPER_ADD, request),

  removeWallpaper: (id: number): Promise<boolean> =>
    ipcRenderer.invoke(IPC.WALLPAPER_REMOVE, id),

  setActiveWallpaper: (id: number): Promise<Wallpaper | undefined> =>
    ipcRenderer.invoke(IPC.WALLPAPER_SET_ACTIVE, id),

  toggleFavorite: (id: number): Promise<Wallpaper | undefined> =>
    ipcRenderer.invoke(IPC.WALLPAPER_TOGGLE_FAV, id),

  stopWallpaper: (): Promise<boolean> =>
    ipcRenderer.invoke(IPC.WALLPAPER_STOP_ACTIVE),

  // Settings
  getSettings: (): Promise<AppSettings> =>
    ipcRenderer.invoke(IPC.SETTINGS_GET_ALL),

  setSetting: (key: string, value: string): Promise<AppSettings> =>
    ipcRenderer.invoke(IPC.SETTINGS_SET, key, value),

  onSettingsChanged: (callback: (settings: AppSettings) => void): void => {
    ipcRenderer.on(IPC.SETTINGS_CHANGED, (_event, settings) =>
      callback(settings)
    )
  },

  // File dialog
  openFileDialog: (): Promise<string | null> =>
    ipcRenderer.invoke(IPC.FILE_OPEN_DIALOG),

  // App
  minimizeToTray: (): void => {
    ipcRenderer.send(IPC.APP_MINIMIZE_TO_TRAY)
  },

  quit: (): void => {
    ipcRenderer.send(IPC.APP_QUIT)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type ControlPanelApi = typeof api
