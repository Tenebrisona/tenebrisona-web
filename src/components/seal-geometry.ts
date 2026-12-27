/** Center 0,0. The plate of obsidian has radius 44, and the runes run around its edge. */
const RUNE_RADIUS = 38.7
const RUNE_HEIGHT = 6.2
const RUNE_WIDTH = 4.8

/** Strokes of invented letters, on a grid 2 wide and 2 high. They mean nothing in any language. */
const RUNES = [
  [[0, 0, 0, 2], [0, 0, 2, 0.8], [0, 1, 1.4, 1.7]],
  [[1, 0, 1, 2], [0, 1, 2, 0], [0, 2, 2, 1]],
  [[0, 0, 2, 2], [2, 0, 1, 1], [0, 1.4, 0, 2]],
  [[0, 2, 0, 0], [2, 2, 2, 0], [0, 1, 2, 1], [1, 1, 1, 2]],
  [[0, 0, 1, 0.9], [1, 0.9, 2, 0], [1, 0.9, 1, 2], [0.3, 1.5, 1.7, 1.5]],
  [[0, 0, 2, 0], [1, 0, 0, 2], [1, 0, 2, 2]],
  [[2, 0, 0, 1], [0, 1, 2, 2], [2, 0.7, 2, 1.3]],
  [[1, 0, 1, 2], [0, 2, 1, 1], [1, 1, 2, 2], [0, 0.3, 1, 0], [1, 0, 2, 0.3]],
  [[0, 0, 0, 1], [0, 1, 2, 1], [2, 1, 2, 2], [1.2, 0, 2, 0]],
  [[0, 1, 1, 0], [1, 0, 2, 1], [2, 1, 1, 2], [1, 2, 0, 1]],
  [[0, 0, 1, 1], [1, 1, 0, 2], [1, 1, 2, 1], [2, 0, 2, 2]]
] as const

const number = (value: number) => value.toFixed(2)
const pointAt = (angle: number, radius: number): [number, number] => [Math.sin(angle) * radius, -Math.cos(angle) * radius]
const onCircle = (angle: number, radius: number) => pointAt(angle, radius).map(number).join(' ')

/** The ring of runes, in one path, with a point between each two. `seed` picks where in the alphabet it starts. */
export function runePath(count: number, seed: number): string {
  let path = ''
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const rune = RUNES[(i * 4 + (i % 5) + seed) % RUNES.length]
    const place = (x: number, y: number) =>
      onCircle(angle + ((x / 2 - 0.5) * RUNE_WIDTH) / RUNE_RADIUS, RUNE_RADIUS + (0.5 - y / 2) * RUNE_HEIGHT)
    for (const [x1, y1, x2, y2] of rune) path += `M${place(x1, y1)}L${place(x2, y2)}`
    path += `M${onCircle(angle + Math.PI / count, RUNE_RADIUS)}h0`
  }
  return path
}

/** Marks of degree on the rim, as on an instrument: every `long`th one is longer. */
export function degreePath(count: number, long: number, inner: number, outer: number): string {
  let path = ''
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    path += `M${onCircle(angle, i % long ? (inner + outer) / 2 : inner)}L${onCircle(angle, outer)}`
  }
  return path
}
