import { useRef, useEffect } from 'react'
import type { Wallpaper } from '../../../../shared/types'

interface VideoRendererProps {
  wallpaper: Wallpaper
  isPaused: boolean
  muted: boolean
  maxFps: number
}

export default function VideoRenderer({
  wallpaper,
  isPaused,
  muted,
  maxFps
}: VideoRendererProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animFrameRef = useRef<number>(0)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isPaused) {
      video.pause()
    } else {
      video.play().catch(() => {})
    }
  }, [isPaused])

  useEffect(() => {
    const video = videoRef.current
    if (video) video.muted = muted
  }, [muted])

  // FPS throttling: use canvas rendering when maxFps < 60
  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || maxFps >= 60) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const interval = 1000 / maxFps
    let lastTime = 0

    const draw = (time: number): void => {
      animFrameRef.current = requestAnimationFrame(draw)
      if (time - lastTime < interval) return
      lastTime = time

      if (video.readyState >= 2) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.drawImage(video, 0, 0)
      }
    }

    animFrameRef.current = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [maxFps])

  const src = wallpaper.source_path
    ? `media:///${wallpaper.source_path.replace(/\\/g, '/')}`
    : undefined

  if (!src) return <div className="w-full h-full bg-black" />

  const useThrottling = maxFps < 60

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        autoPlay
        loop
        muted={muted}
        playsInline
        className="w-full h-full object-cover"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          display: useThrottling ? 'none' : 'block'
        }}
      />
      {useThrottling && (
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover"
          style={{ position: 'absolute', top: 0, left: 0 }}
        />
      )}
    </>
  )
}
