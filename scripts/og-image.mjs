// Draws the picture of each language, 1200 x 630, from the real shader and fonts. Needs `npm run dev` in another terminal.
import sharp from 'sharp'
import { DEV, openChrome } from './browser.mjs'

const PICTURES = [
  { path: '/', file: 'og-image', phrase: 'Free, open-source horror soundboard for Call of Cthulhu' },
  { path: '/pt-br/', file: 'og-image-pt-br', phrase: 'O soundboard de horror livre e gratuito para Call of Cthulhu' }
]
const browser = await openChrome()
for (const { path, file, phrase } of PICTURES) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(DEV + path)
  await page.waitForSelector('.cosmic-eye.is-awake', { timeout: 60_000 })
  await page.addStyleTag({ content: `
    .hero-actions, .hero-badges, .kicker, .site-header, .suggestion { display: none !important }
    .hero { height: 630px !important; min-height: 0 !important; margin: 0 !important }
    .hero::after { content: ''; position: absolute; inset: 18px; border: 1px solid #806a52; box-shadow: 0 0 0 4px #04090a80, inset 0 0 0 4px #04090a80, inset 0 0 0 5px #6b584280; border-radius: 6px }
    .hero-text { padding-bottom: 52px !important }
    .hero h1 { font-size: 158px !important }
    .hero-subtitle { font-size: 0 !important; margin: 14px 0 0 !important; max-width: none !important }
    .hero-subtitle::after { content: '${phrase}'; font-size: 35px }` })
  await page.waitForTimeout(5000)
  await sharp(await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } })).png({ palette: true, quality: 92, colours: 256, dither: 1 }).toFile(`public/${file}.png`)
  await page.close()
}
await browser.close()
