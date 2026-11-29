import { useEffect, useRef, useState, type CSSProperties } from 'react'
import FloatingBottle, { BOTTLES, oilSurface, TAG_PIVOT, type BottleParts, type BottleSpec } from './FloatingBottle'

export type BottleAnimationProps = {
  /** Folder (URL) containing the bottle assets. Default: "/images/process" */
  assetBase?: string
  /** Hint shown until the visitor first moves over the bottles. */
  hint?: string
  /** Accessible description of the animation. */
  ariaLabel?: string
  /** Show the hint pill. Default: true */
  showHint?: boolean
  /** Draw the rounded card frame (border, radius, shadow) used in the preview. Default: true */
  framed?: boolean
  /** Extra class names for the outer wrapper. */
  className?: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export default function BottleAnimation({
  assetBase = '/images/process',
  hint = 'Move across the bottles to stir the oil',
  ariaLabel = 'Vijayadurga oil bottles floating in the air, responding to your movement',
  showHint = true,
  framed = true,
  className = '',
}: BottleAnimationProps) {
  const base = assetBase.replace(/\/+$/, '')
  const stageRef = useRef<HTMLDivElement>(null)
  const partsRef = useRef<BottleParts[]>(
    BOTTLES.map(() => ({ body: null, shadow: null, liquid: null, glow: null, meniscus: null, sheen: null, tag: null })),
  )
  const interactedRef = useRef(false)
  const [interacted, setInteracted] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    let width = 0
    let height = 0
    let unit = 0
    const measure = () => {
      const rect = stage.getBoundingClientRect()
      width = rect.width
      height = rect.height
      unit = Math.min(width, height * 1.2)
      stage.style.setProperty('--stage-unit', `${unit}px`)
    }
    measure()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(stage)
    if (reducedMotion) return () => resizeObserver.disconnect()

    const pointer = { x: 0, y: 0, vx: 0, vy: 0, nx: 0, ny: 0, inside: false, time: 0 }
    const onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const now = performance.now()
      if (pointer.inside && pointer.time) {
        const dt = Math.max(8, now - pointer.time) / 1000
        pointer.vx = pointer.vx * 0.55 + ((x - pointer.x) / dt) * 0.45
        pointer.vy = pointer.vy * 0.55 + ((y - pointer.y) / dt) * 0.45
      }
      pointer.x = x
      pointer.y = y
      pointer.time = now
      pointer.inside = true
      if (!interactedRef.current) {
        interactedRef.current = true
        setInteracted(true)
      }
    }
    const onLeave = () => {
      pointer.inside = false
      pointer.time = 0
    }
    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') onLeave()
    }
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    stage.addEventListener('pointercancel', onLeave)
    stage.addEventListener('pointerup', onUp)

    const state = BOTTLES.map(() => ({
      x: 0, y: 0, vx: 0, vy: 0, previousVx: 0, accel: 0,
      tilt: 0, tiltVelocity: 0,
      oil: 0, oilVelocity: 0, amplitude: 0.35, wavePhase: Math.random() * 6,
      tag: 0, tagVelocity: 0,
    }))

    let frameId = 0
    let lastTime = 0
    let clock = 0
    let inView = true

    const step = (now: number) => {
      frameId = requestAnimationFrame(step)
      const dt = lastTime ? Math.min(0.033, (now - lastTime) / 1000) : 1 / 60
      lastTime = now
      clock += dt

      // Velocity fades as soon as the pointer stops producing move events.
      if (!pointer.inside || now - pointer.time > 50) {
        pointer.vx *= 0.86
        pointer.vy *= 0.86
      }
      const targetNx = pointer.inside ? clamp((pointer.x / width) * 2 - 1, -1, 1) : 0
      const targetNy = pointer.inside ? clamp((pointer.y / height) * 2 - 1, -1, 1) : 0
      pointer.nx += (targetNx - pointer.nx) * Math.min(1, dt * 3)
      pointer.ny += (targetNy - pointer.ny) * Math.min(1, dt * 3)

      BOTTLES.forEach((spec, index) => {
        const s = state[index]
        const parts = partsRef.current[index]
        const depth = spec.depth
        const centreX = width / 2 + spec.offsetX * unit
        const centreY = height / 2 + spec.offsetY * unit

        // Air movement: a gentle hover plus gusts that follow the pointer.
        let forceX = 0
        let forceY = 0
        if (pointer.inside) {
          const dx = centreX + s.x - pointer.x
          const dy = centreY + s.y - pointer.y
          const distance = Math.hypot(dx, dy) || 1
          const reach = unit * 0.34
          const falloff = Math.exp(-(distance * distance) / (reach * reach))
          forceX += pointer.vx * falloff * 1.7 * depth
          forceY += pointer.vy * falloff * 0.8 * depth
          const cushion = unit * 0.2
          if (distance < cushion) {
            const push = (1 - distance / cushion) * 700 * depth
            forceX += (dx / distance) * push
            forceY += (dy / distance) * push * 0.45
          }
        }
        const hoverX = Math.sin(clock * 0.5 + spec.phase) * 3 * depth
        const hoverY = Math.sin(clock * 0.85 + spec.phase * 1.7) * 7 * depth
        const targetX = pointer.nx * 12 * depth + hoverX
        const targetY = pointer.ny * 7 * depth + hoverY

        s.vx += ((targetX - s.x) * 22 - s.vx * 6.2 + forceX) * dt
        s.vy += ((targetY - s.y) * 28 - s.vy * 6.2 + forceY) * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        const limit = unit * 0.11
        if (Math.abs(s.x) > limit) { s.x = clamp(s.x, -limit, limit); s.vx *= 0.5 }
        if (Math.abs(s.y) > limit) { s.y = clamp(s.y, -limit, limit); s.vy *= 0.5 }

        // The bottle leans into its motion.
        const tiltTarget = clamp(s.vx * 0.055, -15, 15) + pointer.nx * 2.2
        s.tiltVelocity += ((tiltTarget - s.tilt) * 64 - s.tiltVelocity * 10.5) * dt
        s.tilt += s.tiltVelocity * dt

        const accel = (s.vx - s.previousVx) / dt
        s.previousVx = s.vx
        s.accel += (accel - s.accel) * Math.min(1, dt * 14)

        // The oil lags behind each acceleration and sloshes back as a lightly damped pendulum.
        const oilTarget = clamp(s.accel * 0.014, -26, 26)
        s.oilVelocity += ((oilTarget - s.oil) * 36 - s.oilVelocity * 2.4) * dt
        s.oil += s.oilVelocity * dt
        const surfaceAngle = clamp(s.oil - s.tilt, -34, 34)
        const amplitudeTarget = Math.min(3.4, Math.abs(s.oilVelocity) * 0.016 + Math.abs(s.accel) * 0.0011) + 0.35
        s.amplitude += (amplitudeTarget - s.amplitude) * Math.min(1, dt * 5)
        s.wavePhase += dt * (4.2 + Math.min(8, Math.abs(s.oilVelocity) * 0.03))

        // The hang-tag swings from its twine.
        const tagTarget = clamp(s.accel * 0.024, -32, 32)
        s.tagVelocity += ((tagTarget - s.tag) * 20 - s.tagVelocity * 2) * dt
        s.tag += s.tagVelocity * dt
        const tagAngle = clamp(s.tag - s.tilt, -26, 30)

        if (parts.body) {
          parts.body.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.tilt.toFixed(2)}deg)`
        }
        const surface = oilSurface(surfaceAngle, s.amplitude, s.wavePhase)
        parts.liquid?.setAttribute('d', surface.fill)
        parts.glow?.setAttribute('d', surface.line)
        parts.meniscus?.setAttribute('d', surface.line)
        parts.sheen?.setAttribute('transform', `translate(${(-s.tilt * 0.45).toFixed(2)} 0)`)
        parts.tag?.setAttribute('transform', `rotate(${tagAngle.toFixed(2)} ${TAG_PIVOT.x} ${TAG_PIVOT.y})`)
        if (parts.shadow) {
          const lift = clamp(-s.y / limit, -1, 1)
          parts.shadow.style.transform = `translateX(${(s.x * 0.85).toFixed(2)}px) scale(${(1 - lift * 0.16).toFixed(3)})`
          parts.shadow.style.opacity = (0.78 - lift * 0.22).toFixed(3)
        }
      })
    }

    const start = () => {
      if (frameId || !inView || document.hidden) return
      lastTime = 0
      frameId = requestAnimationFrame(step)
    }
    const stop = () => {
      cancelAnimationFrame(frameId)
      frameId = 0
    }
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) start()
      else stop()
    })
    intersectionObserver.observe(stage)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)
    start()

    return () => {
      stop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
      stage.removeEventListener('pointercancel', onLeave)
      stage.removeEventListener('pointerup', onUp)
    }
  }, [reducedMotion])

  const rootClass = ['bottle-animation', framed ? 'bottle-animation--framed' : '', className].filter(Boolean).join(' ')
  const rootStyle = { '--bottle-animation-ambient': `url("${base}/ambient.jpg")` } as CSSProperties

  return (
    <div className={rootClass} style={rootStyle}>
      <div className="bottle-animation__stage" ref={stageRef} role="img" aria-label={ariaLabel}>
        {BOTTLES.map((spec, index) => (
          <FloatingBottle key={spec.id} spec={spec} parts={partsRef.current[index]} assetBase={base} />
        ))}
        {showHint && !reducedMotion && (
          <div className={`bottle-animation__hint${interacted ? ' bottle-animation__hint--hidden' : ''}`} aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
            </svg>
            {hint}
          </div>
        )}
      </div>
    </div>
  )
}
