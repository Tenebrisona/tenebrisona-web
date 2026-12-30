import { RecordSkips } from './RecordSkips'
import { ACOUSTICS, ACOUSTIC_STAGES } from './acoustics'
import type { AcousticId } from './acoustics'
import type { ChaseDistance, ChaseStyle } from './chase.types'
import { createLimiter } from './limiter'
import { CHASE_RECORDED_BPM, CHASE_SOUNDS, playRecording, prepareRecordings, readRecording } from './recordings'
import type { BoutId, RecordingHandle, RecordingId } from './recordings'
import { CHASE_SPOTS, SANITY_SOUNDS, VACUUM_SECONDS, chaseBpm, safeRamp } from './table-rules'
import type { Bed, MythosLevel, SanityThreshold } from './table-rules'
import { startOldRecord } from './sounds/record'
import type { SoundHandle } from './sounds/types'

const ALL: readonly RecordingId[] = ['ambience', 'whispersMid', 'whispersPanic', 'drone', 'heartbeat', 'hum', 'tension', 'success', 'failure', 'chasePulse', 'chasePursuer', 'escape', 'caught']
const FALL_SECONDS = 1.5
const WOW_HZ = 0.17
const ECHO_DELAY = 0.42
const ECHO_FEEDBACK = 0.45
const MASTER = 0.9
const BED_LEVEL: Record<Exclude<Bed, 'none'>, number> = { waltz: 0.95, cosmic: 1 }
/** How loud each recording is, next to the waltz. */
const LEVEL = { drone: 0.6, heartbeat: 0.7, hum: 0.12, whispersMid: 0.8, whispersPanic: 0.8, tension: 0.8, success: 0.8, failure: 0.9, chase: 0.8, outcome: 0.85, bout: 0.9 } as const
/** The clock and the heart of the tension hurry, up to this speed, in these seconds. */
const TENSION = { speed: 1.3, seconds: 13 }
/** The layers of the ritual, in the order that the Mythos Meter opens them. */
const RITUAL = ['ritualCello', 'ritualChoir', 'ritualDrums'] as const
const RITUAL_LEVEL = 0.95
/** Between the silence of a disaster and its blow. */
const DISASTER_WAIT_MS = 900
const DISASTER_MUSIC_WAIT_MS = 4500
/** Over the bass of the pulse, when the pursuer is at the heels. */
const BASS_CUT_DB = -4.5

interface Chase {
  pulse: RecordingHandle
  pursuer: RecordingHandle
  pulseTone: BiquadFilterNode
  pulseLevel: GainNode
  pursuerTone: BiquadFilterNode
  pursuerLevel: GainNode
  orbit: OscillatorNode
  width: GainNode
  nodes: AudioNode[]
}

/**
 * The sound of the mini-table: the same graph of the app, reduced to one screen, with the same recordings.
 * Only the waltz and the dust of its record are synthesized. The ritual is a piece of the Cosmic Horror Pack.
 *
 *   bed → low-pass → wow → skips → echo → bass → acoustics → duck ┐
 *   drone, heart, chase, whispers, ritual ────────────────────────┴ gate → master → limiter → analyser → out
 *   stings and residual hum ────────────────────────────────────────────────┘
 *
 * The AudioContext belongs to the page (page-audio.ts). Every change of gain is a ramp, so
 * nothing clicks.
 */
export class TableEngine {
  readonly analyser: AnalyserNode
  private readonly music: GainNode
  private readonly filter: BiquadFilterNode
  private readonly wowDepth: GainNode
  private readonly echo: GainNode
  private readonly skips: RecordSkips
  private readonly bass: BiquadFilterNode
  private readonly straight: GainNode
  private readonly duck: GainNode
  private readonly gate: GainNode
  private readonly master: GainNode
  private readonly swing: OscillatorNode
  private volume = 1
  private isMuted = false
  private isGone = false

  private bed: { kind: Bed; handles: SoundHandle[]; level: GainNode } | null = null
  private threshold: SanityThreshold = 'normal'
  private whispers: RecordingHandle | null = null
  private privateWhispers: RecordingHandle | null = null
  private acoustics: AcousticId = 'original'
  /** The filters that the music goes through, and their level. Null while it goes straight. */
  private room: { filters: BiquadFilterNode[]; level: GainNode } | null = null
  private mythos: MythosLevel = 1
  private omen: RecordingHandle | null = null
  private encounter: RecordingHandle | null = null
  private hum: RecordingHandle | null = null
  private heart: RecordingHandle | null = null
  private chase: Chase | null = null
  private chaseStyle: ChaseStyle = 'foot'
  private bout: RecordingHandle | null = null
  private ritual: { layers: RecordingHandle[]; levels: GainNode[] } | null = null
  private readonly timers = new Set<ReturnType<typeof setTimeout>>()

  constructor(readonly ctx: AudioContext) {
    this.music = new GainNode(ctx)
    this.filter = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: SANITY_SOUNDS.normal.cutoff })
    const wow = new DelayNode(ctx, { delayTime: 0.03 })
    this.wowDepth = new GainNode(ctx, { gain: 0 })
    this.swing = new OscillatorNode(ctx, { frequency: WOW_HZ })
    this.swing.connect(this.wowDepth).connect(wow.delayTime)
    this.swing.start()
    this.skips = new RecordSkips(ctx)

    const delay = new DelayNode(ctx, { delayTime: ECHO_DELAY })
    const feedback = new GainNode(ctx, { gain: ECHO_FEEDBACK })
    const dull = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2200 })
    this.echo = new GainNode(ctx, { gain: 0 })
    this.bass = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 180, gain: 0 })
    this.straight = new GainNode(ctx)
    this.duck = new GainNode(ctx)
    this.gate = new GainNode(ctx)
    this.master = new GainNode(ctx, { gain: 0 })

    this.music.connect(this.filter).connect(wow).connect(this.skips.input)
    this.skips.output.connect(this.bass)
    this.skips.output.connect(this.echo).connect(delay).connect(dull).connect(this.bass)
    dull.connect(feedback).connect(delay)
    this.bass.connect(this.straight).connect(this.duck).connect(this.gate).connect(this.master)

    const limiter = createLimiter(ctx)
    this.analyser = new AnalyserNode(ctx, { fftSize: 1024, smoothingTimeConstant: 0.75 })
    this.master.connect(limiter.input)
    limiter.output.connect(this.analyser).connect(ctx.destination)
    this.ramp(this.master.gain, MASTER, 0.6)
  }

  /** Reads the sounds before they are asked for: the ones given, or all of them. */
  prepare(ids: readonly RecordingId[] = ALL): Promise<void> {
    return prepareRecordings(this.ctx, ids)
  }

  setBed(kind: Bed): void {
    if (kind === (this.bed?.kind ?? 'none')) return
    const old = this.bed
    this.bed = null
    if (old) {
      this.ramp(old.level.gain, 0, 0.8)
      for (const handle of old.handles) handle.stop(1)
      setTimeout(() => old.level.disconnect(), 2500)
    }
    if (kind === 'none') return
    const level = new GainNode(this.ctx, { gain: 0 })
    level.connect(this.music)
    this.ramp(level.gain, BED_LEVEL[kind], kind === 'waltz' ? 0.6 : 1.5)
    const handles = kind === 'waltz'
      ? [startOldRecord(this.ctx, level), startCrackle(this.ctx, level)]
      : [this.record('ambience', level, 1)]
    this.bed = { kind, handles, level }
  }

  setSanity(threshold: SanityThreshold): void {
    if (threshold === this.threshold) return
    this.threshold = threshold
    const sound = SANITY_SOUNDS[threshold]
    this.glide(this.filter.frequency, sound.cutoff, FALL_SECONDS)
    this.ramp(this.wowDepth.gain, sound.wow, FALL_SECONDS)
    this.ramp(this.echo.gain, sound.echo, FALL_SECONDS)
    this.whispers?.stop(1.5)
    this.whispers = null
    if (sound.whispers === 'sparse') this.whispers = this.record('whispersMid', this.gate, LEVEL.whispersMid, 1.5)
    if (sound.whispers === 'sharp') this.whispers = this.record('whispersPanic', this.gate, LEVEL.whispersPanic, 1)
    if (sound.skips) this.skips.start()
    else this.skips.stop()
  }

  /** The whispers of one player, over clean music: what only their headphones play. */
  setPrivateWhispers(isOn: boolean): void {
    if (isOn === (this.privateWhispers !== null)) return
    if (isOn) this.privateWhispers = this.record('whispersPanic', this.gate, LEVEL.whispersPanic, 0.3)
    else {
      this.privateWhispers?.stop(0.4)
      this.privateWhispers = null
    }
  }

  /** Moves the music to another place, with both sounding for a moment. */
  setAcoustics(id: AcousticId): void {
    if (id === this.acoustics) return
    this.acoustics = id
    const old = this.room
    if (old) {
      this.ramp(old.level.gain, 0, 0.3)
      setTimeout(() => {
        for (const filter of old.filters) filter.disconnect()
        old.level.disconnect()
      }, 500)
    }
    const place = ACOUSTICS[id]
    this.ramp(this.straight.gain, place ? 0 : 1, 0.3)
    this.room = null
    if (!place) return
    const { type, frequency } = place
    const filters = ACOUSTIC_STAGES[type].map((Q) => new BiquadFilterNode(this.ctx, { type, frequency, Q }))
    const level = new GainNode(this.ctx, { gain: 0 })
    filters.reduce<AudioNode>((from, filter) => from.connect(filter), this.bass).connect(level).connect(this.duck)
    this.ramp(level.gain, place.level, 0.3)
    this.room = { filters, level }
  }

  setMythos(level: MythosLevel): void {
    if (level === this.mythos) return
    this.mythos = level
    if (level >= 2) this.omen ??= this.record('drone', this.gate, LEVEL.drone, 2)
    else {
      this.omen?.stop(3)
      this.omen = null
    }
    if (level === 3) this.encounter ??= this.record('heartbeat', this.gate, LEVEL.heartbeat, 0.5)
    else {
      this.encounter?.stop(1.2)
      this.encounter = null
    }
  }

  /** The three layers of the ritual start together and never stop. The level only opens and closes them. */
  async playRitual(levelNow: () => MythosLevel): Promise<void> {
    await Promise.all(RITUAL.map((id) => readRecording(this.ctx, id)))
    if (this.isGone || this.ritual) return
    const at = this.ctx.currentTime + 0.05
    const levels = RITUAL.map((_, i) => new GainNode(this.ctx, { gain: levelNow() > i ? 1 : 0 }))
    for (const level of levels) level.connect(this.gate)
    this.ritual = { levels, layers: RITUAL.map((id, i) => playRecording(this.ctx, levels[i], id, { level: RITUAL_LEVEL, fadeIn: 0.3, at })) }
  }

  setRitual(level: MythosLevel): void {
    this.ritual?.levels.forEach(({ gain }, i) => this.ramp(gain, level > i ? 1 : 0, level > i ? 0.8 : 1.6))
  }

  setVacuum(isOn: boolean): void {
    if (isOn === (this.hum !== null)) return
    this.ramp(this.gate.gain, isOn ? 0 : 1, isOn ? VACUUM_SECONDS : 2)
    if (isOn) this.hum = this.record('hum', this.master, LEVEL.hum, 0.3)
    else {
      this.hum?.stop(2)
      this.hum = null
    }
  }

  holdPush(): void {
    if (this.heart) return
    this.clearTimers()
    this.ramp(this.duck.gain, 0.2, 0.4)
    void this.prepare(['success', 'failure'])
    this.heart = this.record('tension', this.gate, LEVEL.tension, 0.3)
    // Once the recording is read, or it would start already in a hurry
    const { heart } = this
    void this.prepare(['tension']).then(() => heart.setSpeed(TENSION.speed, TENSION.seconds))
  }

  /** Lets go of the tension. Null gives up the roll. */
  endPush(result: 'success' | 'fail' | null): void {
    if (!this.heart) return
    this.heart.stop(result === 'fail' ? 0.03 : 0.4)
    this.heart = null
    if (result !== 'fail') {
      if (result === 'success') this.record('success', this.gate, LEVEL.success)
      this.ramp(this.duck.gain, 1, result ? 4 : 1)
      return
    }
    this.ramp(this.duck.gain, 0, 0.03)
    this.later(() => this.record('failure', this.gate, LEVEL.failure), DISASTER_WAIT_MS)
    this.later(() => this.ramp(this.duck.gain, 1, 6), DISASTER_MUSIC_WAIT_MS)
  }

  /** Another place, with its own pulse and pursuer. It holds from the next `setChase` on. */
  setChaseStyle(style: ChaseStyle): void {
    if (style === this.chaseStyle) return
    this.endChase(null)
    this.chaseStyle = style
  }

  /** One bout of madness at a time, over the music. */
  playBout(id: BoutId, onEnd: () => void): void {
    this.bout?.stop(0.2)
    this.bout = this.record(`bout${id[0].toUpperCase()}${id.slice(1)}` as RecordingId, this.gate, LEVEL.bout)
    this.bout.onEnd = onEnd
  }

  setChase(distance: ChaseDistance): void {
    const speed = chaseBpm(distance) / CHASE_RECORDED_BPM
    if (this.chase) {
      this.chase.pulse.setSpeed(speed, 1)
      this.chase.pursuer.setSpeed(speed, 1)
    } else {
      this.chase = this.startChase(speed)
      void this.prepare(['escape', CHASE_SOUNDS[this.chaseStyle].caught])
    }
    const { pulse, pursuer, width, turn } = CHASE_SPOTS[distance]
    const { chase } = this
    this.glide(chase.pulseTone.frequency, pulse.cutoff, 1)
    this.ramp(chase.pulseLevel.gain, pulse.level, 1)
    this.glide(chase.pursuerTone.frequency, pursuer.cutoff, 1)
    this.ramp(chase.pursuerLevel.gain, pursuer.level, 1)
    this.ramp(chase.width.gain, width, 1)
    this.glide(chase.orbit.frequency, 1 / turn, 1)
    this.ramp(this.bass.gain, distance === 1 ? BASS_CUT_DB : 0, 1)
  }

  endChase(outcome: 'escaped' | 'caught' | null): void {
    const { chase } = this
    if (!chase) return
    this.chase = null
    const fade = outcome === 'caught' ? 0.05 : 1
    chase.pulse.stop(fade)
    chase.pursuer.stop(fade)
    chase.orbit.stop(this.ctx.currentTime + fade + 0.2)
    setTimeout(() => chase.nodes.forEach((node) => node.disconnect()), fade * 1000 + 1500)
    this.ramp(this.bass.gain, 0, 1)
    if (outcome === 'escaped') this.record('escape', this.gate, LEVEL.outcome)
    if (outcome === 'caught') this.record(CHASE_SOUNDS[this.chaseStyle].caught, this.gate, LEVEL.outcome)
  }

  setMuted(isMuted: boolean): void {
    this.isMuted = isMuted
    this.ramp(this.master.gain, this.masterLevel(), 0.12)
  }

  /** From 0 to 1, as the slider shows it. */
  setVolume(volume: number): void {
    this.volume = volume
    this.ramp(this.master.gain, this.masterLevel(), 0.05)
  }

  /** Everything fades out and lets go of its nodes. The context stays, for whoever plays next. */
  async destroy(): Promise<void> {
    this.isGone = true
    this.clearTimers()
    this.ramp(this.master.gain, 0, 0.25)
    await new Promise((resolve) => setTimeout(resolve, 320))
    this.skips.stop()
    const sounds = [...(this.bed?.handles ?? []), this.whispers, this.privateWhispers, this.omen, this.encounter, this.hum, this.heart, this.bout, ...(this.ritual?.layers ?? []), this.chase?.pulse, this.chase?.pursuer]
    for (const sound of sounds) sound?.stop(0)
    this.chase?.orbit.stop()
    this.swing.stop()
    this.master.disconnect()
    this.analyser.disconnect()
  }

  /** The ear hears levels in ratios: the square makes half of the slider sound like half. */
  private masterLevel(): number {
    return this.isMuted ? 0 : MASTER * this.volume ** 2
  }

  private startChase(speed: number): Chase {
    const { ctx } = this
    const pulseTone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 600 })
    const pulseLevel = new GainNode(ctx, { gain: 0 })
    const pursuerTone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 360 })
    const pursuerLevel = new GainNode(ctx, { gain: 0 })
    const panner = new StereoPannerNode(ctx)
    const orbit = new OscillatorNode(ctx, { frequency: 0.1 })
    const width = new GainNode(ctx, { gain: 0 })
    orbit.connect(width).connect(panner.pan)
    orbit.start()
    pulseTone.connect(pulseLevel).connect(this.gate)
    pursuerTone.connect(pursuerLevel).connect(panner).connect(this.gate)
    return {
      pulse: playRecording(ctx, pulseTone, CHASE_SOUNDS[this.chaseStyle].pulse, { level: LEVEL.chase, speed }),
      pursuer: playRecording(ctx, pursuerTone, CHASE_SOUNDS[this.chaseStyle].pursuer, { level: LEVEL.chase, speed }),
      pulseTone, pulseLevel, pursuerTone, pursuerLevel, orbit, width,
      nodes: [pulseTone, pulseLevel, pursuerTone, pursuerLevel, panner, orbit, width]
    }
  }

  private record(id: RecordingId, to: AudioNode, level: number, fadeIn?: number): RecordingHandle {
    return playRecording(this.ctx, to, id, { level, fadeIn })
  }

  private later(action: () => void, ms: number): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer)
      action()
    }, ms)
    this.timers.add(timer)
  }

  private clearTimers(): void {
    for (const timer of this.timers) clearTimeout(timer)
    this.timers.clear()
  }

  /** From the value of now, replacing what was scheduled. */
  private ramp(param: AudioParam, value: number, seconds: number): void {
    const now = this.ctx.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.linearRampToValueAtTime(value, now + safeRamp(seconds))
  }

  /** The same for a frequency, which is heard in ratios. */
  private glide(param: AudioParam, value: number, seconds: number): void {
    const now = this.ctx.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.exponentialRampToValueAtTime(value, now + safeRamp(seconds))
  }
}

const CRACKLE_SECONDS = 4

/** The dust of an old record: a soft hiss, and pops of different sizes that repeat only every 4 seconds. */
function startCrackle(ctx: BaseAudioContext, destination: AudioNode): SoundHandle {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * CRACKLE_SECONDS, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.006
  for (let pop = 0; pop < 90; pop++) {
    const at = Math.floor(Math.random() * (samples.length - 200))
    const size = 0.03 + 0.2 * Math.random() ** 5
    for (let i = 0; i < 120; i++) samples[at + i] += (Math.random() * 2 - 1) * size * Math.exp(-i / 14)
  }
  const source = new AudioBufferSourceNode(ctx, { buffer, loop: true })
  const tone = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2400, Q: 0.4 })
  const level = new GainNode(ctx, { gain: 0.9 })
  source.connect(tone).connect(level).connect(destination)
  source.start()
  let isStopped = false
  return {
    stop(fadeSeconds = 0.05) {
      if (isStopped) return
      isStopped = true
      const now = ctx.currentTime
      level.gain.setValueAtTime(level.gain.value, now)
      level.gain.linearRampToValueAtTime(0, now + safeRamp(fadeSeconds))
      source.stop(now + safeRamp(fadeSeconds) + 0.02)
      source.onended = () => level.disconnect()
    }
  }
}
