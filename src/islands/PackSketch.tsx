import { useEffect, useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import type { TableEngine } from '../audio/TableEngine'

const SKETCH_SECONDS = 24

/** A short idea of how a pack sounds, played by the synthesizers of the app. */
export default function PackSketch({ listen, stop, name }: { listen: string; stop: string; name: string }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const engineRef = useRef<TableEngine | null>(null)
  const timers = useRef<number[]>([])

  const end = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    void engineRef.current?.destroy()
    engineRef.current = null
    setIsPlaying(false)
  }

  useEffect(() => () => {
    timers.current.forEach(clearTimeout)
    void engineRef.current?.destroy()
  }, [])

  const play = async () => {
    setIsPlaying(true)
    const ctx = new AudioContext()
    try {
      await ctx.resume()
      const { TableEngine } = await import('../audio/TableEngine')
      const engine = new TableEngine(ctx)
      engineRef.current = engine
      engine.setBed('cosmic')
      timers.current = [
        window.setTimeout(() => engine.setSanity('broken'), 6000),
        window.setTimeout(() => engine.setMythos(3), 11_000),
        window.setTimeout(end, SKETCH_SECONDS * 1000)
      ]
    } catch {
      void ctx.close()
      setIsPlaying(false)
    }
  }

  return (
    <button type="button" className="button" aria-pressed={isPlaying} aria-label={`${isPlaying ? stop : listen}: ${name}`} onClick={() => (isPlaying ? end() : void play())}>
      {isPlaying ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isPlaying ? stop : listen}
    </button>
  )
}
