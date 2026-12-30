import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import { CHASE_DISTANCES, CHASE_STYLES } from '../audio/chase.types'
import type { ChaseDistance, ChaseStyle } from '../audio/chase.types'
import type { TableEngine } from '../audio/TableEngine'
import { chaseBpm } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['console']['chase']
  /** Says that the distances can be touched. */
  hint: string
  failed: string
}

const ENDINGS = ['escaped', 'caught'] as const
type Ending = (typeof ENDINGS)[number]
const FAR_TO_NEAR = [...CHASE_DISTANCES].reverse()
const bpmText = (text: string, distance: ChaseDistance) => text.replace('{bpm}', String(chaseBpm(distance)))

/** The five distances of the chase, closer and louder, in four places. Each one beats at its own real pace, and plays when touched. */
export default function ChaseLadder({ texts, hint, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const chosenRef = useRef<ChaseDistance>(5)
  const placeRef = useRef<ChaseStyle>('foot')
  const [distance, setDistance] = useState<ChaseDistance>(5)
  const [place, setPlace] = useState<ChaseStyle>('foot')
  const { sound, engine, play, stop } = useTableSound(rootRef)
  /** How it ended. The sound of the ending is still playing. */
  const [ending, setEnding] = useState<Ending | null>(null)
  const isPlaying = sound === 'on' && ending === null

  const choose = (next: ChaseDistance) => {
    if (isPlaying && next === distance) {
      stop()
      return
    }
    chosenRef.current = next
    setDistance(next)
    run()
  }
  const run = () => {
    setEnding(null)
    const start = (table: TableEngine) => {
      table.setChaseStyle(placeRef.current)
      table.setChase(chosenRef.current)
    }
    if (sound === 'on' && engine.current) start(engine.current)
    else void play(start)
  }
  const move = (next: ChaseStyle) => {
    placeRef.current = next
    setPlace(next)
    run()
  }
  const end = (how: Ending) => {
    engine.current?.endChase(how)
    setEnding(how)
  }

  const heard = ending ? texts[ending === 'escaped' ? 'hearEscaped' : 'hearCaught'] : bpmText(texts.hear, distance)
  const line = sound === 'failed' ? failed : sound === 'on' ? heard : hint

  return (
    <div className="ladder-box" ref={rootRef} data-chase={isPlaying ? distance : undefined}>
      <div className="ladder-places" role="group" aria-label={texts.place}>
        {CHASE_STYLES.map((id) => <button key={id} type="button" aria-pressed={id === place} onClick={() => move(id)}>{texts.places[id]}</button>)}
      </div>
      <ol className="ladder">
        {FAR_TO_NEAR.map((step, i) => {
          const isOn = isPlaying && step === distance
          return (
            <li key={step} style={{ '--near': i / 4, '--beat': `${(60 / chaseBpm(step)).toFixed(3)}s` } as CSSProperties}>
              <button type="button" aria-pressed={isOn} onClick={() => choose(step)}>
                <span className="ladder-beat" aria-hidden="true"></span>
                <strong>{texts.distances[step]}</strong>
                <span className="numeric">{bpmText(texts.bpm, step)}</span>
                {isOn ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="ladder-ends">
        {ENDINGS.map((how) => <button key={how} type="button" className="button" disabled={!isPlaying} onClick={() => end(how)}>{texts[how]}</button>)}
      </div>
      <p className="demo-heard" role="status">{line}</p>
    </div>
  )
}
