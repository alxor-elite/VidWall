import { useState } from 'react'

interface AddWallpaperModalProps {
  onClose: () => void
  onAdded: () => void
}

export default function AddWallpaperModal({ onClose, onAdded }: AddWallpaperModalProps) {
  const [filePath, setFilePath] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleBrowse = async () => {
    const path = await window.api.openFileDialog()
    if (path) {
      setFilePath(path)
      const fileName = path.split(/[\\/]/).pop()?.replace(/\.[^/.]+$/, '') || ''
      if (!name) setName(fileName)
    }
  }

  const handleAdd = async () => {
    if (!filePath) return setError('Select a file first')
    setLoading(true)
    setError('')
    try {
      const ext = filePath.split('.').pop()?.toLowerCase() || ''
      const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
      const type = imageExts.includes(ext) ? 'image' as const : 'video' as const
      await window.api.addWallpaper({ filePath, name: name || 'Untitled', type })
      onAdded()
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  const fileName = filePath ? filePath.split(/[\\/]/).pop() : null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-bg-secondary rounded-xl w-[400px] border border-border" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <h2 className="text-[13px] font-semibold">Add Wallpaper</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors text-lg leading-none">&times;</button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {/* File picker */}
          <button
            onClick={handleBrowse}
            className="w-full py-6 rounded-lg border border-dashed border-border hover:border-border-light bg-bg-card hover:bg-bg-card-hover transition-colors flex flex-col items-center gap-2"
          >
            {fileName ? (
              <>
                <p className="text-[11px] font-medium text-text-primary">{fileName}</p>
                <p className="text-[10px] text-text-muted">Click to change</p>
              </>
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-text-muted">
                  <path d="M12 16V6m0 0l-4 4m4-4l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M4 18h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <p className="text-[11px] text-text-secondary">Select a file</p>
                <p className="text-[9px] text-text-muted">MP4, WebM, MKV, AVI, MOV, JPG, PNG, GIF, WebP</p>
              </>
            )}
          </button>

          {/* Name */}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="w-full px-3 py-2 bg-bg-card border border-border rounded-lg text-[12px] text-text-primary placeholder-text-muted focus:outline-none focus:border-border-light transition-colors"
          />

          {/* Import */}
          <button
            onClick={handleAdd}
            disabled={loading || !filePath}
            className="w-full py-2 bg-accent text-bg-primary rounded-lg text-[12px] font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-accent-dim active:scale-[0.98] transition-all"
          >
            {loading ? 'Importing...' : 'Import'}
          </button>

          {error && <p className="text-[10px] text-danger">{error}</p>}

          {/* motionbgs link */}
          <div className="pt-2 border-t border-border text-center">
            <p className="text-[10px] text-text-muted mb-1.5">Need wallpapers?</p>
            <button
              onClick={() => window.open('https://motionbgs.com/', '_blank')}
              className="text-[11px] text-accent hover:underline"
            >
              Browse motionbgs.com
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
