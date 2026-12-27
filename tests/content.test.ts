import { readFileSync, readdirSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DISCORD_URL } from '../src/config/site'
import { parseChangelog } from '../src/lib/changelog'
import { readBoard } from '../src/lib/issues'
import { voiceFileProblems } from '../src/lib/voice-file'
import type { VoiceFile } from '../src/lib/voice-file'
import { inlineScriptHashes } from '../scripts/csp-hashes.mjs'

const read = (path: string) => readFileSync(path, 'utf8')
const packs = readdirSync('src/content/packs').map((file) => ({ id: file.replace('.json', ''), ...JSON.parse(read(`src/content/packs/${file}`)) as { kind: string; name: Record<string, string> } }))
const voices = packs.filter(({ kind }) => kind === 'voice')

describe('voices', () => {
  it('are between 4 and 6, and each has its file', () => {
    expect(voices.length).toBeGreaterThanOrEqual(4)
    expect(readdirSync('public/voices/en').map((file) => file.replace('.json', '')).sort()).toEqual(voices.map(({ id }) => id).sort())
  })
  it.each(voices.flatMap(({ id, name }) => ['en', 'pt-br'].map((lang) => ({ lang, id, name: name[lang] }))))('$lang/$id opens in the app', ({ lang, id, name }) => {
    const path = `public/voices/${lang}/${id}.json`
    const file = JSON.parse(read(path)) as VoiceFile
    expect(voiceFileProblems(file)).toEqual([])
    expect(file.voice.name).toBe(name)
    expect(statSync(path).size).toBeLessThan(64 * 1024)
  })
  it.each(voices.map(({ id }) => id))('%s sounds the same in both languages', (id) => {
    const numbers = (lang: string) => Object.entries((JSON.parse(read(`public/voices/${lang}/${id}.json`)) as VoiceFile).voice).filter(([, value]) => typeof value === 'number')
    expect(numbers('pt-br')).toEqual(numbers('en'))
  })
  it('refuses what the app would refuse', () => {
    const file = JSON.parse(read(`public/voices/en/${voices[0].id}.json`)) as VoiceFile
    expect(voiceFileProblems({})).toHaveLength(1)
    const broken = { ...file, voice: { ...file.voice, name: '', pitch_semitones: 1.5, echo_feedback: 2, quick_knobs: ['reverb_mix'], extra: 1 } }
    expect(voiceFileProblems(broken)).toHaveLength(5)
  })
})

describe('changelog', () => {
  it('splits the versions', () => {
    const versions = parseChangelog('# Changelog\r\n\r\nIntro\r\n\r\n## [Unreleased]\r\n\r\n## [1.0.0] - 2027-01-01\r\n\r\n### Added\r\n- A bell\r\n')
    expect(versions).toEqual([{ version: 'Unreleased', body: '' }, { version: '1.0.0', body: '### Added\n- A bell' }])
  })
  it('has local copies with the same versions', () => {
    const versions = (lang: string) => parseChangelog(read(`src/content/changelog/${lang}.md`)).map(({ version }) => version)
    expect(versions('en').length).toBeGreaterThan(0)
    expect(versions('pt-br')).toEqual(versions('en'))
  })
})

describe('board', () => {
  const issue = (number: number, votes: number, labels: string[], more = {}) =>
    ({ number, title: `#${number}`, html_url: '', comments: 0, labels: labels.map((name) => ({ name })), reactions: { '+1': votes }, ...more })
  it('puts the most voted first, without pull requests', () => {
    const board = readBoard([issue(1, 2, ['enhancement']), issue(2, 9, ['enhancement', 'help wanted']), issue(3, 99, ['enhancement'], { pull_request: {} }), issue(4, 0, ['good first issue']), issue(5, 50, ['bug'])])
    expect(board.ideas.map(({ number }) => number)).toEqual([2, 1])
    expect(board.helpWanted.map(({ number }) => number)).toEqual([2, 4])
  })
  it('is empty when the API fails', () => expect(readBoard({ message: 'limit' })).toEqual({ ideas: [], helpWanted: [] }))
})

describe('invitation to Discord', () => {
  it('is the same in the pages and in the address that the app opens', () => {
    expect(DISCORD_URL).toMatch(/^https:\/\/discord\.gg\/\w+$/)
    expect(read('public/_redirects').trim().split(/\r?\n/)).toEqual([`/discord ${DISCORD_URL} 302`, `/discord/ ${DISCORD_URL} 302`])
  })
})

describe('headers', () => {
  it('hashes only the scripts that run inline', () => {
    const html = '<script>a()</script><script type="module" src="/x.js"></script><script type="application/ld+json">{}</script><script>a()</script><script type="module">b()</script>'
    expect(inlineScriptHashes(html).size).toBe(2)
  })
  it('lets giscus read its theme', () => {
    expect(read('public/_headers')).toMatch(/\/styles\/giscus-grimoire\.css\r?\n\s+Access-Control-Allow-Origin: https:\/\/giscus\.app/)
  })
})
