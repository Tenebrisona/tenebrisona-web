import type { BackgroundRenderer } from './void-renderer'
import { ECLIPSE } from './scene'

const AREA_PER_STAR = 1500
const MAX_STARS = 700
const SPRITE_SIZE = 32
/** A star at depth 1 is the farthest. Nearer than this, it has passed by. */
const NEAREST = 0.12
/** Depth per second: hanging in the void, and at the top speed of the opening. */
const DRIFT = 0.0035
const FALL = 0.3
/** Turn of the whole sky around the eclipse, in radians per second. */
const TURN = 0.0045
/** The eclipse bends the light: a star behind it is seen around its edge. In radii. */
const LENS = 0.56
const TINTS = ['214, 232, 236', '236, 226, 208', '158, 214, 200', '236, 190, 126']

/** Place in the sky at depth 1, in heights of the window from the eclipse. */
interface Star {
  x: number
  y: number
  depth: number
  phase: number
  tint: number
  size: number
  /** Where it was drawn last; the fall leaves a streak from there. */
  last: { x: number; y: number } | null
}

function createSprite(rgb: string): HTMLCanvasElement {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = SPRITE_SIZE
  const context = sprite.getContext('2d')
  if (context) {
    const half = SPRITE_SIZE / 2
    const glow = context.createRadialGradient(half, half, 0, half, half, half)
    glow.addColorStop(0, 'rgba(255, 255, 255, 1)')
    glow.addColorStop(0.2, `rgba(${rgb}, 0.95)`)
    glow.addColorStop(0.42, `rgba(${rgb}, 0.25)`)
    glow.addColorStop(1, `rgba(${rgb}, 0)`)
    context.fillStyle = glow
    context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
  }
  return sprite
}

/** The sky the eclipse hides: stars in depth, which the opening falls through. */
export function createStarsRenderer(): BackgroundRenderer {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const sprites = TINTS.map(createSprite)
  let stars: Star[] = []
  let size = { width: 1, height: 1 }

  /** Half of the sky that is seen at depth 1, with room for the turn. */
  const reach = () => Math.hypot(size.width / size.height, 1) * 0.6
  const place = (star: Star) => {
    const angle = Math.random() * Math.PI * 2
    const radius = Math.sqrt(Math.random()) * reach()
    star.x = Math.cos(angle) * radius
    star.y = Math.sin(angle) * radius
    star.last = null
  }

  return {
    canvas,
    resize(width, height) {
      size = { width, height }
      const scale = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      context?.setTransform(scale, 0, 0, scale, 0, 0)

      const count = Math.min(MAX_STARS, Math.round((width * height) / AREA_PER_STAR))
      stars = stars.slice(0, count)
      while (stars.length < count) {
        const star: Star = {
          x: 0, y: 0, last: null,
          depth: NEAREST + Math.random() * (1 - NEAREST),
          phase: Math.random() * Math.PI * 2,
          tint: Math.random() < 0.12 ? 3 : Math.floor(Math.random() * 3),
          size: 0.7 + 1.5 * Math.random() ** 4
        }
        place(star)
        stars.push(star)
      }
    },
    draw({ dt, time, pointer, intro, pulse, scale }) {
      if (!context) return
      const { width, height } = size
      context.clearRect(0, 0, width, height)
      if (intro.stars === 0) return
      const turn = dt * TURN * (1 + 8 * intro.fall)
      const speed = dt * (DRIFT + FALL * intro.fall)
      const body = ECLIPSE.radius * intro.loom * scale
      const lens = (LENS * body) ** 2
      context.lineCap = 'round'

      for (const star of stars) {
        ;[star.x, star.y] = [star.x - star.y * turn, star.y + star.x * turn]
        star.depth -= speed
        if (star.depth < NEAREST) {
          star.depth = 1
          place(star)
        }

        const near = (1 - star.depth) / (1 - NEAREST)
        // Projected so that the farthest already fill the window
        const flatX = star.x / (0.35 + 0.65 * star.depth) - pointer.x * (0.004 + 0.022 * near)
        const flatY = star.y / (0.35 + 0.65 * star.depth) - pointer.y * (0.004 + 0.022 * near)
        const distance = Math.hypot(flatX, flatY) || 1e-3
        const bent = 1 + lens / (distance * distance)
        const x = width / 2 + flatX * bent * height
        const y = (ECLIPSE.top + flatY * bent) * height
        if (x < -20 || x > width + 20 || y < -20 || y > height + 20) {
          star.last = null
          continue
        }

        // It comes out of the dark, and does not vanish at once when it has passed by
        const fade = Math.min(1, near * 6) * Math.min(1, (star.depth - NEAREST) * 9)
        const twinkle = 0.72 + 0.28 * Math.sin(time * (0.5 + star.size * 0.4) + star.phase * 5)
        // The arms hide what is close to the eclipse
        const hidden = intro.arms * Math.max(0, 1 - (distance * bent - ECLIPSE.radius) / (1.5 * ECLIPSE.radius))
        const isBehind = distance * bent < body && star.depth > 0.45
        const alpha = isBehind ? 0 : (1 - hidden) * intro.stars * fade * twinkle * (0.55 + 0.45 * near + 0.2 * pulse + 0.35 * intro.fall)
        const radius = star.size * (2.6 + 3.8 * near)
        const { last } = star
        star.last = { x, y }
        context.globalAlpha = Math.min(1, alpha)
        if (last && intro.fall > 0.02 && dt > 0) {
          context.strokeStyle = `rgba(${TINTS[star.tint]}, 0.55)`
          context.lineWidth = radius * 0.36
          context.beginPath()
          // Longer than one frame of travel, as a shutter that stays open
          context.moveTo(x - ((x - last.x) / dt) * 0.08, y - ((y - last.y) / dt) * 0.08)
          context.lineTo(x, y)
          context.stroke()
        }
        context.drawImage(sprites[star.tint], x - radius, y - radius, radius * 2, radius * 2)
      }
    }
  }
}
