import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import { CHASE_DISTANCES } from '../audio/chase.types'
import type { ChaseDistance } from '../audio/chase.types'
import { chaseBpm } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['console']['chase']
  /** Says that the distances can be touched. */
  hint: string
  failed: string
}

const FAR_TO_NEAR = [...CHASE_DISTANCES].reverse()
const bpmText = (text: string, distance: ChaseDistance) => text.replace('{bpm}', String(chaseBpm(distance)))

/** The five distances of the chase, closer and louder. Each one beats at its own real pace, and plays when touched. */
export default function ChaseLadder({ texts, hint, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const chosenRef = useRef<ChaseDistance>(5)
  const [distance, setDistance] = useState<ChaseDistance>(5)
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const isPlaying = sound === 'on'

  const choose = (next: ChaseDistance) => {
    if (isPlaying && next === distance) {
      stop()
      return
    }
    chosenRef.current = next
    setDistance(next)
    if (isPlaying) engine.current?.setChase(next)
    else void play((table) => table.setChase(chosenRef.current))
  }

  return (
    <div className="ladder-box" ref={rootRef} data-chase={isPlaying ? distance : undefined}>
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
      <p className="demo-heard" role="status">{sound === 'failed' ? failed : isPlaying ? bpmText(texts.hear, distance) : hint}</p>
    </div>
  )
}
