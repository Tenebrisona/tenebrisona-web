import { useEffect, useState, useSyncExternalStore } from 'react'
import { RELEASES_API, readApi } from '../lib/github-api'
import { detectOs, summarize } from '../lib/release'
import type { Os, ReleaseSummary } from '../lib/release'

const never = () => () => {}
const thisOs = () => detectOs(navigator.userAgent, navigator.maxTouchPoints)

/** Starts with what the build knew, and asks GitHub again in the browser. */
export function useRelease(initial: ReleaseSummary): { summary: ReleaseSummary; os: Os } {
  const [summary, setSummary] = useState(initial)
  // The page is built on no system in particular
  const os = useSyncExternalStore<Os>(never, thisOs, () => 'unknown')

  useEffect(() => {
    let isGone = false
    void (async () => {
      const releases = await readApi(RELEASES_API)
      if (!isGone && Array.isArray(releases)) setSummary(summarize(releases))
    })()
    return () => {
      isGone = true
    }
  }, [])

  return { summary, os }
}
