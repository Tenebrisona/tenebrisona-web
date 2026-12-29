import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { PiArrowCounterClockwiseBold, PiHeadphonesFill, PiStopFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { taperPath } from '../lib/tentacle'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['sanity']['whispers']
  failed: string
}

/** Three characters of The Dunwich Horror, the same of the picture of the app: where each one sits, and what the head shows from above. */
const SEATS = [
  { name: 'Henry Armitage', x: 128, y: 362, turn: -90, head: 'hair' },
  { name: 'Francis Morgan', x: 400, y: 130, turn: 0, head: 'fedora' },
  { name: 'Warren Rice', x: 672, y: 362, turn: 90, head: 'bowler' }
] as const
const drawSeat = () => Math.floor(Math.random() * SEATS.length)

/** What the shadow of a haunted one becomes. */
const TENTACLES = [
  taperPath({ angle: -150, length: 190, width: 26, curl: -1.9 }),
  taperPath({ angle: -128, length: 235, width: 32, curl: 1.5 }),
  taperPath({ angle: -106, length: 260, width: 34, curl: -1.2 }),
  taperPath({ angle: -84, length: 275, width: 36, curl: 1.3 }),
  taperPath({ angle: -62, length: 250, width: 32, curl: -1.6 }),
  taperPath({ angle: -40, length: 220, width: 30, curl: 1.4 }),
  taperPath({ angle: -22, length: 180, width: 24, curl: 2 })
]
/** From The Call of Cthulhu (1928). */
const MURMUR = 'Ph’nglui mglw’nafh Cthulhu R’lyeh wgah’nagl fhtagn. '

function Head({ kind }: { kind: (typeof SEATS)[number]['head'] | 'keeper' }) {
  if (kind === 'hair') return (
    <>
      <ellipse rx="29" ry="33" fill="url(#wt-hair)" />
      <path className="wt-strands" d="M-24-14Q-10-30 0-31Q12-30 24-14M-27 0Q-14-20 0-22Q14-20 27 0M-26 14Q-15-8 0-12Q15-8 26 14M-19 25Q-12 6 0 2Q12 6 19 25" />
      <path d="M-15 29Q0 52 15 29Q0 36-15 29" fill="url(#wt-hair)" />
    </>
  )
  if (kind === 'keeper') return <ellipse rx="27" ry="30" fill="#17110d" stroke="#3a2f25" />
  const isBowler = kind === 'bowler'
  return (
    <>
      <ellipse rx={isBowler ? 42 : 50} ry={isBowler ? 45 : 54} fill={`url(#wt-${kind})`} />
      <ellipse rx={isBowler ? 40 : 48} ry={isBowler ? 43 : 52} className="wt-brim" />
      <ellipse rx="29.5" ry="34" fill="#100b08" />
      <ellipse rx="27" ry="31.5" fill={`url(#wt-${kind}-top)`} />
      {isBowler
        ? <ellipse cy="9" rx="12" ry="10" className="wt-shine" />
        : <><path d="M0-25Q-7 0 0 22Q7 0 0-25" fill="#120d0a" opacity="0.75" /><path d="M-17 21Q-9 10-6 25M17 21Q9 10 6 25" className="wt-brim" /></>}
    </>
  )
}

/** A table seen from the lamp above it. One of them hears voices, and only their headphones tell who. */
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
  // The light leans over the one whose headphones are on
  const lean = seat === null ? 0 : isHaunted ? 0.95 : 0.72
  const light = { x: 400 + ((SEATS[seat ?? 0].x) - 400) * lean, y: 362 + ((SEATS[seat ?? 0].y) - 362) * lean }

  return (
    <div className="whispers" ref={rootRef} data-haunted={isHaunted || undefined} data-listening={seat !== null || undefined}>
      <div className="whispers-table" role="group" aria-label={texts.label}>
        <svg viewBox="-60 -110 920 810" aria-hidden="true">
          <defs>
            <radialGradient id="wt-dark"><stop stopColor="#04090a" stopOpacity="0" /><stop offset="0.45" stopColor="#04090a" stopOpacity="0.06" /><stop offset="0.78" stopColor="#04090a" stopOpacity="0.72" /><stop offset="1" stopColor="#04090a" /></radialGradient>
            <radialGradient id="wt-lamp"><stop stopColor="#fff1cf" /><stop offset="0.12" stopColor="#f3cd8b" stopOpacity="0.85" /><stop offset="0.45" stopColor="#e6bd7d" stopOpacity="0.2" /><stop offset="1" stopColor="#e6bd7d" stopOpacity="0" /></radialGradient>
            <radialGradient id="wt-wood"><stop stopColor="#80552f" /><stop offset="0.6" stopColor="#5a381e" /><stop offset="1" stopColor="#321d10" /></radialGradient>
            <radialGradient id="wt-hair" cy="0.85"><stop stopColor="#e9dfcd" /><stop offset="1" stopColor="#7d7263" /></radialGradient>
            <radialGradient id="wt-fedora" cy="1"><stop stopColor="#8d6c49" /><stop offset="1" stopColor="#2b1f15" /></radialGradient>
            <radialGradient id="wt-fedora-top" cy="0.95"><stop stopColor="#a07c55" /><stop offset="1" stopColor="#3a2a1c" /></radialGradient>
            <radialGradient id="wt-bowler" cy="1"><stop stopColor="#5b5a55" /><stop offset="1" stopColor="#141414" /></radialGradient>
            <radialGradient id="wt-bowler-top" cy="0.8"><stop stopColor="#6d6b64" /><stop offset="1" stopColor="#1a1a19" /></radialGradient>
            <linearGradient id="wt-coat" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#1d1610" /><stop offset="1" stopColor="#6b523a" /></linearGradient>
            <linearGradient id="wt-shade" x1="0" x2="0" y1="0" y2="-1" gradientTransform="scale(1 240)" gradientUnits="userSpaceOnUse"><stop stopColor="#020405" stopOpacity="0.95" /><stop offset="1" stopColor="#020405" stopOpacity="0" /></linearGradient>
            <filter id="wt-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
            <filter id="wt-soft-little" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>
            <filter id="wt-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.16" numOctaves="4" seed="3" /><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.02  0 0 0 0 0.01  1.6 0 0 0 -0.55" /><feComposite in2="SourceGraphic" operator="in" /></filter>
            <path id="wt-ring" d="M0-86A86 86 0 1 1-0.1-86" />
          </defs>

          <rect x="-60" y="-110" width="920" height="810" fill="#2a1d12" />
          <path className="wt-floor" d="M-60-60H860M-60 10H860M-60 80H860M-60 150H860M-60 220H860M-60 290H860M-60 360H860M-60 430H860M-60 500H860M-60 570H860M-60 640H860" />
          <g transform="translate(400 362)">
            <circle r="352" fill="#4a211a" />
            <circle r="336" className="wt-rug" strokeWidth="2" />
            <circle r="318" className="wt-rug" strokeWidth="20" strokeDasharray="3 12.6" />
            <circle r="299" className="wt-rug" strokeWidth="2" />
            <circle r="262" className="wt-rug" strokeWidth="34" strokeDasharray="20 21.15" opacity="0.4" />
            <circle r="236" className="wt-rug" strokeWidth="1.5" />
          </g>

          {SEATS.map(({ name, x, y, turn }, i) => (
            <g key={name} className="wt-shadow" data-on={isHaunted && seat === i || undefined} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <path className="wt-human" d="M-62 0Q-74-120-40-168Q-38-226 0-230Q38-226 40-168Q74-120 62 0Z" fill="url(#wt-shade)" filter="url(#wt-soft)" />
              <g className="wt-tentacles" filter="url(#wt-soft-little)">{TENTACLES.map((d, t) => <path key={t} d={d} style={{ '--t': t } as CSSProperties} />)}</g>
            </g>
          ))}

          <g transform="translate(400 362)">
            <circle cy="12" r="190" fill="#020405" opacity="0.7" filter="url(#wt-soft)" />
            <circle r="182" fill="url(#wt-wood)" />
            <circle r="182" fill="#000" filter="url(#wt-grain)" />
            <path className="wt-planks" d="M-164-78H164M-181-20H181M-177 40H177M-151 100H151" />
            <circle r="180" className="wt-edge" /><circle r="169" className="wt-edge" opacity="0.35" />
            {/* The case: sheets, a map, a photograph and the dice */}
            <g className="wt-paper">
              <g transform="translate(-112 -4) rotate(84)"><path d="M-33-42H33V42H-33Z" /><path className="wt-ink" d="M-25-31H4M-25-20H25M-25-11H25M-25-2H25M-25 7H11M-25 21H25M-25 30H18" /></g>
              <g transform="translate(9 -116) rotate(-5)"><path d="M-33-42H33V42H-33Z" /><path className="wt-ink" d="M-25-31H9M-25-20H25M-25-11H25M-25-2H25M-25 7H16M-25 21H25M-25 30H6" /></g>
              <g transform="translate(116 8) rotate(-97)"><path d="M-33-42H33V42H-33Z" /><path className="wt-ink" d="M-25-31H2M-25-20H25M-25-11H25M-25-2H25M-25 7H20M-25 21H25M-25 30H12" /></g>
              <g transform="translate(66 -72) rotate(24)"><path d="M-24-18H24V18H-24Z" fill="#cbb48c" /><path d="M-20-14H20V14H-20Z" fill="#3b2c1f" /><path d="M-20 14V4L-9-5 0 3 9-8 20 6V14Z" fill="#8a7252" /></g>
              <g transform="translate(-70 74) rotate(-16)"><path d="M-46-31H46V31H-46Z" fill="#c4a878" /><path className="wt-ink" d="M-46-6Q-20-14-6 3T46 8M-14-31Q-22-4-4 6T4 31M10-22l9 9m0-9-9 9" /></g>
            </g>
            <g className="wt-dice"><path d="M52 50 66 44 78 54 74 69 59 72 49 62Z" /><path d="M52 50 65 57 78 54M65 57 59 72" /><path d="M86 82 99 80 106 91 98 102 85 99 80 90Z" /><path d="M86 82 94 91 106 91M94 91 85 99" /></g>
            <g className="wt-screen"><path d="M-78 172-52 122H52L78 172" /><path d="M-52 122V131M52 122V131" /></g>
            <circle r="150" fill="url(#wt-lamp)" className="wt-glow" />
            <circle r="25" className="wt-brass" strokeWidth="5" /><circle r="14" className="wt-brass" strokeWidth="2" />
            <path className="wt-brass" strokeWidth="2.5" d="M-25 0H-14M14 0H25M0-25V-14M0 14V25" />
            <circle r="8" fill="#fff6df" className="wt-flame" />
          </g>

          {[...SEATS, { name: 'keeper', x: 400, y: 602, turn: 180, head: 'keeper' as const }].map(({ name, x, y, turn, head }, i) => (
            <g key={name} className="wt-person" data-on={seat === i || undefined} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <path d="M-66 22Q-86-20-46-31Q0-42 46-31Q86-20 66 22Q56 32 46 14Q0-6-46 14Q-56 32-66 22" fill="url(#wt-coat)" />
              <path d="M-64 12Q-66 46-40 60M64 12Q66 46 40 60" className="wt-sleeve" />
              {head !== 'keeper' && <><ellipse cx="-36" cy="63" rx="9" ry="7" className="wt-hand" /><ellipse cx="36" cy="63" rx="9" ry="7" className="wt-hand" /></>}
              <Head kind={head} />
              {head !== 'keeper' && (
                <g className="wt-phones"><path d="M-36 2Q-34-7 0-8Q34-7 36 2" /><rect x="-43" y="-10" width="13" height="25" rx="6" /><rect x="30" y="-10" width="13" height="25" rx="6" /></g>
              )}
            </g>
          ))}

          <rect className="wt-cold" x="-60" y="-110" width="920" height="810" fill="#2f8f78" />
          {isHaunted && seat !== null && (
            <g transform={`translate(${SEATS[seat].x} ${SEATS[seat].y})`}>
              <g className="wt-murmur"><text textLength="535"><textPath href="#wt-ring">{MURMUR}</textPath></text></g>
            </g>
          )}
          <g className="wt-night" style={{ transform: `translate(${light.x}px, ${light.y}px)` }}><circle r="430" fill="url(#wt-dark)" /><path fill="#04090a" fillRule="evenodd" d="M-1400-1400H1400V1400H-1400ZM-428 0A428 428 0 1 0 428 0A428 428 0 1 0-428 0Z" /></g>
        </svg>
        {SEATS.map(({ name }, i) => (
          <button key={name} type="button" className="whispers-seat" data-seat={i} aria-pressed={seat === i} onClick={() => listen(i)}>
            <span><PiHeadphonesFill aria-hidden /> {name}</span>
          </button>
        ))}
        <span className="whispers-keeper">{texts.keeper}</span>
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
