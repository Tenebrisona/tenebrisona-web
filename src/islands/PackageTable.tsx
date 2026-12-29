import { PiAppleLogoFill, PiDownloadSimpleBold, PiFileCodeFill, PiGithubLogoFill, PiLinuxLogoFill, PiWindowsLogoFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { formatSize } from '../lib/release'
import type { AssetKind, ReleaseSummary } from '../lib/release'
import CopyButton from './CopyButton'
import { useRelease } from './use-release'

interface Props {
  texts: Dictionary['downloadPage']
  copy: Dictionary['copy']
  initial: ReleaseSummary
  locale: string
  releasesUrl: string
  /** The commands that run the app from its source. */
  fromSource: string
}

const KINDS: readonly { kind: AssetKind; icon: React.ReactNode }[] = [
  { kind: 'windows-installer', icon: <PiWindowsLogoFill aria-hidden /> },
  { kind: 'windows-portable', icon: <PiWindowsLogoFill aria-hidden /> },
  { kind: 'linux-appimage', icon: <PiLinuxLogoFill aria-hidden /> }
]
const EXTENSIONS: Record<AssetKind, string> = { 'windows-installer': '.exe', 'windows-portable': '.exe', 'linux-appimage': '.AppImage' }

/** Every package, with its size and hash. Before the first release there is no table, only what can be done today. */
export default function PackageTable({ texts, copy, initial, locale, releasesUrl, fromSource }: Props) {
  const { summary: { latest, isKnown } } = useRelease(initial)
  const { columns } = texts

  if (!isKnown) {
    return (
      <div className="notice">
        <h2>{texts.unknownTitle}</h2>
        <p>{texts.unknown}</p>
        <p><a className="button is-primary" href={releasesUrl}><PiGithubLogoFill aria-hidden /> {texts.releases}</a></p>
      </div>
    )
  }

  if (!latest) {
    return (
      <div className="notice no-release">
        <div>
          <h2>{texts.emptyTitle}</h2>
          <p>{texts.empty}</p>
          <div className="code-block">
            <CopyButton texts={copy} text={fromSource} />
            <pre className="code" tabIndex={0}>{fromSource}</pre>
          </div>
          <p><a href="#source">{texts.requirementsFirst}</a></p>
        </div>
        <div>
          <h3>{texts.comingTitle}</h3>
          <p>{texts.comingLead}</p>
          <ul>
            {KINDS.map(({ kind, icon }) => (
              <li key={kind} className="package-name">{icon}<span>{texts.kinds[kind].name} ({EXTENSIONS[kind]})<small>{texts.kinds[kind].detail}</small></span></li>
            ))}
          </ul>
          <a className="button" href={releasesUrl}><PiGithubLogoFill aria-hidden /> {texts.releases}</a>
        </div>
      </div>
    )
  }

  return (
    <>
      <table className="packages">
        <caption>{texts.tableCaption.replace('{version}', latest.version)}</caption>
        <thead>
          <tr>
            <th scope="col">{columns.system}</th>
            <th scope="col">{columns.size}</th>
            <th scope="col">{columns.hash}</th>
            <th scope="col">{columns.file}</th>
          </tr>
        </thead>
        <tbody>
          {KINDS.map(({ kind, icon }) => {
            const asset = latest.assets.find((candidate) => candidate.kind === kind)
            if (!asset) return null
            const { name, detail } = texts.kinds[kind]
            return (
              <tr key={kind}>
                <th scope="row"><span className="package-name">{icon}<span>{name}<small>{detail}</small></span></span></th>
                <td className="numeric" data-label={columns.size}>{formatSize(asset.size, locale)}</td>
                <td data-label={columns.hash}>
                  {asset.sha256 && (
                    <span className="hash-line">
                      <code className="hash">{asset.sha256}</code>
                      <CopyButton texts={copy} text={asset.sha256} label={copy.hash.replace('{name}', name)} />
                    </span>
                  )}
                  {!asset.sha256 && (latest.sumsUrl ? <a href={latest.sumsUrl}>{texts.noHash}</a> : '—')}
                </td>
                <td><a className="button" href={asset.url} aria-label={`${texts.get}: ${name}`}><PiDownloadSimpleBold aria-hidden /> {texts.get}</a></td>
              </tr>
            )
          })}
          {[{ ...texts.mac, icon: <PiAppleLogoFill aria-hidden /> }, { ...texts.source, icon: <PiFileCodeFill aria-hidden /> }].map(({ name, detail, icon }) => (
            <tr key={name}>
              <th scope="row"><span className="package-name">{icon}<span>{name}<small>{detail}</small></span></span></th>
              <td data-label={columns.size} data-empty>—</td>
              <td data-label={columns.hash} data-empty>—</td>
              <td><a className="button" href="#source" aria-label={`${texts.howTo}: ${name}`}>{texts.howTo}</a></td>
            </tr>
          ))}
        </tbody>
      </table>
      {latest.sumsUrl && <p><a href={latest.sumsUrl}>{texts.sums}</a></p>}
    </>
  )
}
