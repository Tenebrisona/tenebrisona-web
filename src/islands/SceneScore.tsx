import { useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import type { MythosLevel } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { SCORE, scorePath } from '../lib/score'
import type { ScoreLayer } from '../lib/score'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['scenes']['score']
  mythos: Dictionary['home']['console']['mythos']
  failed: string
}

const LAYERS: readonly { id: ScoreLayer; opensAt: MythosLevel }[] = [
  { id: 'drums', opensAt: 3 },
  { id: 'choir', opensAt: 2 },
  { id: 'cello', opensAt: 1 }
]
const LEVELS: readonly MythosLevel[] = [1, 2, 3]
const NUMERALS = ['I', 'II', 'III']
const PATHS = Object.fromEntries(LAYERS.map(({ id }) => [id, scorePath(id)])) as Record<ScoreLayer, string>

/** A scene as a score: the layers run together, and the Mythos Meter opens and closes each one. */
export default function SceneScore({ texts, mythos, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const levelRef = useRef<MythosLevel>(1)
  const [level, setLevel] = useState<MythosLevel>(1)
  const [isRunning, setIsRunning] = useState(false)
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const isPlaying = sound === 'on'

  const choose = (next: MythosLevel) => {
    levelRef.current = next
    setLevel(next)
    engine.current?.setRitual(next)
  }
  const start = () => {
    setIsRunning(false)
    void play(async (table) => {
      await table.playRitual(() => levelRef.current)
      setIsRunning(true)
    })
  }

  return (
    <div className="score" ref={rootRef} data-playing={(isPlaying && isRunning) || undefined} data-level={level}>
      <div className="score-controls">
        <button type="button" className="button" aria-pressed={isPlaying} onClick={() => (isPlaying ? stop() : start())}>
          {isPlaying ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isPlaying ? texts.stop : texts.hear}
        </button>
        <div className="score-levels" role="group" aria-label={mythos.title}>
          {LEVELS.map((step, i) => (
            <button key={step} type="button" className="key" aria-pressed={step === level} onClick={() => choose(step)}>
              <span className="numeral" aria-hidden="true">{NUMERALS[i]}</span> {mythos.levels[i]}
            </button>
          ))}
        </div>
      </div>
      <ul className="score-layers">
        {LAYERS.map(({ id, opensAt }) => {
          const isOpen = level >= opensAt
          return (
            <li key={id} className={`layer is-${id}`} data-open={isOpen || undefined}>
              <p><strong>{texts.layers[id]}</strong> <span>{isOpen ? texts.open : texts.closed}</span></p>
              <div className="layer-track" aria-hidden="true">
                <svg viewBox={`0 0 ${SCORE.width * 2} ${SCORE.height}`} preserveAspectRatio="none">
                  <path d={PATHS[id]} />
                  <path d={PATHS[id]} transform={`translate(${SCORE.width} 0)`} />
                </svg>
              </div>
            </li>
          )
        })}
      </ul>
      {sound === 'failed' && <p role="alert">{failed}</p>}
    </div>
  )
}
