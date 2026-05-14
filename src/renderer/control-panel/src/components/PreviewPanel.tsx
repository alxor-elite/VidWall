import type { Wallpaper } from '../../../../shared/types'

interface PreviewPanelProps {
  wallpaper: Wallpaper
  isActive: boolean
  onApply: () => void
  onRemove: () => void
  onToggleFavorite: () => void
  onClose: () => void
}

function formatSize(bytes: number | null): string {
  if (!bytes) return '-'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export default function PreviewPanel({
  wallpaper,
  isActive,
  onApply,
  onRemove,
  onToggleFavorite,
  onClose
}: PreviewPanelProps) {
  const thumbnailSrc = wallpaper.thumbnail
    ? `media:///${wallpaper.thumbnail.replace(/\\/g, '/')}`
    : null
  const imageSrc = wallpaper.type === 'image' && wallpaper.source_path
    ? `media:///${wallpaper.source_path.replace(/\\/g, '/')}`
    : null
  const previewSrc = thumbnailSrc || imageSrc

  return (
    <div className="w-[260px] bg-bg-secondary border-l border-border flex flex-col shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-[10px] font-medium text-text-muted uppercase tracking-wider">Details</span>
        <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors text-lg leading-none">&times;</button>
      </div>

      {/* Preview */}
      <div className="aspect-video bg-bg-surface mx-3 mt-3 rounded-lg overflow-hidden">
        {previewSrc ? (
          <img src={previewSrc} alt={wallpaper.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-text-muted">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.2" />
              <polygon points="10,8 10,14 15,11" fill="currentColor" opacity="0.3" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-4 pt-3">
        <h3 className="text-[13px] font-semibold text-text-primary">{wallpaper.name}</h3>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-[10px] font-medium uppercase ${wallpaper.type === 'video' ? 'text-accent' : 'text-accent-alt'}`}>
            {wallpaper.type}
          </span>
          <span className="text-[10px] text-text-muted">{formatSize(wallpaper.file_size)}</span>
        </div>
      </div>

      {/* Meta */}
      <div className="mx-4 mt-3 py-2 border-t border-border space-y-1.5">
        <div className="flex justify-between">
          <span className="text-[10px] text-text-muted">Added</span>
          <span className="text-[10px] text-text-secondary">
            {new Date(wallpaper.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        {wallpaper.last_used_at && (
          <div className="flex justify-between">
            <span className="text-[10px] text-text-muted">Last used</span>
            <span className="text-[10px] text-text-secondary">
              {new Date(wallpaper.last_used_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="p-3 space-y-2">
        {isActive ? (
          <div className="w-full py-2 rounded-lg bg-bg-surface text-[12px] font-medium text-accent text-center flex items-center justify-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Active
          </div>
        ) : (
          <button
            onClick={onApply}
            className="w-full py-2 bg-accent text-bg-primary rounded-lg text-[12px] font-semibold hover:bg-accent-dim active:scale-[0.98] transition-all"
          >
            Apply
          </button>
        )}

        <div className="flex gap-1.5">
          <button
            onClick={onToggleFavorite}
            className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
              wallpaper.is_favorite
                ? 'border-warning/30 text-warning'
                : 'border-border text-text-muted hover:text-text-secondary'
            }`}
          >
            {wallpaper.is_favorite ? '★ Saved' : '☆ Save'}
          </button>
          <button
            onClick={onRemove}
            className="px-3 py-1.5 rounded-lg text-[11px] border border-border text-text-muted hover:text-danger hover:border-danger/30 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
