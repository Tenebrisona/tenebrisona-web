import { useEffect, useRef } from 'react'
import { warmUpGpu } from '../abyss/gpu'

/** What warms the light of the eclipse, and what the eye looks at. */
const WATCHED = '[data-eye-attention]'

/**
 * The still picture is already there, so the eye wakes when the page has nothing else to do.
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

    const start = async () => {
      await calm()
      if (isGone) return
      const noise = await warmUpGpu()
      if (!noise || isGone) return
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
      const scene = new Scene(hero, { isQuick: true })
      host.append(...layers.map(({ canvas }) => canvas))

      const resize = () => {
        const { clientWidth, clientHeight } = host
        scene.resize(clientWidth, clientHeight)
        for (const layer of layers) layer.resize(clientWidth, clientHeight)
      }
      resize()
      const resizing = new ResizeObserver(resize)
      resizing.observe(host)
      const unsubscribe = layers.map((layer) => scene.subscribe((frame) => layer.draw(frame)))
      const detach = scene.attach({ isReduced: false, onIntroEnd: () => host.classList.add('is-awake') })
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
      }
      sky.canvas.addEventListener('webglcontextlost', handleLoss)

      undo = () => {
        host.classList.remove('is-awake')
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
      if (!stillness.matches) void start()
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
