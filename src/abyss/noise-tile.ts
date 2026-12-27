/** Side of the tile, in texels. A power of two, which WebGL 1 asks for to repeat a texture. */
export const NOISE_SIZE = 256
/** Cells of the noise across the tile. */
const CELLS = 32

/** Soft noise that repeats without a seam, with an unrelated pattern in each of its four channels. */
export function createNoiseTile(random: () => number = Math.random): Uint8Array {
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4)
  const cell = NOISE_SIZE / CELLS
  for (let channel = 0; channel < 4; channel++) {
    // Gradients, and not values: those leave the clouds with square corners
    const angles = Float32Array.from({ length: CELLS * CELLS }, () => random() * Math.PI * 2)
    const slope = (column: number, row: number, dx: number, dy: number) => {
      const angle = angles[(row % CELLS) * CELLS + (column % CELLS)]
      return Math.cos(angle) * dx + Math.sin(angle) * dy
    }
    for (let y = 0; y < NOISE_SIZE; y++) {
      for (let x = 0; x < NOISE_SIZE; x++) {
        const [column, row] = [Math.floor(x / cell), Math.floor(y / cell)]
        const [dx, dy] = [x / cell - column, y / cell - row]
        const [u, v] = [dx, dy].map((f) => f * f * f * (f * (f * 6 - 15) + 10))
        const top = slope(column, row, dx, dy) * (1 - u) + slope(column + 1, row, dx - 1, dy) * u
        const bottom = slope(column, row + 1, dx, dy - 1) * (1 - u) + slope(column + 1, row + 1, dx - 1, dy - 1) * u
        const height = 0.5 + top * (1 - v) + bottom * v
        data[(y * NOISE_SIZE + x) * 4 + channel] = Math.round(Math.min(1, Math.max(0, height)) * 255)
      }
    }
  }
  return data
}
