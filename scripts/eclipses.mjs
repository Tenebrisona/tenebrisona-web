// Draws public/eclipse-*.webp, the background of the inner pages, from the real shader: one light of the app for each. Needs `npm run dev` in another terminal.
import sharp from 'sharp'
import { DEV, openChrome } from './browser.mjs'

const [width, height] = [1600, 900]
const browser = await openChrome()
await Promise.all(['lantern', 'depths', 'astral', 'dusk'].map(async (mood) => {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.goto(`${DEV}/privacy/`)
  await page.evaluate(async ({ mood, width, height }) => {
    const [{ Scene }, { createVoidRenderer }, { createStarsRenderer }, { createNoiseTile }] = await Promise.all(['scene', 'void-renderer', 'stars-renderer', 'noise-tile'].map((name) => import(`/src/abyss/${name}.ts`)))
    const host = document.createElement('div')
    host.style.cssText = 'position:fixed;inset:0;z-index:99;background:#04090a'
    document.body.append(host)
    const layers = [createVoidRenderer(createNoiseTile(), () => 1), createStarsRenderer()]
    const scene = new Scene(host, { isQuick: true })
    scene.resize(width, height)
    scene.setMood(mood)
    for (const { canvas, resize } of layers) {
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
      host.append(canvas)
      resize(width, height)
    }
    // Only the eclipse: the eye belongs to the cover
    scene.subscribe((frame) => layers.forEach((layer) => layer.draw({ ...frame, lid: 0, iris: 0, pupil: 1, gaze: { x: 0, y: 0 } })))
    scene.attach({ isReduced: false, onIntroEnd: () => {} })
  }, { mood, width, height })
  await page.waitForTimeout(7000)
  await sharp(await page.screenshot()).webp({ quality: 66, smartSubsample: true }).toFile(`public/eclipse-${mood}.webp`)
}))
await browser.close()
