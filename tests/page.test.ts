import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { inlineScriptHashes } from '../scripts/csp-hashes.mjs'
import { rehypeManual } from '../scripts/rehype-manual.mjs'
import { OG_IMAGE, RELEASES_URL } from '../src/config/site'
import { LANGS, texts } from '../src/i18n'
import PackageTable from '../src/islands/PackageTable'
import { matches } from '../src/lib/filter'
import { prefersPortuguese } from '../src/lib/lost'
import { NO_RELEASE, UNKNOWN_RELEASE } from '../src/lib/release'
import type { ReleaseSummary } from '../src/lib/release'

const HASH = 'b'.repeat(64)
const FROM_SOURCE = 'git clone x\ncd x\nnpm ci\nnpm run dev'
const table = (lang: (typeof LANGS)[number], initial: ReleaseSummary) => {
  const { downloadPage, copy } = texts(lang)
  return renderToStaticMarkup(createElement(PackageTable, { texts: downloadPage, copy, initial, locale: lang, releasesUrl: RELEASES_URL, fromSource: FROM_SOURCE }))
}

describe('packages', () => {
  it.each(LANGS)('shows what can be done before the first release (%s)', (lang) => {
    const html = table(lang, NO_RELEASE)
    expect(html).not.toContain('<table')
    expect(html).toContain(FROM_SOURCE)
    expect(html).toContain(`href="${RELEASES_URL}"`)
    for (const { name } of Object.values(texts(lang).downloadPage.kinds)) expect(html).toContain(name)
    expect(html.match(/\(\.exe\)/g)).toHaveLength(2)
    expect(html).toContain('(.AppImage)')
  })
  it.each(LANGS)('does not say that nothing was published when GitHub is silent (%s)', (lang) => {
    const html = table(lang, UNKNOWN_RELEASE)
    expect(html).not.toContain(texts(lang).downloadPage.emptyTitle)
    expect(html).toContain(`href="${RELEASES_URL}"`)
  })
  it.each(LANGS)('lists only the files that exist, each hash with its button (%s)', (lang) => {
    const latest = {
      version: '9.9.9', isPrerelease: false, url: 'https://example.com', publishedAt: '2027-01-01', sumsUrl: null,
      assets: [{ kind: 'windows-installer', name: 'x.exe', size: 1024 * 1024, url: 'https://example.com/x.exe', sha256: HASH }]
    } as unknown as NonNullable<ReleaseSummary['latest']>
    const html = table(lang, { ...NO_RELEASE, latest })
    expect(html).toContain('<table')
    expect(html.split(HASH)).toHaveLength(2)
    expect(html.match(/class="key copy"/g)).toHaveLength(1)
    expect(html).toContain('href="https://example.com/x.exe"')
    expect(html).not.toContain(texts(lang).downloadPage.kinds['linux-appimage'].name)
  })
})

describe('content security policy', () => {
  const hash = (code: string) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`
  it('allows each inline script once, exactly as it is written', () => {
    const html = `<script>a()</script><script type="module">b('ç')</script><script>a()</script>`
    expect([...inlineScriptHashes(html)]).toEqual([hash('a()'), hash(`b('ç')`)])
  })
  it('skips files and data, which need no hash', () => {
    expect(inlineScriptHashes('<script src="/x.js"></script><script type="application/ld+json">{"a":1}</script><script></script>').size).toBe(0)
  })
  it('has a place for the hashes and no open door', () => {
    const headers = readFileSync('public/_headers', 'utf8')
    expect(headers).toContain('__INLINE_SCRIPT_HASHES__')
    expect(headers.match(/script-src[^;]*/)![0]).not.toMatch(/unsafe-inline|unsafe-eval(?!')|\*(?!\.)/)
  })
})

describe('questions', () => {
  it('has the same five in both languages', () => {
    for (const lang of LANGS) {
      const { items } = texts(lang).home.faq
      expect(items).toHaveLength(5)
      for (const { question, answer } of items) {
        expect(question).toMatch(/\?$/)
        expect(answer.length).toBeGreaterThan(80)
      }
    }
  })
})

describe('manual', () => {
  const chapter = () => ({
    type: 'root',
    children: [
      { type: 'element', tagName: 'h2', properties: { id: 'install' }, children: [{ type: 'text', value: 'Install' }] },
      { type: 'element', tagName: 'pre', properties: {} as Record<string, unknown>, children: [] }
    ]
  })
  it.each([['en', 'Copy'], ['pt-br', 'Copiar']])('has a link in each section and a button in each code (%s)', (lang, label) => {
    const tree = chapter()
    rehypeManual()(tree, { path: `C:\\site\\src\\content\\docs\\${lang}\\x.mdx` })
    expect(JSON.stringify(tree.children[0])).toContain('"href":"#install"')
    expect(tree.children[1]).toMatchObject({ tagName: 'div', children: [{ tagName: 'button', children: [{ children: [{ value: label }] }] }, { tagName: 'pre', properties: { tabIndex: 0 } }] })
  })
  it('finds words without case, accents or order', () => {
    expect(matches('Antes da Sessão com o Discord', 'discord sessao')).toBe(true)
    expect(matches('Foundry VTT', 'discord')).toBe(false)
    expect(matches('Foundry VTT', '  ')).toBe(true)
  })
})

describe('lost page', () => {
  it('speaks Portuguese first when the address or the last choice does', () => {
    expect(prefersPortuguese('/pt-br/nada/', null)).toBe(true)
    expect(prefersPortuguese('/pt-br', 'en')).toBe(true)
    expect(prefersPortuguese('/nada', 'pt-br')).toBe(true)
    expect(prefersPortuguese('/nada', null)).toBe(false)
    expect(prefersPortuguese('/pt-brasil', null)).toBe(false)
  })
})

describe('picture of a shared link', () => {
  it('exists in each language', () => {
    for (const lang of LANGS) expect(existsSync(`public${OG_IMAGE[lang]}`), lang).toBe(true)
  })
})

describe('scroll animations', () => {
  it('keeps the timeline out of reach of the minifier, which would break it in the published page', () => {
    for (const file of readdirSync('src/styles').filter((name) => name.endsWith('.css'))) {
      const rules = readFileSync(`src/styles/${file}`, 'utf8').replace(/@supports[^{]*/g, '')
      expect(rules, file).not.toMatch(/animation-timeline:[^;]*(?:scroll|view)\(/)
    }
  })
})
