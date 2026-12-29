export interface SoundHandle {
  /** Fades out, stops every source and disconnects every node. Safe to call twice. */
  stop(fadeSeconds?: number): void
}
