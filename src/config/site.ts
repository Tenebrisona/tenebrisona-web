export const SITE = 'https://tenebrisona.com'
/** What a link to the site shows, with its phrase in each language. */
export const OG_IMAGE = { en: '/og-image.png', 'pt-br': '/og-image-pt-br.png' } as const
export const ORG_URL = 'https://github.com/Tenebrisona'
export const APP_REPO = 'Tenebrisona/tenebrisona-app'
export const WEB_REPO = 'Tenebrisona/tenebrisona-web'
export const PACKS_REPO = 'Tenebrisona/audio-packs'

export const APP_URL = `https://github.com/${APP_REPO}`
export const WEB_URL = `https://github.com/${WEB_REPO}`
export const RELEASES_URL = `${APP_URL}/releases`
export const DISCUSSIONS_URL = `${APP_URL}/discussions`
export const ISSUES_URL = `${APP_URL}/issues`
export const FOUNDRY_MODULE_URL = `${APP_URL}/tree/main/integrations/foundry-tenebrisona`
export const LICENSE_URL = 'https://www.apache.org/licenses/LICENSE-2.0'

/**
 * Comments of the community page, kept in the Discussions of the app. The ids are public.
 * The build asks giscus.app if the giscus app is installed in the repository, and until
 * then the page shows a direct link to the Discussions instead.
 */
export const GISCUS = {
  repo: APP_REPO,
  repoId: 'R_kgDOWjC0Dw',
  category: 'General',
  categoryId: 'DIC_kwDOWjC0D84DOdHK',
  /** One conversation for both languages. */
  term: 'tenebrisona.com community',
  theme: `${SITE}/styles/giscus-grimoire.css`
} as const

/** Opens a new discussion with the form already written. */
export const newDiscussionUrl = (category: 'show-and-tell' | 'ideas' | 'q-a' | 'general', title = '', body = '') => {
  const query = new URLSearchParams({ category, ...(title && { title }), ...(body && { body }) })
  return `${DISCUSSIONS_URL}/new?${query}`
}
