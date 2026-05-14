import type { Wallpaper } from '../../../../shared/types'

interface NowPlayingBarProps {
  wallpaper: Wallpaper | null
  onStop: () => void
  onOpenLibrary: () => void
}

export default function NowPlayingBar({ wallpaper, onStop, onOpenLibrary }: NowPlayingBarProps) {
  if (!wallpaper) {
    return (
      <div className="h-9 bg-bg-secondary border-t border-border flex items-center px-4 shrink-0 select-none">
        <span className="text-[10px] text-text-muted">No wallpaper active</span>
      </div>
    )
  }

  const thumbSrc = wallpaper.thumbnail
    ? `media:///${wallpaper.thumbnail.replace(/\\/g, '/')}`
    : null

  return (
    <div className="h-9 bg-bg-secondary border-t border-border flex items-center justify-between px-3 shrink-0 select-none">
      <button onClick={onOpenLibrary} className="flex items-center gap-2 min-w-0 hover:opacity-80 transition-opacity">
        {thumbSrc && (
          <div className="w-5 h-5 rounded overflow-hidden shrink-0 bg-bg-surface">
            <img src={thumbSrc} className="w-full h-full object-cover" alt="" />
          </div>
        )}
        <span className="text-[11px] font-medium text-text-primary truncate max-w-[200px]">{wallpaper.name}</span>
        <div className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
      </button>

      <button
        onClick={onStop}
        className="text-[10px] text-text-muted hover:text-danger transition-colors"
      >
        Stop
      </button>
    </div>
  )
}
