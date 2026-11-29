import { useId, type CSSProperties } from 'react'
import './BottleAnimation.css'

type OilTone = { bright: string; mid: string; deep: string; rim: string; meniscus: string }

export type BottleSpec = {
  id: string
  labelX: number
  labelY: number
  labelWidth: number
  labelHeight: number
  /** Corner radii: top-left, top-right, bottom-right, bottom-left. */
  labelRadii: [number, number, number, number]
  tone: OilTone
  /** Position relative to the stage centre, in stage units. */
  offsetX: number
  offsetY: number
  /** Rendered width, in stage units. */
  size: number
  /** Larger values react more strongly, like bottles closer to the viewer. */
  depth: number
  layer: number
  phase: number
}

export type BottleParts = {
  body: HTMLDivElement | null
  shadow: HTMLDivElement | null
  liquid: SVGPathElement | null
  glow: SVGPathElement | null
  meniscus: SVGPathElement | null
  sheen: SVGGElement | null
  tag: SVGGElement | null
}

// Labels, cap, neck, twine and tag are cut from the original product photography.
export const BOTTLES: BottleSpec[] = [
  {
    id: 'black-sesame',
    labelX: 36,
    labelY: 160,
    labelWidth: 108,
    labelHeight: 248,
    labelRadii: [34, 12, 15, 23],
    tone: { bright: '#d0883a', mid: '#4b2508', deep: '#100701', rim: '#b8702a', meniscus: '#f3c27a' },
    offsetX: -0.355,
    offsetY: -0.05,
    size: 0.19,
    depth: 0.7,
    layer: 1,
    phase: 0.4,
  },
  {
    id: 'white-sesame',
    labelX: 36.5,
    labelY: 161,
    labelWidth: 107,
    labelHeight: 251,
    labelRadii: [34, 12, 20, 23],
    tone: { bright: '#fff0a2', mid: '#e6bd45', deep: '#7d520a', rim: '#ffe07c', meniscus: '#fff8d8' },
    offsetX: -0.185,
    offsetY: 0,
    size: 0.215,
    depth: 0.88,
    layer: 2,
    phase: 2.1,
  },
  {
    id: 'groundnut',
    labelX: 30,
    labelY: 160,
    labelWidth: 120,
    labelHeight: 253,
    labelRadii: [34, 12, 15, 23],
    tone: { bright: '#ffe27a', mid: '#e7a62a', deep: '#743e03', rim: '#ffd35a', meniscus: '#fff6cf' },
    offsetX: 0,
    offsetY: 0.04,
    size: 0.25,
    depth: 1.08,
    layer: 3,
    phase: 4.2,
  },
  {
    id: 'mustard',
    labelX: 31.5,
    labelY: 160,
    labelWidth: 118,
    labelHeight: 252,
    labelRadii: [34, 12, 15, 25],
    tone: { bright: '#ffe680', mid: '#eeae1e', deep: '#784403', rim: '#ffd04a', meniscus: '#fff6cc' },
    offsetX: 0.185,
    offsetY: 0,
    size: 0.215,
    depth: 0.88,
    layer: 2,
    phase: 1.3,
  },
  {
    id: 'castor',
    labelX: 36,
    labelY: 160,
    labelWidth: 108,
    labelHeight: 249,
    labelRadii: [34, 12, 15, 25],
    tone: { bright: '#ffd36a', mid: '#d38818', deep: '#653002', rim: '#ffc24a', meniscus: '#fff1c4' },
    offsetX: 0.355,
    offsetY: -0.05,
    size: 0.19,
    depth: 0.7,
    layer: 1,
    phase: 3.3,
  },
]

// Bottle geometry in SVG units (viewBox 0 0 180 450), matched to the photographed neck.
const PIVOT_X = 90
const OIL_LEVEL = 134
export const TAG_PIVOT = { x: 122.5, y: 90 }
const INTERIOR =
  'M55.5 92L55.5 101C55.5 122 18.5 124 18.5 153L18.5 429Q18.5 440.5 30 440.5L150 440.5Q161.5 440.5 161.5 429L161.5 153C161.5 124 124.5 122 124.5 101L124.5 92Z'
const OUTLINE =
  'M53 92L53 100C53 120 16 122 16 152L16 430Q16 443 29 443L151 443Q164 443 164 430L164 152C164 122 127 120 127 100L127 92Z'
const OUTLINE_STROKE =
  'M53 94L53 100C53 120 16 122 16 152L16 430Q16 443 29 443L151 443Q164 443 164 430L164 152C164 122 127 120 127 100L127 94'


function roundedRectPath(x: number, y: number, w: number, h: number, [tl, tr, br, bl]: [number, number, number, number]) {
  return `M${x + tl} ${y}H${x + w - tr}A${tr} ${tr} 0 0 1 ${x + w} ${y + tr}V${y + h - br}A${br} ${br} 0 0 1 ${x + w - br} ${y + h}H${x + bl}A${bl} ${bl} 0 0 1 ${x} ${y + h - bl}V${y + tl}A${tl} ${tl} 0 0 1 ${x + tl} ${y}Z`
}

/** Builds the oil surface, rotated around the bottle axis, with a small travelling wave. */
export function oilSurface(angle: number, amplitude: number, phase: number) {
  const radians = (angle * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  let line = ''
  for (let x = -60; x <= 240; x += 12) {
    const local = x - PIVOT_X
    const wave = amplitude * (Math.sin(x * 0.075 + phase) * 0.75 + Math.sin(x * 0.16 - phase * 1.6) * 0.25)
    const px = PIVOT_X + local * cos - wave * sin
    const py = OIL_LEVEL + local * sin + wave * cos
    line += `${line ? 'L' : 'M'}${px.toFixed(2)} ${py.toFixed(2)}`
  }
  return { line, fill: `${line}L260 560L-80 560Z` }
}

export default function FloatingBottle({ spec, parts, assetBase }: { spec: BottleSpec; parts: BottleParts; assetBase: string }) {
  const uid = `b${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const { tone } = spec
  const initial = oilSurface(0, 0.35, spec.phase)
  const shadowRadii = spec.labelRadii.map((radius) => radius + 1) as [number, number, number, number]
  const style = {
    '--ox': spec.offsetX,
    '--oy': spec.offsetY,
    '--size': spec.size,
    zIndex: spec.layer + 1,
  } as CSSProperties

  return (
    <>
      <div className="bottle-animation__shadow" style={style} ref={(element) => { parts.shadow = element }} />
      <div className={`bottle-animation__bottle${spec.layer === 1 ? ' bottle-animation__bottle--distant' : ''}`} style={style}>
        <div className="bottle-animation__body" ref={(element) => { parts.body = element }}>
          <svg viewBox="0 0 180 450" aria-hidden="true" focusable="false">
            <defs>
              <clipPath id={`${uid}-glass`}><path d={INTERIOR} /></clipPath>
              <clipPath id={`${uid}-outline`}><path d={OUTLINE} /></clipPath>
              <clipPath id={`${uid}-liquid`}>
                <path d={initial.fill} ref={(element) => { parts.liquid = element }} />
              </clipPath>
              <linearGradient id={`${uid}-oil`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={tone.deep} />
                <stop offset=".07" stopColor={tone.rim} />
                <stop offset=".18" stopColor={tone.mid} />
                <stop offset=".34" stopColor={tone.bright} />
                <stop offset=".54" stopColor={tone.mid} />
                <stop offset=".84" stopColor={tone.mid} />
                <stop offset=".93" stopColor={tone.rim} />
                <stop offset="1" stopColor={tone.deep} />
              </linearGradient>
              <linearGradient id={`${uid}-depth`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity="0" />
                <stop offset=".72" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity=".34" />
              </linearGradient>
              <radialGradient id={`${uid}-caustic`}>
                <stop offset="0" stopColor={tone.bright} stopOpacity=".8" />
                <stop offset="1" stopColor={tone.bright} stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`${uid}-tint`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#f5f0d0" stopOpacity=".2" />
                <stop offset=".08" stopColor="#020a05" stopOpacity=".3" />
                <stop offset=".5" stopColor="#dfeee0" stopOpacity=".05" />
                <stop offset=".92" stopColor="#020a05" stopOpacity=".32" />
                <stop offset="1" stopColor="#f5f0d0" stopOpacity=".2" />
              </linearGradient>
              <linearGradient id={`${uid}-streak`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset=".18" stopColor="#fff" stopOpacity=".62" />
                <stop offset=".72" stopColor="#fff" stopOpacity=".2" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Empty glass behind the oil */}
            <path d={INTERIOR} fill={`url(#${uid}-tint)`} />

            {/* Oil: clipped to the glass interior and to the moving surface */}
            <g clipPath={`url(#${uid}-glass)`}>
              <g clipPath={`url(#${uid}-liquid)`}>
                <rect x="10" y="60" width="160" height="390" fill={`url(#${uid}-oil)`} />
                <rect x="10" y="90" width="160" height="355" fill={`url(#${uid}-depth)`} />
                <ellipse cx="90" cy="428" rx="62" ry="16" fill={`url(#${uid}-caustic)`} />
                <path
                  d={initial.line}
                  fill="none"
                  stroke={tone.bright}
                  strokeOpacity=".5"
                  strokeWidth="11"
                  ref={(element) => { parts.glow = element }}
                />
              </g>
              <path
                d={initial.line}
                fill="none"
                stroke={tone.meniscus}
                strokeOpacity=".9"
                strokeWidth="1.3"
                ref={(element) => { parts.meniscus = element }}
              />
            </g>

            {/* Photographed label */}
            <path
              d={roundedRectPath(spec.labelX - 1, spec.labelY - 0.5, spec.labelWidth + 2, spec.labelHeight + 2, shadowRadii)}
              fill="#2a1600"
              opacity=".3"
            />
            <image
              href={`${assetBase}/label-${spec.id}.webp`}
              x={spec.labelX}
              y={spec.labelY}
              width={spec.labelWidth}
              height={spec.labelHeight}
              preserveAspectRatio="none"
            />

            {/* Glass highlights */}
            <g clipPath={`url(#${uid}-outline)`}>
              <g ref={(element) => { parts.sheen = element }}>
                <rect x="20.5" y="150" width="6" height="284" rx="3" fill={`url(#${uid}-streak)`} />
                <rect x="30.5" y="158" width="1.8" height="250" rx="0.9" fill="#fff" opacity=".16" />
              </g>
              <rect x="155.5" y="156" width="3" height="272" rx="1.5" fill="#fff" opacity=".22" />
              <path d="M24 437Q90 447 156 437" fill="none" stroke="#fff3cf" strokeOpacity=".42" strokeWidth="1.6" />
              <path d="M57 103C57 121 25 125 21 148" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
              <path d="M123 103C123 120 151 125 158 145" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            <path d={OUTLINE_STROKE} fill="none" stroke="#f6e3a4" strokeOpacity=".32" strokeWidth="1" />

            {/* Photographed cap, neck and twine, plus the swinging hang-tag */}
            <image href={`${assetBase}/neck.webp`} x="47.5" y="6" width="87" height="89" />
            <g ref={(element) => { parts.tag = element }}>
              <image href={`${assetBase}/tag.webp`} x="104.5" y="89" width="63" height="80" />
            </g>
          </svg>
        </div>
      </div>
    </>
  )
}

