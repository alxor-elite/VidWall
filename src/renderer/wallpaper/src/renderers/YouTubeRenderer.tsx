import type { Wallpaper } from '../../../../shared/types'

interface YouTubeRendererProps {
  wallpaper: Wallpaper
  isPaused: boolean
  muted: boolean
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export default function YouTubeRenderer({
  wallpaper,
  isPaused,
  muted
}: YouTubeRendererProps) {
  const videoId = wallpaper.youtube_url
    ? extractVideoId(wallpaper.youtube_url)
    : null

  if (!videoId) return <div className="w-full h-full bg-black" />

  const muteParam = muted ? 1 : 0
  const autoplay = isPaused ? 0 : 1

  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=${autoplay}&loop=1&controls=0&mute=${muteParam}&playlist=${videoId}&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1`

  return (
    <iframe
      src={embedUrl}
      className="w-full h-full border-0"
      style={{ position: 'absolute', top: 0, left: 0 }}
      allow="autoplay; encrypted-media"
      allowFullScreen
    />
  )
}
