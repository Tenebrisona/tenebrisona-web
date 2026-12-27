import { createNoiseTile } from './noise-tile'
import { fragmentShader, vertexShader } from './void-shader'

// Worker. Starting the video card and compiling the shader of the eclipse take hundreds of milliseconds.
// Done here, the page does not wait, and the browser then finds the shader ready in its own cache.

/** WebGL without a video card. A full frame takes seconds there. */
const SOFTWARE_GPU = /swiftshader|llvmpipe|basic render/i

function warmUp(): boolean {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl')
  if (!gl) return false
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  if (SOFTWARE_GPU.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) return false
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return Boolean(gl.getProgramParameter(program, gl.LINK_STATUS))
}

postMessage(warmUp() ? createNoiseTile() : null)
