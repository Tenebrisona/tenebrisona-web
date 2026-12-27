import { useEffect, useRef } from 'react'

const TRACE = '#e6bd7d'
const REST = '#6b5842'

/** The sound that leaves the table, as a line of light on a brass instrument. */
export default function Scope({ analyser, isRunning }: { analyser: AnalyserNode | null; isRunning: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const context = canvas.getContext('2d')
    if (!context) return
    const samples = new Float32Array(analyser?.fftSize ?? 0)
    let request = 0

    const draw = (isStill: boolean) => {
      const scale = Math.min(devicePixelRatio, 2)
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      context.clearRect(0, 0, width, height)
      context.beginPath()
      if (isStill || !analyser) {
        context.moveTo(0, height / 2)
        context.lineTo(width, height / 2)
      } else {
        analyser.getFloatTimeDomainData(samples)
        for (let i = 0; i < samples.length; i += 2) {
          const x = (i / (samples.length - 1)) * width
          // Quiet sounds still move the line
          const level = Math.sign(samples[i]) * Math.min(1, Math.abs(samples[i]) * 1.6) ** 0.7
          context.lineTo(x, height / 2 - level * height * 0.46)
        }
      }
      context.lineWidth = 1.5 * scale
      context.strokeStyle = isStill ? REST : TRACE
      context.shadowColor = TRACE
      context.shadowBlur = isStill ? 0 : 8 * scale
      context.stroke()
    }

    if (!isRunning || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(true)
      const observer = new ResizeObserver(() => draw(true))
      observer.observe(canvas)
      return () => observer.disconnect()
    }
    const tick = () => {
      draw(false)
      request = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(request)
  }, [analyser, isRunning])

  return <canvas ref={canvasRef} className="scope" aria-hidden="true" />
}
