import { useEffect, useRef } from 'react'
import type { IScannerControls } from '@zxing/browser'
export function Camera({ found, failed }: { found: (code: string) => void; failed: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const listener = useRef(found)
  listener.current = found
  useEffect(() => {
    let active = true,
      controls: IScannerControls | undefined
    async function start() {
      const { BrowserMultiFormatOneDReader } = await import('@zxing/browser')
      if (!active) return
      const reader = new BrowserMultiFormatOneDReader()
      controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } } },
        video.current!,
        (result) => {
          if (active && result) listener.current(result.getText())
        },
      )
      if (!active) controls.stop()
    }
    start().catch(() => {
      if (active) failed()
    })
    return () => {
      active = false
      controls?.stop()
    }
  }, [])
  return (
    <video
      ref={video}
      muted
      autoPlay
      playsInline
      style={{ height: 260, width: '100%', objectFit: 'cover', background: '#10251b' }}
    />
  )
}
