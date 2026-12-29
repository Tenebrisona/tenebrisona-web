/** The parts of the GitHub API that the site reads. */
export interface GitHubAsset {
  name: string
  size: number
  browser_download_url: string
  download_count: number
  digest?: string | null
}

export interface GitHubRelease {
  tag_name: string
  name: string | null
  html_url: string
  body: string | null
  published_at: string | null
  draft: boolean
  prerelease: boolean
  assets: GitHubAsset[]
}

export type AssetKind = 'windows-installer' | 'windows-portable' | 'linux-appimage'
export type Os = 'windows' | 'linux' | 'mac' | 'mobile' | 'unknown'

export interface ReleaseAsset {
  kind: AssetKind
  name: string
  url: string
  size: number
  /** 64 hexadecimal digits, or null when GitHub did not calculate it. */
  sha256: string | null
}

export interface ReleaseInfo {
  version: string
  url: string
  notes: string
  publishedAt: string
  isPrerelease: boolean
  assets: ReleaseAsset[]
  /** The file with the hashes of every package. */
  sumsUrl: string | null
}

export interface ReleaseSummary {
  latest: ReleaseInfo | null
  /** Of installers, in every version, without the updates made by the app. */
  downloads: number
  /** False when GitHub did not answer: then the page cannot say that nothing was published. */
  isKnown: boolean
}

export const NO_RELEASE: ReleaseSummary = { latest: null, downloads: 0, isKnown: true }
export const UNKNOWN_RELEASE: ReleaseSummary = { ...NO_RELEASE, isKnown: false }

/** What electron-builder names each package: `Tenebrisona.Setup.1.0.0.exe`, `Tenebrisona.1.0.0.exe`, `Tenebrisona-1.0.0.AppImage`. */
export function assetKind(name: string): AssetKind | null {
  if (/\.appimage$/i.test(name)) return 'linux-appimage'
  if (!/\.exe$/i.test(name)) return null
  return /setup/i.test(name) ? 'windows-installer' : 'windows-portable'
}

function readAsset(asset: GitHubAsset): ReleaseAsset | null {
  const kind = assetKind(asset.name)
  if (!kind) return null
  const sha256 = /^sha256:([0-9a-f]{64})$/i.exec(asset.digest ?? '')?.[1] ?? null
  return { kind, name: asset.name, url: asset.browser_download_url, size: asset.size, sha256 }
}

function readRelease(release: GitHubRelease): ReleaseInfo {
  return {
    version: release.tag_name.replace(/^v/, ''),
    url: release.html_url,
    notes: release.body ?? '',
    publishedAt: release.published_at ?? '',
    isPrerelease: release.prerelease,
    assets: release.assets.map(readAsset).filter((asset) => asset !== null),
    sumsUrl: release.assets.find(({ name }) => /^sha256sums/i.test(name))?.browser_download_url ?? null
  }
}

/** The file that the app reads once, right before it downloads each package to update itself. */
const UPDATE_FILE: Partial<Record<AssetKind, string>> = { 'windows-installer': 'latest.yml', 'linux-appimage': 'latest-linux.yml' }

/**
 * Downloads of one version, without the copies that were only updated. GitHub counts both together, so
 * this is an estimate. It tends to be low, as anything else that reads the update file is also taken away.
 * The portable copy never updates itself.
 */
function countNew(assets: GitHubAsset[]): number {
  return assets.reduce((sum, { name, download_count }) => {
    const kind = assetKind(name)
    if (!kind) return sum
    const updates = assets.find((asset) => asset.name === UPDATE_FILE[kind])?.download_count ?? 0
    return sum + Math.max(0, download_count - updates)
  }, 0)
}

/**
 * The newest version with a package to download: a stable one, or a preview while there is
 * nothing else. Anything that is not a list of releases, as an error of the API, is an unknown answer.
 */
export function summarize(releases: unknown): ReleaseSummary {
  if (!Array.isArray(releases)) return UNKNOWN_RELEASE
  const published = (releases as GitHubRelease[])
    .filter((release) => release && !release.draft && Array.isArray(release.assets))
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
  const downloads = published.reduce((sum, { assets }) => sum + countNew(assets), 0)
  const ready = published.map(readRelease).filter(({ assets }) => assets.length > 0)
  return { latest: ready.find(({ isPrerelease }) => !isPrerelease) ?? ready[0] ?? null, downloads, isKnown: true }
}

/** A phone cannot run the app, and Android also says it is Linux. */
export function detectOs(userAgent: string, touchPoints = 0): Os {
  if (/android|iphone|ipad|ipod|mobile/i.test(userAgent)) return 'mobile'
  // An iPad says it is a Mac, but no Mac has a touch screen
  if (/mac os|macintosh/i.test(userAgent)) return touchPoints > 1 ? 'mobile' : 'mac'
  if (/windows/i.test(userAgent)) return 'windows'
  if (/linux|x11/i.test(userAgent)) return 'linux'
  return 'unknown'
}

/** The package for a computer, or null when it has none and needs the source. */
export function assetFor(release: ReleaseInfo | null, os: Os): ReleaseAsset | null {
  const wanted: Partial<Record<Os, AssetKind[]>> = {
    windows: ['windows-installer', 'windows-portable'],
    linux: ['linux-appimage']
  }
  for (const kind of wanted[os] ?? []) {
    const asset = release?.assets.find((candidate) => candidate.kind === kind)
    if (asset) return asset
  }
  return null
}

export function formatSize(bytes: number, locale: string): string {
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(bytes / 1024 / 1024)} MB`
}
