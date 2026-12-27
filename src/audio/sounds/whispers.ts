import {
  SoundGraph,
  VOWELS,
  between,
  chain,
  filterNode,
  formantBank,
  gainNode,
  noiseSource,
  pick,
  swell,
  type Vowel
} from './noise'
import type { RandomOptions, SoundHandle } from './types'

export type Consonant = 's' | 'sh' | 't' | 'h'

export interface Syllable {
  /** Seconds from the start of the phrase. */
  at: number
  consonant: Consonant
  consonantLength: number
  vowel: Vowel
  vowelLength: number
  level: number
}

export interface WhisperPhrase {
  syllables: Syllable[]
  length: number
  /** Silence after the phrase. */
  pause: number
}

export interface WhisperOptions extends RandomOptions {
  /** Higher, drier and closer to the ear. */
  sharp?: boolean
  /** Short phrases separated by 4 to 12 seconds of silence. */
  sparse?: boolean
  /** How many talk at the same time. */
  mouths?: number
  /** Longest silence between two phrases of the same mouth, in seconds. */
  maxPause?: number
}

const CONSONANTS: readonly Consonant[] = ['s', 's', 'sh', 'sh', 't', 'h', 'h']
const CONSONANT_SOUND: Record<Consonant, { frequency: number; level: number; length: readonly [number, number] }> = {
  s: { frequency: 6400, level: 0.5, length: [0.07, 0.15] },
  sh: { frequency: 3300, level: 0.55, length: [0.07, 0.14] },
  t: { frequency: 4700, level: 0.7, length: [0.015, 0.03] },
  h: { frequency: 1500, level: 0.25, length: [0.03, 0.06] }
}

export function whisperPhrase(
  random: () => number,
  { sharp = false, sparse = false, maxPause = sparse ? 12 : 0.9 }: Pick<WhisperOptions, 'sharp' | 'sparse' | 'maxPause'> = {}
): WhisperPhrase {
  const count = Math.floor(sparse ? between(random, 3, 7) : between(random, 4, 12))
  const pace = (sharp ? 0.85 : 1) * between(random, 0.85, 1.2)
  const syllables: Syllable[] = []
  let at = 0
  for (let i = 0; i < count; i++) {
    const consonant = pick(random, CONSONANTS)
    const consonantLength = between(random, ...CONSONANT_SOUND[consonant].length) * pace
    const vowelLength = between(random, 0.07, 0.21) * pace
    // Whispered phrases lose air towards the end
    const level = between(random, 0.6, 1) * (1 - (0.35 * i) / count)
    syllables.push({ at, consonant, consonantLength, vowel: pick(random, VOWELS), vowelLength, level })
    const wordEnds = random() < 0.3
    at += consonantLength + vowelLength + (wordEnds ? between(random, 0.1, 0.24) : between(random, 0.01, 0.05)) * pace
  }
  const last = syllables[syllables.length - 1]
  const length = last.at + last.consonantLength + last.vowelLength
  return { syllables, length, pause: between(random, sparse ? 4 : 0.15, maxPause) }
}

export function startWhispers(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { sharp = false, sparse = false, mouths, maxPause, random = Math.random }: WhisperOptions = {}
): SoundHandle {
  // Two talking over each other, unless the silences matter
  const usual = sparse ? 1 : 2
  const count = mouths ?? usual
  const graph = new SoundGraph(ctx, destination, 0.05)
  // A single mouth needs more level than two, and a crowd must not get much louder
  const mouth = gainNode(ctx, (sharp ? 0.8 : sparse ? 1 : 0.7) * Math.min(1, Math.sqrt(usual / count)))
  mouth.connect(graph.output)
  graph.keep(mouth)

  if (!sharp) {
    // Early reflections push the voice away from the ear
    const delay = ctx.createDelay(0.5)
    delay.delayTime.value = 0.093
    const damping = filterNode(ctx, 'lowpass', 2400)
    const feedback = gainNode(ctx, 0.35)
    chain(mouth, delay, damping, feedback, delay)
    feedback.connect(graph.output)
    graph.keep(delay, damping, feedback)
  }

  const speak = (time: number) => {
    const phrase = whisperPhrase(random, { sharp, sparse, maxPause })
    whisper(graph, mouth, time, phrase, sharp, random)
    return time + phrase.length + phrase.pause
  }
  graph.schedule(graph.startTime + 0.05, speak)
  for (let i = 1; i < count; i++) graph.schedule(graph.startTime + between(random, 0.4, 1.1) * i, speak)
  return graph
}

function whisper(
  graph: SoundGraph,
  target: AudioNode,
  time: number,
  { syllables, length }: WhisperPhrase,
  sharp: boolean,
  random: () => number
): void {
  const { ctx } = graph
  const air = noiseSource(ctx)
  const vowels = formantBank(ctx, { q: sharp ? 9 : 7, levels: sharp ? [0.7, 1.7, 1.6] : [1.3, 1.6, 1], shift: sharp ? 1.3 : 1 })
  const hiss = filterNode(ctx, 'bandpass', 5000, 2.2)
  const hissGain = gainNode(ctx)
  const panner = ctx.createStereoPanner()
  const side = random() < 0.5 ? -1 : 1
  const width = sharp ? between(random, 0.6, 0.95) : between(random, 0.2, 0.8)
  panner.pan.setValueAtTime(side * width, time)
  panner.pan.linearRampToValueAtTime(side * between(random, -0.3, width), time + length)

  chain(air, vowels.input)
  chain(vowels.output, panner)
  chain(air, hiss, hissGain, panner, target)

  for (const { at, consonant, consonantLength, vowel, vowelLength, level } of syllables) {
    const start = time + at
    const sound = CONSONANT_SOUND[consonant]
    hiss.frequency.setValueAtTime(sound.frequency * (sharp ? 1.15 : 1), start)
    swell(hissGain.gain, start, sound.level * level * (sharp ? 1.2 : 0.8), consonantLength, 0.3, 0.4)
    vowels.shape(vowel, start, consonantLength)
    swell(vowels.output.gain, start + consonantLength * 0.7, level, vowelLength, 0.25, 0.5)
  }
  graph.play([air], [...vowels.nodes, hiss, hissGain, panner], time, time + length + 0.02)
}
