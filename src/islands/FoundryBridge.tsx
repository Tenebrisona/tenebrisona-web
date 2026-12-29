import { useRef, useState } from 'react'
import { PiArrowCounterClockwiseBold, PiPlayFill, PiStopFill } from 'react-icons/pi'
import { sanityThreshold } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['foundry']['bridge']
  sanity: Dictionary['home']['console']['sanity']
  failed: string
}

const START = 54
const LOSS = 9

/** A loss marked on the sheet crosses the bridge, and the music of the app breaks. */
export default function FoundryBridge({ texts, sanity, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const valueRef = useRef(START)
  const [value, setValue] = useState(START)
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const isPlaying = sound === 'on'
  const threshold = sanityThreshold(value)

  const mark = (next: number) => {
    valueRef.current = next
    setValue(next)
    engine.current?.setSanity(sanityThreshold(next))
  }
  const start = () => void play((table) => {
    table.setBed('waltz')
    table.setSanity(sanityThreshold(valueRef.current))
  })

  return (
    <div className="bridge" ref={rootRef} data-sanity={threshold}>
      <section className="bridge-sheet" aria-label={texts.sheet}>
        <h4>{texts.sheet}</h4>
        <p className="bridge-value"><span>{texts.sanity}</span> <span className="numeric">{value}</span></p>
        {value > 0
          ? <button type="button" className="button" onClick={() => mark(value - LOSS)}>{texts.lose.replace('{loss}', String(LOSS))}</button>
          : <button type="button" className="button" onClick={() => mark(START)}><PiArrowCounterClockwiseBold aria-hidden /> {texts.again}</button>}
      </section>
      <div className="bridge-wire" aria-hidden="true">{value !== START && <i key={value}></i>}</div>
      <section className="bridge-app" aria-label="Tenebrisona">
        <h4 translate="no">Tenebrisona</h4>
        <p className="bridge-state" role="status"><strong>{sanity.stops[threshold]}</strong> <span>{sanity.hear[threshold]}</span></p>
        <button type="button" className="button" aria-pressed={isPlaying} onClick={() => (isPlaying ? stop() : start())}>
          {isPlaying ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isPlaying ? texts.stop : texts.hear}
        </button>
        {sound === 'failed' && <p role="alert">{failed}</p>}
      </section>
    </div>
  )
}
