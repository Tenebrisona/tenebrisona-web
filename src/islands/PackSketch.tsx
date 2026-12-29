import { useEffect, useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import type { TableEngine } from '../audio/TableEngine'
import { endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'

const SKETCH_SECONDS = 24

/** A short idea of how a pack sounds, played with the sounds that come with the app. */
export default function PackSketch({ listen, stop, name }: { listen: string; stop: string; name: string }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const engineRef = useRef<TableEngine | null>(null)
  const timers = useRef<number[]>([])
  const turnRef = useRef<Turn | null>(null)

  const fadeOut = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    void engineRef.current?.destroy()
    engineRef.current = null
    setIsPlaying(false)
  }
  const end = () => {
    fadeOut()
    if (turnRef.current) endTurn(turnRef.current)
  }

  useEffect(() => () => {
    if (turnRef.current && hasTurn(turnRef.current)) {
      turnRef.current.onLost()
      endTurn(turnRef.current)
    }
  }, [])

  const play = async () => {
    setIsPlaying(true)
    const turn = { onLost: fadeOut }
    turnRef.current = turn
    const ctx = takeTurn(turn)
    try {
      await ctx.resume()
      const { TableEngine } = await import('../audio/TableEngine')
      if (!hasTurn(turn)) return
      const engine = new TableEngine(ctx)
      engineRef.current = engine
      engine.setBed('cosmic')
      timers.current = [
        window.setTimeout(() => engine.setSanity('broken'), 6000),
        window.setTimeout(() => engine.setMythos(3), 11_000),
        window.setTimeout(end, SKETCH_SECONDS * 1000)
      ]
    } catch {
      if (hasTurn(turn)) end()
    }
  }

  return (
    <button type="button" className="button" aria-pressed={isPlaying} aria-label={`${isPlaying ? stop : listen}: ${name}`} onClick={() => (isPlaying ? end() : void play())}>
      {isPlaying ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isPlaying ? stop : listen}
    </button>
  )
}
