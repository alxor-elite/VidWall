import { BrowserWindow, screen } from 'electron'
import {
  FindWindowW,
  FindWindowExW,
  SendMessageTimeoutW,
  EnumWindows,
  SetParent,
  ShowWindow,
  SetWindowPos,
  GetWindowLongPtrW,
  SetWindowLongPtrW,
  GetWindowRect,
  InvalidateRect,
  UpdateWindow,
  bufferToHwnd,
  SW_SHOW,
  SW_HIDE,
  GWL_EXSTYLE,
  GWL_STYLE,
  WS_EX_TOOLWINDOW,
  WS_EX_NOACTIVATE,
  WS_CHILD,
  SMTO_NORMAL,
  WM_SPAWN_WORKER,
  SWP_NOACTIVATE,
  SWP_SHOWWINDOW,
  SWP_FRAMECHANGED,
  SWP_NOZORDER,
  SWP_NOMOVE,
  HWND_BOTTOM,
  HWND_TOP
} from './win32'

let isAttached = false
let parentHwnd: unknown = null
let attachMode = ''

/**
 * Attach a BrowserWindow behind the desktop icons.
 *
 * Win10: 0x052C moves SHELLDLL_DefView into a WorkerW. We find the next
 *        sibling WorkerW and parent our window there.
 * Win11: DefView stays in Progman. We parent directly to Progman and
 *        tell Electron to render (showInactive) so the compositor paints.
 */
export function attachToDesktop(window: BrowserWindow): boolean {
  try {
    // ── Step 1: Find Progman ──
    const progman = FindWindowW('Progman', null)
    if (!progman) {
      console.error('[WallpaperAttach] Could not find Progman window')
      return false
    }
    console.log('[WallpaperAttach] Found Progman')

    // ── Step 2: Spawn WorkerW via undocumented message ──
    const resultBuf = [0]
    SendMessageTimeoutW(progman, WM_SPAWN_WORKER, 0x000D, 0, SMTO_NORMAL, 1000, resultBuf)
    SendMessageTimeoutW(progman, WM_SPAWN_WORKER, 0x000D, 0, SMTO_NORMAL, 1000, resultBuf)

    // ── Step 3: Classic approach — find WorkerW behind SHELLDLL_DefView ──
    let defViewParent: unknown = null
    let targetWorkerW: unknown = null

    try {
      EnumWindows((hwnd: unknown) => {
        const defView = FindWindowExW(hwnd, null, 'SHELLDLL_DefView', null)
        if (defView) {
          defViewParent = hwnd
          const nextWorker = FindWindowExW(null, hwnd, 'WorkerW', null)
          if (nextWorker) targetWorkerW = nextWorker
          return 0
        }
        return 1
      }, 0)
    } catch (err) {
      console.error('[WallpaperAttach] EnumWindows error:', err)
    }

    // Win10 path: DefView moved to a WorkerW → sibling WorkerW is our target
    if (targetWorkerW && defViewParent !== progman) {
      console.log('[WallpaperAttach] Strategy: Classic WorkerW (Win10)')
      return doAttach(window, targetWorkerW, 'workerW')
    }

    // ── Step 4: Win11 — DefView stayed in Progman ──
    console.log('[WallpaperAttach] Win11 path: DefView is under Progman')

    // Hide every WorkerW spawned by 0x052C so they don't cover our content
    let ww = FindWindowExW(null, null, 'WorkerW', null)
    while (ww) {
      const child = FindWindowExW(ww, null, null, null)
      if (!child) {
        ShowWindow(ww, SW_HIDE)
      }
      ww = FindWindowExW(null, ww, 'WorkerW', null)
    }

    // Parent directly to Progman
    console.log('[WallpaperAttach] Strategy: Progman direct (Win11)')
    return doAttach(window, progman, 'progman')
  } catch (err) {
    console.error('[WallpaperAttach] Failed to attach:', err)
    return false
  }
}

function doAttach(window: BrowserWindow, parent: unknown, mode: string): boolean {
  parentHwnd = parent
  attachMode = mode

  const hwndBuffer = window.getNativeWindowHandle()
  const hwnd = bufferToHwnd(hwndBuffer)
  console.log('[WallpaperAttach] Our HWND:', hwnd, '| Mode:', mode)

  // ── Style tweaks ──
  const exStyle = Number(GetWindowLongPtrW(hwnd, GWL_EXSTYLE))
  SetWindowLongPtrW(hwnd, GWL_EXSTYLE, exStyle | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE)

  const style = Number(GetWindowLongPtrW(hwnd, GWL_STYLE))
  SetWindowLongPtrW(hwnd, GWL_STYLE, (style | WS_CHILD) & ~0x80000000) // +CHILD -POPUP

  // ── Reparent ──
  let ok = SetParent(hwnd, parent)
  if (!ok) {
    console.warn('[WallpaperAttach] SetParent with WS_CHILD failed, retrying without')
    SetWindowLongPtrW(hwnd, GWL_STYLE, style) // revert
    ok = SetParent(hwnd, parent)
    if (!ok) {
      console.error('[WallpaperAttach] SetParent failed completely')
      return false
    }
  }
  console.log('[WallpaperAttach] SetParent: success')

  // ── Size: use parent rect, fall back to display metrics ──
  const primaryDisplay = screen.getPrimaryDisplay()
  let w = primaryDisplay.size.width
  let h = primaryDisplay.size.height
  try {
    const r = { left: 0, top: 0, right: 0, bottom: 0 }
    GetWindowRect(parent, r)
    const pw = r.right - r.left
    const ph = r.bottom - r.top
    if (pw > 0 && ph > 0) { w = pw; h = ph }
  } catch { /* keep display size */ }
  console.log('[WallpaperAttach] Target size:', w, 'x', h)

  // ── Position: fill parent, z-order at top (we're inside the desktop layer) ──
  SetWindowPos(hwnd, HWND_TOP, 0, 0, w, h,
    SWP_NOACTIVATE | SWP_SHOWWINDOW | SWP_FRAMECHANGED)

  ShowWindow(hwnd, SW_SHOW)

  // Tell Electron the window is visible so Chromium's compositor starts painting.
  // Without this the renderer stays idle because BrowserWindow thinks show=false.
  window.showInactive()

  // Nudge compositor: resize ±1px then back
  SetWindowPos(hwnd, null, 0, 0, w + 1, h, SWP_NOACTIVATE | SWP_NOZORDER | SWP_NOMOVE)
  SetWindowPos(hwnd, null, 0, 0, w, h, SWP_NOACTIVATE | SWP_NOZORDER | SWP_NOMOVE)
  window.webContents.invalidate()

  // Force parent repaint
  try {
    InvalidateRect(parent, null, 1)
    UpdateWindow(parent)
  } catch { /* non-fatal */ }

  isAttached = true
  console.log('[WallpaperAttach] Attached OK (' + w + 'x' + h + ') mode=' + mode)
  return true
}

/**
 * Detach the BrowserWindow from the desktop
 */
export function detachFromDesktop(window: BrowserWindow): void {
  if (!isAttached) return

  try {
    const hwndBuffer = window.getNativeWindowHandle()
    const hwnd = bufferToHwnd(hwndBuffer)

    const style = Number(GetWindowLongPtrW(hwnd, GWL_STYLE))
    SetWindowLongPtrW(hwnd, GWL_STYLE, style & ~WS_CHILD)

    SetParent(hwnd, null)
    isAttached = false
    attachMode = ''
    parentHwnd = null
    console.log('[WallpaperAttach] Detached from desktop')
  } catch (err) {
    console.error('[WallpaperAttach] Failed to detach:', err)
  }
}

export function reattachToDesktop(window: BrowserWindow): boolean {
  detachFromDesktop(window)
  return attachToDesktop(window)
}

export function getIsAttached(): boolean {
  return isAttached
}

export function getAttachMode(): string {
  return attachMode
}
