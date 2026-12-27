import { readFileSync, readdirSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SPEECH_SECONDS, speechSamples } from '../src/audio/voice/speech'
import { cleanParams, connectVoice, voiceParams } from '../src/audio/voice/voice-chain'
import { VOICE_PARAM_RANGES } from '../src/lib/voice-schema'

const RATE = 16_000
const folder = 'public/voices/en'
const voices = readdirSync(folder).map((file) => ({ name: file.replace('.json', ''), params: voiceParams(JSON.parse(readFileSync(`${folder}/${file}`, 'utf8')).voice) }))
const voice = (name: string) => voices.find((candidate) => candidate.name === name)!.params

describe('the speech', () => {
  const speech = speechSamples(RATE)
  it('is synthesized, complete and always the same', () => {
    expect(speech.length / RATE).toBeCloseTo(SPEECH_SECONDS, 1)
    expect(speechSamples(RATE)).toEqual(speech)
    expect(speech.every(Number.isFinite)).toBe(true)
  })
  it('does not clip, and starts and ends in silence', () => {
    expect(Math.max(...speech.map(Math.abs))).toBeLessThanOrEqual(1)
    expect(Math.abs(speech[0])).toBeLessThan(0.01)
    expect(Math.abs(speech.at(-1)!)).toBeLessThan(0.01)
  })
})

/** Notes which nodes the chain makes, and with what. */
function trace(params: ReturnType<typeof voiceParams>) {
  const made: { type: string; options: Record<string, unknown> }[] = []
  const NAMES = ['BiquadFilter', 'DynamicsCompressor', 'Gain', 'AudioBufferSource', 'ChannelSplitter', 'Delay', 'WaveShaper', 'Oscillator', 'Convolver', 'StereoPanner']
  for (const type of NAMES) {
    vi.stubGlobal(`${type}Node`, class {
      gain = {}
      delayTime = {}
      detune = {}
      constructor(_: unknown, options: Record<string, unknown> = {}) {
        made.push({ type, options })
      }
      connect = (target: unknown) => target
      start() {}
    })
  }
  vi.stubGlobal('AudioBuffer', class {
    copyToChannel() {}
  })
  const input = { connect: (target: unknown) => target } as unknown as AudioNode
  connectVoice({ sampleRate: RATE } as BaseAudioContext, input, params)
  return { all: (type: string) => made.filter((node) => node.type === type).map(({ options }) => options) }
}

describe('the chain of the voice', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('has five voices to preview, all inside the ranges of the app', () => {
    expect(voices).toHaveLength(5)
    for (const { name, params } of voices) {
      for (const [id, { min, max }] of Object.entries(VOICE_PARAM_RANGES)) {
        const value = params[id as keyof typeof params]
        expect(value >= min && value <= max, `${name} ${id}`).toBe(true)
      }
    }
  })
  it('leaves the clean voice without effects', () => {
    for (const { params } of voices) {
      const { all } = trace(cleanParams(params))
      for (const type of ['WaveShaper', 'Delay', 'Convolver', 'Oscillator', 'AudioBufferSource', 'StereoPanner']) expect(all(type), type).toHaveLength(0)
    }
  })
  it('takes the bubbles, the echo and the width from the file', () => {
    const params = voice('deep-priest-of-innsmouth')
    const { all } = trace(params)
    expect(all('Oscillator')[0].frequency).toBe(params.bubble_rate)
    expect(all('Delay')).toContainEqual({ maxDelayTime: 1, delayTime: params.echo_delay_ms / 1000 })
    expect(all('StereoPanner').map(({ pan }) => pan)).toEqual([-params.stereo_spread, params.stereo_spread])
    expect(all('Gain')).toContainEqual({ gain: params.reverb_mix })
  })
  it('puts the radio and the distortion only where the file asks', () => {
    const radio = voice('miskatonic-radio-1925')
    expect(trace(radio).all('Gain')).toContainEqual({ gain: radio.radio_mix })
    expect(trace(radio).all('Oscillator')).toHaveLength(0)
    expect(trace({ ...cleanParams(radio), distortion_drive: 0.5 }).all('WaveShaper')).toHaveLength(1)
    expect(trace({ ...cleanParams(radio), pitch_semitones: -5 }).all('ChannelSplitter')).toHaveLength(1)
  })
})
