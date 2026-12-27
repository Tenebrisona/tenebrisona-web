// Draws public/eye-wide.webp and public/eye-tall.webp from the real shader. Needs `npm run dev` in another terminal.
import sharp from 'sharp'
import { DEV, openChrome } from './browser.mjs'

const STILLS = [
  { name: 'wide', width: 1920, height: 1080, scale: 1, quality: 70 },
  { name: 'tall', width: 430, height: 932, scale: 2, quality: 72 }
]
const browser = await openChrome()
for (const { name, width, height, scale, quality } of STILLS) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale })
  await page.goto(DEV)
  await page.waitForSelector('.cosmic-eye.is-awake', { timeout: 60_000 })
  await page.addStyleTag({ content: `
    .hero-text, .site-header, .film, .suggestion, .after-hero { display: none !important }
    .hero { height: ${height}px !important; min-height: 0 !important; margin: 0 !important }` })
  await page.waitForTimeout(5000)
  const picture = await page.screenshot({ clip: { x: 0, y: 0, width, height } })
  await sharp(picture).webp({ quality, smartSubsample: true }).toFile(`public/eye-${name}.webp`)
  await page.close()
}
await browser.close()
