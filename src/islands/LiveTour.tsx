import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Dictionary } from '../i18n/en'

interface Props {
  texts: Dictionary['home']['pillars']['live']
  image: { src: string; srcSet: string; sizes: string; width: number; height: number }
}

type Stop = keyof Props['texts']['stops']
/** Where each part is in the picture, in its own pixels. */
const PARTS: Record<Stop, readonly [x: number, y: number, width: number, height: number]> = {
  all: [0, 0, 1824, 1050],
  sanity: [26, 660, 430, 276],
  sounds: [470, 154, 932, 602],
  tension: [1416, 110, 382, 368],
  voice: [1416, 856, 382, 166]
}
const STOPS = Object.keys(PARTS) as Stop[]
/** More than this and the letters of the picture get soft. */
const CLOSEST = 1.3
const MARGIN = 1.12
const SMALL = 560

/** The real screen of the session, and a light that goes from one part to the next. */
export default function LiveTour({ texts, image }: Props) {
  const [stop, setStop] = useState<Stop>('all')
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let isFirst = true
    const watching = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      setSize({ width, height })
      // On a phone the whole screen is too small to read, so the tour starts close
      if (isFirst && width < SMALL) setStop('sounds')
      isFirst = false
    })
    watching.observe(frameRef.current!)
    return () => watching.disconnect()
  }, [])

  const [x, y, width, height] = PARTS[stop]
  let plane: CSSProperties | undefined
  if (size) {
    const whole = size.width / image.width
    const close = Math.min(CLOSEST, size.width / (width * MARGIN), size.height / (height * MARGIN))
    const scale = stop === 'all' ? whole : Math.max(whole, close)
    // Centered on the part, without leaving the picture
    const place = (from: number, length: number, frame: number, full: number) =>
      full * scale <= frame ? (frame - full * scale) / 2 : Math.min(0, Math.max(frame - full * scale, frame / 2 - (from + length / 2) * scale))
    // The picture is as wide as the frame, so the scale is over that
    plane = { transform: `translate(${place(x, width, size.width, image.width)}px, ${place(y, height, size.height, image.height)}px) scale(${scale / whole})`, '--closer': scale / whole } as CSSProperties
  }
  const part = {
    left: `${(x / image.width) * 100}%`, top: `${(y / image.height) * 100}%`,
    width: `${(width / image.width) * 100}%`, height: `${(height / image.height) * 100}%`
  }

  return (
    <div className="tour" data-stop={stop}>
      <div className="tour-stops" role="group" aria-label={texts.label}>
        {STOPS.map((id) => (
          <button key={id} type="button" className="key" aria-pressed={stop === id} onClick={() => setStop(id)}>{texts.stops[id].title}</button>
        ))}
      </div>
      <p className="tour-text" role="status">{texts.stops[stop].text}</p>
      <div className="tour-frame" ref={frameRef}>
        <div className="tour-plane" style={plane}>
          <img {...image} alt={texts.alt} loading="lazy" decoding="async" />
          <span className="tour-light" style={part} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
