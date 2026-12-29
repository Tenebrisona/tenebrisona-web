import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { GiLantern } from 'react-icons/gi'
import {
  PiArrowDownBold, PiArrowUpBold, PiDiceFiveFill, PiMusicNotesFill, PiSpeakerHighFill,
  PiSpeakerSlashFill, PiSpeakerXFill, PiSpiralBold, PiStopFill, PiVinylRecordFill
} from 'react-icons/pi'
import type { ChaseDistance } from '../audio/chase.types'
import type { TableEngine } from '../audio/TableEngine'
import { endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'
import { shortcutOf } from '../audio/shortcuts'
import { SANITY_STOPS, chaseBpm, sanityThreshold } from '../audio/table-rules'
import type { Bed, MythosLevel } from '../audio/table-rules'
import Seal from '../components/Seal'
import type { Dictionary } from '../i18n/en'
import Scope from './Scope'

type Texts = Dictionary['home']['console']
type Light = 'off' | 'lighting' | 'on'
type Problem = 'unsupported' | 'failed' | null

const BEDS: readonly { id: Bed; icon: ReactNode }[] = [
  { id: 'waltz', icon: <PiVinylRecordFill /> },
  { id: 'cosmic', icon: <PiSpiralBold /> },
  { id: 'none', icon: <PiSpeakerXFill /> }
]
const LEVELS: readonly MythosLevel[] = [1, 2, 3]
const NUMERALS = ['I', 'II', 'III']
const DISTANCES: readonly ChaseDistance[] = [5, 4, 3, 2, 1]

const START = { bed: 'waltz' as Bed, sanity: 75, mythos: 1 as MythosLevel, isVacuum: false, isHeld: false, chase: null as ChaseDistance | null }

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]))

/** The mini-table. The lantern takes the sound of the page, and gives it back when something else starts. */
export default function AudioConsole({ texts }: { texts: Texts }) {
  const [light, setLight] = useState<Light>('off')
  const [problem, setProblem] = useState<Problem>(null)
  const [table, setTable] = useState(START)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(100)
  const [heard, setHeard] = useState('')
  const [isInView, setIsInView] = useState(true)
  const [engine, setEngine] = useState<TableEngine | null>(null)
  const engineRef = useRef<TableEngine | null>(null)
  const turnRef = useRef<Turn | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLButtonElement>(null)

  const isOn = light === 'on'
  const threshold = sanityThreshold(table.sanity)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting))
    observer.observe(rootRef.current!)
    return () => {
      observer.disconnect()
      void engineRef.current?.destroy()
      if (turnRef.current) endTurn(turnRef.current)
    }
  }, [])

  const fadeOut = () => {
    void engineRef.current?.destroy()
    engineRef.current = null
    setEngine(null)
    setTable(START)
    setHeard('')
    setLight('off')
  }

  const lightUp = async () => {
    if (!('AudioContext' in window) || !('StereoPannerNode' in window)) {
      setProblem('unsupported')
      return
    }
    setProblem(null)
    setLight('lighting')
    // Before any wait: only a click may start the sound
    const turn = { onLost: fadeOut }
    turnRef.current = turn
    const ctx = takeTurn(turn)
    try {
      await ctx.resume()
      const { TableEngine } = await import('../audio/TableEngine')
      if (!hasTurn(turn)) return
      const next = new TableEngine(ctx)
      next.setVolume(volume / 100)
      next.setBed(START.bed)
      void next.prepare()
      engineRef.current = next
      setEngine(next)
      setTable(START)
      setIsMuted(false)
      setHeard(texts.sanity.hear.normal)
      setLight('on')
    } catch {
      if (!hasTurn(turn)) return
      endTurn(turn)
      setProblem('failed')
      setLight('off')
    }
  }

  const putOut = () => {
    fadeOut()
    if (turnRef.current) endTurn(turnRef.current)
    requestAnimationFrame(() => lightRef.current?.focus({ preventScroll: true }))
  }

  const toggleMute = () => {
    engine?.setMuted(!isMuted)
    setIsMuted(!isMuted)
  }

  const changeVolume = (next: number) => {
    engine?.setVolume(next / 100)
    if (isMuted) toggleMute()
    setVolume(next)
  }

  const leaveVacuum = () => engine?.setVacuum(false)

  const changeBed = (bed: Bed) => {
    engine?.setBed(bed)
    setTable((now) => ({ ...now, bed }))
  }

  const changeSanity = (sanity: number) => {
    const next = sanityThreshold(sanity)
    if (next !== threshold) {
      engine?.setSanity(next)
      setHeard(texts.sanity.hear[next])
    }
    setTable((now) => ({ ...now, sanity }))
  }

  const changeMythos = (mythos: MythosLevel) => {
    leaveVacuum()
    engine?.setMythos(mythos)
    setHeard(`${texts.mythos.levels[mythos - 1]}: ${texts.mythos.details[mythos - 1]}.`)
    setTable((now) => ({ ...now, mythos, isVacuum: false }))
  }

  const toggleVacuum = () => {
    const isVacuum = !table.isVacuum
    engine?.setVacuum(isVacuum)
    setHeard(isVacuum ? texts.mythos.vacuumHear : texts.sanity.hear[threshold])
    setTable((now) => ({ ...now, isVacuum }))
  }

  const togglePush = () => {
    const isHeld = !table.isHeld
    if (isHeld) {
      leaveVacuum()
      engine?.holdPush()
      setHeard(texts.push.hearHold)
    } else {
      engine?.endPush(null)
      setHeard(texts.sanity.hear[threshold])
    }
    setTable((now) => ({ ...now, isHeld, isVacuum: false }))
  }

  const endPush = (result: 'success' | 'fail') => {
    engine?.endPush(result)
    setHeard(result === 'success' ? texts.push.hearSuccess : texts.push.hearFail)
    setTable((now) => ({ ...now, isHeld: false }))
  }

  const changeChase = (chase: ChaseDistance) => {
    leaveVacuum()
    engine?.setChase(chase)
    setHeard(fill(texts.chase.hear, { bpm: chaseBpm(chase) }))
    setTable((now) => ({ ...now, chase, isVacuum: false }))
  }

  const endChase = (outcome: 'escaped' | 'caught') => {
    engine?.endChase(outcome)
    setHeard(outcome === 'escaped' ? texts.chase.hearEscaped : texts.chase.hearCaught)
    setTable((now) => ({ ...now, chase: null }))
  }

  // The keys of the app. The listener is always the one of the last render, which knows the table as it is
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    onKey.current = (e) => {
      const shortcut = shortcutOf(e)
      if (!shortcut || document.querySelector('dialog[open]')) return
      if (typeof shortcut === 'number') changeMythos(shortcut)
      else if (shortcut === 'vacuum') toggleVacuum()
      else if (shortcut === 'hold') togglePush()
      else if (table.isHeld) endPush(shortcut)
    }
  })
  useEffect(() => {
    if (!isOn) return
    const listen = (e: KeyboardEvent) => onKey.current(e)
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [isOn])

  /** Before it is lit, the lantern goes with the cursor and shows what is on the table. */
  const carry = (e: React.PointerEvent) => {
    if (isOn) return
    const { left, top } = bodyRef.current!.getBoundingClientRect()
    bodyRef.current!.style.setProperty('--lantern-x', `${e.clientX - left}px`)
    bodyRef.current!.style.setProperty('--lantern-y', `${e.clientY - top}px`)
  }

  const playing = table.isVacuum
    ? texts.mythos.vacuum
    : [
        texts.sanity.stops[threshold],
        fill(texts.mythos.level, { level: NUMERALS[table.mythos - 1] }),
        table.isHeld && texts.push.holding,
        table.chase !== null && `${texts.chase.title} ${table.chase}`
      ].filter(Boolean).join(' · ')

  const sound = (
    <div className="volume">
      <button type="button" className="key" aria-pressed={isMuted} disabled={!isOn} onClick={toggleMute}>
        {isMuted ? <PiSpeakerSlashFill aria-hidden /> : <PiSpeakerHighFill aria-hidden />}
        <span>{isMuted ? texts.unmute : texts.mute}</span>
      </button>
      <input
        type="range" min={0} max={100} value={volume} disabled={!isOn} className="slider" aria-label={texts.volume} aria-valuetext={`${volume}%`}
        style={{ '--fill': `${volume}%` } as React.CSSProperties} onChange={(e) => changeVolume(Number(e.target.value))}
      />
    </div>
  )

  return (
    <div ref={rootRef} className="console" data-light={light} data-sanity={isOn ? threshold : 'normal'} data-vacuum={table.isVacuum || undefined}>
      <div className="console-top">
        <Scope analyser={engine?.analyser ?? null} isRunning={isOn && isInView} />
        <p className="console-heard" aria-live="polite">
          <span className="console-heard-label">{texts.listening}</span>
          <span className="console-heard-text">{isOn ? heard : texts.off}</span>
        </p>
        <div className="console-power">
          {sound}
          <button type="button" className="key" disabled={!isOn} onClick={putOut}>
            <PiStopFill aria-hidden />
            <span>{texts.stop}</span>
          </button>
        </div>
      </div>

      <div className="console-body" ref={bodyRef} onPointerMove={carry}>
        <div className="console-controls" inert={!isOn}>
          <fieldset className="module module-bed">
            <legend>{texts.bed.title}</legend>
            <div className="segments">
              {BEDS.map(({ id, icon }) => (
                <label key={id} className="segment">
                  <input type="radio" name="table-bed" checked={table.bed === id} onChange={() => changeBed(id)} />
                  <span>{icon}{texts.bed[id]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="module module-sanity">
            <legend>{texts.sanity.title}</legend>
            <p className="sanity-readout" aria-hidden="true">
              <span className="numeric">{table.sanity}</span>
              <span className="sanity-state">{texts.sanity.stops[threshold]}</span>
            </p>
            <input
              type="range" min={0} max={99} value={table.sanity} className="slider"
              aria-label={texts.sanity.slider} aria-valuetext={`${table.sanity}, ${texts.sanity.stops[threshold]}`}
              style={{ '--fill': `${(table.sanity / 99) * 100}%` } as React.CSSProperties}
              onChange={(e) => changeSanity(Number(e.target.value))}
            />
            <div className="stops">
              {SANITY_STOPS.map((stop) => (
                <button
                  key={stop.threshold} type="button" className="key stop" data-threshold={stop.threshold}
                  aria-pressed={threshold === stop.threshold} onClick={() => changeSanity(stop.value)}
                >
                  <span className="numeric">{stop.value}</span>
                  <span>{texts.sanity.stops[stop.threshold]}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="module module-mythos">
            <legend>{texts.mythos.title}</legend>
            {LEVELS.map((level, i) => (
              <label key={level} className="level" data-level={level}>
                <input
                  type="radio" name="table-mythos" aria-keyshortcuts={'QWE'[i]} checked={table.mythos === level && !table.isVacuum}
                  onChange={() => changeMythos(level)} onClick={() => table.isVacuum && changeMythos(level)}
                />
                <span className="level-face">
                  <span className="numeral" aria-hidden="true">{NUMERALS[i]}</span>
                  <span><strong>{texts.mythos.levels[i]}</strong><small>{texts.mythos.details[i]}</small></span>
                  <kbd aria-hidden="true">{'QWE'[i]}</kbd>
                </span>
              </label>
            ))}
            <button type="button" className="key vacuum" aria-keyshortcuts="V" aria-pressed={table.isVacuum} onClick={toggleVacuum}>
              <PiSpeakerSlashFill aria-hidden />
              <span><strong>{texts.mythos.vacuum}</strong><small>{texts.mythos.vacuumDetail}</small></span>
              <kbd aria-hidden="true">V</kbd>
            </button>
          </fieldset>

          <fieldset className="module module-push">
            <legend>{texts.push.title}</legend>
            <p className="module-lead">{texts.push.lead}</p>
            <button type="button" className="key hold" aria-keyshortcuts="R" aria-pressed={table.isHeld} onClick={togglePush}>
              <PiDiceFiveFill aria-hidden />
              <span>{table.isHeld ? texts.push.holding : texts.push.hold}</span>
              <kbd aria-hidden="true">R</kbd>
            </button>
            <div className="pair">
              <button type="button" className="key" aria-keyshortcuts="S" disabled={!table.isHeld} onClick={() => endPush('success')}>
                <PiArrowUpBold aria-hidden /><span>{texts.push.success}</span><kbd aria-hidden="true">S</kbd>
              </button>
              <button type="button" className="key is-dire" aria-keyshortcuts="F" disabled={!table.isHeld} onClick={() => endPush('fail')}>
                <PiArrowDownBold aria-hidden /><span>{texts.push.fail}</span><kbd aria-hidden="true">F</kbd>
              </button>
            </div>
          </fieldset>

          <fieldset className="module module-chase">
            <legend>{texts.chase.title}</legend>
            <p className="module-lead">
              {table.chase === null ? texts.chase.lead : fill(texts.chase.distance, { distance: table.chase })}
              {table.chase !== null && <span className="bpm numeric">{fill(texts.chase.bpm, { bpm: chaseBpm(table.chase) })}</span>}
            </p>
            <div className="distances">
              {DISTANCES.map((distance) => (
                <label key={distance} className="distance" data-distance={distance}>
                  <input type="radio" name="table-chase" checked={table.chase === distance} onChange={() => changeChase(distance)} />
                  <span className="distance-face"><span className="numeric">{distance}</span><span>{texts.chase.distances[distance]}</span></span>
                </label>
              ))}
            </div>
            <div className="pair">
              <button type="button" className="key" disabled={table.chase === null} onClick={() => endChase('escaped')}>{texts.chase.escaped}</button>
              <button type="button" className="key is-dire" disabled={table.chase === null} onClick={() => endChase('caught')}>{texts.chase.caught}</button>
            </div>
          </fieldset>
        </div>

        {!isOn && (
          <div className="console-cover">
            <button ref={lightRef} type="button" className="seal-button light-button" aria-disabled={light === 'lighting'} onClick={() => light === 'off' && void lightUp()}>
              <Seal icon={GiLantern} seed={3} />
              <span className="light-label">{texts.light}</span>
              <span className="light-detail"><PiMusicNotesFill aria-hidden /> {texts.lightDetail}</span>
            </button>
            {problem && <p role="alert" className="console-problem">{texts[problem]}</p>}
          </div>
        )}
      </div>
      <p className="console-note">{texts.note} <span className="keys-hint">{texts.keysHint}</span></p>

      {isOn && !isInView && (
        <div className="console-floating" role="group" aria-label={texts.floating}>
          <p><span>{texts.playing}</span> <strong>{playing}</strong></p>
          {sound}
          <button type="button" className="key" onClick={putOut}><PiStopFill aria-hidden /><span>{texts.stop}</span></button>
          <a className="key" href="#table">{texts.backToTable}</a>
        </div>
      )}
    </div>
  )
}
