const THRESHOLD_DB = -3
const RATIO = 20
/** Up to here the final stage changes nothing. */
const LINEAR_LIMIT = 0.9
export const CEILING = 0.99
const CURVE_SAMPLES = 8193

/** Leaves normal levels alone and bends what is left of a peak, never going over the ceiling. */
export function ceilingCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(CURVE_SAMPLES)
  const room = CEILING - LINEAR_LIMIT
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const x = (i / (CURVE_SAMPLES - 1)) * 2 - 1
    const level = Math.abs(x)
    const out = level <= LINEAR_LIMIT ? level : LINEAR_LIMIT + room * Math.tanh((level - LINEAR_LIMIT) / room)
    curve[i] = Math.sign(x) * out
  }
  return curve
}

/**
 * Keeps the sum of all sounds under full scale. The compressor turns loud
 * passages down without distortion; the curve catches the few milliseconds of an
 * attack that get past it. A WaveShaper clamps its input, so the ceiling holds
 * for any level.
 */
export function createLimiter(ctx: BaseAudioContext): { input: AudioNode; output: AudioNode } {
  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = THRESHOLD_DB
  compressor.knee.value = 0
  compressor.ratio.value = RATIO
  compressor.attack.value = 0.001
  compressor.release.value = 0.15

  // The node makes everything louder by this amount, as the Web Audio specification defines
  const fullScaleDb = THRESHOLD_DB - THRESHOLD_DB / RATIO
  const makeup = ctx.createGain()
  makeup.gain.value = 10 ** ((fullScaleDb * 0.6) / 20)

  const ceiling = ctx.createWaveShaper()
  ceiling.curve = ceilingCurve()

  compressor.connect(makeup).connect(ceiling)
  return { input: compressor, output: ceiling }
}
