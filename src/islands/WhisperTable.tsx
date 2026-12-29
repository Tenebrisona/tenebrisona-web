import { useRef, useState } from 'react'
import { PiArrowCounterClockwiseBold, PiHeadphonesFill, PiStopFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['sanity']['whispers']
  failed: string
}

/** Three characters of The Dunwich Horror, the same of the picture of the app. */
const SEATS = ['Henry Armitage', 'Francis Morgan', 'Warren Rice'] as const
const drawSeat = () => Math.floor(Math.random() * SEATS.length)

/** A table seen from above. One of them hears voices, and only their headphones tell who. */
export default function WhisperTable({ texts, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const seatRef = useRef<number | null>(null)
  const [seat, setSeat] = useState<number | null>(null)
  const [haunted, setHaunted] = useState<number | null>(null)
  const [isFound, setIsFound] = useState(false)
  const { sound, engine, play, stop } = useTableSound(rootRef)

  const listen = (next: number) => {
    // Chosen on the first try, so that not even the page knows before
    const voice = haunted ?? drawSeat()
    setHaunted(voice)
    seatRef.current = next
    setSeat(next)
    if (next === voice) setIsFound(true)
    if (sound === 'on') engine.current?.setPrivateWhispers(next === voice)
    else void play((table) => {
      table.setBed('waltz')
      table.setPrivateWhispers(seatRef.current === voice)
    })
  }
  const again = () => {
    stop()
    setHaunted(null)
    seatRef.current = null
    setSeat(null)
    setIsFound(false)
  }

  const isHaunted = isFound && seat === haunted
  const line = seat === null ? texts.start : (isHaunted ? texts.found : isFound ? texts.calmAfter : texts.calm).replace('{name}', SEATS[seat])

  return (
    <div className="whispers" ref={rootRef} data-haunted={isHaunted || undefined}>
      <div className="whispers-table" role="group" aria-label={texts.label}>
        <span className="whispers-top" aria-hidden="true" />
        {SEATS.map((name, i) => (
          <button key={name} type="button" className="whispers-seat" data-seat={i} aria-pressed={seat === i} onClick={() => listen(i)}>
            <span className="whispers-head" aria-hidden="true"><i /><i /><i /><PiHeadphonesFill /></span>
            <span>{name}</span>
          </button>
        ))}
        <span className="whispers-seat is-keeper"><span className="whispers-head" aria-hidden="true" /><span>{texts.keeper}</span></span>
      </div>
      <p className="whispers-line" role="status">{line}</p>
      <div className="whispers-actions">
        {sound === 'on' && <button type="button" className="button" onClick={stop}><PiStopFill aria-hidden /> {texts.stop}</button>}
        {isFound && <button type="button" className="button" onClick={again}><PiArrowCounterClockwiseBold aria-hidden /> {texts.again}</button>}
      </div>
      {sound === 'failed' && <p role="alert">{failed}</p>}
    </div>
  )
}
