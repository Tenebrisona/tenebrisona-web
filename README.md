<p align="center"><img src="public/og-image.png" alt="Tenebrisona: free, open-source horror soundboard for Call of Cthulhu" width="800"></p>

The site of [Tenebrisona](https://github.com/Tenebrisona/tenebrisona-app), a soundboard for *Call of Cthulhu* Keepers: **[tenebrisona.com](https://tenebrisona.com)**, in English and in Portuguese.

*O site do Tenebrisona, em inglês e em português. Pode escrever em português nas issues e nos pull requests.*

## Run it

It needs Node.js 24.

```text
npm ci
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Makes the site in `dist` |
| `npm run typecheck`, `npm run lint`, `npm test` | The checks of the CI |
| `npm run stills`, `npm run og` | Redraw the still pictures of the eye and the sharing image, with `npm run dev` open |

## How it is made

Astro makes static pages, and React wakes up only where there is something to touch.

| Folder | What is there |
|---|---|
| `src/pages/[...lang]` | One file for each page. Each becomes `/page/` and `/pt-br/page/` |
| `src/i18n` | Every text, in both languages |
| `src/content` | The manual, the packs and a copy of the changelog |
| `src/abyss` | The Cosmic Eye, from the app, in WebGL |
| `src/audio` | The small table of the home page, with the recorded effects of the app and a synthesized waltz. `recordings/CREDITS.md` has the source of each file |
| `src/islands` | What is interactive |

The build reads the releases, the issues and the changelog of the app from GitHub. When GitHub does not answer, the pages say the truth: nothing published, and a link.

## Publish

`.github/workflows/deploy.yml` publishes `main` to Cloudflare Pages. It needs two repository secrets:

- `CLOUDFLARE_API_TOKEN`: a token with the permission **Account > Cloudflare Pages > Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: the id of the account.

After the first deploy, add `tenebrisona.com` in the project, in **Custom domains**.

The same workflow looks for a new release of the app every 15 minutes, and publishes again when it finds one. It needs no token. GitHub can delay it, and turns it off after 60 days without activity in the repository: the **Actions** tab turns it on again. The download button does not wait for it, because it asks GitHub in the browser.

**Discord.** The invitation is in `src/config/site.ts` and in `public/_redirects`, and never expires. `tenebrisona.com/discord` leads to it, and it is the address that the app opens. Once a week, `.github/workflows/invite.yml` checks that it still works, and fails if somebody deleted it.

**Comments.** Install the [giscus app](https://github.com/apps/giscus) in `tenebrisona-app` and run the deploy again. The ids are already in `src/config/site.ts`, and the build notices the installation.

## License

The code is under [Apache-2.0](LICENSE). The voices are CC0. Icons from [Game-icons.net](https://game-icons.net) (CC BY 3.0) and [Phosphor](https://phosphoricons.com) (MIT). IM Fell English and Source Sans 3 are under the OFL. Aon Cari Celtic is by Cari Buziak. The scenes of the home page use CC0 objects from [Poly Haven](https://polyhaven.com), and the Foundry VTT logo belongs to Foundry Gaming, LLC: both are in [`src/assets/CREDITS.md`](src/assets/CREDITS.md).

This website uses trademarks and/or copyrights owned by Chaosium Inc/Moon Design Publications LLC, which are used under Chaosium Inc's [Fan Material Policy](https://www.chaosium.com/fan-material-policy/). We are expressly prohibited from charging you to use or access this content. This website is not published, endorsed, or specifically approved by Chaosium Inc. For more information about Chaosium Inc's products, please visit [www.chaosium.com](https://www.chaosium.com).
