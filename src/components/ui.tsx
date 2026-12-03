import { useState, type ReactNode } from 'react'
import { IconBall } from './icons'
import { ITEMS, ITEM_IMAGE, type ItemId } from '../data/world'
import { POKEDEX } from '../data/pokedex'
import { TYPE_INFO, type PokeType } from '../data/types'
import { displayName, STATUS_INFO, statsOf, xpForLevel, type Mon } from '../engine/pokemon'
import { MOVES, moveDescription, type Status } from '../data/moves'

export function TypeBadge({ type }: { type: PokeType }) {
  const info = TYPE_INFO[type]
  return (
    <span className="type-badge" style={{ background: info.color }}>
      {info.label}
    </span>
  )
}

// Sprite: procura, nesta ordem, "sprites/animated/<número>.gif" (animado) e
// "sprites/<número>.png" na pasta do jogo; se nenhum existir, mostra o orbe com as cores do tipo.
// Costas na batalha: "sprites/animated/back/<número>.gif" ou "sprites/back/<número>.png"
// (se não existir, usa a de frente).
const missing = new Set<string>()

export function MonSprite({ speciesId, size = 72, back = false, shiny = false }: { speciesId: number; size?: number; back?: boolean; shiny?: boolean }) {
  const sp = POKEDEX[speciesId]
  const id = speciesId
  const normal = back
    ? [`sprites/animated/back/${id}.gif`, `sprites/back/${id}.png`, `sprites/animated/${id}.gif`, `sprites/${id}.png`]
    : [`sprites/animated/${id}.gif`, `sprites/${id}.png`]
  const shinyList = back
    ? [`sprites/animated/back/shiny/${id}.gif`, `sprites/back/shiny/${id}.png`, `sprites/animated/shiny/${id}.gif`, `sprites/shiny/${id}.png`]
    : [`sprites/animated/shiny/${id}.gif`, `sprites/shiny/${id}.png`]
  const order = shiny ? [...shinyList, ...normal] : normal
  const candidates = order.filter((c) => !missing.has(c))
  const [, force] = useState(0)
  const src = candidates[0]
  if (src) {
    return (
      <img
        className={`sprite-img ${shiny ? 'img-shiny' : ''}`}
        src={src}
        alt={sp.name}
        title={sp.name}
        width={size}
        height={size}
        onError={() => {
          missing.add(src)
          force((n) => n + 1)
        }}
      />
    )
  }
  const c1 = TYPE_INFO[sp.types[0]].color
  const c2 = TYPE_INFO[sp.types[1] ?? sp.types[0]].color
  return (
    <div
      className={`sprite ${back ? 'sprite-back' : ''} ${shiny ? 'sprite-shiny' : ''}`}
      style={{ width: size, height: size, background: `radial-gradient(circle at 30% 30%, #fff8, transparent 45%), linear-gradient(135deg, ${c1}, ${c2})`, fontSize: size * 0.36 }}
      title={sp.name}
    >
      <span>{sp.name.slice(0, 2)}</span>
      <small style={{ fontSize: size * 0.14 }}>#{String(sp.id).padStart(3, '0')}</small>
    </div>
  )
}

export function HpBar({ hp, max }: { hp: number; max: number }) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100))
  const color = pct > 50 ? 'var(--hp-good)' : pct > 20 ? 'var(--hp-mid)' : 'var(--hp-low)'
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export function XpBar({ mon }: { mon: Mon }) {
  const lo = xpForLevel(mon.level)
  const hi = xpForLevel(mon.level + 1)
  const pct = mon.level >= 100 ? 100 : ((mon.xp - lo) / (hi - lo)) * 100
  return (
    <div className="bar bar-xp">
      <div className="bar-fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function MonRow({ mon, children, onClick, selected }: { mon: Mon; children?: ReactNode; onClick?: () => void; selected?: boolean }) {
  const st = statsOf(mon)
  const sp = POKEDEX[mon.speciesId]
  return (
    <div className={`mon-row ${selected ? 'selected' : ''} ${mon.hp <= 0 ? 'fainted' : ''}`} onClick={onClick}>
      <MonSprite speciesId={mon.speciesId} size={52} shiny={mon.shiny} />
      <div className="mon-row-info">
        <div className="mon-row-title">
          <strong>{mon.shiny && <span className="shiny-star">✨</span>}{displayName(mon)}</strong>
          <span className="muted">Nv {mon.level}</span>
        </div>
        <div className="badges">
          {sp.types.map((t) => <TypeBadge key={t} type={t} />)}
        </div>
        <div className="hp-line">
          <HpBar hp={mon.hp} max={st.hp} />
          <StatusPill status={mon.status} />
        </div>
        <div className="muted small">
          HP {mon.hp}/{st.hp}
        </div>
      </div>
      {children && <div className="mon-row-actions" onClick={(e) => e.stopPropagation()}>{children}</div>}
    </div>
  )
}

export function Ribbon({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="ribbon">
      <span className="ribbon-orb">
        {icon ?? <IconBall size={34} />}
      </span>
      <h2>{children}</h2>
    </div>
  )
}

// Ícone de item: usa "sprites/items/<nome>.png" se existir; senão, uma bolinha com a cor do tipo de item.
const missingItems = new Set<string>()
export function ItemIcon({ id, size = 32 }: { id: ItemId; size?: number }) {
  const src = `sprites/items/${ITEM_IMAGE[id]}.png`
  const [, force] = useState(0)
  if (!missingItems.has(src)) {
    return (
      <img className="item-img" src={src} alt="" width={size} height={size} onError={() => { missingItems.add(src); force((n) => n + 1) }} />
    )
  }
  const kind = ITEMS[id].kind
  if (kind === 'ball') return <span className="item-dot" style={{ width: size * 0.7, height: size * 0.7, background: '#4aa8ff' }} />
  return <ItemArt id={id} size={size} />
}

// Desenhos originais simples para itens sem imagem baixada
const HEAL_COLORS: Partial<Record<ItemId, string>> = { pocao: '#c77dff', superpocao: '#ff7aa8', hiperpocao: '#ff5fd2', pocaomax: '#5fb6ff', curatotal: '#ffd84a' }
const STONE_COLORS: Partial<Record<ItemId, string>> = { pedrafogo: '#ff7b3d', pedraagua: '#4aa8ff', pedratrovao: '#ffe14a', pedrafolha: '#5fd06b', pedralua: '#b9a7ff', pedrasol: '#ffb02e' }
function ItemArt({ id, size }: { id: ItemId; size: number }) {
  const kind = ITEMS[id].kind
  let body: ReactNode
  if (kind === 'heal' || kind === 'cure') {
    const c = HEAL_COLORS[id] ?? '#c77dff'
    body = (
      <g>
        <rect x="12" y="3" width="8" height="5" rx="1.5" fill="#d9dde8" stroke="#55607a" strokeWidth="1.2" />
        <rect x="7" y="8" width="18" height="21" rx="5" fill={c} stroke="#3a3f55" strokeWidth="1.5" />
        <rect x="10" y="13" width="12" height="9" rx="2" fill="#ffffffd9" />
        {kind === 'cure' ? <path d="M16 14.5v6M13 17.5h6" stroke="#e0a400" strokeWidth="2.2" strokeLinecap="round" /> : <path d="M16 14.5v6M13 17.5h6" stroke={c} strokeWidth="2.2" strokeLinecap="round" />}
        <rect x="9.5" y="10" width="3" height="16" rx="1.5" fill="#ffffff55" />
      </g>
    )
  } else if (kind === 'key') {
    body = (
      <g>
        <rect x="4" y="7" width="24" height="18" rx="5" fill="#5fb6ff" stroke="#24406e" strokeWidth="1.5" />
        <text x="16" y="20.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff" fontFamily="sans-serif">XP</text>
      </g>
    )
  } else if (kind === 'revive') {
    body = <path d="M16 3 L27 16 L16 29 L5 16Z" fill={id === 'revivermax' ? '#ffd84a' : '#ffe9a0'} stroke="#a87b00" strokeWidth="1.5" />
  } else if (kind === 'stone') {
    body = <path d="M10 6 L22 5 L28 15 L21 27 L9 26 L4 15Z" fill={STONE_COLORS[id] ?? '#9ad'} stroke="#3a3f55" strokeWidth="1.5" />
  } else {
    body = (
      <g>
        <path d="M3 10 L9 16 L3 22Z M29 10 L23 16 L29 22Z" fill="#7be08a" stroke="#2f7a3e" strokeWidth="1.2" />
        <circle cx="16" cy="16" r="8" fill="#9ff0a8" stroke="#2f7a3e" strokeWidth="1.5" />
      </g>
    )
  }
  return (
    <svg className="item-img" width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      {body}
    </svg>
  )
}

// Retrato de líder/treinador: usa "lideres/<nome>.png" se existir; senão, um emblema com a cor do tipo.
const missingPortraits = new Set<string>()
export function Portrait({ name, color, label, size = 56 }: { name: string; color: string; label: ReactNode; size?: number }) {
  const src = `lideres/${name}.png`
  const [, force] = useState(0)
  if (!missingPortraits.has(src)) {
    return (
      <span className="portrait" style={{ width: size, height: size, background: `radial-gradient(circle at 50% 30%, #ffffffcc, ${color})` }}>
        <img src={src} alt="" onError={() => { missingPortraits.add(src); force((n) => n + 1) }} />
      </span>
    )
  }
  return (
    <span className="gym-emblem" style={{ width: size, height: size, background: color }}>
      {label}
    </span>
  )
}

// Selo de status (VEN, QUE, PAR, DOR, CGL) que fica do lado da barra de vida
export function StatusPill({ status }: { status?: Status }) {
  if (!status) return null
  const info = STATUS_INFO[status]
  return (
    <span className="status-pill" style={{ background: info.color }} title={info.label}>
      {info.short}
    </span>
  )
}

// Ícones originais simples para cada tipo (branco sobre a cor do tipo)
const TYPE_GLYPH: Record<PokeType, ReactNode> = {
  normal: <circle cx="12" cy="12" r="6" fill="none" stroke="#fff" strokeWidth="3" />,
  fogo: <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 2 4 1-3 1-5 1-8z" fill="#fff" />,
  agua: <path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#fff" />,
  grama: <g><path d="M5 19C5 9 11 5 20 4c-1 9-5 15-15 15z" fill="#fff" /><path d="M6 18l9-9" stroke="#0004" strokeWidth="1.6" /></g>,
  eletrico: <path d="M13 2 5 14h6l-2 8 9-12h-6l1-8z" fill="#fff" />,
  gelo: <g stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" fill="none" /></g>,
  lutador: <path d="M7 10h10v7a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM7 10V7a1.5 1.5 0 0 1 3 0v3M10 10V6a1.5 1.5 0 0 1 3 0v4M13 10V6a1.5 1.5 0 0 1 3 0v4" fill="#fff" stroke="#fff" strokeWidth="1" />,
  veneno: <g fill="#fff"><circle cx="12" cy="10" r="6" /><circle cx="7" cy="18" r="2.5" /><circle cx="15.5" cy="19" r="2" /><circle cx="10" cy="9" r="1.4" fill="#0005" /><circle cx="14" cy="9" r="1.4" fill="#0005" /></g>,
  terra: <path d="M2 19l6-9 4 5 3-4 7 8z" fill="#fff" />,
  voador: <path d="M3 15c6-1 10-5 12-11 2 6 1 11-3 14-3 2-6 1-9-3z M13 19c3 0 6-2 8-5-2 0-4 1-5 2" fill="#fff" />,
  psiquico: <g><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" fill="#fff" /><circle cx="12" cy="12" r="3" fill="#0006" /></g>,
  inseto: <g fill="#fff"><ellipse cx="12" cy="14" rx="5" ry="6.5" /><circle cx="12" cy="6" r="2.5" /><path d="M10.5 4 8 1.5M13.5 4 16 1.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /><path d="M12 8.5v11" stroke="#0004" strokeWidth="1.4" /></g>,
  pedra: <path d="M4 16 7 7l7-3 6 5-1 9-8 3z" fill="#fff" />,
  fantasma: <g><path d="M6 20V10a6 6 0 0 1 12 0v10l-2-2-2 2-2-2-2 2-2-2z" fill="#fff" /><circle cx="10" cy="11" r="1.4" fill="#0006" /><circle cx="14" cy="11" r="1.4" fill="#0006" /></g>,
  dragao: <path d="M4 20C6 10 12 4 20 4c-4 3-6 7-6 12-3-1-6 1-10 4z" fill="#fff" />,
  fada: <path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z" fill="#fff" />,
  aco: <g><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" fill="#fff" /><circle cx="12" cy="12" r="3.2" fill="#0005" /></g>,
  sombrio: <g><path d="M15 3a9 9 0 1 0 6 15A8 8 0 0 1 15 3z" fill="#fff" /></g>,
}

export function TypeIcon({ type, size = 28 }: { type: PokeType; size?: number }) {
  return (
    <span className="type-icon" style={{ width: size, height: size, background: TYPE_INFO[type].color }} title={TYPE_INFO[type].label}>
      <svg viewBox="0 0 24 24" width={size * 0.66} height={size * 0.66} aria-hidden>
        {TYPE_GLYPH[type]}
      </svg>
    </span>
  )
}

// Tela de detalhes de um golpe (abre por cima de tudo)
export function MoveDetails({ moveKey, onClose }: { moveKey: string; onClose: () => void }) {
  const m = MOVES[moveKey]
  const color = TYPE_INFO[m.type].color
  return (
    <div className="menu-overlay" onClick={onClose}>
      <div className="glass move-details" style={{ borderColor: color }} onClick={(e) => e.stopPropagation()}>
        <div className="move-details-head">
          <TypeIcon type={m.type} size={44} />
          <div>
            <strong>{m.name}</strong>
            <span className="small" style={{ color }}>{TYPE_INFO[m.type].label} · {m.power > 0 ? 'Dano' : 'Status'}</span>
          </div>
        </div>
        <div className="move-details-stats">
          <span>Poder <b>{m.power > 0 ? m.power : '—'}</b></span>
          <span>Precisão <b>{m.accuracy}%</b></span>
          <span>Acertos <b>{m.hits ? (m.hits[0] === m.hits[1] ? m.hits[0] : `${m.hits[0]}–${m.hits[1]}`) : 1}</b></span>
        </div>
        <p>{moveDescription(m)}</p>
        <button className="btn btn-primary" onClick={onClose}>Fechar</button>
      </div>
    </div>
  )
}
