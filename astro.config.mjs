import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'
import { cspHashes } from './scripts/csp-hashes.mjs'

/** A long line of code scrolls, so the keyboard must reach it. */
const focusableCode = () => (tree) => {
  const visit = (node) => {
    if (node.tagName === 'pre') node.properties.tabIndex = 0
    node.children?.forEach(visit)
  }
  visit(tree)
}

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
  markdown: { syntaxHighlight: false, rehypePlugins: [focusableCode] },
  devToolbar: { enabled: false }
})
