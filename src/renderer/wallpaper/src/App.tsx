import { useState, useEffect } from 'react'
import VideoRenderer from './renderers/VideoRenderer'
import ImageRenderer from './renderers/ImageRenderer'
import type { Wallpaper, AppSettings } from '../../../shared/types'

declare global {
  interface Window {
    wallpaperApi: import('../../../preload/wallpaper').WallpaperApi
  }
}

export default function App() {
  const [wallpaper, setWallpaper] = useState<Wallpaper | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [settings, setSettings] = useState<Partial<AppSettings>>({
    audio_enabled: false,
    max_fps: 30
  })

  useEffect(() => {
    window.wallpaperApi.onPlay((data) => {
      console.log('[WallpaperRenderer] Play:', data.wallpaper.name, data.wallpaper.type)
      setWallpaper(data.wallpaper)
      setIsPaused(false)
    })

    window.wallpaperApi.onPause(() => {
      setIsPaused(true)
    })

    window.wallpaperApi.onResume(() => {
      setIsPaused(false)
    })

    window.wallpaperApi.onStop(() => {
      setWallpaper(null)
    })

    window.wallpaperApi.onSettingsChanged((s) => {
      setSettings(s)
    })
  }, [])

  if (!wallpaper) {
    return <div className="w-full h-full bg-black" />
  }

  if (wallpaper.type === 'image') {
    return <ImageRenderer wallpaper={wallpaper} />
  }

  return (
    <VideoRenderer
      wallpaper={wallpaper}
      isPaused={isPaused}
      muted={!settings.audio_enabled}
      maxFps={settings.max_fps || 30}
    />
  )
}
