import { useEffect, useRef, useState } from 'react'
import { PiPlayFill, PiStopFill, PiUserSoundFill, PiWaveformFill } from 'react-icons/pi'
import { SPEECH } from '../audio/voice/speech'
import type { SpeechLang } from '../audio/voice/speech'
import type { VoiceParams } from '../audio/voice/voice-chain'
import type { Dictionary } from '../i18n/en'
import { loudnessBars, shorePath } from '../lib/wave'
import { useVoice } from './use-voice'

interface Props {
  texts: Dictionary['voicePreview']
  lang: SpeechLang
  voices: readonly { name: string; summary: string; params: VoiceParams }[]
}

const WIDTH = 1600
const [ABOVE, BELOW] = [190, 230]

/** The phrase over dark water, and under it what speaks through the voice: its reflection is the real sound of the preset. */
export default function VoiceMirror({ texts, lang, voices }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const { seconds, peaks } = SPEECH[lang]
  const [chosen, setChosen] = useState(0)
  const [reflection, setReflection] = useState<readonly number[]>(peaks)
  const { state, isBusy, side, player, play, end, show } = useVoice(lang)
  const isPlaying = state === 'playing'

  const hear = (index: number) => void play(voices[index].params, ({ buffers }) => {
    const samples = buffers.changed.getChannelData(0)
    setReflection(loudnessBars(samples.subarray(0, Math.round(seconds * buffers.changed.sampleRate)), peaks.length))
  })
  const choose = (index: number) => {
    setChosen(index)
    hear(index)
  }

  useEffect(() => {
    if (!isPlaying) return
    const root = rootRef.current!
    let frame = 0
    const follow = () => {
      root.style.setProperty('--said', String(Math.min(1, (player.current?.position() ?? 0) / seconds)))
      frame = requestAnimationFrame(follow)
    }
    follow()
    const seeing = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) end()
    })
    seeing.observe(root)
    return () => {
      cancelAnimationFrame(frame)
      seeing.disconnect()
      root.style.setProperty('--said', '0')
    }
    // `end` is another function at each render, but always does the same
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, seconds])

  const [above, below] = [shorePath(peaks, WIDTH, ABOVE), shorePath(reflection, WIDTH, -BELOW)]
  return (
    <div className="mirror" ref={rootRef} data-side={side} data-state={state}>
      <blockquote className="mirror-line"><p>{texts.line}</p></blockquote>
      <div className="mirror-water" aria-hidden="true">
        <svg viewBox={`0 ${-ABOVE - 10} ${WIDTH} ${ABOVE + BELOW + 20}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="mirror-air" x1="0" x2="0" y1={-ABOVE} y2="0" gradientUnits="userSpaceOnUse"><stop className="air-top" /><stop className="air-low" offset="1" /></linearGradient>
            <linearGradient id="mirror-deep" x1="0" x2="0" y1="0" y2={BELOW} gradientUnits="userSpaceOnUse"><stop className="deep-top" /><stop className="deep-low" offset="1" /></linearGradient>
            <filter id="mirror-ripple" x="-2%" y="-5%" width="104%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.004 0.09" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="34" xChannelSelector="R" yChannelSelector="G" /></filter>
          </defs>
          <path className="is-above" d={above} />
          <path className="is-below" d={below} style={{ d: `path("${below}")` } as React.CSSProperties} filter="url(#mirror-ripple)" />
        </svg>
        <span className="mirror-said" />
      </div>
      <div className="mirror-controls">
        <button type="button" className="button hear" aria-pressed={isBusy} aria-busy={state === 'loading'} onClick={() => (isBusy ? end() : hear(chosen))}>
          {isBusy ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isBusy ? texts.stop : texts.hear}
        </button>
        <div className="sides" role="group" aria-label={texts.label}>
          <button type="button" className="key" aria-pressed={side === 'clean'} onClick={() => show('clean')}><PiUserSoundFill aria-hidden /> {texts.clean}</button>
          <button type="button" className="key" aria-pressed={side === 'changed'} onClick={() => show('changed')}><PiWaveformFill aria-hidden /> {texts.changed}</button>
        </div>
      </div>
      {state === 'failed' && <p role="alert">{texts.failed}</p>}
      <ul className="mirror-voices" aria-label={texts.choose}>
        {voices.map(({ name, summary }, i) => (
          <li key={name}><button type="button" aria-pressed={i === chosen} onClick={() => choose(i)}><strong>{name}</strong><span>{summary}</span></button></li>
        ))}
      </ul>
      <p className="mirror-source">{texts.source}</p>
    </div>
  )
}
