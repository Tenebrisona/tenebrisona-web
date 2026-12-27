import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl'
import { NOISE_SIZE } from './noise-tile'
import { RIPPLE_COUNT } from './scene'
import type { Rgb, SceneFrame } from './scene'
import { fragmentShader, vertexShader } from './void-shader'

/** Draws one kind of background into its own canvas. */
export interface BackgroundRenderer {
  canvas: HTMLCanvasElement
  resize: (width: number, height: number) => void
  draw: (frame: SceneFrame) => void
}

/** The clouds are soft, so a large window is drawn smaller and enlarged. The stars have their own canvas. */
const MAX_PIXELS = 1600 * 900

const setRgb = (target: number[], source: Rgb) => {
  for (let i = 0; i < 3; i++) target[i] = source[i] / 255
}

/** Throws when WebGL is not available or refuses the shader. `watchFrames` comes from `createDrawQuality`. */
export function createVoidRenderer(noiseTile: Uint8Array, watchFrames: (now: number, sceneTime: number) => number): BackgroundRenderer & { destroy: () => void } {
  const renderer = new Renderer({ depth: false })
  const { gl } = renderer
  const canvas = gl.canvas as HTMLCanvasElement

  const noise = new Texture(gl, {
    image: noiseTile,
    width: NOISE_SIZE,
    height: NOISE_SIZE,
    wrapS: gl.REPEAT,
    wrapT: gl.REPEAT,
    generateMipmaps: false,
    minFilter: gl.LINEAR,
    flipY: false
  })

  const uniforms = {
    uNoise: { value: noise },
    uFlow: { value: 0 },
    uResolution: { value: [1, 1] },
    uPixel: { value: 0 },
    uDeep: { value: [0, 0, 0] },
    uHaze: { value: [0, 0, 0] },
    uRim: { value: [0, 0, 0] },
    uGlow: { value: [0, 0, 0] },
    uParallax: { value: [0, 0] },
    uDrag: { value: [0, 0, 0, 0] },
    uRipples: { value: Array.from({ length: RIPPLE_COUNT }, () => [0, 0, 0, 0]) },
    uGaze: { value: [0, 0] },
    uCloud: { value: 0 },
    uLid: { value: 0 },
    uIris: { value: 0 },
    uPupil: { value: 0 },
    uLoom: { value: 1 },
    uFall: { value: 0 },
    uCorona: { value: 0 },
    uArms: { value: 0 },
    uShock: { value: 0 },
    uPulse: { value: 0 },
    uFocus: { value: 0 }
  }
  const geometry = new Triangle(gl)
  const program = new Program(gl, { vertex: vertexShader, fragment: fragmentShader, uniforms })
  // ogl only warns about this, and the first drawing would break. A lost context has no answer, but may come back
  if (!gl.isContextLost() && !gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    throw new Error('The background shader did not link')
  }
  const mesh = new Mesh(gl, { geometry, program })

  let size = { width: 1, height: 1 }
  const measure = (sceneTime: number) => watchFrames(performance.now(), sceneTime)
  let quality = measure(-1)

  const applySize = () => {
    const { width, height } = size
    const fit = Math.sqrt(MAX_PIXELS / (width * height))
    renderer.dpr = Math.min(window.devicePixelRatio, 2, fit) * quality
    renderer.setSize(width, height)
    uniforms.uResolution.value = [width, height]
    // Of the picture, and not of the window: smaller, it needs softer edges
    uniforms.uPixel.value = 1.2 / gl.drawingBufferHeight
  }

  /** A slow GPU gets a smaller picture, which the clouds hide well. */
  const adapt = (sceneTime: number) => {
    const next = measure(sceneTime)
    if (next === quality) return
    quality = next
    applySize()
  }

  return {
    canvas,
    resize(width, height) {
      size = { width: Math.max(1, width), height: Math.max(1, height) }
      applySize()
    },
    draw(frame) {
      if (frame.dt > 0) adapt(frame.time)
      const { intro, palette, pointer, drag } = frame
      uniforms.uFlow.value = frame.flow
      setRgb(uniforms.uDeep.value, palette.deep)
      setRgb(uniforms.uHaze.value, palette.haze)
      setRgb(uniforms.uRim.value, palette.rim)
      setRgb(uniforms.uGlow.value, palette.glow)
      uniforms.uParallax.value = [pointer.x * 0.012, -pointer.y * 0.012]
      uniforms.uDrag.value = [drag.x, drag.y, drag.vx * 0.05, drag.vy * 0.05]
      frame.ripples.forEach((r, i) => {
        uniforms.uRipples.value[i] = [r.x, r.y, r.age, r.strength]
      })
      uniforms.uGaze.value = [frame.gaze.x, -frame.gaze.y]
      uniforms.uCloud.value = intro.haze
      uniforms.uLid.value = frame.lid
      uniforms.uPupil.value = frame.pupil
      uniforms.uLoom.value = intro.loom * frame.scale
      uniforms.uFall.value = intro.fall
      uniforms.uIris.value = frame.iris
      uniforms.uCorona.value = intro.corona * palette.light
      uniforms.uArms.value = intro.arms
      uniforms.uShock.value = intro.shock
      uniforms.uPulse.value = frame.pulse
      uniforms.uFocus.value = frame.focus
      renderer.render({ scene: mesh })
    },
    destroy() {
      geometry.remove()
      program.remove()
      gl.deleteTexture(noise.texture)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
}
