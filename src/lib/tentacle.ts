interface Tentacle {
  /** Degrees where it leaves from: 0 is the right, -90 is up. */
  angle: number
  length: number
  /** At the root. The tip has none. */
  width: number
  /** Radians that it turns until the tip. It turns more near the end. */
  curl: number
}

const STEPS = 14

/** The outline of a limb that leaves from the origin, narrows and curls. */
export function taperPath({ angle, length, width, curl }: Tentacle): string {
  let [x, y] = [0, 0]
  const from = (angle * Math.PI) / 180
  const [left, right]: [string[], string[]] = [[], []]
  for (let i = 0; i <= STEPS; i++) {
    const at = i / STEPS
    const way = from + curl * at ** 2 - curl * 0.3 * Math.sin(at * Math.PI)
    const half = (width / 2) * (1 - at) ** 0.8
    const [sideX, sideY] = [-Math.sin(way) * half, Math.cos(way) * half]
    left.push(`${(x + sideX).toFixed(1)} ${(y + sideY).toFixed(1)}`)
    right.unshift(`${(x - sideX).toFixed(1)} ${(y - sideY).toFixed(1)}`)
    x += (Math.cos(way) * length) / STEPS
    y += (Math.sin(way) * length) / STEPS
  }
  return `M${[...left, ...right].join('L')}Z`
}
