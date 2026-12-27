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
export const CODE_OF_CONDUCT_URL = `${APP_URL}/blob/main/CODE_OF_CONDUCT.md`
export const FAN_POLICY_URL = 'https://www.chaosium.com/fan-material-policy/'
/**
 * The invitation to the Discord server, which never expires. `tenebrisona.com/discord`, the address that the app opens,
 * leads to it, so `public/_redirects` has the same one. To change it, make another in Discord (Invite People > Edit
 * invite link > Expire after: Never, Max number of uses: No limit) and write it in both files.
 */
export const DISCORD_URL = 'https://discord.gg/qY8R3MMdJt'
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
