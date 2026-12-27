export interface GitHubIssue {
  number: number
  title: string
  html_url: string
  pull_request?: unknown
  comments: number
  labels: ({ name?: string } | string)[]
  reactions?: { '+1'?: number }
}

export interface BoardItem {
  number: number
  title: string
  url: string
  votes: number
  comments: number
  labels: string[]
}

export interface Board {
  /** Suggestions, with the most voted first. */
  ideas: BoardItem[]
  /** Open work that someone new can take. */
  helpWanted: BoardItem[]
}

export const EMPTY_BOARD: Board = { ideas: [], helpWanted: [] }
const MAX_ITEMS = 6
const HELP = ['good first issue', 'help wanted']
const byVotes = (a: BoardItem, b: BoardItem) => b.votes - a.votes || b.comments - a.comments || b.number - a.number

/** Splits the open issues of the app. The API lists pull requests among them. */
export function readBoard(issues: unknown): Board {
  if (!Array.isArray(issues)) return EMPTY_BOARD
  const items = (issues as GitHubIssue[])
    .filter((issue) => issue && !issue.pull_request)
    .map((issue): BoardItem => ({
      number: issue.number,
      title: issue.title,
      url: issue.html_url,
      votes: issue.reactions?.['+1'] ?? 0,
      comments: issue.comments ?? 0,
      labels: (issue.labels ?? []).map((label) => (typeof label === 'string' ? label : (label.name ?? '')))
    }))
    .sort(byVotes)
  return {
    ideas: items.filter(({ labels }) => labels.includes('enhancement')).slice(0, MAX_ITEMS),
    helpWanted: items.filter(({ labels }) => labels.some((label) => HELP.includes(label))).slice(0, MAX_ITEMS)
  }
}
