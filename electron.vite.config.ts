import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        external: ['koffi', 'better-sqlite3', 'fsevents']
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: {
          controlPanel: resolve(__dirname, 'src/preload/controlPanel.ts'),
          wallpaper: resolve(__dirname, 'src/preload/wallpaper.ts')
        }
      }
    }
  },
  renderer: {
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        input: {
          'control-panel': resolve(__dirname, 'src/renderer/control-panel/index.html'),
          wallpaper: resolve(__dirname, 'src/renderer/wallpaper/index.html')
        }
      }
    }
  }
})
