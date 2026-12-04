import { useState } from 'react'
import { ALL_SPECIES, FORM_SPECIES, MEGA_OF, POKEDEX, STARTERS, dexNumber } from '../data/pokedex'
import { MOVES } from '../data/moves'
import { abilityDesc, abilityName, abilityOf } from '../data/abilities'
import { ITEMS, REGIONS } from '../data/world'
import { DAYTIME_INFO, extraIn, timeOnly } from '../engine/daytime'
import { LEGENDS } from './Maps'
import { useGame } from '../state/game'
import { MonSprite, TypeBadge } from './ui'

// De qual Pokémon cada espécie evolui (e como)
type Link = { from: number; how: string }
const PREVO: Record<number, Link> = {}
for (const sp of [...ALL_SPECIES, ...FORM_SPECIES]) {
  if (sp.evolution) PREVO[sp.evolution.to] ??= { from: sp.id, how: `Nv ${sp.evolution.level}` }
  for (const [stone, to] of sp.stones ?? []) PREVO[to] ??= { from: sp.id, how: ITEMS[stone].name }
}
function nextOf(id: number): { to: number; how: string }[] {
  const sp = POKEDEX[id]
  const out: { to: number; how: string }[] = []
  if (sp.evolution) out.push({ to: sp.evolution.to, how: `Nv ${sp.evolution.level}` })
  for (const [stone, to] of sp.stones ?? []) out.push({ to, how: ITEMS[stone].name })
  return out
}
function rootOf(id: number): number {
  let cur = id
  for (let i = 0; i < 5 && PREVO[cur]; i++) cur = PREVO[cur].from
  return cur
}

// Onde a espécie aparece: mapas (com dia/noite), lendários e iniciais
export function whereToFind(id: number): string[] {
  const out: string[] = []
  const only = timeOnly(id)
  for (const r of REGIONS) {
    for (const m of r.maps) if (m.encounters.some(([x]) => x === id)) out.push(`${r.name} · ${m.name}${only ? ` (${DAYTIME_INFO[only].icon} só de ${DAYTIME_INFO[only].label.toLowerCase()})` : ''}`)
  }
  for (const e of extraIn(id)) {
    const r = REGIONS.find((x) => x.id === e.region)
    if (r) out.push(`${r.name} · todos os mapas de terra (${DAYTIME_INFO[e.t].icon} ${DAYTIME_INFO[e.t].label.toLowerCase()})`)
  }
  for (const l of LEGENDS.filter((x) => x.id === id)) {
    for (const r of REGIONS) {
      const m = r.maps.find((z) => z.id === l.zone)
      if (m) out.push(`${r.name} · ${m.name} (lendário, raro)`)
    }
  }
  if (STARTERS.includes(id)) out.push('Kanto · Pokémon inicial')
  for (const r of REGIONS) if (r.starters?.includes(id)) out.push(`${r.name} · Pokémon inicial (${r.professor ?? 'professor'})`)
  return [...new Set(out)]
}

const STAT_ROWS: [keyof (typeof POKEDEX)[number]['base'], string][] = [['hp', 'Vida'], ['atk', 'Ataque'], ['def', 'Defesa'], ['spd', 'Velocidade']]

export function DexDetail({ id, onClose, onGo }: { id: number; onClose: () => void; onGo: (id: number) => void }) {
  const { save } = useGame()
  const [shiny, setShiny] = useState(false)
  const sp = POKEDEX[id]
  const caught = save.caught.includes(id)
  const ab = abilityOf(id)
  const where = whereToFind(id)
  const prevo = PREVO[id]

  // Linha evolutiva a partir da raiz (com galhos, ex.: Eevee)
  const root = rootOf(id)
  const stages: { id: number; how?: string }[][] = [[{ id: root }]]
  for (let i = 0; i < 3; i++) {
    const next = stages[i].flatMap((n) => nextOf(n.id).map((x) => ({ id: x.to, how: x.how })))
    if (!next.length) break
    stages.push(next)
  }
  const seenOrCaught = (x: number) => save.seen.includes(x) || save.caught.includes(x)

  return (
    <div className="dex-detail-overlay" onClick={onClose}>
      <div className="dex-detail glass" onClick={(e) => e.stopPropagation()}>
        <button className="btn btn-ghost btn-small dex-close" onClick={onClose}>✕</button>
        <div className="dex-hero">
          <button className="dex-hero-sprite" onClick={() => setShiny(!shiny)} title="Toque para ver a versão shiny">
            <MonSprite speciesId={id} size={120} shiny={shiny} />
            <span className="small muted">{shiny ? '✨ Shiny' : 'Toque: ver shiny'}</span>
          </button>
          <div>
            <p className="muted small">#{dexNumber(id)} · {sp.baseOf ? `forma regional de ${POKEDEX[sp.baseOf].name}` : `${sp.generation ?? 1}ª geração`}</p>
            <h2>{sp.name}</h2>
            <div className="row-inline">{sp.types.map((t) => <TypeBadge key={t} type={t} />)}</div>
            {sp.legendary && <span className="legend-tag small">{sp.legendary === 2 ? '✦ Mítico' : '✦ Lendário'}</span>}
            <p className="small">{caught ? '● Capturado' : '○ Ainda não capturado'}</p>
          </div>
        </div>

        <h3 className="dex-h">Atributos base</h3>
        {STAT_ROWS.map(([k, label]) => (
          <div key={k} className="dex-stat">
            <span>{label}</span>
            <b>{sp.base[k]}</b>
            <div className="dex-stat-bar"><i style={{ width: `${Math.min(100, (sp.base[k] / 160) * 100)}%` }} /></div>
          </div>
        ))}
        <p className="small muted">Facilidade de captura: {sp.catchRate >= 150 ? 'fácil' : sp.catchRate >= 60 ? 'média' : sp.catchRate >= 20 ? 'difícil' : 'muito difícil'}</p>

        {ab && (
          <>
            <h3 className="dex-h">Habilidade</h3>
            <p><b>{abilityName(ab)}</b>{abilityDesc(ab) ? ` · ${abilityDesc(ab)}` : ''}</p>
          </>
        )}

        <h3 className="dex-h">Onde encontrar</h3>
        {where.length ? (
          <ul className="dex-where">{where.map((w) => <li key={w}>{w}</li>)}</ul>
        ) : (
          <p className="small">{prevo ? `Não aparece na natureza: evolua ${seenOrCaught(prevo.from) ? POKEDEX[prevo.from].name : '???'} (${prevo.how}).` : 'Não aparece na natureza. Tente a Creche (ovos) ou trocas.'}</p>
        )}

        {stages.length > 1 && (
          <>
            <h3 className="dex-h">Evolução</h3>
            <div className="dex-evo">
              {stages.map((row, i) => (
                <div key={i} className="dex-evo-stage">
                  {row.map((n) => (
                    <button key={n.id} className={`dex-evo-mon ${n.id === id ? 'on' : ''}`} onClick={() => seenOrCaught(n.id) && onGo(n.id)}>
                      {n.how && <span className="dex-evo-how">→ {n.how}</span>}
                      {seenOrCaught(n.id) ? <MonSprite speciesId={n.id} size={48} /> : <div className="dex-unknown">?</div>}
                      <span className="small">{seenOrCaught(n.id) ? POKEDEX[n.id].name : '???'}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {!!MEGA_OF[id]?.length && (
          <>
            <h3 className="dex-h">Megaevolução</h3>
            <div className="dex-evo-stage">
              {MEGA_OF[id].map((m) => (
                <div key={m} className="dex-evo-mon">
                  <MonSprite speciesId={m} size={56} />
                  <span className="small">{POKEDEX[m].name}</span>
                </div>
              ))}
            </div>
            <p className="small muted">Equipe a Pedra Mega para megaevoluir na batalha.</p>
          </>
        )}

        <h3 className="dex-h">Golpes por nível</h3>
        <div className="dex-moves">
          {[...sp.learnset].sort((a, b) => a[0] - b[0]).map(([lv, key]) => MOVES[key] && (
            <div key={`${lv}-${key}`} className="dex-move">
              <span className="small muted">Nv {lv}</span>
              <span>{MOVES[key].name}</span>
              <TypeBadge type={MOVES[key].type} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

