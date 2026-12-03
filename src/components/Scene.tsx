import { useState } from 'react'

// Cenário de fundo original (céu, colinas, árvores, casa e caminho), desenhado em SVG.
function Tree({ x, y, s = 1, dark = '#2f7d3f', light = '#4fa653' }: { x: number; y: number; s?: number; dark?: string; light?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="10" width="10" height="34" rx="3" fill="#6b4a2b" />
      <circle cx="0" cy="0" r="26" fill={dark} />
      <circle cx="-16" cy="10" r="18" fill={dark} />
      <circle cx="16" cy="10" r="18" fill={dark} />
      <circle cx="-6" cy="-8" r="16" fill={light} />
      <circle cx="10" cy="-2" r="12" fill={light} opacity=".9" />
    </g>
  )
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".92">
      <ellipse cx="0" cy="0" rx="46" ry="16" />
      <ellipse cx="-20" cy="-10" rx="22" ry="18" />
      <ellipse cx="14" cy="-16" rx="26" ry="22" />
      <ellipse cx="36" cy="-4" rx="18" ry="14" />
    </g>
  )
}

function Flowers({ x, y }: { x: number; y: number }) {
  const pts: [number, number, string][] = [[0, 0, '#ff7eb6'], [14, 6, '#ffd84a'], [-12, 8, '#ffffff'], [24, -4, '#c38bff'], [6, 14, '#ff7eb6'], [-22, -2, '#ffd84a']]
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2" cy="10" rx="34" ry="12" fill="#3f8f47" />
      {pts.map(([dx, dy, c], i) => (
        <g key={i} transform={`translate(${dx} ${dy})`}>
          <circle r="5" fill={c} />
          <circle r="2" fill="#ffb02e" />
        </g>
      ))}
    </g>
  )
}

// Se existir um arquivo "fundo.png" ao lado do JOGAR.html (ou em public/ no modo dev),
// ele vira o fundo do jogo. Se não existir, usa o cenário desenhado abaixo.
export default function Scene() {
  const [custom, setCustom] = useState<'loading' | 'ok' | 'none'>('loading')
  return (
    <div className="scene" aria-hidden>
      {custom === 'ok' && <img className="scene-img-bg" src="fundo.png" alt="" />}
      {custom !== 'none' && (
        <img className={`scene-img ${custom === 'ok' ? 'on' : ''}`} src="fundo.png" alt="" onLoad={() => setCustom('ok')} onError={() => setCustom('none')} />
      )}
      {custom !== 'ok' && <svg viewBox="0 0 480 960" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f9be6" />
            <stop offset=".45" stopColor="#8fd0f7" />
            <stop offset="1" stopColor="#d9f1ff" />
          </linearGradient>
          <radialGradient id="sun" cx="80%" cy="8%" r="40%">
            <stop offset="0" stopColor="#fff8d6" stopOpacity=".95" />
            <stop offset="1" stopColor="#fff8d6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="path" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9dcc3" />
            <stop offset="1" stopColor="#d4c19d" />
          </linearGradient>
        </defs>
        <rect width="480" height="960" fill="url(#sky)" />
        <rect width="480" height="960" fill="url(#sun)" />
        <Cloud x={90} y={110} s={1.1} />
        <Cloud x={380} y={70} s={0.9} />
        <Cloud x={300} y={210} s={0.7} />
        <Cloud x={60} y={300} s={0.6} />

        <path d="M0 470 Q120 400 240 450 T480 420 V960 H0z" fill="#a9d98e" />
        <path d="M0 540 Q160 480 300 530 T480 510 V960 H0z" fill="#7cc062" />

        {/* casa genérica da vila */}
        <g transform="translate(300 390)">
          <rect x="0" y="40" width="150" height="120" fill="#f6ecd8" stroke="#c9b48e" strokeWidth="3" />
          <path d="M-14 46 L75 -10 L164 46z" fill="#3f6fd1" stroke="#2b4e9b" strokeWidth="3" />
          <rect x="60" y="100" width="30" height="60" rx="4" fill="#8a5a33" />
          {[14, 106].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="66" width="30" height="26" rx="3" fill="#bfe4ff" stroke="#c9b48e" strokeWidth="2" />
              <path d={`M${wx + 15} 66v26M${wx} 79h30`} stroke="#c9b48e" strokeWidth="2" />
            </g>
          ))}
          <rect x="110" y="0" width="16" height="30" fill="#b9a27a" />
        </g>

        <Tree x={40} y={470} s={1.6} />
        <Tree x={150} y={500} s={1.2} dark="#36864a" light="#5db562" />
        <Tree x={250} y={520} s={0.9} />
        <Tree x={460} y={560} s={1.4} dark="#2d7a3d" />

        <path d="M190 960 C210 800 250 700 240 590 L300 590 C320 700 360 820 420 960z" fill="url(#path)" />
        {[620, 680, 750, 830, 910].map((y, i) => (
          <path key={y} d={`M${250 - i * 8} ${y} h${50 + i * 18}`} stroke="#c7b28a" strokeWidth="2" opacity=".7" />
        ))}

        <path d="M0 760 Q90 720 160 780 T300 800 V960 H0z" fill="#5aa64c" />
        <Tree x={20} y={720} s={1.9} dark="#256b35" light="#45994d" />
        <Flowers x={80} y={880} />
        <Flowers x={420} y={860} />
        <Flowers x={330} y={930} />
      </svg>}
    </div>
  )
}
