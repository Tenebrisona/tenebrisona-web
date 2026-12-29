import { afterEach, describe, expect, it, vi } from 'vitest'
import { NO_RELEASE, UNKNOWN_RELEASE, assetFor, assetKind, detectOs, formatSize, summarize } from '../src/lib/release'
import type { GitHubRelease } from '../src/lib/release'

const HASH = 'a'.repeat(64)
const asset = (name: string, downloads = 0, digest: string | null = `sha256:${HASH}`) =>
  ({ name, size: 100 * 1024 * 1024, browser_download_url: `https://github.com/${name}`, download_count: downloads, digest })
const release = (tag: string, date: string, more: Partial<GitHubRelease> = {}): GitHubRelease => ({
  tag_name: tag, name: tag, html_url: `https://github.com/${tag}`, body: '', published_at: date, draft: false, prerelease: false,
  assets: [asset(`Tenebrisona.Setup.${tag.slice(1)}.exe`, 5), asset(`Tenebrisona.${tag.slice(1)}.exe`, 2), asset(`Tenebrisona-${tag.slice(1)}.AppImage`, 1), asset('SHA256SUMS.txt', 50, null)],
  ...more
})

describe('packages', () => {
  it('knows what each file is', () => {
    expect(assetKind('Tenebrisona.Setup.1.0.0.exe')).toBe('windows-installer')
    expect(assetKind('Tenebrisona.1.0.0.exe')).toBe('windows-portable')
    expect(assetKind('Tenebrisona-1.0.0.AppImage')).toBe('linux-appimage')
    for (const name of ['SHA256SUMS.txt', 'latest.yml', 'Tenebrisona.Setup.1.0.0.exe.blockmap']) expect(assetKind(name)).toBeNull()
  })
  it('finds the package of each system', () => {
    const { latest } = summarize([release('v1.0.0', '2027-01-01')])
    expect(assetFor(latest, 'windows')?.kind).toBe('windows-installer')
    expect(assetFor(latest, 'linux')?.kind).toBe('linux-appimage')
    for (const os of ['mac', 'mobile', 'unknown'] as const) expect(assetFor(latest, os)).toBeNull()
    expect(latest?.assets[0].sha256).toBe(HASH)
    expect(latest?.sumsUrl).toContain('SHA256SUMS')
  })
  it('takes the portable version when there is no installer', () => {
    const { latest } = summarize([release('v1.0.0', '2027-01-01', { assets: [asset('Tenebrisona.1.0.0.exe')] })])
    expect(assetFor(latest, 'windows')?.kind).toBe('windows-portable')
  })
})

describe('releases', () => {
  it('has a fallback for no release and for an error of the API', () => {
    expect(summarize([])).toEqual(NO_RELEASE)
    // A refusal is not an empty list: the page must not say that nothing was published
    for (const answer of [null, undefined, { message: 'API rate limit exceeded' }, 'x']) expect(summarize(answer)).toEqual(UNKNOWN_RELEASE)
    expect(assetFor(null, 'windows')).toBeNull()
  })
  it('prefers the newest stable version, and leaves drafts out', () => {
    const { latest, downloads } = summarize([
      release('v1.1.0', '2027-02-01'), release('v1.0.0', '2027-01-01'),
      release('v2.0.0-beta.1', '2027-03-01', { prerelease: true }), release('v3.0.0', '2027-04-01', { draft: true })
    ])
    expect(latest?.version).toBe('1.1.0')
    // Installers only, and never the file of hashes
    expect(downloads).toBe(24)
  })
  it('does not count the updates of the app as downloads', () => {
    const count = (...files: [string, number][]) => summarize([release('v1.0.0', '2027-01-01', { assets: files.map(([name, downloads]) => asset(name, downloads)) })]).downloads
    const [setup, portable, linux] = ['Tenebrisona.Setup.1.0.0.exe', 'Tenebrisona.1.0.0.exe', 'Tenebrisona-1.0.0.AppImage']
    // Each system takes away its own updates, and the portable copy has none
    expect(count([setup, 10], ['latest.yml', 4], [portable, 3], [linux, 5], ['latest-linux.yml', 1])).toBe(6 + 3 + 4)
    // An update that failed halfway never becomes a negative number
    expect(count([setup, 1], ['latest.yml', 9], [portable, 2])).toBe(2)
  })
  it('offers a preview while there is nothing else', () => {
    const { latest } = summarize([release('v0.1.0-beta.1', '2027-01-01', { prerelease: true }), release('v0.2.0', '2027-01-02', { assets: [] })])
    expect(latest).toMatchObject({ version: '0.1.0-beta.1', isPrerelease: true })
  })
})

describe('system', () => {
  it.each([
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 0, 'windows'],
    ['Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/140.0', 0, 'linux'],
    ['Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile Safari/537.36', 5, 'mobile'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5, 'mobile'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0, 'mac'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5, 'mobile'],
    ['', 0, 'unknown']
  ] as const)('%s', (agent, touches, os) => expect(detectOs(agent, touches)).toBe(os))
  it('writes the size in the language', () => {
    expect(formatSize(1234 * 1024 * 1024, 'pt-BR')).toBe('1.234 MB')
  })
})

describe('build without GitHub', () => {
  afterEach(() => vi.unstubAllGlobals())
  it.each([
    ['offline', () => Promise.reject(new Error('offline'))],
    ['rate limited', () => Promise.resolve(new Response('{"message":"limit"}', { status: 403 }))],
    ['a broken answer', () => Promise.resolve(new Response('<html>'))]
  ])('works when it is %s', async (_, answer) => {
    vi.stubGlobal('fetch', vi.fn(answer))
    vi.resetModules()
    const { githubSnapshot } = await import('../src/lib/github-build')
    await expect(githubSnapshot()).resolves.toEqual({ release: UNKNOWN_RELEASE, releases: [], board: { ideas: [], helpWanted: [] }, stars: null, hasGiscus: false })
  })
})
