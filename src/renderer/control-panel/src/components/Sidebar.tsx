interface SidebarProps {
  currentPage: string
  onPageChange: (page: 'library' | 'settings') => void
  onAddNew: () => void
}

function LibraryIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke={active ? '#00FFB2' : 'currentColor'} strokeWidth="1.2" />
      <rect x="9" y="1" width="6" height="6" rx="1" stroke={active ? '#00FFB2' : 'currentColor'} strokeWidth="1.2" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke={active ? '#00FFB2' : 'currentColor'} strokeWidth="1.2" />
      <rect x="9" y="9" width="6" height="6" rx="1" stroke={active ? '#00FFB2' : 'currentColor'} strokeWidth="1.2" />
    </svg>
  )
}

function SettingsIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.5" stroke={active ? '#00FFB2' : 'currentColor'} strokeWidth="1.2" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" stroke={active ? '#00FFB2' : 'currentColor'} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

const navItems = [
  { id: 'library' as const, label: 'Library', Icon: LibraryIcon },
  { id: 'settings' as const, label: 'Settings', Icon: SettingsIcon }
]

export default function Sidebar({ currentPage, onPageChange, onAddNew }: SidebarProps) {
  return (
    <aside className="w-[180px] bg-bg-secondary flex flex-col h-full select-none border-r border-border">
      {/* Logo */}
      <div className="px-4 pt-5 pb-4">
        <h1 className="text-[15px] font-bold tracking-wide">
          Vid<span className="text-accent">Wall</span>
        </h1>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2">
        {navItems.map((item) => {
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full text-left px-3 py-2 rounded-lg mb-0.5 flex items-center gap-2.5 text-[12px] font-medium transition-colors ${
                isActive
                  ? 'bg-bg-surface text-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-surface'
              }`}
            >
              <item.Icon active={isActive} />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-2 space-y-1.5">
        <button
          onClick={() => window.open('https://motionbgs.com/', '_blank')}
          className="w-full py-1.5 text-[11px] text-text-muted hover:text-text-secondary transition-colors"
        >
          Browse motionbgs.com
        </button>
        <button
          onClick={onAddNew}
          className="w-full py-2 bg-accent text-bg-primary rounded-lg text-[12px] font-semibold transition-colors hover:bg-accent-dim active:scale-[0.98]"
        >
          + Add Wallpaper
        </button>
      </div>
    </aside>
  )
}
