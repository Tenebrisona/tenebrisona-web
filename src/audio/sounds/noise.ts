import type { SoundHandle } from './types'

const NOISE_SECONDS = 3
const STOP_FADE = 0.4
const MIN_FADE = 0.01 // shorter than this clicks

/** Seconds scheduled ahead: hidden windows may run timers only once per second. */
export const HORIZON = 1.5
export const FILL_INTERVAL = 0.25

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>()

export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const cached = noiseBuffers.get(ctx)
  if (cached) return cached
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * NOISE_SECONDS), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  noiseBuffers.set(ctx, buffer)
  return buffer
}

export function noiseSource(ctx: BaseAudioContext): AudioBufferSourceNode {
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer(ctx)
  source.loop = true
  return source
}

export function oscillator(ctx: BaseAudioContext, type: OscillatorType, frequency: number): OscillatorNode {
  const node = ctx.createOscillator()
  node.type = type
  node.frequency.value = frequency
  return node
}

export function gainNode(ctx: BaseAudioContext, value = 0): GainNode {
  const node = ctx.createGain()
  node.gain.value = value
  return node
}

export function filterNode(ctx: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 0.7): BiquadFilterNode {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

export function chain(...nodes: AudioNode[]): void {
  for (let i = 1; i < nodes.length; i++) nodes[i - 1].connect(nodes[i])
}

/** Fast attack and exponential decay, ending in true silence at `time + attack + decay`. */
export function strike(param: AudioParam, time: number, peak: number, attack: number, decay: number): void {
  param.setValueAtTime(0, time)
  param.linearRampToValueAtTime(peak, time + attack)
  param.exponentialRampToValueAtTime(peak * 0.002, time + attack + decay * 0.95)
  param.linearRampToValueAtTime(0, time + attack + decay)
}

/** Rises, holds and falls inside `length`; `attack` and `release` are fractions of it. */
export function swell(
  param: AudioParam,
  time: number,
  peak: number,
  length: number,
  attack: number,
  release: number
): void {
  param.setValueAtTime(0, time)
  param.linearRampToValueAtTime(peak, time + length * attack)
  param.setValueAtTime(peak, time + length * (1 - release))
  param.linearRampToValueAtTime(0, time + length)
}

export function softClipper(ctx: BaseAudioContext, amount: number): WaveShaperNode {
  const curve = new Float32Array(1025)
  const scale = Math.tanh(amount)
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / (curve.length - 1)) * 2 - 1) * amount) / scale
  const node = ctx.createWaveShaper()
  node.curve = curve
  node.oversample = '4x'
  return node
}

export type Vowel = 'a' | 'e' | 'i' | 'o' | 'u'

export const VOWELS: readonly Vowel[] = ['a', 'e', 'i', 'o', 'u']

const FORMANTS: Record<Vowel, readonly [number, number, number]> = {
  a: [730, 1090, 2440],
  e: [530, 1840, 2480],
  i: [300, 2250, 3000],
  o: [570, 900, 2400],
  u: [330, 870, 2240]
}

export interface FormantBank {
  input: GainNode
  output: GainNode
  nodes: AudioNode[]
  /** Glides the mouth into a vowel, arriving `glide` seconds after `time`. */
  shape(vowel: Vowel, time: number, glide: number): void
}

export function formantBank(
  ctx: BaseAudioContext,
  { q, levels, shift = 1 }: { q: number; levels: readonly [number, number, number]; shift?: number }
): FormantBank {
  const input = gainNode(ctx, 1)
  const output = gainNode(ctx, 0)
  const filters = levels.map(() => filterNode(ctx, 'bandpass', 1000, q))
  const gains = levels.map((level) => gainNode(ctx, level))
  filters.forEach((filter, i) => chain(input, filter, gains[i], output))
  let shaped = false
  return {
    input,
    output,
    nodes: [input, output, ...filters, ...gains],
    shape(vowel, time, glide) {
      filters.forEach((filter, i) => {
        const frequency = FORMANTS[vowel][i] * shift
        if (shaped) filter.frequency.setTargetAtTime(frequency, time, glide / 3)
        else filter.frequency.setValueAtTime(frequency, time)
      })
      shaped = true
    }
  }
}

export interface LookAhead {
  isDone(): boolean
  /** Start time of the first event not scheduled yet. */
  nextTime(): number
  /**
   * Takes back the events from `from` on and schedules them again after `change`, which receives when the first
   * of them was and how many they were. Without it, a change would wait for all that is already scheduled.
   */
  redo(from: number, change: (first: number, count: number) => void): void
  stop(): void
}

export interface LookAheadOptions {
  now: () => number
  first: number
  /** Schedules the event at `time` and returns when the next one starts, or null after the last. */
  next: (time: number) => number | null
  /** Schedules everything before this time at once, with no timer (offline rendering). */
  until?: number
}

/** The timer only tops up the schedule; event times always come from the context clock. */
export function startLookAhead({ now, first, next, until }: LookAheadOptions): LookAhead {
  let upcoming = first
  let done = false
  let timer: ReturnType<typeof setInterval> | undefined
  /** Start times of the events that may still be ahead. */
  let scheduled: number[] = []

  const stop = () => {
    done = true
    clearInterval(timer)
    timer = undefined
  }

  const fill = () => {
    const limit = until ?? now() + HORIZON
    scheduled = scheduled.filter((time) => time >= now())
    while (!done && upcoming < limit) {
      // After a long timer stall, resume from now instead of firing the missed events together
      const time = Math.max(upcoming, now())
      scheduled.push(time)
      const following = next(time)
      if (following === null) stop()
      else upcoming = following
    }
  }

  fill()
  if (until !== undefined) done = true
  else if (!done) timer = setInterval(fill, FILL_INTERVAL * 1000)

  const redo: LookAhead['redo'] = (from, change) => {
    const undone = done ? [] : scheduled.filter((time) => time >= from)
    if (undone.length > 0) upcoming = undone[0]
    scheduled = scheduled.filter((time) => time < from)
    change(upcoming, undone.length)
    if (!done) fill()
  }

  return { isDone: () => done, nextTime: () => upcoming, redo, stop }
}

interface Voice {
  sources: AudioScheduledSourceNode[]
  nodes: AudioNode[]
  end: number
  running: number
  /** The event that it belongs to. Null for what plays from the start of the sound. */
  event: { time: number; schedule: symbol } | null
}

/**
 * SoundGraph — owns the nodes, sources and schedules of one sound.
 *
 * A voice is a group of sources that is disconnected as soon as they all end, so
 * a sound that repeats for hours does not pile up nodes.
 */
export class SoundGraph implements SoundHandle {
  readonly ctx: BaseAudioContext
  readonly output: GainNode
  readonly startTime: number
  private kept: AudioNode[] = []
  private voices = new Set<Voice>()
  private schedules: LookAhead[] = []
  /** The one being scheduled now. */
  private event: Voice['event'] = null
  private finite = false
  private onEnded: (() => void) | undefined
  private stopped = false

  constructor(ctx: BaseAudioContext, destination: AudioNode, fadeIn: number) {
    this.ctx = ctx
    this.startTime = ctx.currentTime
    this.output = gainNode(ctx, 0)
    this.output.gain.setValueAtTime(0, this.startTime)
    this.output.gain.linearRampToValueAtTime(1, this.startTime + fadeIn)
    this.output.connect(destination)
  }

  /** Registers nodes that live as long as the sound. */
  keep(...nodes: AudioNode[]): void {
    this.kept.push(...nodes)
  }

  play(sources: AudioScheduledSourceNode[], nodes: AudioNode[], start: number, end = Infinity): void {
    const voice: Voice = { sources, nodes, end, running: sources.length, event: this.event }
    this.voices.add(voice)
    for (const source of sources) {
      source.onended = () => {
        voice.running--
        if (voice.running === 0) this.release(voice)
      }
      // A random offset keeps repeated bursts from sounding identical
      if (source instanceof AudioBufferSourceNode) source.start(start, Math.random() * NOISE_SECONDS)
      else source.start(start)
      if (end !== Infinity) source.stop(end)
    }
  }

  /** Slow sine movement around the current value of a parameter. */
  modulate(param: AudioParam, frequency: number, depth: number): void {
    const source = oscillator(this.ctx, 'sine', frequency)
    const amount = gainNode(this.ctx, depth)
    source.connect(amount).connect(param)
    this.play([source], [amount], this.startTime)
  }

  schedule(first: number, next: (time: number) => number | null): LookAhead {
    const { ctx } = this
    const until = ctx instanceof OfflineAudioContext ? ctx.length / ctx.sampleRate : undefined
    const id = Symbol('schedule')
    const schedule = startLookAhead({
      now: () => ctx.currentTime,
      first,
      next: (time) => {
        this.event = { time, schedule: id }
        try {
          return next(time)
        } finally {
          this.event = null
        }
      },
      until
    })
    this.schedules.push(schedule)
    return {
      ...schedule,
      redo: (from, change) => schedule.redo(from, (time, count) => {
        for (const voice of this.voices) {
          if (voice.event?.schedule === id && voice.event.time >= from) this.drop(voice)
        }
        change(time, count)
      })
    }
  }

  /** Marks the sound as finite: it cleans itself up after its last voice. */
  endWithLastVoice(onEnded?: () => void): void {
    this.finite = true
    this.onEnded = onEnded
  }

  stop(fadeSeconds = STOP_FADE): void {
    if (this.stopped) return
    this.stopped = true
    this.schedules.forEach((schedule) => schedule.stop())
    // Nothing is audible, and a paused clock would never reach the end of the fade
    if (this.voices.size === 0 || this.ctx.state !== 'running') {
      this.dispose()
      return
    }
    const now = this.ctx.currentTime
    const end = now + Math.max(MIN_FADE, fadeSeconds)
    const { gain } = this.output
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(gain.value, now)
    gain.linearRampToValueAtTime(0, end)
    for (const voice of this.voices) {
      for (const source of voice.sources) source.stop(Math.min(end, voice.end))
    }
  }

  private release(voice: Voice): void {
    this.voices.delete(voice)
    disconnect(voice)
    if (this.voices.size > 0) return
    if (this.stopped) {
      this.dispose()
    } else if (this.finite && this.schedules.every((schedule) => schedule.isDone())) {
      this.stopped = true
      this.dispose()
      this.onEnded?.()
    }
  }

  /** At once, without its end being told. */
  private drop(voice: Voice): void {
    this.voices.delete(voice)
    for (const source of voice.sources) {
      source.onended = null
      source.stop()
    }
    disconnect(voice)
  }

  private dispose(): void {
    this.voices.forEach((voice) => this.drop(voice))
    this.kept.forEach((node) => node.disconnect())
    this.kept = []
    this.output.disconnect()
  }
}

function disconnect(voice: Voice): void {
  voice.sources.forEach((source) => source.disconnect())
  voice.nodes.forEach((node) => node.disconnect())
}

export function between(random: () => number, min: number, max: number): number {
  return min + random() * (max - min)
}

export function pick<T>(random: () => number, items: readonly T[]): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}
