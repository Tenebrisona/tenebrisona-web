import { getCollection } from 'astro:content'
import type { Lang } from '../i18n'

/** The chapters of the manual in a language, in reading order. */
export async function chapters(lang: Lang) {
  const entries = await getCollection('docs', ({ id }) => id.startsWith(`${lang}/`))
  return entries
    .map((entry) => ({ slug: entry.id.slice(lang.length + 1), title: entry.data.title, description: entry.data.description, keywords: entry.data.keywords, entry }))
    .sort((a, b) => a.entry.data.order - b.entry.data.order)
}
