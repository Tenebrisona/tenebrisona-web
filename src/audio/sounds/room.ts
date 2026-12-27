import { SoundGraph, chain, filterNode, gainNode, noiseSource, oscillator } from './noise'
import type { SoundHandle } from './types'

/** An old house at night: air that comes and goes, over two very low notes. It stays under the music of the Keeper. */
export function startRoomTone(ctx: BaseAudioContext, destination: AudioNode): SoundHandle {
  const graph = new SoundGraph(ctx, destination, 1.5)

  const air = noiseSource(ctx)
  const window = filterNode(ctx, 'bandpass', 320, 0.8)
  const airGain = gainNode(ctx, 0.09)
  chain(air, window, airGain, graph.output)
  graph.play([air], [window, airGain], graph.startTime)
  // Periods with no short common multiple, so the wind never seems to loop
  graph.modulate(window.frequency, 1 / 17, 110)
  graph.modulate(window.frequency, 1 / 29, 70)
  graph.modulate(airGain.gain, 1 / 13, 0.035)
  graph.modulate(airGain.gain, 1 / 31, 0.03)

  for (const [frequency, level] of [[55, 0.03], [82.4, 0.018]]) {
    const beam = oscillator(ctx, 'sine', frequency)
    const gain = gainNode(ctx, level)
    chain(beam, gain, graph.output)
    graph.play([beam], [gain], graph.startTime)
    graph.modulate(gain.gain, 1 / 37, level * 0.5)
  }
  return graph
}
