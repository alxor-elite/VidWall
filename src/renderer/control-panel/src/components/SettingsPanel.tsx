import type { AppSettings } from '../../../../shared/types'

interface SettingsPanelProps {
  settings: AppSettings
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors focus:outline-none ${
        checked ? 'bg-accent' : 'bg-border-light'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full transition-transform ${
          checked ? 'translate-x-[18px] bg-bg-primary' : 'translate-x-[2px] bg-text-muted'
        } mt-[2px]`}
      />
    </button>
  )
}

function Row({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="pr-4">
        <p className="text-[12px] font-medium text-text-primary">{label}</p>
        {desc && <p className="text-[10px] text-text-muted mt-0.5">{desc}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export default function SettingsPanel({ settings }: SettingsPanelProps) {
  const set = (key: string, value: string) => window.api.setSetting(key, value)

  return (
    <div className="max-w-[520px]">
      <h2 className="text-[16px] font-semibold mb-5">Settings</h2>

      <div className="space-y-5">
        {/* General */}
        <section>
          <h3 className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">General</h3>
          <div className="bg-bg-card rounded-lg px-4 border border-border">
            <Row label="Launch at startup" desc="Auto-start with Windows">
              <Toggle checked={settings.auto_start} onChange={(v) => set('auto_start', String(v))} />
            </Row>
            <Row label="Wallpaper audio" desc="Play sound from videos">
              <Toggle checked={settings.audio_enabled} onChange={(v) => set('audio_enabled', String(v))} />
            </Row>
          </div>
        </section>

        {/* Performance */}
        <section>
          <h3 className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">Performance</h3>
          <div className="bg-bg-card rounded-lg px-4 border border-border">
            {/* Mode */}
            <div className="py-3 border-b border-border">
              <p className="text-[12px] font-medium text-text-primary mb-2">Rendering mode</p>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { id: 'quality' as const, label: 'Quality', desc: 'No limit' },
                  { id: 'balanced' as const, label: 'Balanced', desc: '30 FPS' },
                  { id: 'battery' as const, label: 'Saver', desc: '15 FPS' }
                ]).map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => set('performance_mode', mode.id)}
                    className={`py-2 px-2 rounded-md text-center transition-colors ${
                      settings.performance_mode === mode.id
                        ? 'bg-bg-surface border border-accent/30 text-accent'
                        : 'bg-bg-input border border-border text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    <span className="block text-[11px] font-medium">{mode.label}</span>
                    <span className="block text-[9px] text-text-muted mt-0.5">{mode.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* FPS */}
            <div className="py-3 border-b border-border">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[12px] font-medium text-text-primary">Max framerate</p>
                <span className="text-[11px] font-mono text-accent">{settings.max_fps}</span>
              </div>
              <input
                type="range" min="15" max="60" step="5"
                value={settings.max_fps}
                onChange={(e) => set('max_fps', e.target.value)}
                className="w-full"
              />
              <div className="flex justify-between text-[9px] text-text-muted mt-1">
                <span>15</span><span>30</span><span>45</span><span>60</span>
              </div>
            </div>

            <Row label="Pause on fullscreen" desc="Pause when a game or fullscreen app is active">
              <Toggle checked={settings.pause_on_fullscreen} onChange={(v) => set('pause_on_fullscreen', String(v))} />
            </Row>
            <Row label="Pause on battery" desc="Pause when unplugged">
              <Toggle checked={settings.pause_on_battery} onChange={(v) => set('pause_on_battery', String(v))} />
            </Row>
          </div>
        </section>

        {/* About */}
        <section>
          <h3 className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">About</h3>
          <div className="bg-bg-card rounded-lg px-4 py-3 border border-border">
            <p className="text-[12px] font-medium">VidWall <span className="text-text-muted font-normal">v1.0.0</span></p>
            <p className="text-[10px] text-text-muted mt-0.5">Live desktop wallpaper engine for Windows</p>
          </div>
        </section>
      </div>
    </div>
  )
}
