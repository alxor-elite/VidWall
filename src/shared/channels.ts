export const IPC = {
  // Wallpaper library
  WALLPAPER_GET_ALL: 'wallpaper:get-all',
  WALLPAPER_GET: 'wallpaper:get',
  WALLPAPER_ADD: 'wallpaper:add',
  WALLPAPER_REMOVE: 'wallpaper:remove',
  WALLPAPER_SET_ACTIVE: 'wallpaper:set-active',
  WALLPAPER_TOGGLE_FAV: 'wallpaper:toggle-favorite',

  // Playback commands (main -> wallpaper renderer)
  WALLPAPER_PLAY: 'wallpaper:play',
  WALLPAPER_PAUSE: 'wallpaper:pause',
  WALLPAPER_RESUME: 'wallpaper:resume',
  WALLPAPER_STOP: 'wallpaper:stop',
  WALLPAPER_STOP_ACTIVE: 'wallpaper:stop-active',

  // Settings
  SETTINGS_GET_ALL: 'settings:get-all',
  SETTINGS_SET: 'settings:set',
  SETTINGS_CHANGED: 'settings:changed',

  // File dialog
  FILE_OPEN_DIALOG: 'file:open-dialog',

  // App lifecycle
  APP_MINIMIZE_TO_TRAY: 'app:minimize-to-tray',
  APP_QUIT: 'app:quit'
} as const
