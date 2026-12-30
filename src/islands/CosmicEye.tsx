import { useEffect, useRef } from 'react'
import { warmUpGpu } from '../abyss/gpu'
import { SITE_OPENING } from '../abyss/intro-timeline'

/** What warms the light of the eclipse, and what the eye looks at. */
const WATCHED = '[data-eye-attention]'

/** Kept while the tab lives: the whole opening is for the first visit, and the next ones go straight to the eclipse. */
const SEEN = 'opening-seen'
/** On a slow computer the frames fall behind the clock, and nobody should wait for them. */
const PATIENCE_MS = 5500
/** What hurries the opening: whoever acts already wants the page. The page itself listens until the eye comes. */
const HURRY = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const

const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN) !== null
  } catch {
    return true
  }
}
const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN, '1')
  } catch {
    // Without storage, every visit has the short opening
  }
}

/**
 * Without an opening the still picture is already there, so the eye wakes when the page has nothing else to do.
 * A phone has a slower processor and no cursor to follow, so it waits longer.
 */
const calm = async () => {
  if (document.readyState !== 'complete') await new Promise((resolve) => addEventListener('load', resolve, { once: true }))
  await new Promise((resolve) => setTimeout(resolve, matchMedia('(pointer: coarse)').matches ? 3000 : 600))
}

/**
 * The eye of the app, over its own still picture. The picture stays when there is no WebGL,
 * when the video card is a simulated one, and for who asked for less motion.
 */
export default function CosmicEye() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current!
    const hero = host.closest('section')!
    const stillness = matchMedia('(prefers-reduced-motion: reduce)')
    let undo = () => {}
    let isGone = false
    const root = document.documentElement
    /** Shows the page as it is. `how` says if there was an opening, so that the still picture does not open its own eyelid. */
    const reveal = (how?: 'opened') => {
      if (how) root.classList.add('is-opened')
      root.classList.remove('is-opening')
    }

    const start = async () => {
      if (!root.classList.contains('is-opening')) await calm()
      if (isGone) return
      const noise = await warmUpGpu()
      if (isGone) return
      if (!noise) {
        reveal()
        return
      }
      const [{ Scene }, { createVoidRenderer }, { createStarsRenderer }, { createDrawQuality }] = await Promise.all([
        import('../abyss/scene'),
        import('../abyss/void-renderer'),
        import('../abyss/stars-renderer'),
        import('../abyss/draw-quality')
      ])
      if (isGone) return
      let sky: ReturnType<typeof createVoidRenderer>
      try {
        sky = createVoidRenderer(noise, createDrawQuality())
      } catch {
        reveal()
        return
      }
      // Each canvas in its own turn, so that a tap in between is answered
      await new Promise((resolve) => setTimeout(resolve))
      if (isGone) {
        sky.destroy()
        return
      }
      const stars = createStarsRenderer()
      const layers = [sky, stars]
      // The page may have given up waiting meanwhile, and then only the eclipse forms
      const isOpening = root.classList.contains('is-opening')
      const scene = new Scene(hero, isOpening && !wasSeen() && !root.classList.contains('is-hurried') ? SITE_OPENING : { isQuick: true })
      host.append(...layers.map(({ canvas }) => canvas))
      const hurry = () => scene.skipIntro()
      if (isOpening) {
        root.classList.add('is-opened')
        host.classList.add('is-awake')
        markSeen()
        for (const type of HURRY) addEventListener(type, hurry, { passive: true })
        setTimeout(hurry, PATIENCE_MS)
        scene.subscribe(({ intro }) => {
          hero.style.setProperty('--title-in', intro.title.toFixed(3))
          hero.style.setProperty('--text-in', intro.dock.toFixed(3))
        })
      }

      const resize = () => {
        const { clientWidth, clientHeight } = host
        scene.resize(clientWidth, clientHeight)
        for (const layer of layers) layer.resize(clientWidth, clientHeight)
      }
      resize()
      const resizing = new ResizeObserver(resize)
      resizing.observe(host)
      const unsubscribe = layers.map((layer) => scene.subscribe((frame) => layer.draw(frame)))
      const detach = scene.attach({ isReduced: false, onIntroEnd: () => {
        host.classList.add('is-awake')
        reveal('opened')
        for (const type of HURRY) removeEventListener(type, hurry)
      } })
      const seeing = new IntersectionObserver(([entry]) => scene.setCovered(!entry.isIntersecting))
      seeing.observe(host)

      const attend = (e: Event) => {
        const target = (e.target as Element).closest(WATCHED)
        if (!target) return
        const { left, top, width, height } = target.getBoundingClientRect()
        scene.setMood('lantern')
        scene.lookAt({ x: left + width / 2, y: top + height / 2 })
      }
      const forget = () => {
        scene.setMood('calm')
        scene.lookAt(null)
      }
      hero.addEventListener('pointerover', attend)
      hero.addEventListener('focusin', attend)
      hero.addEventListener('pointerout', forget)
      hero.addEventListener('focusout', forget)
      const handleLoss = (e: Event) => {
        e.preventDefault()
        host.classList.remove('is-awake')
        reveal()
      }
      sky.canvas.addEventListener('webglcontextlost', handleLoss)

      undo = () => {
        host.classList.remove('is-awake')
        for (const type of HURRY) removeEventListener(type, hurry)
        seeing.disconnect()
        resizing.disconnect()
        detach()
        for (const stop of unsubscribe) stop()
        hero.removeEventListener('pointerover', attend)
        hero.removeEventListener('focusin', attend)
        hero.removeEventListener('pointerout', forget)
        hero.removeEventListener('focusout', forget)
        sky.canvas.removeEventListener('webglcontextlost', handleLoss)
        for (const { canvas } of layers) canvas.remove()
        sky.destroy()
      }
    }

    const sync = () => {
      undo()
      undo = () => {}
      if (stillness.matches) reveal()
      else void start()
    }
    sync()
    stillness.addEventListener('change', sync)
    return () => {
      isGone = true
      stillness.removeEventListener('change', sync)
      undo()
    }
  }, [])

  return <div ref={hostRef} className="cosmic-eye" aria-hidden="true" />
}
