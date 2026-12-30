import { RECORD_FRAMES, readingOrder, recordFrame } from '../lib/descent'
import type { RecordShape } from '../lib/descent'

const AT_ONCE = 4

/** The film of the record. The page is its projector: `draw` shows any point of it, from 0 to 1. */
export function createRecordFilm(canvas: HTMLCanvasElement, onFirst: () => void) {
  const ctx = canvas.getContext('2d')!
  let shape: RecordShape | null = null
  let frames: (HTMLImageElement | undefined)[] = []
  let isGone = false
  let drawn = ''

  const read = async (reading: RecordShape) => {
    const mine = frames
    const queue = readingOrder(RECORD_FRAMES)
    const isOld = () => isGone || reading !== shape
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      while (queue.length > 0 && !isOld()) {
        const index = queue.shift()!
        const image = new Image()
        image.src = recordFrame(reading, index)
        try {
          await image.decode()
        } catch {
          // The nearest picture takes its place
          continue
        }
        if (isOld()) return
        mine[index] = image
        drawn = ''
        onFirst()
      }
    }))
  }

  const nearest = (index: number) => {
    for (let away = 0; away < RECORD_FRAMES; away++) {
      const found = frames[index - away] ?? frames[index + away]
      if (found) return found
    }
    return null
  }

  /** Covers the canvas, with the record always in sight when the sides are cut. */
  const paint = (image: HTMLImageElement, alpha: number) => {
    const { width, height } = canvas
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
    const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale]
    ctx.globalAlpha = alpha
    ctx.drawImage(image, (width - w) * (shape === 'wide' ? 0.78 : 0.5), (height - h) * 0.5, w, h)
  }

  return {
    resize(width: number, height: number) {
      const next: RecordShape = width / height < 1 ? 'tall' : 'wide'
      // The pictures have 900 lines on a wide screen. More than that would only cost memory
      const density = Math.min(devicePixelRatio, 2, Math.max(1, 1440 / width))
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)
      drawn = ''
      if (next === shape) return
      shape = next
      frames = []
      void read(next)
    },
    draw(progress: number) {
      const at = Math.min(1, Math.max(0, progress)) * (RECORD_FRAMES - 1)
      const index = Math.floor(at)
      // Only around the middle: two pictures at once for longer would look like a ghost of the shards
      const blend = Math.round(Math.min(1, Math.max(0, (at - index - 0.38) / 0.24)) * 8) / 8
      const key = `${index}/${blend}`
      if (key === drawn) return
      const from = nearest(index)
      if (!from) return
      drawn = key
      paint(from, 1)
      const to = frames[index + 1]
      if (blend > 0 && to && from === frames[index]) paint(to, blend)
    },
    destroy() {
      isGone = true
      frames = []
    }
  }
}
