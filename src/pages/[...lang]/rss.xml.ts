import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { SITE } from '../../config/site'
import { HTML_LANG, langPaths, localPath, texts } from '../../i18n'
import type { Lang } from '../../i18n'
import { githubSnapshot } from '../../lib/github-build'

export const getStaticPaths = langPaths

/** Only what was really published: a version in development is not news. */
export async function GET({ props }: APIContext) {
  const { lang } = props as { lang: Lang }
  const { rss: t } = texts(lang)
  const { releases } = await githubSnapshot()
  return rss({
    title: t.title,
    description: t.description,
    site: SITE + localPath(lang, '/changelog/'),
    customData: `<language>${HTML_LANG[lang]}</language>`,
    items: releases.filter(({ published_at }) => published_at).map((release) => ({
      title: release.name || release.tag_name,
      link: release.html_url,
      pubDate: new Date(release.published_at!),
      description: release.body ?? ''
    }))
  })
}
