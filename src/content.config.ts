import { readFile } from 'node:fs/promises'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection } from 'astro:content'
import { APP_REPO } from './config/site'
import { parseChangelog } from './lib/changelog'

const bilingual = z.object({ en: z.string().min(1), 'pt-br': z.string().min(1) })

const packs = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/packs' }),
  schema: z.object({
    /** A voice has its file in `public/voices/<language>/<id>.json`. */
    kind: z.enum(['voice', 'audio']),
    order: z.number(),
    author: z.string(),
    license: z.enum(['CC0-1.0', 'CC-BY-4.0']),
    status: z.enum(['ready', 'preparing']).default('ready'),
    url: z.url().optional(),
    name: bilingual,
    summary: bilingual
  })
})

const docs = defineCollection({
  loader: glob({ pattern: '{en,pt-br}/*.mdx', base: './src/content/docs' }),
  schema: z.object({ title: z.string(), description: z.string(), order: z.number(), keywords: z.array(z.string()) })
})

const CHANGELOGS = { en: 'CHANGELOG.md', 'pt-br': 'CHANGELOG.pt-BR.md' }

/** The changelog of the app, read at each build. The copy in this repository is for when GitHub does not answer. */
const changelog = defineCollection({
  loader: {
    name: 'app-changelog',
    load: async ({ store, renderMarkdown, logger }) => {
      store.clear()
      for (const [lang, file] of Object.entries(CHANGELOGS)) {
        let markdown: string
        try {
          const response = await fetch(`https://raw.githubusercontent.com/${APP_REPO}/main/${file}`, { signal: AbortSignal.timeout(10_000) })
          if (!response.ok) throw new Error(String(response.status))
          markdown = await response.text()
        } catch (error) {
          logger.info(`${file}: using the local copy (${String(error)})`)
          markdown = await readFile(`src/content/changelog/${lang}.md`, 'utf8')
        }
        for (const [order, { version, body }] of parseChangelog(markdown).entries()) {
          store.set({ id: `${lang}/${version}`, data: { lang, version, order }, rendered: await renderMarkdown(body) })
        }
      }
    }
  },
  schema: z.object({ lang: z.enum(['en', 'pt-br']), version: z.string(), order: z.number() })
})

export const collections = { packs, docs, changelog }
