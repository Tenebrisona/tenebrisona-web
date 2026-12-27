import { QUICK_KNOBS, VOICE_NAME_MAX_LENGTH, VOICE_PARAM_IDS, VOICE_PARAM_RANGES, VOICE_TEXTS, VOICE_TEXT_IDS } from './voice-schema'
import type { CustomVoiceData, VoiceParamId } from './voice-schema'

export interface VoiceFile {
  type: 'tenebrisona-voice'
  version: 1
  voice: CustomVoiceData
}

/** What the importer of the app would refuse in a voice file. Empty when it is ready to share. */
export function voiceFileProblems(file: unknown): string[] {
  const { type, version, voice } = (file ?? {}) as Partial<VoiceFile>
  if (type !== 'tenebrisona-voice' || version !== 1 || !voice || typeof voice !== 'object') return ['it is not a voice file, version 1']
  const problems: string[] = []
  if (typeof voice.name !== 'string' || !voice.name.trim() || voice.name.length > VOICE_NAME_MAX_LENGTH) problems.push('name')
  for (const id of VOICE_TEXT_IDS) {
    if (typeof voice[id] !== 'string' || voice[id].length > VOICE_TEXTS[id]) problems.push(id)
  }
  for (const id of VOICE_PARAM_IDS) {
    const value: unknown = voice[id]
    const { min, max, step } = VOICE_PARAM_RANGES[id]
    if (typeof value !== 'number' || !(value >= min && value <= max)) problems.push(`${id}: from ${min} to ${max}`)
    else if (Math.abs((value - min) / step - Math.round((value - min) / step)) > 1e-6) problems.push(`${id}: in steps of ${step}`)
  }
  const knobs: unknown = voice.quick_knobs
  if (
    !Array.isArray(knobs) || knobs.length < QUICK_KNOBS.min || knobs.length > QUICK_KNOBS.max ||
    new Set(knobs).size !== knobs.length || knobs.some((id) => !VOICE_PARAM_IDS.includes(id as VoiceParamId))
  ) problems.push('quick_knobs')
  const known = ['name', 'quick_knobs', ...VOICE_TEXT_IDS, ...VOICE_PARAM_IDS]
  for (const key of Object.keys(voice)) if (!known.includes(key)) problems.push(`${key}: unknown`)
  return problems
}
