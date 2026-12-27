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

const fill = (text: string, value: string) => text.replace(/\{\w+\}/, value)

/** The notice opens over the next section, which may be below the screen. */
const showWhole = ({ currentTarget }: SyntheticEvent<HTMLDetailsElement>) => {
  if (currentTarget.open) currentTarget.querySelector('div')!.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

/** The main action of the site. Before the first release it says so, and points to the source code. */
export default function DownloadButton({ texts, initial, stars, locale, downloadPath, releasesUrl, repoUrl }: Props) {
  const { summary: { latest, downloads }, os } = useRelease(initial)
  const asset = assetFor(latest, os)
  const hasInstaller = latest?.assets.some(({ kind }) => kind === 'windows-installer')
  const number = new Intl.NumberFormat(locale)

  const label = os === 'linux' ? texts.linux : texts.windows
  let note: string | null = null
  if (!latest) note = texts.none
  else if (os === 'mobile') note = texts.onPhone
  else if (os === 'mac') note = texts.otherSystem

  return (
    <div className="download">
      {asset ? (
        <a className="button is-primary" href={asset.url} data-eye-attention>
          <PiDownloadSimpleBold aria-hidden /> {label}
        </a>
      ) : latest && os !== 'mac' ? (
        <a className="button is-primary" href={downloadPath} data-eye-attention>
          <PiDownloadSimpleBold aria-hidden /> {texts.see}
        </a>
      ) : (
        <a className="button is-primary" href={`${downloadPath}#source`} data-eye-attention>
          <PiTerminalWindowFill aria-hidden /> {texts.source}
        </a>
      )}
      <p className="download-note">
        {note && <span>{note} {!latest && <a href={releasesUrl}>{texts.follow}</a>}</span>}
        {latest && (
          <span className="numeric">
            {fill(texts.version, latest.version)}{latest.isPrerelease && ` (${texts.preview})`}
            {asset && <> · {formatSize(asset.size, locale)} · <a href={`${downloadPath}#packages`}>{texts.hash}</a></>}
          </span>
        )}
      </p>
      <p className="download-facts">
        <span>{texts.free}</span>
        {stars !== null && stars > 0 && (
          <a href={repoUrl} title={texts.starsLabel}>
            <PiStarFill aria-hidden /> <span className="numeric">{fill(texts.stars, number.format(stars))}</span>
          </a>
        )}
        {(stars === null || stars === 0) && <a href={repoUrl}><PiGithubLogoFill aria-hidden /> GitHub</a>}
        {downloads > 0 && <span className="numeric">{fill(texts.downloads, number.format(downloads))}</span>}
      </p>
      {hasInstaller && os === 'windows' && (
        <details className="smartscreen" onToggle={showWhole}>
          <summary><PiCaretRightBold aria-hidden />{texts.smartScreenTitle}</summary>
          <div>{texts.smartScreen.map((text) => <p key={text}>{text}</p>)}</div>
        </details>
      )}
      {/* The room of the notice, until the page knows the system */}
      {hasInstaller && os === 'unknown' && <span className="smartscreen-room" />}
    </div>
  )
}
