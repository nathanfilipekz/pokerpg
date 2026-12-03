import { useState } from 'react'
import { ItemIcon } from './ui'

// Posição do painel da máquina de cura dentro da imagem centro/centro.png (256x164 pixels)
const IMG_W = 256
const IMG_H = 164
const SLOTS: [number, number][] = [
  [94, 34.2], [100, 34.2],
  [94, 38.5], [100, 38.5],
  [94, 42.8], [100, 42.8],
]

// Versão com a imagem do jogador (centro/centro.png): bolas piscando na máquina
function PixelCenter({ slots, healing, healed, onFail }: { slots: number; healing: boolean; healed: boolean; onFail: () => void }) {
  return (
    <div className={`center-pixel ${healing ? 'healing' : ''} ${healed ? 'healed' : ''}`} style={{ aspectRatio: `${IMG_W} / ${IMG_H}` }}>
      <img className="center-pixel-bg" src="centro/centro.png" alt="" onError={onFail} />
      <span className="machine-glow" style={{ left: `${(91 / IMG_W) * 100}%`, top: `${(31 / IMG_H) * 100}%`, width: `${(12 / IMG_W) * 100}%`, height: `${(15 / IMG_H) * 100}%` }} />
      {SLOTS.slice(0, slots).map(([x, y], i) => (
        <span
          key={i}
          className="machine-ball"
          style={{ left: `${(x / IMG_W) * 100}%`, top: `${(y / IMG_H) * 100}%`, ['--d' as string]: `${i * 0.3}s` }}
        >
          <ItemIcon id="pokebola" size={30} />
        </span>
      ))}
    </div>
  )
}

// Cena do Centro Pokémon: balcão, máquina de cura (desenhos originais) e,
// se existir "centro/enfermeira.png" na pasta do jogo, a imagem da atendente atrás do balcão.
export function CenterArt({ slots, healing, healed }: { slots: number; healing: boolean; healed: boolean }) {
  const [hasNurse, setHasNurse] = useState(true)
  const [pixel, setPixel] = useState(true)
  if (pixel) return <PixelCenter slots={slots} healing={healing} healed={healed} onFail={() => setPixel(false)} />
  return (
    <div className={`center-art ${healing ? 'healing' : ''} ${healed ? 'healed' : ''}`}>
      <svg viewBox="0 0 320 190" className="center-bg" aria-hidden>
        <defs>
          <linearGradient id="cw-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe9ef" />
            <stop offset="1" stopColor="#ffd2dc" />
          </linearGradient>
          <linearGradient id="cw-desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7f2" />
            <stop offset="1" stopColor="#f1ddd2" />
          </linearGradient>
          <linearGradient id="cw-machine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e6ecf7" />
            <stop offset="1" stopColor="#b8c4dc" />
          </linearGradient>
        </defs>
        {/* parede e piso */}
        <rect width="320" height="190" fill="url(#cw-wall)" />
        <rect y="150" width="320" height="40" fill="#e9c9b8" />
        {[0, 40, 80, 120, 160, 200, 240, 280].map((x) => (
          <rect key={x} x={x} y="150" width="40" height="40" fill={x % 80 === 0 ? '#f2d6c6' : '#e3c0ad'} />
        ))}
        {/* placa da cruz na parede */}
        <g transform="translate(160 32)">
          <circle r="18" fill="#fff" stroke="#f0a8b8" strokeWidth="3" />
          <path d="M-4 -11h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#ff5a6e" />
        </g>
        {/* máquina de cura */}
        <g transform="translate(18 44)">
          <rect width="88" height="76" rx="10" fill="url(#cw-machine)" stroke="#8a96b4" strokeWidth="2" />
          <rect x="10" y="8" width="68" height="16" rx="4" fill="#20304f" />
          <rect x="14" y="12" width="40" height="8" rx="2" fill="#5ef09a" className="machine-screen" />
          <circle cx="68" cy="16" r="3.5" fill="#ff5a6e" className="machine-led" />
          <rect x="8" y="30" width="72" height="40" rx="6" fill="#33415f" />
          {Array.from({ length: 6 }, (_, i) => {
            const cx = 22 + (i % 3) * 22
            const cy = 41 + Math.floor(i / 3) * 18
            const filled = i < slots
            return (
              <g key={i} className={`capsule ${filled ? 'filled' : ''}`} style={{ ['--d' as string]: `${i * 0.35}s` }}>
                <circle cx={cx} cy={cy} r="7" fill="#1b2440" stroke="#7f8db0" strokeWidth="1.5" />
                {filled && <circle cx={cx} cy={cy} r="5" className="capsule-orb" />}
              </g>
            )
          })}
        </g>
        {/* vaso de planta */}
        <g transform="translate(292 112)">
          <rect x="-10" y="18" width="20" height="20" rx="3" fill="#d98a5e" />
          <circle cx="-6" cy="10" r="9" fill="#5aa64c" />
          <circle cx="6" cy="6" r="10" fill="#4f9a45" />
          <circle cx="0" cy="-2" r="8" fill="#6bbf5a" />
        </g>
      </svg>

      {hasNurse && <img className="center-nurse" src="centro/enfermeira.png" alt="" onError={() => setHasNurse(false)} />}

      {/* balcão na frente */}
      <svg viewBox="0 0 320 190" className="center-front" aria-hidden>
        <path d="M70 118 H300 a10 10 0 0 1 10 10 V160 H60 V128 a10 10 0 0 1 10 -10z" fill="url(#cw-desk)" stroke="#d8b8a8" strokeWidth="2" />
        <rect x="60" y="114" width="250" height="10" rx="5" fill="#ff8a9a" />
        <rect x="60" y="136" width="250" height="6" fill="#ffd0d8" />
        <g transform="translate(185 146)">
          <circle r="9" fill="#fff" stroke="#ffb3c0" strokeWidth="2" />
          <path d="M-2 -6h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#ff5a6e" />
        </g>
        {/* campainha */}
        <g transform="translate(262 110)">
          <ellipse cx="0" cy="4" rx="9" ry="2.5" fill="#b88a2e" />
          <path d="M-7 4 a7 7 0 0 1 14 0z" fill="#ffd36b" stroke="#c99a2e" />
          <circle cx="0" cy="-4" r="1.6" fill="#c99a2e" />
        </g>
      </svg>
    </div>
  )
}
