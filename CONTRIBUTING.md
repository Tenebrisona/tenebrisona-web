# Contributing

Thank you for helping. Portuguese and English are both welcome in issues and pull requests.

## Send a voice or a pack

The easy way is the [form in the Discussions](https://tenebrisona.com/packs/#submit), with no Git.

By pull request, a **voice** is three files:

1. `public/voices/en/<id>.json`, exported by the app in **Liber Azathoth > Voice Creator > Export**.
2. `public/voices/pt-br/<id>.json`, with the same numbers and the texts in Portuguese.
3. `src/content/packs/<id>.json`:

```json
{
  "kind": "voice",
  "order": 6,
  "author": "Your name",
  "license": "CC0-1.0",
  "name": { "en": "…", "pt-br": "…" },
  "summary": { "en": "…", "pt-br": "…" }
}
```

A **sound pack** stays in a repository of yours. Here it is only the third file, with `"kind": "audio"` and `"url"`. The license is `CC0-1.0` or `CC-BY-4.0`, and your repository says where each sound came from. Recordings from films, games and commercial records cannot come in.

`npm test` refuses a voice that the app would refuse.

## Improve the manual

The chapters are in `src/content/docs/en` and `src/content/docs/pt-br`. A chapter exists in both languages or in neither.

## Change the site

```text
npm ci
npm run dev
```

- **Look.** It follows the `DESIGN.md` of the [app](https://github.com/Tenebrisona/tenebrisona-app/blob/main/DESIGN.md): brass, bone and ink. No neon, no glass, no emoji as icons.
- **Texts** are in `src/i18n`, with the same keys in both languages.
- **Sound.** One `AudioContext`, and every gain moves by a ramp.
- **Access.** Color never tells a state alone. Everything works with the keyboard, at 44 px, and with reduced motion.

Before the pull request, run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Commits follow [Conventional Commits](https://www.conventionalcommits.org).
