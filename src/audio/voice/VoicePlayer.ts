import { createLimiter } from '../limiter'
import { safeRamp } from '../table-rules'
import { loadSound } from '../recordings'
import { SPEECH } from './speech'
import type { SpeechLang } from './speech'
import { cleanParams, connectVoice, toBuffer } from './voice-chain'
import type { VoiceParams } from './voice-chain'

export type Side = 'clean' | 'changed'

/** After the last word: the echoes and the room. */
const TAIL_SECONDS = 1.6
/** The level of speech in a microphone, from its peak. */
const MICROPHONE_PEAK = 0.08
const SWITCH_SECONDS = 0.06
const FADE_SECONDS = 0.15
const LOOP_FADE_SECONDS = 0.3
/** How many times the phrase is said. */
export const ROUNDS = 2
const OFFSET_DB = -0.691

/** Loudness in LUFS of what the two filters of ITU-R BS.1770 let through. */
export const loudness = (power: number): number => OFFSET_DB + 10 * Math.log10(power)

/**
 * Speaks the phrase through the chain, away from the speakers and much faster than it plays. The preset asks for a
 * loudness, so the result is also measured and brought to it, as the app does.
 */
export async function renderVoice(recording: AudioBuffer, voice: VoiceParams): Promise<AudioBuffer> {
  const { sampleRate } = recording
  const length = recording.length + Math.round(TAIL_SECONDS * sampleRate)
  // Two channels to hear and two to measure
  const ctx = new OfflineAudioContext(4, length, sampleRate)
  const speech = new AudioBufferSourceNode(ctx, { buffer: recording })
  const spoken = connectVoice(ctx, speech.connect(new GainNode(ctx, { gain: MICROPHONE_PEAK })), voice)
  const stereo = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' })
  const heard = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 })
  const weighed = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 })
  const merger = new ChannelMergerNode(ctx, { numberOfInputs: 4 })
  spoken.connect(stereo).connect(heard)
  stereo
    .connect(new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 1682, gain: 4 }))
    .connect(new BiquadFilterNode(ctx, { type: 'highpass', frequency: 38, Q: -6.02 }))
    .connect(weighed)
  for (const side of [0, 1]) {
    heard.connect(merger, side, side)
    weighed.connect(merger, side, side + 2)
  }
  merger.connect(ctx.destination)
  speech.start()
  const result = await ctx.startRendering()

  const words = recording.length
  const power = [2, 3].reduce((sum, channel) => sum + result.getChannelData(channel).subarray(0, words).reduce((total, x) => total + x * x, 0) / words, 0)
  const gain = 10 ** ((voice.target_lufs - loudness(power)) / 20) * voice.output_gain
  // The loop goes back to the first word, so what is left of the room fades before it
  const fade = LOOP_FADE_SECONDS * sampleRate
  const finish = (x: number, i: number) => x * gain * Math.min(1, (length - 1 - i) / fade)
  return toBuffer([0, 1].map((channel) => result.getChannelData(channel).map(finish) as Float32Array<ArrayBuffer>), sampleRate)
}

/** The phrase in a loop, clean and changed at the same time, with one of them silent. */
export class VoicePlayer {
  private readonly output: GainNode
  private readonly sides: Record<Side, { source: AudioBufferSourceNode; level: GainNode }>
  private readonly start: number
  private isOver = false

  constructor(private readonly ctx: AudioContext, readonly buffers: Record<Side, AudioBuffer>, side: Side, onEnd: () => void) {
    this.output = new GainNode(ctx, { gain: 0 })
    const limiter = createLimiter(ctx)
    this.output.connect(limiter.input)
    limiter.output.connect(ctx.destination)
    const start = this.start = ctx.currentTime + 0.02
    const end = start + ROUNDS * buffers.changed.duration
    const play = (name: Side) => {
      const source = new AudioBufferSourceNode(ctx, { buffer: buffers[name], loop: true })
      const level = new GainNode(ctx, { gain: name === side ? 1 : 0 })
      source.connect(level).connect(this.output)
      source.start(start)
      source.stop(end)
      return { source, level }
    }
    this.sides = { clean: play('clean'), changed: play('changed') }
    this.sides.changed.source.onended = () => {
      limiter.output.disconnect()
      if (!this.isOver) onEnd()
    }
    this.ramp(this.output.gain, 1, safeRamp(0))
  }

  /** Seconds since the first word of this round. */
  position(): number {
    return Math.max(0, this.ctx.currentTime - this.start) % this.buffers.changed.duration
  }

  /** Goes to the same word in the other voice. */
  show(side: Side): void {
    for (const name of ['clean', 'changed'] as const) this.ramp(this.sides[name].level.gain, name === side ? 1 : 0, SWITCH_SECONDS)
  }

  stop(): void {
    if (this.isOver) return
    this.isOver = true
    this.ramp(this.output.gain, 0, FADE_SECONDS)
    for (const { source } of Object.values(this.sides)) source.stop(this.ctx.currentTime + FADE_SECONDS + 0.02)
  }

  private ramp(param: AudioParam, value: number, seconds: number): void {
    const now = this.ctx.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.linearRampToValueAtTime(value, now + safeRamp(seconds))
  }
}

const rendered = new Map<string, Promise<AudioBuffer>>()

/** Each voice is made once per visit. */
async function buffersOf(ctx: AudioContext, lang: SpeechLang, voice: VoiceParams): Promise<Record<Side, AudioBuffer>> {
  const recording = await loadSound(ctx, SPEECH[lang].url)
  const make = (params: VoiceParams) => {
    const key = JSON.stringify([lang, params])
    let buffer = rendered.get(key)
    if (!buffer) {
      buffer = renderVoice(recording, params)
      rendered.set(key, buffer)
      // A failure is not kept, so that the next click tries again
      buffer.catch(() => rendered.delete(key))
    }
    return buffer
  }
  const [clean, changed] = await Promise.all([make(cleanParams(voice)), make(voice)])
  return { clean, changed }
}

/** Loads the voice and plays it, or null when `isWanted` changed its mind meanwhile. */
export async function playVoice(ctx: AudioContext, lang: SpeechLang, voice: VoiceParams, side: () => Side, isWanted: () => boolean, onEnd: () => void): Promise<VoicePlayer | null> {
  const buffers = await buffersOf(ctx, lang, voice)
  return isWanted() ? new VoicePlayer(ctx, buffers, side(), onEnd) : null
}
