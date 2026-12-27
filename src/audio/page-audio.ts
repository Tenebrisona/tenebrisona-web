/**
 * The sound of the page: one AudioContext for everything that plays, and one thing playing at a time.
 * Whoever starts takes the turn, and whoever had it fades out.
 */
export interface Turn {
  /** Fades out what the owner is playing and puts its buttons back. It runs once, when another one starts. */
  onLost: () => void
}

/** Longer than any fade of the page: after it the context can sleep. */
const REST_MS = 1500

let context: AudioContext | null = null
let owner: Turn | null = null
let rest: ReturnType<typeof setTimeout> | undefined

export const canPlay = (): boolean => 'AudioContext' in window && 'StereoPannerNode' in window && 'OfflineAudioContext' in window

/** Call it inside the click, before any wait: only a gesture may start the sound. */
export function takeTurn(turn: Turn): AudioContext {
  clearTimeout(rest)
  const before = owner
  owner = turn
  if (before && before !== turn) before.onLost()
  if (!context || context.state === 'closed') context = new AudioContext({ latencyHint: 'interactive' })
  return context
}

/** False after another one started, even while this one was still loading. */
export const hasTurn = (turn: Turn): boolean => owner === turn

/** The owner finished by itself. */
export function endTurn(turn: Turn): void {
  if (owner !== turn) return
  owner = null
  clearTimeout(rest)
  rest = setTimeout(() => {
    if (!owner && context?.state === 'running') void context.suspend()
  }, REST_MS)
}
