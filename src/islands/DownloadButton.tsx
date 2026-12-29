import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { PiCaretRightBold, PiDownloadSimpleBold, PiGithubLogoFill, PiStarFill, PiTerminalWindowFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { assetFor, formatSize } from '../lib/release'
import type { ReleaseSummary } from '../lib/release'
import { useRelease } from './use-release'

interface Props {
  texts: Dictionary['download']
  initial: ReleaseSummary
  stars: number | null
  locale: string
  downloadPath: string
  releasesUrl: string
  repoUrl: string
}

/** A small number next to the button says that nobody uses it yet. Below this, the page keeps it to itself. */
const WORTH_SHOWING = 100

const fill = (text: string, value: string) => text.replace(/\{\w+\}/, value)

/** The notice opens over the next section, which may be below the screen. */
const showWhole = ({ currentTarget }: SyntheticEvent<HTMLDetailsElement>) => {
  if (currentTarget.open) currentTarget.querySelector('div')!.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

/** The main action of the site. Before the first release it says so, and points to the source code. */
export default function DownloadButton({ texts, initial, stars, locale, downloadPath, releasesUrl, repoUrl }: Props) {
  const { summary: { latest, downloads, isKnown }, os } = useRelease(initial)
  // The notice helps who is about to see it, and only scares everybody else
  const [hasTaken, setHasTaken] = useState(false)
  const asset = assetFor(latest, os)
  const hasStars = stars !== null && stars >= WORTH_SHOWING
  const number = new Intl.NumberFormat(locale)

  const label = os === 'linux' ? texts.linux : texts.windows
  let note: string | null = null
  if (!isKnown) note = texts.unknown
  else if (!latest) note = texts.none
  else if (os === 'mobile') note = texts.onPhone
  else if (os === 'mac') note = texts.otherSystem

  return (
    <div className="download">
      {asset ? (
        <a className="button is-primary" href={asset.url} onClick={() => setHasTaken(true)} data-eye-attention>
          <PiDownloadSimpleBold aria-hidden /> {label}
        </a>
      ) : latest && os !== 'mac' ? (
        <a className="button is-primary" href={`${downloadPath}#packages`} data-eye-attention>
          <PiDownloadSimpleBold aria-hidden /> {texts.see}
        </a>
      ) : !isKnown ? (
        <a className="button is-primary" href={releasesUrl} data-eye-attention>
          <PiGithubLogoFill aria-hidden /> {texts.see}
        </a>
      ) : (
        <a className="button is-primary" href={`${downloadPath}#source`} data-eye-attention>
          <PiTerminalWindowFill aria-hidden /> {texts.source}
        </a>
      )}
      <p className="download-note">
        {note && <span>{note} {isKnown && !latest && <a href={releasesUrl}>{texts.follow}</a>}</span>}
        {latest && (
          <span className="numeric">
            {fill(texts.version, latest.version)}{latest.isPrerelease && ` (${texts.preview})`}
            {asset && <> · {formatSize(asset.size, locale)} · <a href={`${downloadPath}#packages`}>{texts.hash}</a></>}
          </span>
        )}
      </p>
      <p className="download-facts">
        <span>{texts.free}</span>
        {hasStars && (
          <a href={repoUrl} title={texts.starsLabel}>
            <PiStarFill aria-hidden /> <span className="numeric">{fill(texts.stars, number.format(stars))}</span>
          </a>
        )}
        {!hasStars && <a href={repoUrl}><PiGithubLogoFill aria-hidden /> GitHub</a>}
        {downloads >= WORTH_SHOWING && <span className="numeric">{fill(texts.downloads, number.format(downloads))}</span>}
      </p>
      {hasTaken && os === 'windows' && (
        <details className="smartscreen" open onToggle={showWhole}>
          <summary><PiCaretRightBold aria-hidden />{texts.smartScreenTitle}</summary>
          <div>{texts.smartScreen.map((text) => <p key={text}>{text}</p>)}</div>
        </details>
      )}
    </div>
  )
}
