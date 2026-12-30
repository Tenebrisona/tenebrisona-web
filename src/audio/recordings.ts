import type { ChaseStyle } from './chase.types'
import { SHORTEST_RAMP, safeRamp } from './table-rules'

/**
 * The effects of the app, as recorded. Only the ones made entirely from CC0 sources are here, listed in
 * recordings/CREDITS.md. A loop has a piece of itself before and after it, because an MP3 gains some silence at the
 * edges: it goes around in the middle, and any point there leads into its own copy.
 */
const LOOP_SECONDS = {
  ambience: 40, drone: 43.7, heartbeat: 24.827583, hum: 26, whispersMid: 16, whispersPanic: 13.8,
  tension: 14.545458, chasePulse: 14.545458, chasePursuer: 14.545458,
  chasePulseVehicle: 14.545458, chasePursuerVehicle: 14.545458, chasePulseUnderground: 14.545458, chasePursuerUnderground: 14.545458,
  chasePulseCosmic: 15.909083, chasePursuerCosmic: 14.545458,
  ritualCello: 40, ritualChoir: 40, ritualDrums: 40
} as const
const LOOP_START = 0.15

export type LoopId = keyof typeof LOOP_SECONDS
/** The bouts of madness of Table VII, in its order: the blow that opens each one, and a sound that comes after it. */
export const BOUTS = ['amnesia', 'psychosomatic', 'violence', 'paranoia', 'significant', 'faint', 'flee', 'hysteria', 'phobia', 'mania'] as const
export type BoutId = (typeof BOUTS)[number]
export type ShotId = 'success' | 'failure' | 'escape' | 'caught' | 'caughtVehicle' | 'caughtUnderground' | 'caughtCosmic' | `bout${Capitalize<BoutId>}`
export type RecordingId = LoopId | ShotId

/** What each place of the chase plays. The escape is the same in all of them. */
export const CHASE_SOUNDS = {
  foot: { pulse: 'chasePulse', pursuer: 'chasePursuer', caught: 'caught' },
  vehicle: { pulse: 'chasePulseVehicle', pursuer: 'chasePursuerVehicle', caught: 'caughtVehicle' },
  underground: { pulse: 'chasePulseUnderground', pursuer: 'chasePursuerUnderground', caught: 'caughtUnderground' },
  cosmic: { pulse: 'chasePulseCosmic', pursuer: 'chasePursuerCosmic', caught: 'caughtCosmic' }
} as const satisfies Record<ChaseStyle, { pulse: LoopId; pursuer: LoopId; caught: ShotId }>

/** Beats a minute of the recordings of the chase, at their own speed. */
export const CHASE_RECORDED_BPM = 132

const files = import.meta.glob<string>('./recordings/*.mp3', { query: '?url', import: 'default', eager: true })
const urlOf = (id: RecordingId) => files[`./recordings/${id.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}.mp3`]

const decoded = new Map<string, Promise<AudioBuffer>>()

/** A sound file, read once per visit. A failure is not kept, so that the next click tries again. */
export function loadSound(ctx: BaseAudioContext, url: string): Promise<AudioBuffer> {
  let buffer = decoded.get(url)
  if (!buffer) {
    buffer = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`${url}: ${response.status}`)
      return ctx.decodeAudioData(await response.arrayBuffer())
    })
    decoded.set(url, buffer)
    buffer.catch(() => decoded.delete(url))
  }
  return buffer
}

/** Reads one sound, and fails if it cannot be read. */
export const readRecording = (ctx: BaseAudioContext, id: RecordingId): Promise<AudioBuffer> => loadSound(ctx, urlOf(id))

/** Reads what comes next, so that it answers at once. */
export const prepareRecordings = async (ctx: BaseAudioContext, ids: readonly RecordingId[]): Promise<void> => {
  await Promise.allSettled(ids.map((id) => loadSound(ctx, urlOf(id))))
}

export interface RecordingHandle {
  stop(fadeSeconds?: number): void
  /** 1 is the speed of the recording. */
  setSpeed(speed: number, seconds: number): void
  /** Called when a sound that plays once is over by itself. */
  onEnd?: () => void
}

interface Options {
  level?: number
  speed?: number
  fadeIn?: number
  /** When to start, for sounds that go together. */
  at?: number
}

/** Plays a recording as soon as it is read, unless it was stopped before that. A loop goes on until it is stopped. */
export function playRecording(ctx: BaseAudioContext, destination: AudioNode, id: RecordingId, { level = 1, speed = 1, fadeIn = SHORTEST_RAMP, at = 0 }: Options = {}): RecordingHandle {
  const fade = new GainNode(ctx, { gain: 0 })
  fade.connect(destination)
  let source: AudioBufferSourceNode | null = null
  let isOver = false
  let pace = speed
  const move = (param: AudioParam, value: number, seconds: number) => {
    const now = ctx.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.linearRampToValueAtTime(value, now + safeRamp(seconds))
  }

  loadSound(ctx, urlOf(id)).then((buffer) => {
    if (isOver) return
    const seconds = id in LOOP_SECONDS ? LOOP_SECONDS[id as LoopId] : null
    source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: pace, ...(seconds && { loop: true, loopStart: LOOP_START, loopEnd: LOOP_START + seconds }) })
    source.connect(fade)
    source.onended = () => {
      fade.disconnect()
      if (!isOver) handle.onEnd?.()
    }
    source.start(Math.max(at, ctx.currentTime), seconds ? LOOP_START : 0)
    move(fade.gain, level, fadeIn)
  }).catch(() => fade.disconnect())

  const handle: RecordingHandle = {
    setSpeed(next, seconds) {
      pace = next
      if (source && !isOver) move(source.playbackRate, next, seconds)
    },
    stop(fadeSeconds = 0.4) {
      if (isOver) return
      isOver = true
      if (!source) {
        fade.disconnect()
        return
      }
      move(fade.gain, 0, fadeSeconds)
      source.stop(ctx.currentTime + safeRamp(fadeSeconds) + 0.02)
    }
  }
  return handle
}
