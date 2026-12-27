import { useEffect, useRef, useState } from 'react'
import { PiPlayFill, PiStopFill, PiUserSoundFill, PiWaveformFill } from 'react-icons/pi'
import { canPlay, endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'
import type { Side, VoicePlayer } from '../audio/voice/VoicePlayer'
import type { VoiceParams } from '../audio/voice/voice-chain'
import type { Dictionary } from '../i18n/en'

interface Props {
  texts: Dictionary['voicePreview']
  name: string
  /** The numbers of the voice file. */
  params: VoiceParams
}

/** Hears a voice before downloading it: a phrase through the chain of the app, with and without the preset. */
export default function VoicePreview({ texts, name, params }: Props) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'failed'>('idle')
  const [side, setSide] = useState<Side>('changed')
  const sideRef = useRef<Side>('changed')
  const playerRef = useRef<VoicePlayer | null>(null)
  const turnRef = useRef<Turn | null>(null)
  const isBusy = state === 'loading' || state === 'playing'

  const fadeOut = () => {
    playerRef.current?.stop()
    playerRef.current = null
    setState('idle')
  }
  const end = () => {
    fadeOut()
    if (turnRef.current) endTurn(turnRef.current)
  }
  useEffect(() => () => {
    if (turnRef.current && hasTurn(turnRef.current)) {
      turnRef.current.onLost()
      endTurn(turnRef.current)
    }
  }, [])

  const play = async () => {
    if (!canPlay()) {
      setState('failed')
      return
    }
    setState('loading')
    const turn = { onLost: fadeOut }
    turnRef.current = turn
    const ctx = takeTurn(turn)
    try {
      await ctx.resume()
      const { playVoice } = await import('../audio/voice/VoicePlayer')
      const player = await playVoice(ctx, params, () => sideRef.current, () => hasTurn(turn), end)
      if (!player) return
      playerRef.current = player
      setState('playing')
    } catch {
      if (!hasTurn(turn)) return
      end()
      setState('failed')
    }
  }

  const show = (next: Side) => {
    sideRef.current = next
    setSide(next)
    playerRef.current?.show(next)
  }

  return (
    <div className="voice-preview" role="group" aria-label={`${texts.label}: ${name}`}>
      <button type="button" className="button hear" aria-pressed={isBusy} aria-busy={state === 'loading'} aria-label={`${isBusy ? texts.stop : texts.hear}: ${name}`} onClick={() => (isBusy ? end() : void play())}>
        {isBusy ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isBusy ? texts.stop : texts.hear}
      </button>
      <div className="sides">
        <button type="button" className="key" aria-pressed={side === 'clean'} onClick={() => show('clean')}><PiUserSoundFill aria-hidden /> {texts.clean}</button>
        <button type="button" className="key" aria-pressed={side === 'changed'} onClick={() => show('changed')}><PiWaveformFill aria-hidden /> {texts.changed}</button>
      </div>
      {state === 'failed' && <p role="alert">{texts.failed}</p>}
    </div>
  )
}
