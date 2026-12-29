import { useCallback, useEffect, useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import { createFrameLoop } from '../abyss/frame-loop'
import { canPlay, endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'
import type { TableEngine } from '../audio/TableEngine'
import { SANITY_STOPS, sanityThreshold } from '../audio/table-rules'
import type { SanityThreshold } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { fallAt, sanityAt } from '../lib/descent'
import { createRecordRenderer } from './record-renderer'

interface Props {
  texts: Dictionary['home']['descent']
  sanity: Dictionary['home']['console']['sanity']
  failed: string
}

/** The same question of home.css. Without it, the four states are a list, and nothing moves. */
const MOVES = '(prefers-reduced-motion: no-preference) and (min-height: 34rem)'
/** Turns in a second: 33 1/3 a minute, slowed down to be read as a record and not as a fan. */
const SPEED = 0.18

/** The promise of the app, seen and heard: the page falls, the Sanity falls with it, and the record becomes the eye. */
export default function Descent({ texts, sanity, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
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
      const pose = { time: 0, turn: 0, fall: 0, gaze: { x: 0, y: 0 } }
      const pointer = { x: 0, y: 0 }
      let record: ReturnType<typeof createRecordRenderer> | null = null
      let isGone = false

      const resize = () => record?.resize(scene.clientWidth, scene.clientHeight)
      const emblem = new Image()
      emblem.src = '/emblem.webp'
      emblem.decode().then(() => {
        if (isGone) return
        record = createRecordRenderer(emblem)
        scene.prepend(record.canvas)
        resize()
        record.draw(pose)
        scene.classList.add('is-awake')
        record.canvas.addEventListener('webglcontextlost', () => scene.classList.remove('is-awake'))
      }).catch(() => {
        // No WebGL: the still record of the page stays
      })

      const loop = createFrameLoop((dt) => {
        const { top, height } = root.getBoundingClientRect()
        const goal = fallAt(-top / Math.max(1, height - innerHeight))
        pose.fall += (goal - pose.fall) * (1 - Math.exp(-dt / 0.14))
        pose.time += dt
        // A broken record drags, and the eye does not turn at all
        pose.turn += dt * SPEED * Math.PI * 2 * Math.max(0, 1 - pose.fall / 2.9)
        const eased = 1 - Math.exp(-dt / 0.16)
        pose.gaze.x += (pointer.x - pose.gaze.x) * eased
        pose.gaze.y += (pointer.y - pose.gaze.y) * eased
        record?.draw(pose)

        const average = sanityAt(pose.fall)
        countRef.current!.textContent = String(average)
        const next = sanityThreshold(average)
        if (next === thresholdRef.current) return
        thresholdRef.current = next
        setThreshold(next)
        engineRef.current?.setSanity(next)
      })

      const seeing = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) loop.start()
        else {
          loop.stop()
          silence()
        }
      })
      seeing.observe(root)
      const resizing = new ResizeObserver(resize)
      resizing.observe(scene)
      const follow = (e: PointerEvent) => {
        const { left, top, width, height } = scene.getBoundingClientRect()
        const clamp = (value: number) => Math.min(1, Math.max(-1, value))
        pointer.x = clamp((e.clientX - left - width / 2) / width)
        pointer.y = clamp((e.clientY - top - height / 2) / height)
      }
      root.addEventListener('pointermove', follow)

      undo = () => {
        isGone = true
        loop.stop()
        seeing.disconnect()
        resizing.disconnect()
        root.removeEventListener('pointermove', follow)
        scene.classList.remove('is-awake')
        record?.canvas.remove()
        record?.destroy()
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
          <span className="record-still"><img src="/emblem.webp" alt="" width="256" height="256" loading="lazy" /></span>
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
