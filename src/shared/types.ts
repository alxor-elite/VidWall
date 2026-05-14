export interface Wallpaper {
  id: number
  name: string
  type: 'image' | 'video'
  source_path: string | null
  youtube_url: string | null
  thumbnail: string | null
  duration: number | null
  width: number | null
  height: number | null
  file_size: number | null
  created_at: string
  last_used_at: string | null
  is_favorite: number
}

export interface AppSettings {
  auto_start: boolean
  performance_mode: 'quality' | 'balanced' | 'battery'
  max_fps: number
  audio_enabled: boolean
  current_wallpaper_id: number | null
  pause_on_fullscreen: boolean
  pause_on_battery: boolean
  theme: 'dark' | 'light'
}

export interface PlaybackCommand {
  wallpaper: Wallpaper
  action: 'play' | 'pause' | 'resume' | 'stop'
}

export interface AddWallpaperRequest {
  filePath: string
  name: string
  type: 'image' | 'video'
}
