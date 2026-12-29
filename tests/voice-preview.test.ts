import { readFileSync, readdirSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SPEECH } from '../src/audio/voice/speech'
import { cleanParams, connectVoice, voiceParams } from '../src/audio/voice/voice-chain'
import { VOICE_PARAM_RANGES } from '../src/lib/voice-schema'
import { loudnessBars, shorePath } from '../src/lib/wave'

const RATE = 16_000
const folder = 'public/voices/en'
const voices = readdirSync(folder).map((file) => ({ name: file.replace('.json', ''), params: voiceParams(JSON.parse(readFileSync(`${folder}/${file}`, 'utf8')).voice) }))
const voice = (name: string) => voices.find((candidate) => candidate.name === name)!.params

describe('the speech', () => {
  it('has a reading in each language, and the shape of its voice', () => {
    for (const { url, seconds, peaks } of Object.values(SPEECH)) {
      expect(url).toMatch(/speech-(en|pt-br)/)
      expect(seconds).toBeGreaterThan(5)
      expect(Math.min(...peaks)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...peaks)).toBe(99)
    }
  })
})

describe('the shore', () => {
  it('is tall where the voice is loud', () => {
    const samples = Float32Array.from({ length: 400 }, (_, i) => (i < 200 ? 0 : i < 300 ? 0.1 : 0.8))
    const bars = loudnessBars(samples, 4)
    expect(bars.slice(0, 2)).toEqual([0, 0])
    expect(bars[2]).toBeLessThan(bars[3])
    expect(bars[3]).toBe(99)
  })
  it('goes down in the water, from side to side', () => {
    expect(shorePath([0, 99], 100, 50)).toBe('M0 0L0 0C50 0 50 -50 100 -50L100 0Z')
    expect(shorePath([0, 99], 100, -50)).toContain('100 50L')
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
