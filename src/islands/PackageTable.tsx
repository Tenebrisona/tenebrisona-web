import { PiAppleLogoFill, PiDownloadSimpleBold, PiFileCodeFill, PiHourglassMediumFill, PiLinuxLogoFill, PiWindowsLogoFill } from 'react-icons/pi'
import type { Dictionary } from '../i18n/en'
import { formatSize } from '../lib/release'
import type { AssetKind, ReleaseSummary } from '../lib/release'
import { useRelease } from './use-release'

interface Props {
  texts: Dictionary['downloadPage']
  initial: ReleaseSummary
  locale: string
}

const KINDS: readonly { kind: AssetKind; icon: React.ReactNode }[] = [
  { kind: 'windows-installer', icon: <PiWindowsLogoFill aria-hidden /> },
  { kind: 'windows-portable', icon: <PiWindowsLogoFill aria-hidden /> },
  { kind: 'linux-appimage', icon: <PiLinuxLogoFill aria-hidden /> }
]

/** Every package, with its size and hash. A package that was not published says so. */
export default function PackageTable({ texts, initial, locale }: Props) {
  const { summary: { latest } } = useRelease(initial)
  const { columns } = texts

  return (
    <>
      {!latest && (
        <div className="notice" role="status">
          <h2>{texts.emptyTitle}</h2>
          <p>{texts.empty}</p>
        </div>
      )}
      <table className="packages">
        {latest && <caption>{texts.tableCaption.replace('{version}', latest.version)}</caption>}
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
            const asset = latest?.assets.find((candidate) => candidate.kind === kind)
            return (
              <tr key={kind}>
                <th scope="row"><span className="package-name">{icon}<span>{texts.kinds[kind].name}<small>{texts.kinds[kind].detail}</small></span></span></th>
                <td className="numeric" data-label={columns.size} data-empty={!asset || undefined}>{asset ? formatSize(asset.size, locale) : '—'}</td>
                <td data-label={columns.hash} data-empty={!asset || undefined}>
                  {asset?.sha256 && <code className="hash">{asset.sha256}</code>}
                  {asset && !asset.sha256 && (latest?.sumsUrl ? <a href={latest.sumsUrl}>{texts.noHash}</a> : '—')}
                  {!asset && '—'}
                </td>
                <td>
                  {asset
                    ? <a className="button" href={asset.url} aria-label={`${texts.get}: ${texts.kinds[kind].name}`}><PiDownloadSimpleBold aria-hidden /> {texts.get}</a>
                    : <span className="pending"><PiHourglassMediumFill aria-hidden /> {texts.pending}</span>}
                </td>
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
      {latest?.sumsUrl && <p><a href={latest.sumsUrl}>{texts.sums}</a></p>}
    </>
  )
}
