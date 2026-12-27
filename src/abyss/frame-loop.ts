/** Longest step an animation may take, so a stall never makes it jump. */
const MAX_STEP_MS = 50

/**
 * Calls `onFrame` once per display frame, whatever the refresh rate, and rests
 * while the window is hidden. `dt` is in seconds and capped; `interval` is the
 * real time since the last frame in milliseconds, 0 on the first one.
 */
export function createFrameLoop(onFrame: (dt: number, interval: number) => void) {
  let isActive = false
  let requestId = 0
  let last = 0

  const tick = (now: number) => {
    requestId = requestAnimationFrame(tick)
    const interval = last === 0 ? 0 : now - last
    last = now
    onFrame(Math.min(interval, MAX_STEP_MS) / 1000, interval)
  }

  const sync = () => {
    const shouldRun = isActive && !document.hidden
    if (shouldRun && requestId === 0) {
      last = 0
      requestId = requestAnimationFrame(tick)
    } else if (!shouldRun && requestId !== 0) {
      cancelAnimationFrame(requestId)
      requestId = 0
    }
  }

  return {
    start() {
      if (isActive) return
      isActive = true
      document.addEventListener('visibilitychange', sync)
      sync()
    },
    stop() {
      if (!isActive) return
      isActive = false
      document.removeEventListener('visibilitychange', sync)
      sync()
    }
  }
}
