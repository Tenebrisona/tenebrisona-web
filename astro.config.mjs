import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'
import { cspHashes } from './scripts/csp-hashes.mjs'
import { rehypeManual } from './scripts/rehype-manual.mjs'

export default defineConfig({
  site: 'https://tenebrisona.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', 'pt-br': 'pt-BR' } }
    }),
    cspHashes()
  ],
  markdown: { syntaxHighlight: false, rehypePlugins: [rehypeHeadingIds, rehypeManual] },
  devToolbar: { enabled: false }
})
