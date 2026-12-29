/** How loud each part of a sound is, from 0 to 99, softened so that whispers still show. */
export function loudnessBars(samples: Float32Array, count: number): number[] {
  const size = samples.length / count
  const bars = Array.from({ length: count }, (_, i) => {
    const part = samples.subarray(Math.floor(i * size), Math.floor((i + 1) * size))
    return Math.sqrt(part.reduce((sum, x) => sum + x * x, 0) / Math.max(1, part.length)) ** 0.75
  })
  const top = Math.max(...bars, 1e-6)
  return bars.map((bar) => Math.round((bar / top) * 99))
}

/** The bars as one smooth shore, `height` tall from the line of the water at 0. A negative height goes down. */
export function shorePath(bars: readonly number[], width: number, height: number): string {
  const step = width / (bars.length - 1)
  const round = (value: number) => Math.round(value * 10) / 10
  const points = bars.map((bar, i) => [round(i * step), round(-(bar / 99) * height)] as const)
  const curves = points.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = points[i]
    const middle = round((fromX + x) / 2)
    return `C${middle} ${fromY} ${middle} ${y} ${x} ${y}`
  })
  return `M0 0L${points[0].join(' ')}${curves.join('')}L${width} 0Z`
}
