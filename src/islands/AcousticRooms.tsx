import { useRef, useState } from 'react'
import { PiPlayFill, PiStopFill } from 'react-icons/pi'
import { ACOUSTIC_IDS, acousticBars } from '../audio/acoustics'
import type { AcousticId } from '../audio/acoustics'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['liber']['rooms']
  failed: string
}

const BARS = 40
/** The shape of the drawing alone, so that it looks like a sound and not like a block. */
const SHAPE = Array.from({ length: BARS }, (_, i) => 0.62 + 0.24 * Math.sin(i * 1.9) + 0.14 * Math.sin(i * 0.7 + 1))

/** The same waltz in four places. The bars are what each filter lets through, from low to high. */
export default function AcousticRooms({ texts, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const roomRef = useRef<AcousticId>('original')
  const [room, setRoom] = useState<AcousticId>('original')
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const isPlaying = sound === 'on'
  const bars = acousticBars(room, BARS)

  const move = (next: AcousticId) => {
    roomRef.current = next
    setRoom(next)
    if (isPlaying) engine.current?.setAcoustics(next)
    else start()
  }
  const start = () => void play((table) => {
    table.setAcoustics(roomRef.current)
    table.setBed('waltz')
  })

  return (
    <div className="rooms" ref={rootRef} data-playing={isPlaying || undefined}>
      <h4>{texts.title}</h4>
      <div className="rooms-bars" aria-hidden="true">
        {bars.map((pass, i) => <i key={i} style={{ '--pass': (Math.max(0.03, pass * SHAPE[i])).toFixed(3), '--i': i } as React.CSSProperties} />)}
      </div>
      <p className="rooms-scale" aria-hidden="true"><span>{texts.low}</span><span>{texts.high}</span></p>
      <div className="rooms-list" role="group" aria-label={texts.title}>
        {ACOUSTIC_IDS.map((id) => <button key={id} type="button" className="key" aria-pressed={room === id} onClick={() => move(id)}>{texts.names[id]}</button>)}
      </div>
      <p className="rooms-heard" role="status">{texts.hear[room]}</p>
      <button type="button" className="button" aria-pressed={isPlaying} onClick={() => (isPlaying ? stop() : start())}>
        {isPlaying ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isPlaying ? texts.stop : texts.play}
      </button>
      {sound === 'failed' && <p role="alert">{failed}</p>}
    </div>
  )
}
