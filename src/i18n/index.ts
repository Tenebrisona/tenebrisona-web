import { en } from './en'
import type { Dictionary } from './en'
import { ptBr } from './pt-br'

export const LANGS = ['en', 'pt-br'] as const
export type Lang = (typeof LANGS)[number]

export const HTML_LANG: Record<Lang, string> = { en: 'en', 'pt-br': 'pt-BR' }

const dictionaries: Record<Lang, Dictionary> = { en, 'pt-br': ptBr }
export const texts = (lang: Lang): Dictionary => dictionaries[lang]

/** The address of a page in a language. `path` starts with a slash, as in `/docs/`. */
export const localPath = (lang: Lang, path = '/'): string => (lang === 'en' ? path : `/${lang}${path}`)

/** The same page without its language, to find it in the other one. */
export const withoutLang = (pathname: string): string => {
  const path = pathname.replace(/^\/pt-br(?=\/|$)/, '').replace(/index\.html$/, '') || '/'
  return path.endsWith('/') ? path : `${path}/`
}

/** English lives at the root, so its parameter is empty. For the `[...lang]` routes. */
export const langPaths = () => LANGS.map((lang) => ({ params: { lang: lang === 'en' ? undefined : lang }, props: { lang } }))

/** Fills `{name}` in a text. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole))
