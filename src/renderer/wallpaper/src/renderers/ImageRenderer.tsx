import type { Wallpaper } from '../../../../shared/types'

interface ImageRendererProps {
  wallpaper: Wallpaper
}

export default function ImageRenderer({ wallpaper }: ImageRendererProps) {
  const src = wallpaper.source_path
    ? `media:///${wallpaper.source_path.replace(/\\/g, '/')}`
    : undefined

  if (!src) return <div className="w-full h-full bg-black" />

  return (
    <img
      src={src}
      alt={wallpaper.name}
      className="w-full h-full object-cover"
      style={{ position: 'absolute', top: 0, left: 0 }}
    />
  )
}
