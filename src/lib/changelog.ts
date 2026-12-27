export interface ChangelogVersion {
  /** `Unreleased`, or a semantic version. */
  version: string
  body: string
}

/** Splits a file in the Keep a Changelog format into its versions, in the same order. */
export function parseChangelog(markdown: string): ChangelogVersion[] {
  return markdown
    .replaceAll('\r\n', '\n')
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const end = section.indexOf('\n')
      const heading = end < 0 ? section : section.slice(0, end)
      return { version: /\[?([^\]\s]+)/.exec(heading)?.[1] ?? heading.trim(), body: end < 0 ? '' : section.slice(end + 1).trim() }
    })
}
