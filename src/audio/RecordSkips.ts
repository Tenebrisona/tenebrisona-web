import { between, startLookAhead } from './sounds/noise'
import type { LookAhead } from './sounds/noise'

const SKIP_SECONDS = 0.11
const EDGE = 0.004
const FIRST_AFTER = 0.8
const PAUSE = [1.5, 5] as const

/** Makes the music that goes through it skip like a scratched record, by closing a short delay on itself. */
export class RecordSkips {
  readonly input: GainNode
  readonly output: GainNode
  private readonly dry: GainNode
  private readonly feed: GainNode
  private readonly loop: GainNode
  private readonly wet: GainNode
  private schedule: LookAhead | null = null

  constructor(private readonly ctx: BaseAudioContext) {
    this.input = new GainNode(ctx)
    this.output = new GainNode(ctx)
    this.dry = new GainNode(ctx)
    this.feed = new GainNode(ctx)
    this.loop = new GainNode(ctx, { gain: 0 })
    this.wet = new GainNode(ctx, { gain: 0 })
    const delay = new DelayNode(ctx, { delayTime: SKIP_SECONDS })
    this.input.connect(this.dry).connect(this.output)
    this.input.connect(this.feed).connect(delay)
    delay.connect(this.loop).connect(delay)
    delay.connect(this.wet).connect(this.output)
  }

  start(): void {
    this.stop()
    const { ctx } = this
    this.schedule = startLookAhead({
      now: () => ctx.currentTime,
      first: ctx.currentTime + FIRST_AFTER,
      next: (time) => {
        const seconds = SKIP_SECONDS * Math.round(between(Math.random, 2, 7))
        flip(this.dry, 1, 0, time, seconds)
        flip(this.feed, 1, 0, time, seconds)
        flip(this.loop, 0, 1, time, seconds)
        flip(this.wet, 0, 1, time, seconds)
        return time + seconds + between(Math.random, ...PAUSE)
      }
    })
  }

  /** Gives up the skips that were scheduled ahead or are happening. */
  stop(): void {
    if (!this.schedule) return
    this.schedule.stop()
    this.schedule = null
    const now = this.ctx.currentTime
    for (const [node, value] of [[this.dry, 1], [this.feed, 1], [this.loop, 0], [this.wet, 0]] as const) {
      node.gain.cancelScheduledValues(now)
      node.gain.setValueAtTime(node.gain.value, now)
      node.gain.linearRampToValueAtTime(value, now + 0.03)
    }
  }
}

/** Goes from one gain to another for some seconds. */
function flip({ gain }: GainNode, usual: number, during: number, time: number, seconds: number): void {
  gain.setValueAtTime(usual, time)
  gain.linearRampToValueAtTime(during, time + EDGE)
  gain.setValueAtTime(during, time + seconds)
  gain.linearRampToValueAtTime(usual, time + seconds + EDGE)
}
