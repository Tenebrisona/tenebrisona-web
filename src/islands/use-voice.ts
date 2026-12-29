import { useEffect, useRef, useState } from 'react'
import { canPlay, endTurn, hasTurn, takeTurn } from '../audio/page-audio'
import type { Turn } from '../audio/page-audio'
import type { Side, VoicePlayer } from '../audio/voice/VoicePlayer'
import type { SpeechLang } from '../audio/voice/speech'
import type { VoiceParams } from '../audio/voice/voice-chain'

/** Plays the phrase of the page through a voice, and changes between the clean and the changed one while it sounds. */
export function useVoice(lang: SpeechLang) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'failed'>('idle')
  const [side, setSide] = useState<Side>('changed')
  const sideRef = useRef<Side>('changed')
  const player = useRef<VoicePlayer | null>(null)
  const turnRef = useRef<Turn | null>(null)

  const silence = () => {
    player.current?.stop()
    player.current = null
  }
  const end = () => {
    silence()
    setState('idle')
    if (turnRef.current) endTurn(turnRef.current)
    turnRef.current = null
  }
  useEffect(() => () => {
    silence()
    if (turnRef.current) endTurn(turnRef.current)
  }, [])

  /** Call it inside the click. Another voice may be playing here: it gives its place. */
  const play = async (params: VoiceParams, onPlay?: (player: VoicePlayer) => void) => {
    if (!canPlay()) {
      setState('failed')
      return
    }
    silence()
    setState('loading')
    const turn: Turn = {
      onLost: () => {
        if (turnRef.current !== turn) return
        silence()
        setState('idle')
      }
    }
    turnRef.current = turn
    const ctx = takeTurn(turn)
    try {
      await ctx.resume()
      const { playVoice } = await import('../audio/voice/VoicePlayer')
      const next = await playVoice(ctx, lang, params, () => sideRef.current, () => hasTurn(turn), end)
      if (!next) return
      player.current = next
      setState('playing')
      onPlay?.(next)
    } catch {
      if (!hasTurn(turn)) return
      end()
      setState('failed')
    }
  }

  const show = (next: Side) => {
    sideRef.current = next
    setSide(next)
    player.current?.show(next)
  }

  return { state, isBusy: state === 'loading' || state === 'playing', side, player, play, end, show }
}
