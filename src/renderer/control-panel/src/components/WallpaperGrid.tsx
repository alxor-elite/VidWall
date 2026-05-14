import WallpaperCard from './WallpaperCard'
import type { Wallpaper } from '../../../../shared/types'
import { useState } from 'react'

interface WallpaperGridProps {
  wallpapers: Wallpaper[]
  activeId: number | null
  selectedId: number | null
  loading?: boolean
  onSelect: (wallpaper: Wallpaper) => void
  onSetActive: (id: number) => void
}

function SkeletonCard() {
  return (
    <div className="rounded-lg overflow-hidden bg-bg-card animate-pulse">
      <div className="aspect-video bg-bg-surface" />
      <div className="p-2.5">
        <div className="h-3 bg-bg-surface rounded w-3/4" />
      </div>
    </div>
  )
}

export default function WallpaperGrid({
  wallpapers,
  activeId,
  selectedId,
  loading,
  onSelect,
  onSetActive
}: WallpaperGridProps) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all')

  const filtered = wallpapers.filter((w) => {
    const matchesSearch = w.name.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || w.type === filter
    return matchesSearch && matchesFilter
  })

  const tabs = [
    { id: 'all' as const, label: 'All' },
    { id: 'video' as const, label: 'Videos' },
    { id: 'image' as const, label: 'Images' }
  ]

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-bg-surface text-accent'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 w-[160px] bg-bg-card border border-border rounded-md text-[11px] text-text-primary placeholder-text-muted focus:outline-none focus:border-border-light transition-colors"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-[13px] text-text-secondary">
            {wallpapers.length === 0 ? 'No wallpapers yet' : 'No results'}
          </p>
          <p className="text-[11px] text-text-muted mt-1">
            {wallpapers.length === 0
              ? 'Add a wallpaper or browse motionbgs.com'
              : 'Try a different search or filter'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((wallpaper) => (
            <WallpaperCard
              key={wallpaper.id}
              wallpaper={wallpaper}
              isActive={wallpaper.id === activeId}
              isSelected={wallpaper.id === selectedId}
              onSelect={() => onSelect(wallpaper)}
              onApply={() => onSetActive(wallpaper.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
