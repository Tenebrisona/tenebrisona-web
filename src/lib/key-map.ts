/**
 * The keys that a row of the shortcuts table talks about, as the browser names them. Two keys are the ends of
 * a range, as `1` to `9`, unless the row joins them: then the last one is what counts, as in `Ctrl + Z`.
 */
export function keysOf(names: readonly string[], isJoined: boolean): string[] {
  const keys = names.map((name) => name.toLowerCase())
  if (isJoined) return keys.slice(-1)
  if (keys.length !== 2) return keys
  const [first, last] = keys.map((key) => /^(\D*)(\d+)$/.exec(key))
  if (!first || !last || first[1] !== last[1]) return keys
  return Array.from({ length: Number(last[2]) - Number(first[2]) + 1 }, (_, i) => `${first[1]}${Number(first[2]) + i}`)
}
