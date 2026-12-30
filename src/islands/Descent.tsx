import { useCallback, useEffect, useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import { createFrameLoop } from '../abyss/frame-loop'
import { canPlay, endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'
import type { TableEngine } from '../audio/TableEngine'
import { SANITY_STOPS, sanityThreshold } from '../audio/table-rules'
import type { SanityThreshold } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { createRecordMotion, fallAt, recordStill, sanityAt } from '../lib/descent'
import { createRecordFilm } from './record-film'

interface Props {
  texts: Dictionary['home']['descent']
  sanity: Dictionary['home']['console']['sanity']
  failed: string
}

/** The same question of home.css. Without it, the four states are a list, and nothing moves. */
const MOVES = '(prefers-reduced-motion: no-preference) and (min-height: 34rem)'

/** Just enough to round the steps of a wheel. More than that, and the record trails behind the page. */
const SETTLE_SECONDS = 0.03

/** The promise of the app, seen and heard: the page falls, the Sanity falls with it, and the record breaks until something looks back. */
export default function Descent({ texts, sanity, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const filmRef = useRef<HTMLCanvasElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const engineRef = useRef<TableEngine | null>(null)
  const turnRef = useRef<Turn | null>(null)
  const thresholdRef = useRef<SanityThreshold>('normal')
  const [threshold, setThreshold] = useState<SanityThreshold>('normal')
  const [sound, setSound] = useState<'off' | 'on' | 'failed'>('off')

  const fadeOut = useCallback(() => {
    void engineRef.current?.destroy()
    engineRef.current = null
    setSound('off')
  }, [])
  const silence = useCallback(() => {
    if (!turnRef.current || !hasTurn(turnRef.current)) return
    fadeOut()
    endTurn(turnRef.current)
  }, [fadeOut])

  useEffect(() => {
    const [root, scene] = [rootRef.current!, sceneRef.current!]
    const moves = matchMedia(MOVES)
    let undo = () => {}

    const start = () => {
      const canvas = filmRef.current!
      const film = createRecordFilm(canvas, (isReady) => scene.classList.toggle('is-awake', isReady))
      const move = createRecordMotion()
      const pointer = { x: 0, y: 0 }
      const drift = { x: 0, y: 0 }
      let progress = 0

      const loop = createFrameLoop((dt) => {
        const { top, height } = root.getBoundingClientRect()
        const goal = Math.min(1, Math.max(0, -top / Math.max(1, height - innerHeight)))
        progress += (goal - progress) * (1 - Math.exp(-dt / SETTLE_SECONDS))
        if (Math.abs(goal - progress) < 0.0005) progress = goal
        film?.draw(progress, dt, move(progress, dt))
        // Whoever looks leans a little, and the lamp is never still
        const eased = 1 - Math.exp(-dt / 0.3)
        drift.x += (pointer.x - drift.x) * eased
        drift.y += (pointer.y - drift.y) * eased
        canvas.style.transform = `translate3d(${(-drift.x * 12).toFixed(2)}px, ${(-drift.y * 9).toFixed(2)}px, 0) scale(1.03)`

        const average = sanityAt(fallAt(progress))
        countRef.current!.textContent = String(average)
        const next = sanityThreshold(average)
        if (next === thresholdRef.current) return
        thresholdRef.current = next
        setThreshold(next)
        engineRef.current?.setSanity(next)
      })

      const resizing = new ResizeObserver(() => film?.resize(scene.clientWidth, scene.clientHeight))
      // The film is read some screens before it is seen, so that it is whole when the page gets there
      const nearing = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return
        nearing.disconnect()
        resizing.observe(scene)
      }, { rootMargin: '300% 0px' })
      nearing.observe(root)
      const seeing = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) loop.start()
        else {
          loop.stop()
          silence()
        }
      })
      seeing.observe(root)
      const follow = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const { left, top, width, height } = scene.getBoundingClientRect()
        pointer.x = ((e.clientX - left) / width) * 2 - 1
        pointer.y = ((e.clientY - top) / height) * 2 - 1
      }
      root.addEventListener('pointermove', follow)

      undo = () => {
        loop.stop()
        nearing.disconnect()
        seeing.disconnect()
        resizing.disconnect()
        root.removeEventListener('pointermove', follow)
        scene.classList.remove('is-awake')
        film?.destroy()
      }
    }

    const sync = () => {
      undo()
      undo = () => {}
      if (moves.matches) start()
    }
    sync()
    moves.addEventListener('change', sync)
    return () => {
      moves.removeEventListener('change', sync)
      undo()
      silence()
    }
  }, [silence])

  const play = async () => {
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
      const engine = new TableEngine(ctx)
      engineRef.current = engine
      engine.setBed('waltz')
      engine.setSanity(thresholdRef.current)
    } catch {
      if (!hasTurn(turn)) return
      silence()
      setSound('failed')
    }
  }

  const isPlaying = sound === 'on'
  return (
    <div className="descent" ref={rootRef} data-sanity={threshold}>
      <div className="descent-view">
        <div className="descent-scene" ref={sceneRef} aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={recordStill('tall')} type="image/webp" />
            <img src={recordStill('wide')} alt="" width="1440" height="900" loading="lazy" decoding="async" />
          </picture>
          <canvas ref={filmRef}></canvas>
        </div>
        <div className="descent-head">
          <h2 id="descent-title">{texts.title}</h2>
          <p>{texts.text}</p>
        </div>
        <div className="descent-state">
          <p className="descent-count" aria-hidden="true">{sanity.title} <span className="numeric" ref={countRef}>{SANITY_STOPS[0].value}</span></p>
          <ol>
            {SANITY_STOPS.map(({ threshold: id, value }) => (
              <li key={id} data-on={id === threshold || undefined}><strong>{sanity.stops[id]} <span className="numeric">{value}</span></strong><p>{sanity.hear[id]}</p></li>
            ))}
          </ol>
          <button type="button" className="button hear-fall" aria-pressed={isPlaying} onClick={() => (isPlaying ? silence() : void play())}>
            {isPlaying ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isPlaying ? texts.stop : texts.hear}
          </button>
          {sound === 'failed' && <p role="alert">{failed}</p>}
        </div>
      </div>
    </div>
  )
}
