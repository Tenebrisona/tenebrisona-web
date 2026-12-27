import { APP_REPO, GISCUS } from '../config/site'
import { API, ISSUES_API, RELEASES_API } from './github-api'
import { readBoard } from './issues'
import type { Board } from './issues'
import { summarize } from './release'
import type { GitHubRelease, ReleaseSummary } from './release'

/** Everything the build learns from GitHub. Each part falls back alone, and never breaks the build. */
export interface GitHubSnapshot {
  release: ReleaseSummary
  releases: GitHubRelease[]
  board: Board
  stars: number | null
  hasGiscus: boolean
}

async function read(url: string): Promise<unknown> {
  const token = process.env.GITHUB_TOKEN
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'tenebrisona-web',
        ...(token && url.startsWith('https://api.github.com/') && { Authorization: `Bearer ${token}` })
      },
      signal: AbortSignal.timeout(10_000)
    })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

let snapshot: Promise<GitHubSnapshot> | undefined

/** Asked once for each build, and shared by all the pages. */
export function githubSnapshot(): Promise<GitHubSnapshot> {
  snapshot ??= (async () => {
    const [releases, issues, repo, giscus] = await Promise.all([
      read(RELEASES_API),
      read(ISSUES_API),
      read(API),
      read(`https://giscus.app/api/discussions/categories?repo=${encodeURIComponent(APP_REPO)}`)
    ])
    const categories = (giscus as { categories?: { id: string }[] } | null)?.categories
    return {
      release: summarize(releases),
      releases: Array.isArray(releases) ? (releases as GitHubRelease[]).filter(({ draft }) => !draft) : [],
      board: readBoard(issues),
      stars: (repo as { stargazers_count?: number } | null)?.stargazers_count ?? null,
      hasGiscus: categories?.some(({ id }) => id === GISCUS.categoryId) ?? false
    }
  })()
  return snapshot
}
