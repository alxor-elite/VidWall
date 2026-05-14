import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import WallpaperGrid from './components/WallpaperGrid'
import PreviewPanel from './components/PreviewPanel'
import NowPlayingBar from './components/NowPlayingBar'
import AddWallpaperModal from './components/AddWallpaperModal'
import SettingsPanel from './components/SettingsPanel'
import type { Wallpaper, AppSettings } from '../../../shared/types'

type Page = 'library' | 'settings'

declare global {
  interface Window {
    api: import('../../../preload/controlPanel').ControlPanelApi
  }
}

export default function App() {
  const [page, setPage] = useState<Page>('library')
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([])
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [activeWallpaperId, setActiveWallpaperId] = useState<number | null>(null)
  const [selectedWallpaper, setSelectedWallpaper] = useState<Wallpaper | null>(null)
  const [loading, setLoading] = useState(true)

  const loadWallpapers = async () => {
    try {
      const list = await window.api.getWallpapers()
      console.log('[ControlPanel] Loaded wallpapers:', list?.length ?? 0)
      setWallpapers(Array.isArray(list) ? list : [])
    } catch (err) {
      console.error('[ControlPanel] Failed to load wallpapers:', err)
      setWallpapers([])
    } finally {
      setLoading(false)
    }
  }

  const loadSettings = async () => {
    try {
      const s = await window.api.getSettings()
      setSettings(s)
      setActiveWallpaperId(s.current_wallpaper_id)
    } catch (err) {
      console.error('[ControlPanel] Failed to load settings:', err)
    }
  }

  useEffect(() => {
    loadWallpapers()
    loadSettings()
    window.api.onSettingsChanged((s) => {
      setSettings(s)
      setActiveWallpaperId(s.current_wallpaper_id)
    })
  }, [])

  const handleSetActive = async (id: number) => {
    await window.api.setActiveWallpaper(id)
    setActiveWallpaperId(id)
  }

  const handleStop = async () => {
    await window.api.stopWallpaper()
    setActiveWallpaperId(null)
  }

  const handleRemove = async (id: number) => {
    await window.api.removeWallpaper(id)
    if (activeWallpaperId === id) setActiveWallpaperId(null)
    if (selectedWallpaper?.id === id) setSelectedWallpaper(null)
    loadWallpapers()
  }

  const handleToggleFavorite = async (id: number) => {
    await window.api.toggleFavorite(id)
    loadWallpapers()
  }

  const handleWallpaperAdded = () => {
    setShowAddModal(false)
    loadWallpapers()
  }

  const activeWallpaper = wallpapers.find(w => w.id === activeWallpaperId) || null

  return (
    <div className="flex flex-col h-screen bg-bg-primary">
      <div className="flex flex-1 min-h-0">
        {/* Left sidebar */}
        <Sidebar
          currentPage={page}
          onPageChange={(p) => { setPage(p); setSelectedWallpaper(null) }}
          onAddNew={() => setShowAddModal(true)}
        />

        {/* Main content area */}
        <div className="flex flex-1 min-w-0">
          {page === 'library' && (
            <>
              {/* Center grid */}
              <div className="flex-1 overflow-y-auto p-5 min-w-0">
                <WallpaperGrid
                  wallpapers={wallpapers}
                  activeId={activeWallpaperId}
                  selectedId={selectedWallpaper?.id || null}
                  loading={loading}
                  onSelect={(wp) => setSelectedWallpaper(wp)}
                  onSetActive={handleSetActive}
                />
              </div>

              {/* Right preview panel */}
              {selectedWallpaper && (
                <PreviewPanel
                  wallpaper={selectedWallpaper}
                  isActive={selectedWallpaper.id === activeWallpaperId}
                  onApply={() => handleSetActive(selectedWallpaper.id)}
                  onRemove={() => handleRemove(selectedWallpaper.id)}
                  onToggleFavorite={() => handleToggleFavorite(selectedWallpaper.id)}
                  onClose={() => setSelectedWallpaper(null)}
                />
              )}
            </>
          )}

          {page === 'settings' && settings && (
            <div className="flex-1 overflow-y-auto p-5">
              <SettingsPanel settings={settings} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom now-playing bar */}
      <NowPlayingBar
        wallpaper={activeWallpaper}
        onStop={handleStop}
        onOpenLibrary={() => {
          setPage('library')
          if (activeWallpaper) setSelectedWallpaper(activeWallpaper)
        }}
      />

      {showAddModal && (
        <AddWallpaperModal
          onClose={() => setShowAddModal(false)}
          onAdded={handleWallpaperAdded}
        />
      )}
    </div>
  )
}
