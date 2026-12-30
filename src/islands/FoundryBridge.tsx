import { useRef, useState } from 'react'
import { PiArrowCounterClockwiseBold, PiPlayFill, PiStopFill } from 'react-icons/pi'
import type { TableEngine } from '../audio/TableEngine'
import { sanityThreshold } from '../audio/table-rules'
import type { Dictionary } from '../i18n/en'
import { useTableSound } from './use-table-sound'

interface Props {
  texts: Dictionary['home']['pillars']['foundry']['bridge']
  sanity: Dictionary['home']['console']['sanity']
  failed: string
}

const ACTIONS = ['region', 'loss', 'macro'] as const
type Action = (typeof ACTIONS)[number]
const START = 54
const LOSS = 9
const PLAYER = 'Henry Armitage'
const QUIET = { isAtWell: false, value: START, isTense: false }

/** What happens on the map of Foundry VTT, and what the table hears because of it. Each action plays the sound of the app. */
export default function FoundryBridge({ texts, sanity, failed }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  /** What the engine is told when it is ready: a click may come before it. */
  const now = useRef(QUIET)
  const [{ isAtWell, value, isTense }, setNow] = useState(QUIET)
  const [last, setLast] = useState<Action | null>(null)
  const { sound, engine, play, stop } = useTableSound(rootRef)
  const threshold = sanityThreshold(value)

  const tell = (table: TableEngine) => {
    table.setPrivateWhispers(now.current.isAtWell)
    table.setSanity(sanityThreshold(now.current.value))
    table.setMythos(now.current.isTense ? 3 : 1)
  }
  const act = (action: Action) => {
    const { current } = now
    now.current = {
      isAtWell: action === 'region' ? !current.isAtWell : current.isAtWell,
      value: action === 'loss' ? (current.value > 0 ? current.value - LOSS : START) : current.value,
      isTense: action === 'macro' ? !current.isTense : current.isTense
    }
    setNow(now.current)
    setLast(action)
    if (sound === 'on' && engine.current) tell(engine.current)
    else if (sound !== 'on') void play((table) => {
      table.setBed('waltz')
      tell(table)
    })
  }

  const answer = {
    region: isAtWell ? texts.region.heard : texts.region.left,
    loss: `${sanity.stops[threshold]}. ${sanity.hear[threshold]}`,
    macro: isTense ? texts.macro.heard : texts.macro.left
  }
  const title = {
    region: isAtWell ? texts.region.undo : texts.region.do,
    loss: value > 0 ? texts.loss.do.replace('{loss}', String(LOSS)) : texts.loss.undo,
    macro: isTense ? texts.macro.undo : texts.macro.do
  }

  return (
    <div className="bridge" ref={rootRef} data-sanity={threshold} data-well={isAtWell || undefined} data-tense={isTense || undefined}>
      <div className="bridge-map" role="img" aria-label={texts.map}>
        <img src="/scenes/map.webp" alt="" width="1600" height="1000" loading="lazy" decoding="async" />
        <span className="bridge-region"><b>{texts.region.name}</b></span>
        {(['morgan', 'rice', 'armitage'] as const).map((name) => <img key={name} className="bridge-token" data-token={name} src={`/scenes/token-${name}.webp`} alt="" width="256" height="256" loading="lazy" />)}
        <span className="bridge-bar"><kbd data-on={isTense || undefined}>Mythos III</kbd><kbd></kbd><kbd></kbd><kbd></kbd></span>
        {value !== START && (
          <span className="bridge-card" key={value}>
            <b>{PLAYER}</b>
            <span>{texts.loss.sanity} <s>{value + LOSS}</s> <strong>{value}</strong></span>
            <small>{texts.loss.sent}</small>
          </span>
        )}
      </div>
      <ol className="bridge-actions">
        {ACTIONS.map((action) => (
          <li key={action}>
            <button type="button" data-last={action === last || undefined} onClick={() => act(action)}>
              {(action === 'loss' ? value === 0 : action === 'region' ? isAtWell : isTense) ? <PiArrowCounterClockwiseBold aria-hidden /> : <PiPlayFill aria-hidden />}
              <span><strong>{title[action]}</strong> {texts[action].why}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="bridge-heard">
        <p role="status">{sound === 'failed' ? failed : last ? <><b>{texts.heard}</b> {answer[last]}</> : texts.hint}</p>
        {sound === 'on' && <button type="button" className="button" onClick={stop}><PiStopFill aria-hidden /> {texts.stop}</button>}
      </div>
    </div>
  )
}
