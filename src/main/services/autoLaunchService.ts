import AutoLaunch from 'auto-launch'
import { app } from 'electron'

let autoLauncher: AutoLaunch | null = null

function getAutoLauncher(): AutoLaunch {
  if (!autoLauncher) {
    autoLauncher = new AutoLaunch({
      name: 'VidWall',
      path: app.getPath('exe'),
      isHidden: true
    })
  }
  return autoLauncher
}

export async function setAutoStart(enabled: boolean): Promise<void> {
  // Only allow auto-launch when running as a packaged app.
  // In dev mode, app.getPath('exe') points to node_modules/electron/dist/electron.exe
  // which would launch the default Electron page instead of VidWall.
  if (!app.isPackaged) {
    console.warn('[AutoLaunch] Skipping — app is not packaged (dev mode)')
    return
  }

  const launcher = getAutoLauncher()
  try {
    if (enabled) {
      await launcher.enable()
    } else {
      await launcher.disable()
    }
  } catch (err) {
    console.error('[AutoLaunch] Failed to set auto-start:', err)
  }
}

export async function isAutoStartEnabled(): Promise<boolean> {
  try {
    return await getAutoLauncher().isEnabled()
  } catch {
    return false
  }
}
