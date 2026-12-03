import { useState, type ReactNode } from 'react'

// Avatares originais das classes de treinador (SVG 64x64).
// Se existir "treinadores/<classe>.png" na pasta do jogo, a imagem é usada no lugar.

type Look = { shirt: string; pants: string; hair: string; skin: string; extra: (f: boolean) => ReactNode; hat?: ReactNode }

const SKIN = ['#f6d2b5', '#e8b48e', '#c98b62', '#8d5a3b']

const LOOKS: Record<string, Look> = {
  inseto: {
    shirt: '#7cc45a', pants: '#e2c07a', hair: '#5a3a1e', skin: SKIN[0],
    hat: <path d="M20 22 Q32 10 44 22 L48 24 H18z" fill="#f2d14a" stroke="#c9a82a" />,
    extra: () => (
      <g>
        <path d="M50 18 L50 46" stroke="#8a5a2a" strokeWidth="2" />
        <ellipse cx="54" cy="14" rx="7" ry="8" fill="#ffffff66" stroke="#fff" strokeWidth="1.5" />
      </g>
    ),
  },
  jovem: {
    shirt: '#4aa8ff', pants: '#2b3a78', hair: '#3a2614', skin: SKIN[1],
    hat: <path d="M19 22 Q32 9 45 22 L52 23 Q40 26 19 24z" fill="#ff5a5f" />,
    extra: () => null,
  },
  montanhista: {
    shirt: '#c0662e', pants: '#5b4630', hair: '#4a2e18', skin: SKIN[2],
    hat: <path d="M18 23 Q32 6 46 23z" fill="#7a5a3a" />,
    extra: () => (
      <g>
        <path d="M24 34 Q32 42 40 34 L40 38 Q32 46 24 38z" fill="#4a2e18" />
        <rect x="42" y="38" width="12" height="16" rx="3" fill="#8a6a3a" />
      </g>
    ),
  },
  nadadora: {
    shirt: '#ff7eb6', pants: '#ff7eb6', hair: '#2a6fd6', skin: SKIN[0],
    extra: () => (
      <g>
        <rect x="22" y="24" width="20" height="5" rx="2.5" fill="#8ad8ff" stroke="#fff" />
        <circle cx="50" cy="50" r="8" fill="none" stroke="#ffd36b" strokeWidth="4" />
      </g>
    ),
  },
  cientista: {
    shirt: '#f4f6fb', pants: '#4a5068', hair: '#9aa0b8', skin: SKIN[0],
    extra: () => (
      <g>
        <circle cx="28" cy="27" r="3.5" fill="none" stroke="#2b3a78" strokeWidth="1.5" />
        <circle cx="36" cy="27" r="3.5" fill="none" stroke="#2b3a78" strokeWidth="1.5" />
        <path d="M31.5 27 h1" stroke="#2b3a78" strokeWidth="1.5" />
        <path d="M32 40 V60" stroke="#cfd4e2" strokeWidth="1.5" />
      </g>
    ),
  },
  domador: {
    shirt: '#d94a3a', pants: '#2a2a3a', hair: '#1a1a1a', skin: SKIN[1],
    hat: <path d="M14 22 H50 V20 H42 V12 H22 V20 H14z" fill="#2a2a3a" />,
    extra: () => <path d="M46 44 q10 -8 6 4 q-4 10 6 6" stroke="#8a5a2a" strokeWidth="2" fill="none" />,
  },
  medium: {
    shirt: '#7a5c8f', pants: '#5a3f7a', hair: '#e6e0f0', skin: SKIN[0],
    hat: <path d="M16 30 Q14 8 32 8 Q50 8 48 30 Q44 20 32 18 Q20 20 16 30z" fill="#5a3f7a" />,
    extra: () => <circle cx="50" cy="44" r="5" fill="#c9b8ff" opacity=".8" />,
  },
  motoqueiro: {
    shirt: '#2a2a3a', pants: '#1a1a24', hair: '#3a2614', skin: SKIN[2],
    hat: <path d="M17 28 Q17 8 32 8 Q47 8 47 28 H41 V22 H23 V28z" fill="#c4203a" stroke="#fff" />,
    extra: () => <path d="M22 44 h20" stroke="#9aa0b8" strokeWidth="2" />,
  },
  esquiadora: {
    shirt: '#3fa2ff', pants: '#f4f6fb', hair: '#c97a3a', skin: SKIN[0],
    hat: <path d="M19 22 Q32 6 45 22z" fill="#ff5a5f" />,
    extra: () => (
      <g>
        <circle cx="32" cy="8" r="3" fill="#fff" />
        <path d="M18 36 h28" stroke="#fff" strokeWidth="3" />
      </g>
    ),
  },
  as: {
    shirt: '#2b3a78', pants: '#1b2758', hair: '#2a6fd6', skin: SKIN[3],
    extra: () => (
      <g>
        <path d="M22 40 L32 48 L42 40" stroke="#ffd36b" strokeWidth="2" fill="none" />
        <path d="M18 22 Q20 8 32 9 Q46 8 47 22 L42 16 L36 20 L30 14 L24 20z" fill="#2a6fd6" />
      </g>
    ),
  },
}

function Avatar({ cls, female }: { cls: string; female: boolean }) {
  const l = LOOKS[cls] ?? LOOKS.jovem
  return (
    <svg viewBox="0 0 64 64" className="trainer-art" aria-hidden>
      <rect width="64" height="64" fill="#cfe3ff" />
      <circle cx="32" cy="70" r="40" fill="#a9c8f0" />
      {/* corpo */}
      <path d="M14 64 Q14 40 32 40 Q50 40 50 64z" fill={l.shirt} stroke="#0003" />
      <rect x="22" y="58" width="20" height="6" fill={l.pants} />
      {/* cabelo de trás (meninas: mais comprido) */}
      {female && <path d="M17 26 Q16 46 22 46 L42 46 Q48 46 47 26z" fill={l.hair} />}
      {/* cabeça */}
      <circle cx="32" cy="27" r="13" fill={l.skin} />
      <path d="M19 24 Q20 12 32 12 Q44 12 45 24 Q40 18 32 19 Q24 18 19 24z" fill={l.hair} />
      {/* rosto */}
      <circle cx="27.5" cy="28" r="1.6" fill="#1b2240" />
      <circle cx="36.5" cy="28" r="1.6" fill="#1b2240" />
      <path d="M29 33 q3 2.5 6 0" stroke="#a0524a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="25" cy="32" r="2" fill="#ff9a9a" opacity=".5" />
      <circle cx="39" cy="32" r="2" fill="#ff9a9a" opacity=".5" />
      {l.hat}
      {l.extra(female)}
    </svg>
  )
}

const missing = new Set<string>()

export function TrainerArt({ cls, female, size = 56 }: { cls: string; female: boolean; size?: number }) {
  const src = `treinadores/${cls}${female ? '-f' : ''}.png`
  const [, force] = useState(0)
  return (
    <span className="portrait trainer-portrait" style={{ width: size, height: size }}>
      {!missing.has(src) ? (
        <img src={src} alt="" onError={() => { missing.add(src); force((n) => n + 1) }} />
      ) : (
        <Avatar cls={cls} female={female} />
      )}
    </span>
  )
}
