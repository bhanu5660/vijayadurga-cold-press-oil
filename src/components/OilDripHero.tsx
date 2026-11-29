import type { CSSProperties } from 'react'
import heroImage from '../assets/vijayadurga-cold-press-oil.jpg'
import './OilDripHero.css'

const CYCLE = '8.5s'

export default function OilDripHero() {
  return (
    <figure className="hero-visual">
      <img
        src={heroImage}
        alt="Vijayadurga cold pressed oil bottles beside a traditional wooden oil press"
        fetchPriority="high"
        draggable="false"
      />
      <svg
        className="oil-animation"
        viewBox="0 0 1168 920"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        style={{ '--oil-cycle': CYCLE } as CSSProperties}
      >
        <defs>
          <linearGradient id="oilSurface" x1="0" y1="0" x2="1" y2=".15">
            <stop offset="0" stopColor="#733400" stopOpacity=".92" />
            <stop offset=".18" stopColor="#e49a0a" stopOpacity=".96" />
            <stop offset=".38" stopColor="#fff0a0" stopOpacity=".94" />
            <stop offset=".55" stopColor="#f7c638" stopOpacity=".9" />
            <stop offset="1" stopColor="#542300" stopOpacity=".94" />
          </linearGradient>
          <radialGradient id="oilVolume" cx=".31" cy=".2" r=".88">
            <stop offset="0" stopColor="#fffbd0" />
            <stop offset=".18" stopColor="#ffe46b" stopOpacity=".95" />
            <stop offset=".55" stopColor="#d98708" stopOpacity=".92" />
            <stop offset="1" stopColor="#552200" stopOpacity=".96" />
          </radialGradient>
          <radialGradient id="impactLight">
            <stop offset="0" stopColor="#fff5b3" stopOpacity=".82" />
            <stop offset=".5" stopColor="#e7a91f" stopOpacity=".35" />
            <stop offset="1" stopColor="#8b4800" stopOpacity="0" />
          </radialGradient>
          <filter id="liquidRefraction" x="-100%" y="-40%" width="300%" height="220%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".018 .045"
              numOctaves="2"
              seed="8"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale=".55" />
            <feGaussianBlur stdDeviation=".25" />
          </filter>
          <filter id="softImpact" x="-100%" y="-300%" width="300%" height="700%">
            <feGaussianBlur stdDeviation=".48" />
          </filter>
        </defs>
        <g className="forming-oil" filter="url(#liquidRefraction)">
          <path fill="url(#oilSurface)">
            <animate
              attributeName="d"
              dur={CYCLE}
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;.04;.18;.35;.52;.62;.67;1"
              keySplines=".4 0 .6 1;.33 0 .45 1;.3 0 .45 1;.35 0 .38 1;.4 0 .25 1;.2 0 .25 1;.4 0 .6 1"
              values="M329 445 C329 445 330 445 330 445 C330 445 329 445 329 445 Z;M327 444 C327 446 328 448 330 448 C332 448 333 446 333 444 Z;M324 443 C324 448 326 453 330 454 C334 453 336 448 336 443 Z;M322 443 C322 450 323 458 330 461 C337 458 338 450 338 443 Z;M322 443 C322 450 323 460 326 467 C327 471 328 476 330 480 C332 476 333 471 334 467 C337 460 338 450 338 443 Z;M323 443 C323 451 324 461 326 471 C327 478 328 488 330 494 C332 488 333 478 334 471 C336 461 337 451 337 443 Z;M326 443 C326 451 327 460 328 468 C329 474 329 478 330 482 C331 478 331 474 332 468 C333 460 334 451 334 443 Z;M329 445 C329 445 330 445 330 445 C330 445 329 445 329 445 Z"
            />
          </path>
          <path
            className="forming-highlight"
            d="M328 448 C326.8 456 327.8 468 329.2 478"
            fill="none"
            stroke="#fff9c4"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
        <g className="falling-drop" filter="url(#liquidRefraction)">
          <path
            fill="url(#oilVolume)"
            d="M330 0 C326.3 5.5 322.8 10.2 323.1 16 C323.4 21.6 326.2 25.2 330 25.2 C333.9 25.2 336.7 21.6 337 16 C337.3 10.2 333.7 5.5 330 0 Z"
          />
          <path
            d="M327.3 7 C326.2 10.3 325.7 13.7 326.2 16.7"
            fill="none"
            stroke="#fffbd1"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity=".86"
          />
        </g>
        <g className="impact" filter="url(#softImpact)">
          <ellipse cx="330" cy="589.5" rx="8" ry="2.2" fill="url(#impactLight)" />
          <path
            className="splash-crown"
            d="M322 590 C324 588 325 584 326 581 C327 586 329 588 330 589 C332 586 334 583 335 580 C336 585 337 588 339 590"
            fill="none"
            stroke="#ffdc65"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <ellipse
            className="ripple ripple-one"
            cx="330"
            cy="590"
            rx="7"
            ry="1.5"
            fill="none"
            stroke="#ffd55a"
            strokeWidth="1.2"
          />
          <ellipse
            className="ripple ripple-two"
            cx="330"
            cy="590"
            rx="6"
            ry="1.25"
            fill="none"
            stroke="#fff0a4"
            strokeWidth=".8"
          />
        </g>
      </svg>
      <figcaption>
        <span>EST. IN TRADITION</span>
        <b>Wood pressed · Small batch</b>
      </figcaption>
    </figure>
  )
}
