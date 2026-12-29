import speechEn from '../recordings/speech-en.mp3?url'
import speechPt from '../recordings/speech-pt-br.mp3?url'

export type SpeechLang = 'en' | 'pt-br'

/**
 * Two readings of LibriVox in the public domain, so that the presets have a real voice to change. The words and the
 * readers are in the texts of the site (`voicePreview`) and in recordings/CREDITS.md. `peaks` is how loud the voice
 * is along the phrase, from 0 to 99, to draw it before anything is read.
 */
export const SPEECH: Record<SpeechLang, { url: string; seconds: number; peaks: readonly number[] }> = {
  en: { url: speechEn, seconds: 7.42, peaks: [0, 47, 46, 51, 73, 62, 53, 25, 7, 22, 51, 75, 67, 48, 60, 42, 13, 39, 45, 30, 6, 61, 75, 65, 52, 51, 68, 44, 40, 60, 53, 34, 71, 80, 63, 54, 34, 34, 58, 55, 21, 28, 62, 44, 31, 19, 70, 49, 21, 49, 76, 26, 19, 66, 53, 70, 39, 37, 99, 85, 86, 64, 18, 57, 57, 66, 49, 19, 30, 43, 9, 10, 55, 62, 46, 60, 39, 37, 45, 48, 49, 33, 8, 39, 9, 6, 6, 43, 55, 58, 56, 43, 44, 56, 44, 8, 23, 53, 58, 50, 36, 39, 14, 22, 10, 35, 40, 43, 19, 14, 29, 24, 18, 8, 4, 12, 20, 22, 13, 2] },
  'pt-br': { url: speechPt, seconds: 7.44, peaks: [2, 31, 46, 50, 36, 23, 24, 16, 4, 52, 53, 14, 6, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 42, 22, 40, 33, 4, 3, 56, 89, 44, 32, 12, 9, 16, 17, 15, 16, 20, 3, 6, 32, 32, 15, 13, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 14, 27, 15, 3, 2, 13, 19, 22, 11, 10, 54, 89, 61, 19, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 9, 39, 57, 92, 99, 79, 27, 20, 12, 37, 66, 67, 61, 53, 64, 24, 6, 18, 9, 2] }
}
