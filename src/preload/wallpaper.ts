import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/channels'
import type { PlaybackCommand, AppSettings } from '../shared/types'

const wallpaperApi = {
  onPlay: (callback: (data: PlaybackCommand) => void): void => {
    ipcRenderer.on(IPC.WALLPAPER_PLAY, (_event, data) => callback(data))
  },

  onPause: (callback: () => void): void => {
    ipcRenderer.on(IPC.WALLPAPER_PAUSE, () => callback())
  },

  onResume: (callback: () => void): void => {
    ipcRenderer.on(IPC.WALLPAPER_RESUME, () => callback())
  },

  onStop: (callback: () => void): void => {
    ipcRenderer.on(IPC.WALLPAPER_STOP, () => callback())
  },

  onSettingsChanged: (callback: (settings: AppSettings) => void): void => {
    ipcRenderer.on(IPC.SETTINGS_CHANGED, (_event, settings) =>
      callback(settings)
    )
  }
}

contextBridge.exposeInMainWorld('wallpaperApi', wallpaperApi)

export type WallpaperApi = typeof wallpaperApi
