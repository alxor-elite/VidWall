import koffi from 'koffi'

// Load user32.dll
const user32 = koffi.load('user32.dll')

// Callback prototype for EnumWindows
// Must be registered before use. Returns int (BOOL): 1 = continue, 0 = stop
const WNDENUMPROC = koffi.proto('int __stdcall EnumWindowsCallback(void *hwnd, intptr_t lParam)')

// Win32 API functions using simple types for maximum compatibility
export const FindWindowW = user32.func(
  'void * __stdcall FindWindowW(str16 lpClassName, str16 lpWindowName)'
)

export const FindWindowExW = user32.func(
  'void * __stdcall FindWindowExW(void *hWndParent, void *hWndChildAfter, str16 lpszClass, str16 lpszWindow)'
)

export const SendMessageTimeoutW = user32.func(
  'intptr_t __stdcall SendMessageTimeoutW(void *hWnd, uint32 Msg, uintptr_t wParam, intptr_t lParam, uint32 fuFlags, uint32 uTimeout, _Out_ uint32 *lpdwResult)'
)

export const EnumWindows = user32.func(
  'int __stdcall EnumWindows(EnumWindowsCallback *lpEnumFunc, intptr_t lParam)'
)

export const SetParent = user32.func(
  'void * __stdcall SetParent(void *hWndChild, void *hWndNewParent)'
)

export const ShowWindow = user32.func(
  'int __stdcall ShowWindow(void *hWnd, int nCmdShow)'
)

export const GetWindowLongPtrW = user32.func(
  'intptr_t __stdcall GetWindowLongPtrW(void *hWnd, int nIndex)'
)

export const SetWindowLongPtrW = user32.func(
  'intptr_t __stdcall SetWindowLongPtrW(void *hWnd, int nIndex, intptr_t dwNewLong)'
)

export const SetWindowPos = user32.func(
  'int __stdcall SetWindowPos(void *hWnd, void *hWndInsertAfter, int X, int Y, int cx, int cy, uint32 uFlags)'
)

export const GetForegroundWindow = user32.func(
  'void * __stdcall GetForegroundWindow()'
)

// RECT structure for GetWindowRect
export const RECT = koffi.struct('RECT', {
  left: 'long',
  top: 'long',
  right: 'long',
  bottom: 'long'
})

export const GetWindowRect = user32.func(
  'int __stdcall GetWindowRect(void *hWnd, _Out_ RECT *lpRect)'
)

export const InvalidateRect = user32.func(
  'int __stdcall InvalidateRect(void *hWnd, void *lpRect, int bErase)'
)

export const UpdateWindow = user32.func(
  'int __stdcall UpdateWindow(void *hWnd)'
)

export const GetClassNameW = user32.func(
  'int __stdcall GetClassNameW(void *hWnd, void *lpClassName, int nMaxCount)'
)

/** Helper: get window class name as a string */
export function getWindowClassName(hwnd: unknown): string {
  const buf = Buffer.alloc(512)
  const len = GetClassNameW(hwnd, buf, 256)
  if (len <= 0) return ''
  return buf.toString('utf16le', 0, len * 2)
}

// Constants
export const SW_SHOWMAXIMIZED = 3
export const SW_SHOW = 5
export const SW_HIDE = 0
export const GWL_EXSTYLE = -20
export const GWL_STYLE = -16
export const WS_EX_LAYERED = 0x80000
export const WS_EX_TRANSPARENT = 0x00000020
export const WS_EX_TOOLWINDOW = 0x00000080
export const WS_EX_NOACTIVATE = 0x08000000
export const WS_CHILD = 0x40000000
export const SMTO_NORMAL = 0x0000
export const WM_SPAWN_WORKER = 0x052C
export const SWP_NOACTIVATE = 0x0010
export const SWP_SHOWWINDOW = 0x0040
export const SWP_FRAMECHANGED = 0x0020
export const SWP_NOMOVE = 0x0002
export const SWP_NOSIZE = 0x0001
export const SWP_NOZORDER = 0x0004
export const HWND_BOTTOM = 1
export const HWND_TOP = 0

/**
 * Convert Electron's getNativeWindowHandle() Buffer to a numeric pointer value.
 * On 64-bit Windows the buffer is 8 bytes; on 32-bit it's 4.
 */
export function bufferToHwnd(buffer: Buffer): number {
  if (buffer.length >= 8) {
    // Read as 64-bit, but HWND values on Windows fit in a JS safe integer
    const low = buffer.readUInt32LE(0)
    const high = buffer.readUInt32LE(4)
    return low + high * 0x100000000
  }
  return buffer.readUInt32LE(0)
}
