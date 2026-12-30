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
  'pt-br': { url: speechPt, seconds: 7.74, peaks: [0, 62, 62, 99, 71, 70, 73, 45, 44, 49, 72, 70, 80, 75, 55, 24, 26, 22, 60, 31, 47, 10, 59, 19, 37, 47, 45, 35, 32, 7, 46, 34, 20, 30, 41, 13, 33, 21, 3, 32, 26, 15, 6, 12, 15, 8, 3, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 29, 41, 5, 71, 72, 26, 50, 49, 21, 48, 56, 37, 24, 24, 14, 8, 5, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 10, 55, 43, 15, 63, 78, 62, 50, 56, 52, 51, 50, 53, 66, 41, 17, 36, 31, 36, 13, 35, 43, 55, 20, 35, 30, 34, 24, 9, 16, 11, 6, 1, 0, 0] }
}
