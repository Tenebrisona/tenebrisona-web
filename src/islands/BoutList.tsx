import { useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import { BOUTS } from '../audio/recordings'
import type { BoutId } from '../audio/recordings'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['sanity']['bouts']
  failed: string
}

/** The ten bouts of Table VII, each with its own sounds of the app. */
export default function BoutList({ texts, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const chosenRef = useRef<BoutId | null>(null)
  const [chosen, setChosen] = useState<BoutId | null>(null)
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const current = sound === 'on' ? chosen : null

  const hear = (id: BoutId) => {
    if (id === current) {
      stop()
      return
    }
    chosenRef.current = id
    setChosen(id)
    const start = (table: NonNullable<typeof engine.current>) => table.playBout(chosenRef.current!, stop)
    if (sound === 'on' && engine.current) start(engine.current)
    else void play(start)
  }

  return (
    <div className="bouts" ref={rootRef}>
      <h4>{texts.title}</h4>
      <ol>
        {BOUTS.map((id) => (
          <li key={id}>
            <button type="button" aria-pressed={id === current} onClick={() => hear(id)}>
              {id === current ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />}
              <span><strong>{texts.names[id].name}</strong> {texts.names[id].heard}</span>
            </button>
          </li>
        ))}
      </ol>
      {sound === 'failed' && <p role="alert">{failed}</p>}
    </div>
  )
}
