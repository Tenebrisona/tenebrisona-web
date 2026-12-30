import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { canPlay, endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'
import type { TableEngine } from '../audio/TableEngine'

/** The engine of the mini-table for a small demonstration: it starts on a click, and rests when `root` leaves the screen. */
export function useTableSound(root: RefObject<HTMLElement | null>) {
  const engine = useRef<TableEngine | null>(null)
  const turnRef = useRef<Turn | null>(null)
  const [sound, setSound] = useState<'off' | 'on' | 'failed'>('off')

  const fadeOut = useCallback(() => {
    void engine.current?.destroy()
    engine.current = null
    setSound('off')
  }, [])
  const stop = useCallback(() => {
    if (!turnRef.current || !hasTurn(turnRef.current)) return
    fadeOut()
    endTurn(turnRef.current)
  }, [fadeOut])

  useEffect(() => {
    const seeing = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
    })
    seeing.observe(root.current!)
    return () => {
      seeing.disconnect()
      stop()
    }
  }, [root, stop])

  /** Call it inside the click. `setUp` runs when the engine is ready, and reads what was chosen meanwhile. */
  const play = async (setUp: (engine: TableEngine) => void | Promise<void>) => {
    if (!canPlay()) {
      setSound('failed')
      return
    }
    setSound('on')
    const turn = { onLost: fadeOut }
    turnRef.current = turn
    const ctx = takeTurn(turn)
    try {
      await ctx.resume()
      const { TableEngine } = await import('../audio/TableEngine')
      if (!hasTurn(turn)) return
      engine.current = new TableEngine(ctx)
      await setUp(engine.current)
    } catch {
      if (!hasTurn(turn)) return
      stop()
      setSound('failed')
    }
  }

  return { sound, engine, play, stop }
}
