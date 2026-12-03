import { useState, type ReactNode } from 'react'

// Miniaturas originais de cada mapa, em SVG (viewBox 120x80).
// Se existir "mapas/<id>.png" na pasta do jogo, a imagem é usada no lugar do desenho.

function Sky({ id, top, bottom }: { id: string; top: string; bottom: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="120" height="80" fill={`url(#${id}-sky)`} />
    </>
  )
}

function Tree({ x, y, s = 1, c = '#2f8a3e', l = '#55b35a' }: { x: number; y: number; s?: number; c?: string; l?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.5" y="2" width="3" height="9" fill="#6b4a2b" />
      <circle cx="0" cy="-2" r="8" fill={c} />
      <circle cx="-5" cy="2" r="5.5" fill={c} />
      <circle cx="5" cy="2" r="5.5" fill={c} />
      <circle cx="-2" cy="-5" r="4.5" fill={l} />
    </g>
  )
}

const ART: Record<string, ReactNode> = {
  floresta: (
    <>
      <Sky id="fl" top="#7cc8f5" bottom="#d8f1ff" />
      <ellipse cx="30" cy="16" rx="12" ry="4" fill="#fff" opacity=".9" />
      <ellipse cx="88" cy="12" rx="10" ry="3.5" fill="#fff" opacity=".8" />
      <path d="M0 48 Q30 36 60 44 T120 40 V80 H0z" fill="#8fd17a" />
      <path d="M0 58 Q40 50 80 58 T120 56 V80 H0z" fill="#5aa64c" />
      <path d="M52 80 C55 68 60 60 58 52 L66 52 C66 60 70 70 76 80z" fill="#e3d3ae" />
      <Tree x={14} y={48} s={1.3} />
      <Tree x={34} y={52} s={1} c="#36864a" />
      <Tree x={92} y={50} s={1.2} c="#2d7a3d" />
      <Tree x={110} y={56} s={1.4} />
      <Tree x={76} y={46} s={0.8} c="#3f9a4a" />
      <circle cx="24" cy="72" r="2" fill="#ff7eb6" />
      <circle cx="98" cy="74" r="2" fill="#ffd84a" />
    </>
  ),
  caverna: (
    <>
      <Sky id="cv" top="#3a2a20" bottom="#5c4330" />
      <path d="M0 0 H120 V80 H0z" fill="#4a3628" />
      <path d="M18 80 C18 40 38 22 60 22 C82 22 102 40 102 80z" fill="#120c09" />
      <path d="M0 0 H120 V10 L112 18 104 10 96 22 88 10 80 16 72 8 64 20 56 8 48 18 40 9 32 21 24 10 16 17 8 9 0 14z" fill="#5e4532" />
      <path d="M0 80 L0 56 L10 60 L16 52 L20 80z M120 80 L120 54 L110 60 L104 50 L100 80z" fill="#6b503b" />
      <g fill="#8fd8ff" stroke="#e6f8ff" strokeWidth=".6">
        <path d="M38 80 L42 64 L46 80z" />
        <path d="M44 80 L47 70 L50 80z" />
        <path d="M74 80 L78 62 L82 80z" fill="#c38bff" />
      </g>
      <circle cx="60" cy="54" r="10" fill="#ffd36b" opacity=".12" />
    </>
  ),
  lago: (
    <>
      <Sky id="lk" top="#6fb8f0" bottom="#cfeaff" />
      <path d="M0 40 Q20 26 45 34 Q70 22 95 32 Q110 26 120 30 V48 H0z" fill="#79b86a" />
      <ellipse cx="60" cy="58" rx="58" ry="18" fill="#3f8fd8" />
      <ellipse cx="60" cy="56" rx="50" ry="13" fill="#5fb0f0" />
      <g stroke="#e6f6ff" strokeWidth="1" opacity=".8" fill="none">
        <path d="M30 56 q5 -2 10 0" />
        <path d="M70 60 q6 -2 12 0" />
        <path d="M52 52 q4 -1.5 8 0" />
      </g>
      <g stroke="#3d7a3a" strokeWidth="1.4">
        <path d="M8 70 V58 M11 72 V56 M14 70 V60 M106 72 V58 M110 70 V56" />
      </g>
      <ellipse cx="88" cy="16" rx="10" ry="3.5" fill="#fff" opacity=".85" />
    </>
  ),
  usina: (
    <>
      <Sky id="us" top="#2a2f6e" bottom="#6b5aa8" />
      <path d="M0 62 H120 V80 H0z" fill="#3b3f5a" />
      <rect x="22" y="34" width="52" height="30" fill="#6c7088" />
      <rect x="30" y="20" width="7" height="16" fill="#585c74" />
      <rect x="44" y="14" width="7" height="22" fill="#585c74" />
      {[28, 40, 52, 64].map((x) => (
        <rect key={x} x={x} y="42" width="6" height="6" fill="#ffe46b" opacity=".85" />
      ))}
      <path d="M92 64 L98 24 L104 64 M95 40 H101 M93 52 H103" stroke="#9aa0b8" strokeWidth="1.6" fill="none" />
      <path d="M78 6 L70 26 L78 26 L72 44 L90 18 L81 18 L88 6z" fill="#ffe46b" stroke="#fff6b0" strokeWidth=".8" />
      <circle cx="80" cy="25" r="16" fill="#ffe46b" opacity=".12" />
    </>
  ),
  vulcao: (
    <>
      <Sky id="vc" top="#ff9a4a" bottom="#ffd8a0" />
      <circle cx="96" cy="16" r="7" fill="#fff3c0" />
      <path d="M10 80 L48 24 H72 L110 80z" fill="#6b3a2a" />
      <path d="M48 24 H72 L66 34 L60 30 L54 36z" fill="#ff5a2a" />
      <path d="M58 30 C56 42 62 50 58 62 L64 62 C66 50 62 42 64 30z" fill="#ff7a2a" opacity=".9" />
      <g fill="#8a8a8a" opacity=".75">
        <circle cx="56" cy="16" r="6" />
        <circle cx="64" cy="10" r="7" />
        <circle cx="72" cy="4" r="6" />
      </g>
      <path d="M0 70 Q30 64 60 72 T120 68 V80 H0z" fill="#4a2a20" />
    </>
  ),
  mansao: (
    <>
      <Sky id="ms" top="#251a4a" bottom="#5a3f7a" />
      <circle cx="96" cy="16" r="9" fill="#f3efc8" />
      <circle cx="92" cy="14" r="9" fill="#2d2052" />
      <path d="M0 66 H120 V80 H0z" fill="#1c1430" />
      <path d="M26 66 V36 L44 22 L62 36 V30 L72 22 L82 30 V66z" fill="#3a2d58" />
      <path d="M22 38 L44 18 L66 38z" fill="#2a1f44" />
      {[[32, 42], [46, 42], [32, 54], [52, 54], [68, 38], [68, 50]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="6" height="7" fill="#ffd36b" opacity=".85" />
      ))}
      <path d="M40 12 l3 2 3 -2 -1 3 -2 -1 -2 1z M104 34 l3 2 3 -2 -1 3 -2 -1 -2 1z" fill="#0e0a1c" />
    </>
  ),
  gelo: (
    <>
      <Sky id="gl" top="#a8dcf5" bottom="#eef9ff" />
      <path d="M0 52 H120 V80 H0z" fill="#4a9ad0" />
      <path d="M8 56 L22 32 L32 44 L42 28 L56 56z" fill="#f4fbff" stroke="#bfe0f3" strokeWidth="1" />
      <path d="M64 58 L80 38 L92 50 L100 42 L114 58z" fill="#e6f5ff" stroke="#bfe0f3" strokeWidth="1" />
      <path d="M22 32 L26 39 L18 39z M42 28 L46 36 L38 36z M80 38 L84 45 L76 45z" fill="#cfeaff" />
      <g stroke="#fff" strokeWidth="1" opacity=".9">
        {[[14, 12], [50, 8], [86, 16], [104, 6], [66, 20]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 2} ${y} h4 M${x} ${y - 2} v4`} />
        ))}
      </g>
      <path d="M0 66 q15 -3 30 0 t30 0 t30 0 t30 0" stroke="#e6f6ff" strokeWidth="1" fill="none" opacity=".7" />
    </>
  ),
  montanha: (
    <>
      <Sky id="mt" top="#8fb4d8" bottom="#e2ecf5" />
      <path d="M0 80 L30 26 L52 58 L72 18 L100 60 L112 44 L120 52 V80z" fill="#6b6f80" />
      <path d="M30 26 L38 40 L33 37 L28 42 L24 37z M72 18 L80 32 L74 29 L68 34 L64 30z" fill="#fff" />
      <path d="M0 80 L22 56 L40 70 L60 52 L84 72 L104 58 L120 66 V80z" fill="#4f5466" />
      <ellipse cx="96" cy="22" rx="12" ry="3.5" fill="#fff" opacity=".85" />
      <ellipse cx="18" cy="16" rx="9" ry="3" fill="#fff" opacity=".75" />
    </>
  ),
}

const missing = new Set<string>()

export function MapArt({ id, className }: { id: string; className?: string }) {
  const src = `mapas/${id}.png`
  const [, force] = useState(0)
  if (!missing.has(src)) {
    return (
      <img
        className={`map-art ${className ?? ''}`}
        src={src}
        alt=""
        onError={() => {
          missing.add(src)
          force((n) => n + 1)
        }}
      />
    )
  }
  return (
    <svg className={`map-art ${className ?? ''}`} viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {ART[id] ?? <rect width="120" height="80" fill="#555" />}
    </svg>
  )
}
