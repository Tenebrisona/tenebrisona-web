/** Limits of the voices that the Keeper creates. The native voices are in src/audio/voice-presets.ts. */
interface VoiceParamRange {
  min: number
  max: number
  step: number
  /** What leaves the voice as it is. */
  neutral: number
}

export const VOICE_PARAM_RANGES = {
  /** Negative is deeper. */
  pitch_semitones: { min: -12, max: 12, step: 1, neutral: 0 },
  /** In semitones; negative is a larger throat. */
  formant_shift: { min: -12, max: 12, step: 0.5, neutral: 0 },
  /** Bubbles per second; 0 is out of the water. */
  bubble_rate: { min: 0, max: 12, step: 0.5, neutral: 0 },
  bubble_depth: { min: 0, max: 1, step: 0.01, neutral: 0 },
  distortion_drive: { min: 0, max: 1, step: 0.01, neutral: 0 },
  echo_delay_ms: { min: 0, max: 1000, step: 10, neutral: 0 },
  /** Below 1, so that the echoes die out. */
  echo_feedback: { min: 0, max: 0.9, step: 0.01, neutral: 0 },
  /** From 0 (every echo in the center) to 1 (they cross from side to side). */
  stereo_spread: { min: 0, max: 1, step: 0.01, neutral: 0 },
  reverb_mix: { min: 0, max: 1, step: 0.01, neutral: 0 },
  /** The band and the hiss of a radio of the 1920s, in the place of the clean voice. */
  radio_mix: { min: 0, max: 1, step: 0.01, neutral: 0 },
  eq_low_db: { min: -12, max: 12, step: 0.5, neutral: 0 },
  eq_mid_db: { min: -12, max: 12, step: 0.5, neutral: 0 },
  eq_high_db: { min: -12, max: 12, step: 0.5, neutral: 0 },
  /** The native voices are at about -18. */
  target_lufs: { min: -30, max: -10, step: 0.5, neutral: -18 },
  /** Linear gain. */
  output_gain: { min: 0, max: 4, step: 0.05, neutral: 1 }
} as const satisfies Record<string, VoiceParamRange>

export type VoiceParamId = keyof typeof VOICE_PARAM_RANGES
export const VOICE_PARAM_IDS = Object.keys(VOICE_PARAM_RANGES) as VoiceParamId[]

/** Voices from before these existed do not say them. */
export const LATER_VOICE_PARAMS: Partial<Record<VoiceParamId, number>> = { radio_mix: VOICE_PARAM_RANGES.radio_mix.neutral }

export const VOICE_NAME_MAX_LENGTH = 60
/** How many knobs stay at hand during the session. */
export const QUICK_KNOBS = { min: 2, max: 3 } as const

/** What the Keeper writes to play the part, with the most characters of each text. */
export const VOICE_TEXTS = { npc_role: 100, campaign_hint: 100, acting_notes: 1000 } as const
export type VoiceTextId = keyof typeof VOICE_TEXTS
export const VOICE_TEXT_IDS = Object.keys(VOICE_TEXTS) as VoiceTextId[]

export const NO_VOICE_TEXTS: Readonly<Record<VoiceTextId, string>> = { npc_role: '', campaign_hint: '', acting_notes: '' }

/** Every text may be empty. */
export interface CustomVoiceData extends Record<VoiceParamId, number>, Record<VoiceTextId, string> {
  name: string
  /** QUICK_KNOBS.min to QUICK_KNOBS.max different parameters. */
  quick_knobs: VoiceParamId[]
}

/** A voice that the Keeper created. */
export interface CustomVoicePreset extends CustomVoiceData {
  id: number
  /** Always 0: the native voices are not in the database. */
  is_builtin: 0 | 1
  /** UTC, as SQLite writes it: `YYYY-MM-DD HH:MM:SS`. */
  created_at: string
  updated_at: string
}
