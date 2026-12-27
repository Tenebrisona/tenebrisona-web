import { createNoiseTile } from './noise-tile'

/**
 * Prepares the video card away from the page, and draws the noise of the clouds.
 * Null when there is no card, or when it refuses the eclipse.
 */
export function warmUpGpu(): Promise<Uint8Array | null> {
  // An older Safari has no WebGL in workers. The page prepares it by itself
  if (typeof OffscreenCanvas === 'undefined') return Promise.resolve(createNoiseTile())
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./warm-up.ts', import.meta.url), { type: 'module' })
    const finish = (noise: Uint8Array | null) => {
      // The worker lives until the page has its own copy of the shader
      setTimeout(() => worker.terminate(), 5000)
      resolve(noise)
    }
    worker.onmessage = ({ data }: MessageEvent<Uint8Array | null>) => finish(data)
    worker.onerror = () => finish(null)
  })
}
