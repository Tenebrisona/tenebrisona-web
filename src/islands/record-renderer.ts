import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl'
import { cameraAt } from '../lib/descent'
import { fragmentShader, vertexShader } from './record-shader'

export interface RecordPose {
  time: number
  turn: number
  /** From 0, the first of the four states of Sanity, to 3, the abyss. */
  fall: number
  gaze: { x: number; y: number }
}

/** The most that is drawn. A larger screen gets it stretched, which a dark picture forgives. */
const MAX_PIXELS = 1_300_000
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (value: number) => value * value * (3 - 2 * value)

/** Throws when there is no WebGL 2 or it refuses the shader. The still record of the page stays then. */
export function createRecordRenderer(emblem: HTMLImageElement) {
  const renderer = new Renderer({ depth: false, alpha: false, webgl: 2 })
  const { gl } = renderer
  const loseContext = () => gl.getExtension('WEBGL_lose_context')?.loseContext()
  if (!renderer.isWebgl2) {
    loseContext()
    throw new Error('The record needs WebGL 2')
  }
  const uniforms = {
    uEmblem: { value: new Texture(gl, { image: emblem, flipY: false, generateMipmaps: true }) },
    uSize: { value: [1, 1] },
    uPlace: { value: [0, 0] },
    uCamera: { value: [1, 2, 1] },
    uTurn: { value: 0 },
    uTime: { value: 0 },
    uWarp: { value: 0 },
    uCrack: { value: 0 },
    uEye: { value: 0 },
    uNeedle: { value: 1 },
    uGaze: { value: [0, 0] }
  }
  const program = new Program(gl, { vertex: vertexShader, fragment: fragmentShader, uniforms })
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
    loseContext()
    throw new Error('The shader of the record did not link')
  }
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
  let shape = 1

  return {
    canvas: gl.canvas as HTMLCanvasElement,
    resize(width: number, height: number) {
      shape = width / height
      renderer.dpr = Math.min(window.devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (width * height)))
      renderer.setSize(width, height)
      uniforms.uSize.value = [gl.drawingBufferWidth, gl.drawingBufferHeight]
    },
    draw({ time, turn, fall, gaze }: RecordPose) {
      const { place, tilt, distance, zoom } = cameraAt(fall, shape)
      uniforms.uPlace.value = place
      uniforms.uCamera.value = [tilt, distance, zoom]
      uniforms.uTime.value = time
      uniforms.uTurn.value = turn
      uniforms.uWarp.value = smooth(clamp01(fall))
      uniforms.uCrack.value = smooth(clamp01(fall - 1))
      uniforms.uEye.value = smooth(clamp01((fall - 2.05) / 0.95))
      uniforms.uNeedle.value = 1 - clamp01(fall / 2.35)
      uniforms.uGaze.value = [gaze.x, -gaze.y]
      renderer.render({ scene: mesh })
    },
    destroy: loseContext
  }
}
