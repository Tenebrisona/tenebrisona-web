export interface SoundHandle {
  /** Fades out, stops every source and disconnects every node. Safe to call twice. */
  stop(fadeSeconds?: number): void
}

export interface RandomOptions {
  random?: () => number
}

export interface FiniteOptions {
  /** Called once when the sound reaches its natural end, not when it is stopped. */
  onEnded?: () => void
}
