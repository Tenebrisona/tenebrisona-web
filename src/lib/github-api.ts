import { APP_REPO } from '../config/site'

export const API = `https://api.github.com/repos/${APP_REPO}`
/** The whole list, and not `/latest`: that one answers 404 before the first release, and leaves previews out. */
export const RELEASES_API = `${API}/releases?per_page=30`
export const ISSUES_API = `${API}/issues?state=open&sort=reactions-%2B1&direction=desc&per_page=60`

/** GitHub allows 60 requests an hour to each visitor, so an answer is kept for a while. */
const FRESH_MS = 10 * 60 * 1000

/** Reads the GitHub API from the browser. Null when it fails: the page keeps what the build wrote. */
export async function readApi(url: string): Promise<unknown> {
  const key = `github:${url}`
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { at: number; data: unknown } | null
    if (saved && Date.now() - saved.at < FRESH_MS) return saved.data
  } catch {
    // Storage may be blocked, and what it holds may be broken
  }
  try {
    const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
    if (!response.ok) return null
    const data: unknown = await response.json()
    try {
      sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }))
    } catch {
      // Full or blocked: the next page asks again
    }
    return data
  } catch {
    return null
  }
}
