import type { Wallpaper } from '../../../../shared/types'

interface WallpaperCardProps {
  wallpaper: Wallpaper
  isActive: boolean
  isSelected: boolean
  onSelect: () => void
  onApply: () => void
}

export default function WallpaperCard({
  wallpaper,
  isActive,
  isSelected,
  onSelect,
  onApply
}: WallpaperCardProps) {
  const thumbnailSrc = wallpaper.thumbnail
    ? `media:///${wallpaper.thumbnail.replace(/\\/g, '/')}`
    : null
  const imageSrc = wallpaper.type === 'image' && wallpaper.source_path
    ? `media:///${wallpaper.source_path.replace(/\\/g, '/')}`
    : null
  const previewSrc = thumbnailSrc || imageSrc

  let border = 'border-transparent'
  if (isActive) border = 'border-accent'
  else if (isSelected) border = 'border-border-light'

  return (
    <div
      className={`relative group rounded-lg overflow-hidden bg-bg-card border ${border} cursor-pointer transition-all duration-150 hover:bg-bg-card-hover`}
      onClick={onSelect}
    >
      {/* Thumbnail */}
      <div className="aspect-video bg-bg-surface relative overflow-hidden">
        {previewSrc ? (
          <img src={previewSrc} alt="" className="w-full h-full object-cover" draggable={false} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-text-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.2" />
              <polygon points="10,8 10,14 15,11" fill="currentColor" opacity="0.4" />
            </svg>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
          {isActive ? (
            <span className="text-[10px] font-medium text-accent">Playing</span>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); onApply() }}
              className="w-9 h-9 rounded-full bg-accent text-bg-primary flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <polygon points="4,2 12,7 4,12" fill="currentColor" />
              </svg>
            </button>
          )}
        </div>

        {/* Active dot */}
        {isActive && (
          <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
        )}

        {/* Type label */}
        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[8px] font-semibold uppercase rounded bg-black/50 text-white/70">
          {wallpaper.type}
        </span>
      </div>

      {/* Name */}
      <div className="px-2.5 py-2">
        <p className="text-[11px] font-medium truncate text-text-primary">{wallpaper.name}</p>
      </div>
    </div>
  )
}
