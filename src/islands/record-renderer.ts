import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl'
import { fragmentShader, vertexShader, REACH } from './record-shader'

export interface RecordPose {
  time: number
  turn: number
  /** From 0, the first of the four states of Sanity, to 3, the abyss. */
  fall: number
  gaze: { x: number; y: number }
}

const MAX_SIDE = 1100
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (value: number) => value * value * (3 - 2 * value)

/** Throws when there is no WebGL or it refuses the shader. The still record of the page stays then. */
export function createRecordRenderer(emblem: HTMLImageElement) {
  const renderer = new Renderer({ depth: false, alpha: true, premultipliedAlpha: true })
  const { gl } = renderer
  const uniforms = {
    uEmblem: { value: new Texture(gl, { image: emblem, flipY: false, generateMipmaps: true }) },
    uPixel: { value: 0.01 },
    uTurn: { value: 0 },
    uTime: { value: 0 },
    uWarp: { value: 0 },
    uCrack: { value: 0 },
    uEye: { value: 0 },
    uGaze: { value: [0, 0] }
  }
  const program = new Program(gl, { vertex: vertexShader, fragment: fragmentShader, uniforms })
  const loseContext = () => gl.getExtension('WEBGL_lose_context')?.loseContext()
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
    loseContext()
    throw new Error('The shader of the record did not link')
  }
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })

  return {
    canvas: gl.canvas as HTMLCanvasElement,
    resize(side: number) {
      renderer.dpr = Math.min(window.devicePixelRatio, 2, MAX_SIDE / side)
      renderer.setSize(side, side)
      uniforms.uPixel.value = (2 * REACH) / gl.drawingBufferHeight
    },
    draw({ time, turn, fall, gaze }: RecordPose) {
      uniforms.uTime.value = time
      uniforms.uTurn.value = turn
      uniforms.uWarp.value = smooth(clamp01(fall))
      uniforms.uCrack.value = smooth(clamp01(fall - 1))
      uniforms.uEye.value = smooth(clamp01((fall - 2.05) / 0.95))
      uniforms.uGaze.value = [gaze.x, -gaze.y]
      renderer.render({ scene: mesh })
    },
    destroy: loseContext
  }
}
