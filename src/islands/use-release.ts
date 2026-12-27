import { useEffect, useState } from 'react'
import { RELEASES_API, readApi } from '../lib/github-api'
import { detectOs, summarize } from '../lib/release'
import type { Os, ReleaseSummary } from '../lib/release'

/** Starts with what the build knew, and asks GitHub again in the browser. */
export function useRelease(initial: ReleaseSummary): { summary: ReleaseSummary; os: Os } {
  const [summary, setSummary] = useState(initial)
  const [os, setOs] = useState<Os>('unknown')

  useEffect(() => {
    let isGone = false
    void (async () => {
      const releases = await readApi(RELEASES_API)
      if (isGone) return
      setOs(detectOs(navigator.userAgent, navigator.maxTouchPoints))
      if (Array.isArray(releases)) setSummary(summarize(releases))
    })()
    return () => {
      isGone = true
    }
  }, [])

  return { summary, os }
}
