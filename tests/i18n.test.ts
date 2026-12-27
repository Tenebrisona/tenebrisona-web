import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LANGS, langPaths, localPath, withoutLang } from '../src/i18n'
import { en } from '../src/i18n/en'
import { ptBr } from '../src/i18n/pt-br'

/** Every text by its path, as `home.hero.subtitle`. */
function flatten(value: unknown, path = ''): Map<string, string> {
  if (typeof value === 'string') return new Map([[path, value]])
  return new Map(Object.entries(value as object).flatMap(([key, child]) => [...flatten(child, path ? `${path}.${key}` : key)]))
}
const english = flatten(en)
const portuguese = flatten(ptBr)
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(String).sort()

describe('texts', () => {
  it('has the same keys in both languages', () => {
    expect([...portuguese.keys()].sort()).toEqual([...english.keys()].sort())
  })
  it('has no empty text', () => {
    for (const [key, text] of [...english, ...portuguese]) expect(text.trim(), key).not.toBe('')
  })
  it('fills the same values in both languages', () => {
    for (const [key, text] of english) expect(placeholders(portuguese.get(key)!), key).toEqual(placeholders(text))
  })
  // The suggestion is always in Portuguese, and the badge has only names
  it('was really translated', () => {
    const same = [...english].filter(([key, text]) => text.split(' ').length > 3 && portuguese.get(key) === text && !key.startsWith('suggestion.') && key !== 'home.hero.badges.bridge')
    expect(same).toEqual([])
  })
})

describe('routes', () => {
  it('gives every page to both languages', () => {
    expect(langPaths().map(({ props }) => props.lang)).toEqual([...LANGS])
    // Everything but the 404, which speaks both, lives in the folder that makes one page for each language
    expect(readdirSync('src/pages').sort()).toEqual(['404.astro', '[...lang]'])
  })
  it('has the same chapters and voices in both languages', () => {
    const names = (folder: string) => readdirSync(folder).sort()
    expect(names('src/content/docs/pt-br')).toEqual(names('src/content/docs/en'))
    expect(names('src/content/docs/en')).toHaveLength(8)
    expect(names('public/voices/pt-br')).toEqual(names('public/voices/en'))
  })
  it('goes to the same page in the other language and back', () => {
    for (const path of ['/', '/docs/', '/docs/shortcuts/']) {
      for (const lang of LANGS) expect(withoutLang(localPath(lang, path))).toBe(path)
    }
    expect(withoutLang('/pt-br')).toBe('/')
    expect(withoutLang('/packs')).toBe('/packs/')
    expect(localPath('pt-br', '/')).toBe('/pt-br/')
  })
})
