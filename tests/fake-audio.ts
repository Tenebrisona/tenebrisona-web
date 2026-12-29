import { vi } from 'vitest'

/** Enough of the Web Audio API to run the engine without sound, and to note how the gains move. */
class FakeParam {
  constructor(private readonly ctx: FakeContext, private current = 0) {}
  private isLive = false
  get value() {
    return this.current
  }
  set value(next: number) {
    if (this.isLive) this.ctx.jumps.push(next)
    this.current = next
  }
  setValueAtTime(value: number) {
    this.isLive = true
    this.current = value
    return this
  }
  linearRampToValueAtTime(value: number, at: number) {
    this.ctx.ramps.push({ value, at })
    this.current = value
    return this
  }
  exponentialRampToValueAtTime(value: number, at: number) {
    if (!(value > 0)) throw new RangeError('An exponential ramp cannot reach zero')
    return this.linearRampToValueAtTime(value, at)
  }
  setTargetAtTime(value: number) {
    this.current = value
    return this
  }
  cancelScheduledValues() {
    return this
  }
}

const PARAMS = ['gain', 'frequency', 'Q', 'detune', 'delayTime', 'pan', 'threshold', 'knee', 'ratio', 'attack', 'release', 'playbackRate'] as const

class FakeNode {
  [key: string]: unknown
  onended: (() => void) | null = null
  constructor(ctx: FakeContext, options: Record<string, unknown> = {}) {
    for (const name of PARAMS) this[name] = new FakeParam(ctx, typeof options[name] === 'number' ? options[name] : name === 'gain' ? 1 : 0)
    if (options.buffer) this.buffer = options.buffer
  }
  connect(target: unknown) {
    return target
  }
  disconnect() {}
  start() {}
  stop() {}
  addEventListener() {}
}

export class FakeContext {
  readonly sampleRate = 8000
  readonly destination = new FakeNode(this)
  readonly jumps: number[] = []
  readonly ramps: { value: number; at: number }[] = []
  currentTime = 1
  state = 'running'
  private readonly make = () => new FakeNode(this)
  createGain = this.make
  createOscillator = this.make
  createBiquadFilter = this.make
  createBufferSource = this.make
  createDelay = this.make
  createStereoPanner = this.make
  createWaveShaper = this.make
  createDynamicsCompressor = this.make
  createBuffer(channels: number, length: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length))
    return { length, getChannelData: (channel: number) => data[channel] }
  }
  decodeAudioData() {
    return Promise.resolve(this.createBuffer(2, 8000))
  }
  close() {
    this.state = 'closed'
    return Promise.resolve()
  }
}

export function installFakeAudio() {
  for (const name of ['GainNode', 'OscillatorNode', 'BiquadFilterNode', 'DelayNode', 'StereoPannerNode', 'AnalyserNode', 'AudioBufferSourceNode']) vi.stubGlobal(name, FakeNode)
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) })))
  // The engine asks if it is drawing to a file. Here it never is
  vi.stubGlobal('OfflineAudioContext', class {})
}
