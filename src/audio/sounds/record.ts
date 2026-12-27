import { SoundGraph, chain, filterNode, gainNode, oscillator, strike } from './noise'
import type { SoundHandle } from './types'

const STEP = 0.3
/** A slow waltz in A minor, one note for each step. */
const NOTES = [110, 261.63, 329.63, 164.81, 261.63, 329.63, 146.83, 293.66, 349.23, 164.81, 246.94, 415.3]

/** A few bars of an old record, to hear what an effect does to the music when nothing else plays. */
export function startOldRecord(ctx: BaseAudioContext, destination: AudioNode): SoundHandle {
  const graph = new SoundGraph(ctx, destination, 0.1)
  const horn = filterNode(ctx, 'bandpass', 700, 0.6)
  horn.connect(graph.output)
  graph.keep(horn)
  let index = 0
  graph.schedule(graph.startTime + 0.05, (time) => {
    const note = oscillator(ctx, 'triangle', NOTES[index % NOTES.length])
    const gain = gainNode(ctx)
    strike(gain.gain, time, 0.4, 0.01, 0.8)
    chain(note, gain, horn)
    graph.play([note], [gain], time, time + 0.82)
    index++
    return time + STEP
  })
  return graph
}
