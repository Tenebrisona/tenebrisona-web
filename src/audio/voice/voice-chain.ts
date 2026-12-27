import { VOICE_PARAM_IDS, VOICE_PARAM_RANGES } from '../../lib/voice-schema'
import type { VoiceParamId } from '../../lib/voice-schema'
import {
  FORMANTS, distortionCurve, distortionGains, echoAmount, grainSweep, grainTables, recordNoise, rectifierCurve, reverbTail, throatShape
} from './voice-dsp'

/** The numbers of a voice file. */
export type VoiceParams = Record<VoiceParamId, number>

const RUMBLE_HZ = 80
/** Any speech comes out of it almost at the same level. */
const LEVELER = { threshold: -42, knee: 6, ratio: 6, attack: 0.004, release: 0.2 }
const LEVELER_BOOST_DB = 24
const FORMANT_Q = 1.4
const TILT_HZ = 1000
const OPEN_HZ = 18_000
/** Lower than this, the consonants go and nobody understands the words. */
const SUBMERGED_HZ = 1300
/** How far each bubble moves the filter, in cents, and the volume, at the depth of the native voices. */
const BUBBLE = { depth: 0.5, cents: 1200, volume: 0.4 }
/** A second, unrelated speed keeps the bubbles from sounding like a machine. */
const BUBBLE_DRIFT = 1.618
const EQ = { lowHz: 200, midHz: 1000, midQ: 0.7, highHz: 3500 }
/** What a horn or a radio of 1920 lets through. Each edge falls by 24 dB per octave (Butterworth). */
const RADIO = { lowHz: 300, highHz: 3000, edgeQ: [-5.33, 2.32] }
/** How fast the noise of the record follows the voice. */
const RECORD_FOLLOW_HZ = 8
/** With all of the reverb, the voice itself is this much lower, as if it were far. */
const REVERB_DISTANCE = 0.6

/** The numbers of a voice, without its texts. */
export const voiceParams = (voice: VoiceParams): VoiceParams =>
  Object.fromEntries(VOICE_PARAM_IDS.map((id) => [id, voice[id]])) as VoiceParams

/** The same speech, with no change but the level. */
export const cleanParams = ({ target_lufs, output_gain }: VoiceParams): VoiceParams => ({
  ...(Object.fromEntries(VOICE_PARAM_IDS.map((id) => [id, VOICE_PARAM_RANGES[id].neutral])) as VoiceParams),
  target_lufs,
  output_gain
})

const inRow = (nodes: AudioNode[]): AudioNode => nodes.reduce((from, to) => from.connect(to))

/**
 * One voice through the chain of the app, for a preset that does not change while it plays:
 *
 *   input → leveler → pitch → throat → distortion → bubbles → EQ → radio → echoes and reverb → output
 *
 * A stage with neutral values is left out. The level of the preset comes later, when the result is measured.
 */
export function connectVoice(ctx: BaseAudioContext, input: AudioNode, voice: VoiceParams): AudioNode {
  const stages = [level, pitch, throat, distortion, bubbles, equalizer, radio, room]
  return stages.reduce((from, stage) => stage(ctx, from, voice), input)
}

type Stage = (ctx: BaseAudioContext, input: AudioNode, voice: VoiceParams) => AudioNode

const level: Stage = (ctx, input) => {
  // The node already makes everything louder by about this amount, as the Web Audio specification defines
  const ownBoostDb = -0.6 * LEVELER.threshold * (1 - 1 / LEVELER.ratio)
  return inRow([
    input,
    new BiquadFilterNode(ctx, { type: 'highpass', frequency: RUMBLE_HZ }),
    new DynamicsCompressorNode(ctx, LEVELER),
    new GainNode(ctx, { gain: 10 ** ((LEVELER_BOOST_DB - ownBoostDb) / 20) })
  ])
}

/** Two delay lines that keep sliding and take turns, each silent while it jumps back. */
const pitch: Stage = (ctx, input, { pitch_semitones }) => {
  if (pitch_semitones === 0) return input
  const { rate, start, span } = grainSweep(pitch_semitones)
  const output = new GainNode(ctx)
  // One second long, so its speed is the number of sweeps per second
  const tables = grainTables(ctx.sampleRate)
  const buffer = toBuffer(tables, ctx.sampleRate)
  const source = new AudioBufferSourceNode(ctx, { buffer, loop: true, playbackRate: rate })
  const splitter = new ChannelSplitterNode(ctx, { numberOfOutputs: tables.length })
  source.connect(splitter)
  for (const line of [0, 1]) {
    const delay = new DelayNode(ctx, { maxDelayTime: 0.1, delayTime: start })
    const sweep = new GainNode(ctx, { gain: span })
    const turn = new GainNode(ctx, { gain: 0 })
    splitter.connect(sweep, line)
    sweep.connect(delay.delayTime)
    splitter.connect(turn.gain, line + 2)
    input.connect(delay).connect(turn).connect(output)
  }
  source.start()
  return output
}

/** Cuts the resonances of the voice where they are and raises them where they go. */
const throat: Stage = (ctx, input, { formant_shift }) => {
  if (formant_shift === 0) return input
  const { resonanceDb, ratio, tiltDb } = throatShape(formant_shift)
  const peak = (frequency: number, gain: number) => new BiquadFilterNode(ctx, { type: 'peaking', frequency, gain, Q: FORMANT_Q })
  return inRow([
    input,
    new BiquadFilterNode(ctx, { type: 'highshelf', frequency: TILT_HZ, gain: tiltDb }),
    ...FORMANTS.flatMap((frequency) => [peak(frequency, -resonanceDb), peak(frequency * ratio, resonanceDb)])
  ])
}

const distortion: Stage = (ctx, input, { distortion_drive }) => {
  if (distortion_drive === 0) return input
  const { drive, makeup } = distortionGains(distortion_drive)
  return inRow([input, new GainNode(ctx, { gain: drive }), new WaveShaperNode(ctx, { curve: distortionCurve() }), new GainNode(ctx, { gain: makeup })])
}

/** A lowpass, as heard under water, that wobbles together with the volume. */
const bubbles: Stage = (ctx, input, { bubble_rate, bubble_depth }) => {
  if (bubble_rate === 0 || bubble_depth === 0) return input
  const depth = bubble_depth / BUBBLE.depth
  const submerged = Math.min(1, depth)
  const filter = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: OPEN_HZ * (SUBMERGED_HZ / OPEN_HZ) ** submerged, Q: submerged })
  const output = new GainNode(ctx, { gain: 1 - depth * BUBBLE.volume })
  // Two oscillators add up here, so each has half of the depth
  const cents = new GainNode(ctx, { gain: (depth * BUBBLE.cents) / 2 })
  const tremolo = new GainNode(ctx, { gain: (depth * BUBBLE.volume) / 2 })
  cents.connect(filter.detune)
  tremolo.connect(output.gain)
  for (const frequency of [bubble_rate, bubble_rate * BUBBLE_DRIFT]) {
    const source = new OscillatorNode(ctx, { frequency })
    source.connect(cents)
    source.connect(tremolo)
    source.start()
  }
  return input.connect(filter).connect(output)
}

const equalizer: Stage = (ctx, input, { eq_low_db, eq_mid_db, eq_high_db }) => inRow([
  input,
  new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: EQ.lowHz, gain: eq_low_db }),
  new BiquadFilterNode(ctx, { type: 'peaking', frequency: EQ.midHz, Q: EQ.midQ, gain: eq_mid_db }),
  new BiquadFilterNode(ctx, { type: 'highshelf', frequency: EQ.highHz, gain: eq_high_db })
])

/** A narrow band, with the noise of an old record that is only there while the voice is. */
const radio: Stage = (ctx, input, { radio_mix }) => {
  if (radio_mix === 0) return input
  const output = new GainNode(ctx)
  input.connect(new GainNode(ctx, { gain: 1 - radio_mix })).connect(output)
  const band = (['highpass', 'lowpass'] as const).flatMap((type) =>
    RADIO.edgeQ.map((Q) => new BiquadFilterNode(ctx, { type, frequency: type === 'highpass' ? RADIO.lowHz : RADIO.highHz, Q })))
  inRow([input, ...band, new GainNode(ctx, { gain: radio_mix }), output])

  const record = new AudioBufferSourceNode(ctx, { buffer: toBuffer([recordNoise(ctx.sampleRate)], ctx.sampleRate), loop: true })
  const follower = new GainNode(ctx, { gain: 0 })
  input
    .connect(new WaveShaperNode(ctx, { curve: rectifierCurve() }))
    .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: RECORD_FOLLOW_HZ, Q: -6 }))
    .connect(follower.gain)
  record.connect(follower).connect(band[0])
  record.start()
  return output
}

/** Two delays that feed each other, each from its side, and the answer of the stone. */
const room: Stage = (ctx, input, { echo_delay_ms, echo_feedback, stereo_spread, reverb_mix }) => {
  const output = new GainNode(ctx)
  // The voice itself is lower in a large room
  input.connect(new GainNode(ctx, { gain: 1 - REVERB_DISTANCE * reverb_mix })).connect(output)
  if (reverb_mix > 0) {
    const stone = new ConvolverNode(ctx, { buffer: toBuffer(reverbTail(ctx.sampleRate), ctx.sampleRate) })
    input.connect(new GainNode(ctx, { gain: reverb_mix })).connect(stone).connect(output)
  }
  if (echo_delay_ms > 0 && echo_feedback > 0) {
    const echoes = new GainNode(ctx, { gain: echoAmount(echo_feedback) })
    const [left, right] = [-1, 1].map((side) => {
      const delay = new DelayNode(ctx, { maxDelayTime: 1, delayTime: echo_delay_ms / 1000 })
      const feedback = new GainNode(ctx, { gain: echo_feedback })
      delay.connect(feedback)
      delay.connect(new StereoPannerNode(ctx, { pan: side * stereo_spread })).connect(echoes)
      return { delay, feedback }
    })
    input.connect(left.delay)
    left.feedback.connect(right.delay)
    right.feedback.connect(left.delay)
    echoes.connect(output)
  }
  return output
}

export function toBuffer(channels: Float32Array<ArrayBuffer>[], sampleRate: number): AudioBuffer {
  const buffer = new AudioBuffer({ length: channels[0].length, numberOfChannels: channels.length, sampleRate })
  channels.forEach((samples, channel) => buffer.copyToChannel(samples, channel))
  return buffer
}
