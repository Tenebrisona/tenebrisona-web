import type { ChaseDistance } from './chase.types'

/** The numbers of the app, as pure functions, for the mini-table and its tests. */

export type SanityThreshold = 'normal' | 'stressed' | 'broken' | 'abyss'
export type MythosLevel = 1 | 2 | 3
export type Bed = 'waltz' | 'cosmic' | 'none'
export type PushState = 'idle' | 'held'

/** The four stops of the page, one for each threshold. */
export const SANITY_STOPS = [
  { threshold: 'normal', value: 75 },
  { threshold: 'stressed', value: 42 },
  { threshold: 'broken', value: 16 },
  { threshold: 'abyss', value: 6 }
] as const satisfies readonly { threshold: SanityThreshold; value: number }[]

export function sanityThreshold(average: number): SanityThreshold {
  if (average >= 50) return 'normal'
  if (average >= 20) return 'stressed'
  if (average >= 10) return 'broken'
  return 'abyss'
}

export interface SanitySound {
  /** Hz of the low-pass filter. */
  cutoff: number
  /** Seconds that the moving delay swings. */
  wow: number
  echo: number
  skips: boolean
  whispers: 'none' | 'sparse' | 'sharp'
}

export const SANITY_SOUNDS: Record<SanityThreshold, SanitySound> = {
  normal: { cutoff: 20000, wow: 0, echo: 0, skips: false, whispers: 'none' },
  stressed: { cutoff: 9000, wow: 0.008, echo: 0.3, skips: false, whispers: 'none' },
  broken: { cutoff: 4500, wow: 0.016, echo: 0.4, skips: true, whispers: 'sparse' },
  abyss: { cutoff: 200, wow: 0.016, echo: 0.4, skips: false, whispers: 'sharp' }
}

export const CHASE_BPM = { far: 108, near: 172 } as const
const CHASE_PACE: Record<ChaseDistance, number> = { 5: 0, 4: 0.125, 3: 0.4, 2: 0.6, 1: 1 }

/** 0 when the pursuer is far and 1 when it is at the heels. */
export const chasePace = (distance: ChaseDistance): number => CHASE_PACE[distance]

export const chaseBpm = (distance: ChaseDistance): number =>
  Math.round(CHASE_BPM.far + (CHASE_BPM.near - CHASE_BPM.far) * chasePace(distance))

export interface ChaseSpot {
  pulse: { cutoff: number; level: number }
  pursuer: { cutoff: number; level: number }
  /** How far to the sides the pursuer goes around, from 0 to 1. */
  width: number
  /** Seconds of one turn. */
  turn: number
}

export const CHASE_SPOTS: Record<ChaseDistance, ChaseSpot> = {
  5: { pulse: { cutoff: 600, level: 0.5 }, pursuer: { cutoff: 360, level: 0.28 }, width: 0, turn: 9.6 },
  4: { pulse: { cutoff: 850, level: 0.58 }, pursuer: { cutoff: 400, level: 0.36 }, width: 0, turn: 9.6 },
  3: { pulse: { cutoff: 1600, level: 0.7 }, pursuer: { cutoff: 1250, level: 0.6 }, width: 0.4, turn: 7 },
  2: { pulse: { cutoff: 2600, level: 0.82 }, pursuer: { cutoff: 1600, level: 0.78 }, width: 0.6, turn: 5.1 },
  1: { pulse: { cutoff: 5200, level: 0.95 }, pursuer: { cutoff: 4800, level: 1 }, width: 0.85, turn: 3.2 }
}

/** A gain that jumps clicks. Nothing on the page changes faster than this, in seconds. */
export const SHORTEST_RAMP = 0.03
export const VACUUM_SECONDS = 0.05
export const safeRamp = (seconds: number): number => Math.max(SHORTEST_RAMP, seconds)
