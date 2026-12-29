import { PiPlayFill, PiStopFill, PiUserSoundFill, PiWaveformFill } from 'react-icons/pi'
import type { SpeechLang } from '../audio/voice/speech'
import type { VoiceParams } from '../audio/voice/voice-chain'
import type { Dictionary } from '../i18n/en'
import { useVoice } from './use-voice'

interface Props {
  texts: Dictionary['voicePreview']
  lang: SpeechLang
  name: string
  /** The numbers of the voice file. */
  params: VoiceParams
}

/** Hears a voice before downloading it: a phrase through the chain of the app, with and without the preset. */
export default function VoicePreview({ texts, lang, name, params }: Props) {
  const { state, isBusy, side, play, end, show } = useVoice(lang)
  return (
    <div className="voice-preview" role="group" aria-label={`${texts.label}: ${name}`}>
      <button type="button" className="button hear" aria-pressed={isBusy} aria-busy={state === 'loading'} aria-label={`${isBusy ? texts.stop : texts.hear}: ${name}`} onClick={() => (isBusy ? end() : void play(params))}>
        {isBusy ? <PiStopFill aria-hidden /> : <PiPlayFill aria-hidden />} {isBusy ? texts.stop : texts.hear}
      </button>
      <div className="sides">
        <button type="button" className="key" aria-pressed={side === 'clean'} onClick={() => show('clean')}><PiUserSoundFill aria-hidden /> {texts.clean}</button>
        <button type="button" className="key" aria-pressed={side === 'changed'} onClick={() => show('changed')}><PiWaveformFill aria-hidden /> {texts.changed}</button>
      </div>
      {state === 'failed' && <p role="alert">{texts.failed}</p>}
    </div>
  )
}
