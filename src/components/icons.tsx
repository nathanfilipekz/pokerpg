import { useState } from 'react'
// Ícones originais em SVG, desenhados para o PokéRPG.
type P = { size?: number }

export function IconMap({ size = 28 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M4 9l7-3 10 3 7-3v17l-7 3-10-3-7 3V9z" fill="#cfe3ff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M11 6v17M21 9v17" stroke="#8fb4e8" strokeWidth="1.5" />
      <path d="M16 4c-3 0-5 2.2-5 5 0 3.6 5 9 5 9s5-5.4 5-9c0-2.8-2-5-5-5z" fill="#ff5a5f" stroke="#fff" strokeWidth="1.5" />
      <circle cx="16" cy="9" r="1.8" fill="#fff" />
    </svg>
  )
}

export function IconSwords({ size = 28 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
      <path d="M6 5l14 14M26 5L12 19" />
      <path d="M6 5h4M6 5v4M26 5h-4M26 5v4" />
      <path d="M17 22l5-5M10 17l5 5" stroke="#ffd36b" />
      <path d="M21 21l5 5M11 21l-5 5" />
    </svg>
  )
}

// Esfera de captura própria do jogo (não é a Pokébola oficial) — versão vermelha
function OrbShape({ cx, cy, r, gid }: { cx: number; cy: number; r: number; gid: string }) {
  const k = r / 13
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} stroke="#fff" strokeWidth={1.5} />
      <ellipse cx={cx} cy={cy} rx={r} ry={4.5 * k} fill="none" stroke="#ffd36b" strokeWidth={2 * Math.max(k, 0.75)} />
      <path
        transform={`translate(${cx - 16 * k} ${cy - 16 * k}) scale(${k})`}
        d="M16 10l1.6 3.4 3.7.4-2.8 2.5.8 3.7L16 18.2 12.7 20l.8-3.7-2.8-2.5 3.7-.4z"
        fill="#fff"
      />
    </g>
  )
}

function OrbGradient({ id }: { id: string }) {
  return (
    <radialGradient id={id} cx="35%" cy="30%" r="75%">
      <stop offset="0" stopColor="#ffc2c5" />
      <stop offset=".45" stopColor="#ff4b55" />
      <stop offset="1" stopColor="#a3162b" />
    </radialGradient>
  )
}

export function IconOrb({ size = 28 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><OrbGradient id="orbg-red" /></defs>
      <OrbShape cx={16} cy={16} r={13} gid="orbg-red" />
    </svg>
  )
}

// Batalha: duas esferas se chocando, com faísca no meio
export function IconClash({ size = 28 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <defs><OrbGradient id="orbg-clash" /></defs>
      <path d="M16 6l1.4 5 4-2.6-1.8 4.6 5 .6-4.4 2.4 3.6 3.6-5-.8.4 5L16 20l-3.2 3.8.4-5-5 .8 3.6-3.6-4.4-2.4 5-.6-1.8-4.6 4 2.6z" fill="#ffd36b" stroke="#fff" strokeWidth=".8" strokeLinejoin="round" />
      <OrbShape cx={8.5} cy={19} r={7.5} gid="orbg-clash" />
      <OrbShape cx={23.5} cy={19} r={7.5} gid="orbg-clash" />
      <path d="M2 10l3 2M4 6l2.5 3M30 10l-3 2M28 6l-2.5 3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconPerson({ size = 28 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="#fff">
      <circle cx="16" cy="10" r="6" />
      <path d="M5 28c0-6.1 4.9-10 11-10s11 3.9 11 10z" />
    </svg>
  )
}

export function IconGear({ size = 28 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="#fff">
      <path d="M13.5 3h5l.8 3.6 2.4 1 3.1-2 3.6 3.6-2 3.1 1 2.4 3.6.8v5l-3.6.8-1 2.4 2 3.1-3.6 3.6-3.1-2-2.4 1-.8 3.6h-5l-.8-3.6-2.4-1-3.1 2-3.6-3.6 2-3.1-1-2.4L3 18.5v-5l3.6-.8 1-2.4-2-3.1 3.6-3.6 3.1 2 2.4-1z" />
      <circle cx="16" cy="16" r="4.5" fill="#2b3a78" />
    </svg>
  )
}

// Moeda: usa moeda.png se existir; se não, o desenho abaixo
export function IconCoin({ size = 44 }: P) {
  const [failed, setFailed] = useState(false)
  if (!failed) return <img src="moeda.png" width={size} height={size} alt="" style={{ borderRadius: '50%', boxShadow: '0 2px 6px #0006' }} onError={() => setFailed(true)} />
  return (
    <svg width={size} height={size} viewBox="0 0 44 44">
      <defs>
        <linearGradient id="coing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe78a" />
          <stop offset="1" stopColor="#e39a12" />
        </linearGradient>
      </defs>
      <circle cx="22" cy="22" r="19" fill="url(#coing)" stroke="#b87308" strokeWidth="2" />
      <circle cx="22" cy="22" r="13" fill="none" stroke="#c8820c" strokeWidth="2" />
      <path d="M22 14l2.4 5 5.4.6-4 3.7 1.1 5.4L22 26l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="#fff6c8" stroke="#c8820c" strokeWidth="1" />
    </svg>
  )
}

export function IconShield({ size = 44 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44">
      <defs>
        <linearGradient id="shg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#d9860f" />
        </linearGradient>
      </defs>
      <path d="M22 3l16 6v11c0 10-7 17-16 21C13 37 6 30 6 20V9z" fill="url(#shg)" stroke="#a86607" strokeWidth="2" />
      <path d="M22 12l2.8 5.8 6.2.7-4.6 4.3 1.3 6.2L22 26l-5.7 3 1.3-6.2-4.6-4.3 6.2-.7z" fill="#fff3bf" />
    </svg>
  )
}

export function IconCalendar({ size = 44 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44">
      <rect x="5" y="8" width="34" height="31" rx="6" fill="#f2f5ff" stroke="#8a93b8" strokeWidth="2" />
      <path d="M5 14a6 6 0 016-6h22a6 6 0 016 6v4H5z" fill="#ff5a5f" />
      <rect x="13" y="4" width="4" height="8" rx="2" fill="#5b6694" />
      <rect x="27" y="4" width="4" height="8" rx="2" fill="#5b6694" />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={11 + c * 8} y={22 + r * 5.5} width="6" height="4" rx="1" fill="#5b6694" />))}
    </svg>
  )
}

export function IconHome({ size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff">
      <path d="M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z" />
    </svg>
  )
}

export function IconTrash({ size = 24 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />
    </svg>
  )
}

// Estojo de insígnias (desenho próprio): caixinha aberta com 8 espaços; os ganhos aparecem coloridos
export function IconBadgeCase({ size = 44, filled = [] as string[] }: P & { filled?: string[] }) {
  const slots = Array.from({ length: 8 }, (_, i) => ({ x: 9 + (i % 4) * 8.7, y: 25 + Math.floor(i / 4) * 8.5, c: filled[i] }))
  return (
    <svg width={size} height={size} viewBox="0 0 44 44">
      <defs>
        <linearGradient id="caseLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5ac4" />
          <stop offset="1" stopColor="#26306e" />
        </linearGradient>
        <linearGradient id="caseBase" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c8324a" />
          <stop offset="1" stopColor="#7d1a2c" />
        </linearGradient>
      </defs>
      {/* tampa aberta */}
      <path d="M6 18 L9 5 H35 L38 18 Z" fill="url(#caseLid)" stroke="#f2c14e" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 9 H32" stroke="#f2c14e" strokeWidth="1" opacity=".7" />
      <circle cx="22" cy="12.5" r="2.6" fill="#f2c14e" />
      {/* base com veludo */}
      <rect x="4" y="18" width="36" height="22" rx="3.5" fill="#1d2552" stroke="#f2c14e" strokeWidth="1.6" />
      <rect x="6.5" y="20.5" width="31" height="17" rx="2" fill="url(#caseBase)" />
      {slots.map((s, i) => (
        <circle key={i} cx={s.x + 0.6} cy={s.y} r="3" fill={s.c ?? '#4a1220'} stroke={s.c ? '#fff' : '#2a0a14'} strokeWidth={s.c ? 1 : 0.8} />
      ))}
    </svg>
  )
}

// Espécies capturadas (desenho próprio): caderno de campo aberto com pegada
export function IconSpecies({ size = 44 }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44">
      <path d="M22 11 C17 8 10 8 5 10 V36 C10 34 17 34 22 37 Z" fill="#fff6e0" stroke="#7a4f1e" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M22 11 C27 8 34 8 39 10 V36 C34 34 27 34 22 37 Z" fill="#ffefc7" stroke="#7a4f1e" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M22 11 V37" stroke="#7a4f1e" strokeWidth="1.6" />
      <g fill="#e0523e">
        <ellipse cx="13.5" cy="25" rx="3.6" ry="3" />
        <circle cx="9.8" cy="20.6" r="1.4" />
        <circle cx="12.6" cy="18.8" r="1.4" />
        <circle cx="15.8" cy="19" r="1.4" />
        <circle cx="18" cy="21.4" r="1.4" />
      </g>
      <g stroke="#b98a4a" strokeWidth="1.2" strokeLinecap="round">
        <path d="M26 17 H35M26 21 H35M26 25 H33M26 29 H35" />
      </g>
      <circle cx="34.5" cy="33.5" r="6" fill="#5fe08a" stroke="#1d6b36" strokeWidth="1.4" />
      <path d="M31.8 33.6 L33.9 35.6 L37.4 31.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Pokébola do jogo (sprite da pasta sprites/items)
export function IconBall({ size = 28 }: P) {
  return <img src="sprites/items/poke-ball.png" alt="" width={size} height={size} style={{ imageRendering: 'pixelated' }} />
}

// Batalha: duas Pokébolas se chocando, com faísca no meio
export function IconBallClash({ size = 28 }: P) {
  const b = Math.round(size * 0.62)
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: size * 1.4, height: size }}>
      <svg width={size * 1.4} height={size} viewBox="0 0 44 32" style={{ position: 'absolute', inset: 0 }}>
        <path d="M22 3l1.6 5.4 4.4-3-2 5 5.4.6-4.8 2.6 4 3.8-5.4-.8.4 5.4L22 18l-3.6 4 .4-5.4-5.4.8 4-3.8-4.8-2.6 5.4-.6-2-5 4.4 3z" fill="#ffd36b" stroke="#fff" strokeWidth=".8" strokeLinejoin="round" />
      </svg>
      <img src="sprites/items/poke-ball.png" alt="" width={b} height={b} style={{ position: 'absolute', left: size * 0.08, bottom: 0, imageRendering: 'pixelated', transform: 'rotate(-20deg)' }} />
      <img src="sprites/items/poke-ball.png" alt="" width={b} height={b} style={{ position: 'absolute', right: size * 0.08, bottom: 0, imageRendering: 'pixelated', transform: 'rotate(20deg) scaleX(-1)' }} />
    </span>
  )
}
