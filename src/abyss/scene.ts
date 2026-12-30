import { createFrameLoop } from './frame-loop'
import { ECLIPSE_AT, HURRIED_SECONDS, INTRO_SECONDS, introPose } from './intro-timeline'
import type { IntroPose } from './intro-timeline'

export type Rgb = [number, number, number]
export type Mood = 'calm' | 'lantern' | 'depths' | 'astral' | 'dusk'

interface Palette {
  /** The clouds: far, and where they are dense. */
  deep: Rgb
  haze: Rgb
  /** The light of the eclipse: along its edge, and in the streamers that leave it. */
  rim: Rgb
  glow: Rgb
  /** Strength of that light. */
  light: number
}

const PALETTES: Record<Mood, Palette> = {
  calm: { deep: [10, 34, 44], haze: [38, 92, 88], rim: [255, 214, 150], glow: [92, 190, 160], light: 1 },
  lantern: { deep: [28, 28, 34], haze: [104, 78, 46], rim: [255, 222, 160], glow: [226, 158, 80], light: 1.15 },
  depths: { deep: [6, 38, 44], haze: [22, 108, 96], rim: [190, 255, 220], glow: [58, 206, 164], light: 1.1 },
  astral: { deep: [22, 28, 46], haze: [74, 74, 104], rim: [232, 220, 255], glow: [150, 150, 214], light: 1 },
  dusk: { deep: [18, 14, 18], haze: [70, 28, 24], rim: [255, 150, 110], glow: [196, 66, 44], light: 0.5 }
}

/** The eclipse, in heights of the picture: how far its center is from the top, and its radius. */
export const ECLIPSE = { top: 0.335, radius: 0.215 }

/** A ripple left by the pointer, in heights of the window from the center of the eclipse, y up. */
export interface Ripple {
  x: number
  y: number
  age: number
  strength: number
}

export const RIPPLE_COUNT = 6
const RIPPLE_LIFETIME = 5
const RIPPLE_SPACING_SECONDS = 0.35
const RIPPLE_SPACING_DISTANCE = 0.09
/** A click bends the space much harder than the pointer, whose ripples go up to 1. */
export const PULSE_STRENGTH = 2.6
/** What answers a click by itself, or is text over the scene. */
const NOT_BACKGROUND = 'button, a, input, select, textarea, label, summary, nav, dialog'
/** Here the eye stays open. In the app it only glances. It blinks from time to time. */
const OPEN_LID = 0.95
const BLINK_SECONDS = 0.16
const BLINK_MIN_WAIT = 5
const BLINK_MAX_WAIT = 13
/** With no pointer over the picture for this long, it looks around by itself. */
const BORED_SECONDS = 4
/** On a narrow screen the eclipse shrinks to fit with its light. From this proportion on it has its full size. */
const FULL_ASPECT = 0.9
const NARROW_SCALE = 0.74
/** An eye is never still: it jumps, rests, and jumps again. How far, from -1 to 1, and how long it rests. */
const SACCADE = 0.05
const WANDER = 0.42
const REST_MIN = 0.35
const REST_MAX = 1.3

/** What every layer draws from. The same object is reused in all frames. */
export interface SceneFrame {
  dt: number
  time: number
  /** Clock of the clouds and the arms, which run faster during the fall. */
  flow: number
  intro: IntroPose
  /** Eased pointer, from -1 to 1 on each axis (y down). */
  pointer: { x: number; y: number }
  /** Pointer in the coordinates of the ripples, and the drag it exerts there. */
  drag: { x: number; y: number; vx: number; vy: number }
  ripples: Ripple[]
  palette: Palette
  /** 0 to 1: how much the scene concentrates on a highlighted option. */
  focus: number
  /** 0 to 1: the eyelids, from closed, when there is only the eclipse, to the whole eye. */
  lid: number
  /** 0 to 1: the light of the iris. */
  iris: number
  /** 0 to 1: the pupil, from a slit to the whole eye. */
  pupil: number
  /** Where it looks, from -1 to 1 on each axis (y down). */
  gaze: { x: number; y: number }
  /** 0 to 1: how loud the music is now. */
  pulse: number
  /** Size of the eclipse, smaller on a narrow screen. */
  scale: number
}

interface SceneCallbacks {
  onIntroEnd: () => void
}

type FrameListener = (frame: SceneFrame) => void

const approach = (from: number, to: number, dt: number, seconds: number) =>
  to + (from - to) * Math.exp(-dt / seconds)


const clamp1 = (value: number) => Math.min(1, Math.max(-1, value))

const clonePalette = (p: Palette): Palette => ({
  deep: [...p.deep], haze: [...p.haze], rim: [...p.rim], glow: [...p.glow], light: p.light
})

/**
 * The state of the abyss: one clock for the opening, the eclipse, the stars and the
 * title, so they never disagree. It holds no DOM of its own.
 */
export class Scene {
  readonly frame: SceneFrame = {
    dt: 0,
    time: 0,
    flow: 0,
    intro: introPose(0),
    pointer: { x: 0, y: 0 },
    drag: { x: 0, y: 0, vx: 0, vy: 0 },
    ripples: Array.from({ length: RIPPLE_COUNT }, () => ({ x: 0, y: 0, age: RIPPLE_LIFETIME, strength: 0 })),
    palette: clonePalette(PALETTES.calm),
    focus: 0,
    lid: 0,
    iris: 0,
    pupil: 0,
    gaze: { x: 0, y: 0 },
    pulse: 0,
    scale: 1
  }

  private readonly listeners = new Set<FrameListener>()
  private readonly loop = createFrameLoop((dt) => this.step(dt))
  private mood: Mood = 'calm'
  private target = { x: 0, y: 0 }
  private introTime = 0
  private introRate = 1
  private isHurried = false
  private readLevel: () => number = () => 0
  private nextBlink = Infinity
  private lastMove = -Infinity
  private size = { width: 1, height: 1 }
  /** What the eye looks at instead of the pointer, as an option chosen with the keyboard. */
  private attention: { x: number; y: number } | null = null
  private saccade = { x: 0, y: 0, until: 0 }
  private isIntroDone = false
  private isAttached = false
  private isCovered = false
  private framesSeen = 0
  private lastRipple = { x: 0, y: 0, time: 0 }

  private callbacks: SceneCallbacks = { onIntroEnd: () => {} }

  /** `host` is the element that holds the picture: the pointer is measured from it. */
  constructor(private readonly host: HTMLElement, { isQuick = false, startAt = 0, rate = 1 } = {}) {
    this.introTime = startAt
    this.introRate = rate
    if (isQuick) this.skipIntro()
  }

  /** Starts listening and drawing. Returns the function that undoes it. */
  attach({ isReduced, ...callbacks }: SceneCallbacks & { isReduced: boolean }): () => void {
    this.callbacks = callbacks
    if (isReduced) {
      this.settle()
      return () => {}
    }
    window.addEventListener('pointermove', this.handlePointerMove)
    window.addEventListener('pointerdown', this.handlePointerDown)
    document.documentElement.addEventListener('pointerleave', this.handlePointerLeave)
    this.isAttached = true
    if (!this.isResting()) this.loop.start()
    return () => {
      this.isAttached = false
      this.loop.stop()
      window.removeEventListener('pointermove', this.handlePointerMove)
      window.removeEventListener('pointerdown', this.handlePointerDown)
      document.documentElement.removeEventListener('pointerleave', this.handlePointerLeave)
    }
  }

  /** The listener gets the current frame at once, so a still scene is drawn too. */
  subscribe(listener: FrameListener): () => void {
    this.listeners.add(listener)
    listener(this.frame)
    return () => this.listeners.delete(listener)
  }

  /** Stops drawing while the scene is covered, to leave the GPU and the CPU free. */
  setCovered(isCovered: boolean): void {
    if (isCovered === this.isCovered) return
    this.isCovered = isCovered
    if (isCovered) {
      if (this.isResting()) this.loop.stop()
    } else {
      if (this.isAttached) this.loop.start()
    }
  }

  private isResting(): boolean {
    return this.isIntroDone && this.isCovered
  }

  setMood(mood: Mood): void {
    this.mood = mood
  }

  /** A point of the window for the eye to look at, in pixels, or null to go back to the pointer. */
  lookAt(point: { x: number; y: number } | null): void {
    this.attention = point && this.toPicture(point)
  }

  resize(width: number, height: number): void {
    this.size = { width, height }
    const aspect = Math.min(1, width / height / FULL_ASPECT)
    this.frame.scale = NARROW_SCALE + (1 - NARROW_SCALE) * Math.max(0, (aspect - 0.5) * 2)
  }

  /** From the window, in pixels, to the picture: -1 to 1, y down. It scrolls with the page. */
  private toPicture({ x, y }: { x: number; y: number }): { x: number; y: number } {
    const { left, top } = this.host.getBoundingClientRect()
    return { x: ((x - left) / this.size.width) * 2 - 1, y: ((y - top) / this.size.height) * 2 - 1 }
  }

  /** From the picture to the coordinates of the ripples. */
  private toSpace({ x, y }: { x: number; y: number }): { x: number; y: number } {
    return { x: (x * this.size.width) / 2 / this.size.height, y: ECLIPSE.top - (y + 1) / 2 }
  }

  skipIntro(): void {
    if (this.isHurried) return
    this.isHurried = true
    this.introTime = Math.max(this.introTime, ECLIPSE_AT)
    this.introRate = Math.max(this.introRate, (INTRO_SECONDS - this.introTime) / HURRIED_SECONDS)
  }

  /** What the light of the eclipse follows: a level from 0 to 1, read at every frame. */
  setPulse(readLevel: () => number): void {
    this.readLevel = readLevel
  }

  /** Jumps to the resting picture and draws it once. */
  private settle(): void {
    const { frame } = this
    this.introTime = INTRO_SECONDS
    frame.intro = introPose(INTRO_SECONDS)
    frame.dt = 0
    frame.focus = frame.pupil = frame.pulse = 0
    frame.lid = OPEN_LID
    frame.iris = 1
    frame.gaze.x = frame.gaze.y = 0
    frame.pointer.x = frame.pointer.y = 0
    frame.palette = clonePalette(PALETTES.calm)
    if (frame.flow === 0) frame.flow = 14
    for (const ripple of frame.ripples) ripple.strength = 0
    frame.drag.vx = frame.drag.vy = 0
    this.finishIntro()
    this.emit()
  }

  private finishIntro(): void {
    if (this.isIntroDone) return
    this.isIntroDone = true
    this.planBlink()
    this.callbacks.onIntroEnd()
  }

  private emit(): void {
    for (const listener of this.listeners) listener(this.frame)
  }

  private step(dt: number): void {
    const { frame } = this
    frame.dt = dt
    frame.time += dt

    // The first frames compile the shader and show the window: the opening waits for them
    this.framesSeen++
    if (!this.isIntroDone && this.framesSeen > 2) {
      this.introTime += dt * this.introRate
      frame.intro = introPose(this.introTime)
    }

    this.stepPalette(dt)
    this.stepPointer(dt)
    this.stepEye(dt)
    frame.flow += dt * (1 + 3 * frame.intro.fall)
    frame.pulse = approach(frame.pulse, this.readLevel(), dt, 0.12)
    this.emit()
    if (this.introTime >= INTRO_SECONDS) this.finishIntro()

    if (this.isResting()) this.loop.stop()
  }

  private planBlink(): void {
    this.nextBlink = this.frame.time + BLINK_MIN_WAIT + Math.random() * (BLINK_MAX_WAIT - BLINK_MIN_WAIT)
  }

  /** In the opening it follows the timeline. Later it opens, follows the pointer, and looks around when nobody moves. */
  private stepEye(dt: number): void {
    const { frame, saccade } = this
    if (!this.isIntroDone) {
      frame.lid = frame.intro.lid
      frame.iris = frame.intro.iris
      frame.pupil = frame.intro.pupil
      frame.gaze.x = frame.intro.gaze
      return
    }
    // The pupil that ate the eye in the opening is a slit again before anybody sees it
    if (frame.iris < 0.02) {
      frame.pupil = 0
      frame.lid = 0
    }
    const blinking = frame.time - this.nextBlink
    if (blinking > BLINK_SECONDS) this.planBlink()
    const isBlinking = blinking > 0 && blinking <= BLINK_SECONDS
    frame.iris = approach(frame.iris, 1, dt, 0.8)
    frame.lid = approach(frame.lid, isBlinking ? 0 : OPEN_LID, dt, isBlinking ? 0.05 : 0.22)

    const isWandering = !this.attention && frame.time - this.lastMove > BORED_SECONDS
    if (frame.time > saccade.until) {
      const reach = isWandering ? WANDER : SACCADE
      saccade.x = (Math.random() * 2 - 1) * reach
      saccade.y = (Math.random() * 2 - 1) * reach * 0.5
      saccade.until = frame.time + (REST_MIN + Math.random() * (REST_MAX - REST_MIN)) * (isWandering ? 1.8 : 1)
    }
    const goal = isWandering ? { x: 0, y: 0 } : this.attention ?? this.target
    frame.gaze.x = approach(frame.gaze.x, clamp1(goal.x + saccade.x), dt, isWandering ? 0.05 : 0.12)
    frame.gaze.y = approach(frame.gaze.y, clamp1(goal.y + saccade.y), dt, isWandering ? 0.05 : 0.12)
  }

  private stepPalette(dt: number): void {
    const { palette } = this.frame
    const goal = PALETTES[this.mood]
    for (const key of ['deep', 'haze', 'rim', 'glow'] as const) {
      for (let i = 0; i < 3; i++) palette[key][i] = approach(palette[key][i], goal[key][i], dt, 0.55)
    }
    palette.light = approach(palette.light, goal.light, dt, 0.8)
    this.frame.focus = approach(this.frame.focus, this.mood === 'calm' ? 0 : 1, dt, 0.35)
  }

  private stepPointer(dt: number): void {
    const { pointer, drag, ripples, time } = this.frame
    pointer.x = approach(pointer.x, this.target.x, dt, 0.4)
    pointer.y = approach(pointer.y, this.target.y, dt, 0.4)

    const { x, y } = this.toSpace(this.target)
    const previousX = drag.x
    const previousY = drag.y
    drag.x = approach(drag.x, x, dt, 0.18)
    drag.y = approach(drag.y, y, dt, 0.18)
    if (dt > 0) {
      drag.vx = approach(drag.vx, (drag.x - previousX) / dt, dt, 0.45)
      drag.vy = approach(drag.vy, (drag.y - previousY) / dt, dt, 0.45)
    }

    for (const ripple of ripples) ripple.age += dt
    const distance = Math.hypot(x - this.lastRipple.x, y - this.lastRipple.y)
    if (distance > RIPPLE_SPACING_DISTANCE && time - this.lastRipple.time > RIPPLE_SPACING_SECONDS) {
      this.lastRipple = { x, y, time }
      this.addRipple(x, y, Math.min(1, 0.4 + distance * 4))
    }
  }

  private addRipple(x: number, y: number, strength: number): void {
    const oldest = this.frame.ripples.reduce((a, b) => (b.age > a.age ? b : a))
    Object.assign(oldest, { x, y, age: 0, strength })
  }

  private handlePointerMove = (e: PointerEvent) => {
    this.target = this.toPicture({ x: e.clientX, y: e.clientY })
    this.lastMove = this.frame.time
  }

  /** During the opening, a click only hurries it. */
  private handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0 || !this.isIntroDone || this.isCovered) return
    if (!this.host.contains(e.target as Node | null) || (e.target as Element).closest(NOT_BACKGROUND)) return
    this.handlePointerMove(e)
    const { x, y } = this.toSpace(this.target)
    this.addRipple(x, y, PULSE_STRENGTH)
  }

  private handlePointerLeave = () => {
    this.target.x = 0
    this.target.y = 0
  }
}
