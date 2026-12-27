/**
 * A voice that speaks "Iä! Iä! Cthulhu fhtagn!", from The Call of Cthulhu (1928), so that the presets have something to
 * change. No one recorded it: it is a small formant synthesizer, a throat that buzzes and hisses through moving
 * resonances, after Klatt (1980). It is always the same.
 */

interface Sound {
  seconds: number
  /** The first three resonances of the mouth, in Hz. */
  mouth: readonly [number, number, number]
  voice?: number
  breath?: number
  /** Noise made at the teeth or at the palate: how much, and where in Hz. */
  hiss?: readonly [level: number, hz: number]
  /** Pitch at the end of the sound, in Hz. */
  pitch: number
}

const MOUTH = { i: [290, 2200, 2950], a: [730, 1150, 2500], u: [330, 880, 2250], l: [360, 1050, 2650], th: [320, 1350, 2550], k: [300, 1500, 2350], n: [280, 1500, 2550] } as const

const PHRASE: readonly Sound[] = [
  { seconds: 0.11, mouth: MOUTH.i, voice: 0.7, pitch: 128 },
  { seconds: 0.36, mouth: MOUTH.a, voice: 1, breath: 0.05, pitch: 104 },
  { seconds: 0.2, mouth: MOUTH.a, pitch: 104 },
  { seconds: 0.11, mouth: MOUTH.i, voice: 0.75, pitch: 138 },
  { seconds: 0.42, mouth: MOUTH.a, voice: 1, breath: 0.05, pitch: 100 },
  { seconds: 0.3, mouth: MOUTH.k, pitch: 112 },
  // Cthulhu
  { seconds: 0.025, mouth: MOUTH.k, hiss: [0.7, 1900], pitch: 118 },
  { seconds: 0.03, mouth: MOUTH.k, breath: 0.35, pitch: 118 },
  { seconds: 0.1, mouth: MOUTH.th, hiss: [0.16, 5600], breath: 0.06, pitch: 122 },
  { seconds: 0.17, mouth: MOUTH.u, voice: 1, pitch: 126 },
  { seconds: 0.08, mouth: MOUTH.l, voice: 0.6, pitch: 118 },
  { seconds: 0.26, mouth: MOUTH.u, voice: 0.95, breath: 0.05, pitch: 104 },
  { seconds: 0.07, mouth: MOUTH.th, pitch: 104 },
  // fhtagn
  { seconds: 0.12, mouth: MOUTH.th, hiss: [0.14, 4600], breath: 0.12, pitch: 108 },
  { seconds: 0.055, mouth: MOUTH.th, pitch: 112 },
  { seconds: 0.02, mouth: MOUTH.th, hiss: [0.8, 3900], pitch: 116 },
  { seconds: 0.03, mouth: MOUTH.a, breath: 0.3, pitch: 118 },
  { seconds: 0.3, mouth: MOUTH.a, voice: 1, pitch: 98 },
  { seconds: 0.055, mouth: MOUTH.k, voice: 0.12, pitch: 94 },
  { seconds: 0.02, mouth: MOUTH.k, hiss: [0.35, 1700], voice: 0.2, pitch: 92 },
  { seconds: 0.26, mouth: MOUTH.n, voice: 0.4, pitch: 80 },
  { seconds: 0.12, mouth: MOUTH.n, pitch: 80 }
]

export const SPEECH_SECONDS = PHRASE.reduce((sum, { seconds }) => sum + seconds, 0)

const BANDWIDTHS = [80, 100, 140, 220, 280]
/** They hardly move when people speak. */
const HIGH_RESONANCES = [3350, 4100]
/** How fast the mouth and the breath move, in seconds. */
const GLIDE = { mouth: 0.022, voice: 0.012, noise: 0.004, pitch: 0.06 }
/** Samples between two shapes of the mouth. */
const STEP = 16
/** Part of each vibration in which the throat is open, and of that, the part in which it opens. */
const OPEN = 0.62
const OPENING = 0.68

/** One resonance, by its frequency and bandwidth. At 0 Hz it changes nothing. */
class Resonance {
  private a = 1
  private b = 0
  private c = 0
  private y1 = 0
  private y2 = 0
  constructor(private readonly sampleRate: number) {}
  tune(hz: number, bandwidth: number): void {
    const radius = Math.exp((-Math.PI * bandwidth) / this.sampleRate)
    this.c = -(radius ** 2)
    this.b = 2 * radius * Math.cos((2 * Math.PI * hz) / this.sampleRate)
    this.a = 1 - this.b - this.c
  }
  next(x: number): number {
    const y = this.a * x + this.b * this.y1 + this.c * this.y2
    this.y2 = this.y1
    this.y1 = y
    return y
  }
}

/** The air through the throat at a point of the vibration, from 0 to 1. */
function airflow(phase: number): number {
  if (phase >= OPEN) return 0
  const at = phase / OPEN
  return at < OPENING ? 0.5 - 0.5 * Math.cos((Math.PI * at) / OPENING) : Math.cos(((at - OPENING) / (1 - OPENING)) * (Math.PI / 2))
}

/** The samples of the phrase, with peaks at 1. */
export function speechSamples(sampleRate: number): Float32Array<ArrayBuffer> {
  const samples = new Float32Array(Math.round(SPEECH_SECONDS * sampleRate))
  let seed = 1928
  const noise = () => {
    seed = (seed * 48_271) % 2_147_483_647
    return (seed / 2_147_483_647) * 2 - 1
  }
  const throat = BANDWIDTHS.map(() => new Resonance(sampleRate))
  HIGH_RESONANCES.forEach((hz, i) => throat[3 + i].tune(hz, BANDWIDTHS[3 + i]))
  const teeth = new Resonance(sampleRate)
  const mouth: number[] = [...PHRASE[0].mouth]
  let [voice, breath, hiss, pitch, phase, flow, shimmer] = [0, 0, 0, PHRASE[0].pitch, 0, 0, 1]
  const follow = (seconds: number) => 1 - Math.exp(-1 / (seconds * sampleRate))
  const speed = { mouth: 1 - Math.exp(-STEP / (GLIDE.mouth * sampleRate)), voice: follow(GLIDE.voice), noise: follow(GLIDE.noise), pitch: follow(GLIDE.pitch) }

  let at = 0
  let end = 0
  let peak = 0
  for (const sound of PHRASE) {
    end += sound.seconds
    const last = Math.min(samples.length, Math.round(end * sampleRate))
    if (sound.hiss) teeth.tune(sound.hiss[1], sound.hiss[1] * 0.35)
    for (; at < last; at++) {
      if (at % STEP === 0) {
        sound.mouth.forEach((hz, i) => {
          mouth[i] += (hz - mouth[i]) * speed.mouth
          throat[i].tune(mouth[i], BANDWIDTHS[i])
        })
      }
      voice += ((sound.voice ?? 0) - voice) * speed.voice
      breath += ((sound.breath ?? 0) - breath) * speed.noise
      hiss += ((sound.hiss?.[0] ?? 0) - hiss) * speed.noise
      pitch += (sound.pitch - pitch) * speed.pitch

      phase += (pitch * (1 + 0.012 * Math.sin((2 * Math.PI * 5.1 * at) / sampleRate))) / sampleRate
      if (phase >= 1) {
        phase -= 1
        // No throat repeats itself exactly
        shimmer = 1 + 0.05 * noise()
      }
      const air = airflow(phase) * shimmer
      // What leaves the lips is how the air changes
      const buzz = (air - flow) * (sampleRate / 1200)
      flow = air
      let x = buzz * voice + noise() * breath * (0.4 + 0.6 * air)
      for (const resonance of throat) x = resonance.next(x)
      samples[at] = x + teeth.next(noise()) * hiss
      peak = Math.max(peak, Math.abs(samples[at]))
    }
  }
  return samples.map((x) => x / peak)
}
