import { useRef, useState } from 'react'
import { PiArrowCounterClockwiseBold, PiHeadphonesFill, PiStopFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['sanity']['whispers']
  failed: string
}

/** Three characters of The Dunwich Horror, the same of the picture of the app, around the table. */
const SEATS = [
  { name: 'Henry Armitage', view: 'left' },
  { name: 'Francis Morgan', view: 'far' },
  { name: 'Warren Rice', view: 'right' }
] as const
const drawSeat = () => Math.floor(Math.random() * SEATS.length)

/** The other pictures of the same table: who puts the headphones on, and what comes for them. */
const VIEWS = SEATS.flatMap(({ view }) => [`calm-${view}`, `haunted-${view}`])

function View({ name, isOn, isLazy }: { name: string; isOn: boolean; isLazy?: boolean }) {
  return (
    <picture data-on={isOn || undefined}>
      <source media="(max-width: 59.99rem)" srcSet={`/scenes/table-tall-${name}.webp`} type="image/webp" />
      <img src={`/scenes/table-wide-${name}.webp`} alt="" width="1920" height="1200" loading={isLazy ? 'lazy' : undefined} decoding="async" />
    </picture>
  )
}

/** The private whispers, as a game: one of the three hears voices, and only their headphones tell. */
export default function WhisperTable({ texts, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const seatRef = useRef<number | null>(null)
  const [seat, setSeat] = useState<number | null>(null)
  const [haunted, setHaunted] = useState<number | null>(null)
  const [isFound, setIsFound] = useState(false)
  /** The other pictures are read when somebody comes close to the table. */
  const [isNear, setIsNear] = useState(false)
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const approach = () => setIsNear(true)

  const listen = (next: number) => {
    approach()
    // Chosen on the first try, so that not even the page knows before
    const voice = haunted ?? drawSeat()
    setHaunted(voice)
    seatRef.current = next
    setSeat(next)
    if (next === voice) setIsFound(true)
    if (sound === 'on') engine.current?.setPrivateWhispers(next === voice)
    else void play((table) => {
      table.setBed('waltz')
      void table.prepare(['whispersPanic'])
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
  const line = seat === null ? texts.start : (isHaunted ? texts.found : isFound ? texts.calmAfter : texts.calm).replace('{name}', SEATS[seat].name)
  const view = seat === null ? null : `${isHaunted ? 'haunted' : 'calm'}-${SEATS[seat].view}`

  return (
    <div className="whispers" ref={rootRef} data-haunted={isHaunted || undefined} onPointerEnter={approach} onFocus={approach}>
      <div className="whispers-table" role="group" aria-label={texts.label}>
        <div className="whispers-views" aria-hidden="true">
          <View name="idle" isOn isLazy />
          {isNear && VIEWS.map((name) => <View key={name} name={name} isOn={name === view} />)}
          <span className="whispers-flame"></span>
        </div>
        {SEATS.map(({ name, view: place }, i) => (
          <button key={name} type="button" className="whispers-seat" data-seat={place} aria-pressed={i === seat} onClick={() => listen(i)}>
            <span translate="no"><PiHeadphonesFill aria-hidden /> {name}</span>
          </button>
        ))}
      </div>
      <div className="whispers-told">
        <p className="whispers-line" role="status">{line}</p>
        <div className="whispers-actions">
          {sound === 'on' && <button type="button" className="button" onClick={stop}><PiStopFill aria-hidden /> {texts.stop}</button>}
          {isFound && <button type="button" className="button" onClick={again}><PiArrowCounterClockwiseBold aria-hidden /> {texts.again}</button>}
        </div>
        {sound === 'failed' && <p role="alert">{failed}</p>}
      </div>
    </div>
  )
}
