/** Smallest fraction of the full size. Below it the arms lose their shape. */
export const MIN_QUALITY = 0.35
const TARGET_MS = 1000 / 60
/** Median frame time, in milliseconds, above which the picture is drawn smaller. */
const SLOW_FRAME_MS = 22
/** Longer than this the window was hidden or the clock stood still, unless it goes on: then it is the drawing. */
const PAUSE_MS = 1500
const MAX_PAUSES_IN_A_ROW = 2
const MIN_FRAMES = 6
const SAMPLE_MS = 1000

/** Watches the frames and says, once a second, at which fraction of its size the picture should be drawn. It only goes down. */
export function createDrawQuality(): (now: number, sceneTime: number) => number {
  let quality = 1
  let last = 0
  let lastScene = NaN
  let elapsed = 0
  let intervals: number[] = []
  let pauses = 0

  return (now, sceneTime) => {
    // The same picture again, as when the window changes size over a scene that stopped, tells nothing
    if (sceneTime === lastScene) return quality
    lastScene = sceneTime
    // The first call has nothing to measure from
    const interval = last === 0 ? 0 : now - last
    last = now
    if (interval === 0) return quality
    if (interval > PAUSE_MS) {
      // Each of these frames freezes the whole page, so there is no time for steps
      if (++pauses > MAX_PAUSES_IN_A_ROW) quality = MIN_QUALITY
      return quality
    }
    pauses = 0
    intervals.push(interval)
    elapsed += interval
    if (elapsed < SAMPLE_MS || intervals.length < MIN_FRAMES) return quality
    // The median, so that one long frame, as when a module opens, counts for nothing
    const median = intervals.sort((a, b) => a - b)[intervals.length >> 1]
    // The cost follows the area, which is the square of the side
    if (median > SLOW_FRAME_MS) quality = Math.max(MIN_QUALITY, quality * Math.max(0.5, Math.sqrt(TARGET_MS / median)))
    intervals = []
    elapsed = 0
    return quality
  }
}
