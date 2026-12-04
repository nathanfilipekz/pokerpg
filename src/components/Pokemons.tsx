import { sfx } from '../engine/audio'
import { useState } from 'react'
import { ALL_SPECIES, FORM_SPECIES, MEGA_OF, POKEDEX, dexNumber, type StoneId } from '../data/pokedex'
import { MOVES } from '../data/moves'
import { abilityDesc, abilityName, abilityOf } from '../data/abilities'
import { TYPE_INFO } from '../data/types'
import { ITEMS, type ItemId } from '../data/world'
import { displayName, evolveWithStone, healFull, knownMoves, statsOf, type Mon } from '../engine/pokemon'
import { addUnique, shinySpecies, useGame } from '../state/game'
import { ItemIcon, HpBar, MonRow, MonSprite, MoveDetails, StatusPill, TypeBadge, TypeIcon, XpBar, Ribbon } from './ui'
import { CenterArt } from './CenterArt'
import { DexDetail } from './DexDetail'

function MonDetail({ mon }: { mon: Mon }) {
  const st = statsOf(mon)
  const [info, setInfo] = useState<string | null>(null)
  return (
    <div className="mon-detail">
      <div className="detail-stats">
        <span>Ataque <b>{st.atk}</b></span>
        <span>Defesa <b>{st.def}</b></span>
        <span>Velocidade <b>{st.spd}</b></span>
      </div>
      <div className="ability-line small">
        <b>Habilidade: {abilityName(abilityOf(mon.speciesId))}</b> — {abilityDesc(abilityOf(mon.speciesId))}
      </div>
      {mon.held && <div className="small">Segurando: <b>{ITEMS[mon.held as ItemId]?.name}</b></div>}
      {MEGA_OF[mon.speciesId] && <div className="small">✨ Pode megaevoluir em <b>{MEGA_OF[mon.speciesId].map((id) => POKEDEX[id].name).join(' / ')}</b> segurando a Pedra Mega.</div>}
      <div className="small muted">Experiência</div>
      <XpBar mon={mon} />
      <div className="detail-moves">
        {mon.moves.map((k) => (
          <button key={k} className="move-chip" style={{ borderColor: TYPE_INFO[MOVES[k].type].color }} onClick={() => setInfo(k)} title="Ver detalhes">
            {MOVES[k].name} <small>{MOVES[k].power || 'St'}</small>
          </button>
        ))}
      </div>
      <p className="muted small">Toque num golpe para ver os detalhes.</p>
      {info && <MoveDetails moveKey={info} onClose={() => setInfo(null)} />}
    </div>
  )
}

export function TeamScreen() {
  const [moveInfo, setMoveInfo] = useState<string | null>(null)
  const { save, update, pushEvolutions } = useGame()
  const [selected, setSelected] = useState(save.team[0].uid)
  const [options, setOptions] = useState(false)
  const [panel, setPanel] = useState<null | 'moves' | 'nick' | 'held'>(null)
  const [nick, setNick] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const mon = save.team.find((m) => m.uid === selected) ?? save.team[0]
  const idx = save.team.findIndex((m) => m.uid === mon.uid)
  const st = statsOf(mon)
  const stones = (POKEDEX[mon.speciesId].stones ?? []).filter(([s]) => (save.bag[s] ?? 0) > 0)

  function makeLeader() {
    update((s) => ({ ...s, team: [mon, ...s.team.filter((m) => m.uid !== mon.uid)] }))
    setMsg(`${displayName(mon)} agora é o líder do time.`)
    setOptions(false)
  }
  function toDepot() {
    if (save.team.length <= 1) return
    update((s) => ({ ...s, team: s.team.filter((m) => m.uid !== mon.uid), depot: [...s.depot, mon] }))
    setMsg(`${displayName(mon)} foi guardado no PC.`)
    setSelected(save.team.find((m) => m.uid !== mon.uid)!.uid)
    setOptions(false)
  }
  function toggleMove(key: string) {
    const active = mon.moves.includes(key)
    if (active && mon.moves.length <= 1) return setMsg('O Pokémon precisa ter pelo menos 1 golpe.')
    if (!active && mon.moves.length >= 4) return setMsg('Máximo de 4 golpes. Desmarque um antes.')
    const moves = active ? mon.moves.filter((k) => k !== key) : [...mon.moves, key]
    update((s) => ({ ...s, team: s.team.map((m) => (m.uid === mon.uid ? { ...m, moves, known: knownMoves(mon) } : m)) }))
    setMsg(null)
  }
  // Itens de segurar: equipa (devolve o anterior para a mochila) ou tira
  function hold(id: ItemId | null) {
    update((s) => {
      const bag = { ...s.bag }
      const cur = mon.held as ItemId | undefined
      if (cur) bag[cur] = (bag[cur] ?? 0) + 1
      if (id) bag[id] = (bag[id] ?? 1) - 1
      return { ...s, bag, team: s.team.map((m) => (m.uid === mon.uid ? { ...m, held: id ?? undefined } : m)) }
    })
    setMsg(id ? `${displayName(mon)} agora segura ${ITEMS[id].name}.` : `${displayName(mon)} devolveu o item para a mochila.`)
    setPanel(null)
  }
  const heldInBag = (Object.keys(ITEMS) as ItemId[]).filter((id) => ITEMS[id].kind === 'held' && (save.bag[id] ?? 0) > 0)
  function saveNick() {
    const value = nick.trim().slice(0, 12)
    update((s) => ({ ...s, team: s.team.map((m) => (m.uid === mon.uid ? { ...m, nickname: value || undefined } : m)) }))
    setMsg(value ? `Agora ele se chama ${value}.` : 'Apelido removido.')
    setPanel(null)
    setOptions(false)
  }
  function applyStone(stone: StoneId) {
    const evolved = evolveWithStone(mon, stone)
    if (!evolved) return
    update((s) => ({
      ...s,
      team: s.team.map((m) => (m.uid === mon.uid ? evolved : m)),
      bag: { ...s.bag, [stone]: (s.bag[stone] ?? 1) - 1 },
      seen: addUnique(s.seen, evolved.speciesId),
      caught: addUnique(s.caught, evolved.speciesId),
    }))
    pushEvolutions([{ from: mon.speciesId, to: evolved.speciesId, shiny: mon.shiny, name: displayName(mon) }])
    setMsg(`${displayName(mon)} evoluiu para ${POKEDEX[evolved.speciesId].name}!`)
    setOptions(false)
  }

  return (
    <div className="screen">
      <Ribbon>Meu Time Pokémon</Ribbon>
      <div className="hero-card">
        <MonSprite speciesId={mon.speciesId} size={84} shiny={mon.shiny} />
        <div className="hero-info">
          <div className="mon-row-title">
            <strong>{mon.shiny && <span className="shiny-star">✨</span>}{displayName(mon)}</strong>
            <span className="muted">Nv {mon.level}</span>
          </div>
          <div className="hp-line">
            <HpBar hp={mon.hp} max={st.hp} />
            <StatusPill status={mon.status} />
          </div>
          <span className="small muted">HP {mon.hp}/{st.hp}{idx === 0 ? ' · Líder' : ''}</span>
          <div className="badges">{POKEDEX[mon.speciesId].types.map((t) => <TypeBadge key={t} type={t} />)}</div>
        </div>
        <button className="btn btn-primary btn-small" onClick={() => setOptions((o) => !o)}>Opções</button>
      </div>
      {options && (
        <div className="options-sheet">
          <button className="btn" onClick={() => setPanel(panel === 'moves' ? null : 'moves')}>Trocar golpes</button>
          <button className="btn" onClick={() => { setNick(mon.nickname ?? ''); setPanel(panel === 'nick' ? null : 'nick') }}>Dar apelido</button>
          <button className="btn" onClick={() => setPanel(panel === 'held' ? null : 'held')}>{mon.held ? `Item: ${ITEMS[mon.held as ItemId]?.name ?? mon.held}` : 'Segurar item'}</button>
          {panel === 'held' && (
            <div className="move-picker">
              {heldInBag.length === 0 && <p className="small muted">Nenhum item de segurar na mochila. Compre no Pokémart (aba Batalha).</p>}
              {heldInBag.map((id) => (
                <button key={id} className="move-option" onClick={() => hold(id)}>
                  <ItemIcon id={id} size={30} />
                  <strong>{ITEMS[id].name}</strong>
                  <span className="small muted">{ITEMS[id].description}</span>
                </button>
              ))}
              {mon.held && <button className="btn btn-ghost" onClick={() => hold(null)}>Tirar item</button>}
            </div>
          )}
          {panel === 'moves' && (
            <div className="move-picker">
              <p className="small muted">Marque até 4 golpes ativos ({mon.moves.length}/4):</p>
              {knownMoves(mon).map((k) => {
                const mv = MOVES[k]
                const on = mon.moves.includes(k)
                return (
                  <button key={k} className={`move-option ${on ? 'on' : ''}`} style={{ borderColor: TYPE_INFO[mv.type].color }} onClick={() => toggleMove(k)}>
                    <TypeIcon type={mv.type} size={30} />
                    <strong>{mv.name}</strong>
                    <span className="check">{on ? '✓' : ''}</span>
                    <span className="small" style={{ color: TYPE_INFO[mv.type].color }}>{TYPE_INFO[mv.type].label}</span>
                    <span className="small muted">{mv.power > 0 ? `Poder ${mv.power}` : 'Status'} · {mv.accuracy}%{mv.hits ? ` · ${mv.hits[0]}–${mv.hits[1]}x` : ''}</span>
                    <span className="move-info-btn" role="button" title="Detalhes" onClick={(e) => { e.stopPropagation(); setMoveInfo(k) }}>ⓘ</span>
                  </button>
                )
              })}
            </div>
          )}
          {moveInfo && <MoveDetails moveKey={moveInfo} onClose={() => setMoveInfo(null)} />}
          {panel === 'nick' && (
            <div className="row-inline nick-row">
              <input className="search" value={nick} maxLength={12} placeholder={POKEDEX[mon.speciesId].name} onChange={(e) => setNick(e.target.value)} />
              <button className="btn btn-primary btn-small" onClick={saveNick}>Salvar</button>
            </div>
          )}
          {idx > 0 && <button className="btn" onClick={makeLeader}>Tornar líder do time</button>}
          {save.team.length > 1 && <button className="btn" onClick={toDepot}>Guardar no PC</button>}
          {stones.map(([s, to]) => (
            <button key={s} className="btn" onClick={() => applyStone(s)}>
              Usar {ITEMS[s].name} → {POKEDEX[to].name}
            </button>
          ))}
        </div>
      )}
      <MonDetail mon={mon} />
      {msg && <p className="glass ok">{msg}</p>}
      <div className="list" style={{ marginTop: 14 }}>
        {save.team.map((m) => (
          <button key={m.uid} className={`team-line ${m.uid === mon.uid ? 'selected' : ''} ${m.hp <= 0 ? 'fainted' : ''}`} onClick={() => { setSelected(m.uid); setOptions(false) }}>
            <MonSprite speciesId={m.speciesId} size={36} shiny={m.shiny} />
            <span className="team-line-name">#{String(m.speciesId).padStart(3, '0')} - {displayName(m)}</span>
            <StatusPill status={m.status} />
            <span className="small">Nv {m.level}</span>
            <span className="badges">{POKEDEX[m.speciesId].types.map((t) => <TypeBadge key={t} type={t} />)}</span>
          </button>
        ))}
        {Array.from({ length: 6 - save.team.length }, (_, i) => <div key={i} className="team-line empty">Vaga livre</div>)}
      </div>
    </div>
  )
}

export function DepotScreen() {
  const { save, update } = useGame()
  const [swapFor, setSwapFor] = useState<string | null>(null)
  const [releasing, setReleasing] = useState<string | null>(null)
  const full = save.team.length >= 6

  function release(uid: string) {
    update((s) => ({ ...s, depot: s.depot.filter((m) => m.uid !== uid) }))
    setReleasing(null)
  }

  function toTeam(uid: string) {
    update((s) => {
      const mon = s.depot.find((m) => m.uid === uid)
      if (!mon || s.team.length >= 6) return s
      return { ...s, depot: s.depot.filter((m) => m.uid !== uid), team: [...s.team, mon] }
    })
  }
  function swap(depotUid: string, teamUid: string) {
    update((s) => {
      const d = s.depot.find((m) => m.uid === depotUid)
      const t = s.team.find((m) => m.uid === teamUid)
      if (!d || !t) return s
      return { ...s, team: s.team.map((m) => (m.uid === teamUid ? d : m)), depot: s.depot.map((m) => (m.uid === depotUid ? t : m)) }
    })
    setSwapFor(null)
  }

  if (swapFor) {
    const d = save.depot.find((m) => m.uid === swapFor)
    return (
      <div className="screen list">
        <p>Trocar <b>{d ? displayName(d) : ''}</b> por qual Pokémon do time?</p>
        {save.team.map((m) => <MonRow key={m.uid} mon={m} onClick={() => swap(swapFor, m.uid)} />)}
        <button className="btn btn-ghost" onClick={() => setSwapFor(null)}>Cancelar</button>
      </div>
    )
  }

  return (
    <div className="screen">
      <Ribbon>PC</Ribbon>
      <p className="muted small">{save.depot.length} guardados. Quando o time está cheio, as capturas vêm para cá.</p>
      <div className="list">
        {save.depot.length === 0 && <p className="muted">Nenhum Pokémon guardado ainda.</p>}
        {save.depot.map((m) => (
          <MonRow key={m.uid} mon={m}>
            {releasing === m.uid ? (
              <>
                <button className="btn btn-red btn-small" onClick={() => release(m.uid)}>Confirmar</button>
                <button className="btn btn-ghost btn-small" onClick={() => setReleasing(null)}>Cancelar</button>
              </>
            ) : (
              <>
                {full ? (
                  <button className="btn btn-small" onClick={() => setSwapFor(m.uid)}>Trocar</button>
                ) : (
                  <button className="btn btn-small" onClick={() => toTeam(m.uid)}>Pro time</button>
                )}
                <button className="btn btn-ghost btn-small" onClick={() => setReleasing(m.uid)}>Soltar</button>
              </>
            )}
          </MonRow>
        ))}
      </div>
    </div>
  )
}

const GENERATIONS = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea']

export function PokedexScreen() {
  const { save } = useGame()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<'normal' | 'shiny'>('normal')
  const [gen, setGen] = useState(save.region === 'johto' ? 2 : 1)
  const [detail, setDetail] = useState<number | null>(null)
  const q = query.trim().toLowerCase()
  const shinies = shinySpecies(save)
  const inGen = gen === 0 && !q ? FORM_SPECIES : ALL_SPECIES.filter((sp) => q || sp.generation === gen)
  const list = inGen.filter((sp) => !q || (save.seen.includes(sp.id) && sp.name.toLowerCase().includes(q)) || String(sp.id).includes(q))
  const genCaught = inGen.filter((sp) => save.caught.includes(sp.id)).length
  return (
    <div className="screen">
      <Ribbon>Pokédex</Ribbon>
      {detail !== null && <DexDetail id={detail} onClose={() => setDetail(null)} onGo={setDetail} />}
      <div className="subtabs dex-tabs">
        <button className={tab === 'normal' ? 'on' : ''} onClick={() => setTab('normal')}>Normal</button>
        <button className={tab === 'shiny' ? 'on' : ''} onClick={() => setTab('shiny')}>✨ Shiny</button>
      </div>
      <div className="region-tabs">
        {GENERATIONS.map((name, i) => (
          <button key={name} className={`region-tab ${gen === i + 1 ? 'on' : ''}`} onClick={() => { setGen(i + 1); setQuery('') }}>
            {i + 1}ª {name}
          </button>
        ))}
        <button className={`region-tab ${gen === 0 ? 'on' : ''}`} onClick={() => { setGen(0); setQuery('') }}>🌍 Formas regionais</button>
      </div>
      {!q && <p className="muted small">{gen === 0 ? 'Formas regionais' : GENERATIONS[gen - 1]}: capturados {genCaught} de {inGen.length}</p>}
      <p className="muted small">
        {tab === 'normal'
          ? `Vistos ${save.seen.length} · Capturados ${save.caught.length} de ${ALL_SPECIES.length}`
          : `Shiny capturados ${shinies.length} de ${ALL_SPECIES.length} · chance de 1 em 256 por encontro`}
      </p>
      <input className="search" placeholder="Buscar por nome ou número" value={query} onChange={(e) => setQuery(e.target.value)} />
      {tab === 'normal' ? (
        <div className="list">
          {list.map((sp) => {
            const seen = save.seen.includes(sp.id)
            const caught = save.caught.includes(sp.id)
            return (
              <button key={sp.id} className={`dex-line ${seen ? '' : 'unknown'}`} disabled={!seen} onClick={() => setDetail(sp.id)}>
                {seen ? <MonSprite speciesId={sp.id} size={40} /> : <div className="dex-unknown">?</div>}
                <div className="dex-line-info">
                  <strong>#{dexNumber(sp.id)} - {seen ? sp.name : '???'}</strong>
                  <div className="row-inline">
                    <span className={`dex-ball ${caught ? 'on' : ''}`} title={caught ? 'Capturado' : 'Não capturado'} />
                    {seen && sp.types.map((t) => <TypeBadge key={t} type={t} />)}
                    {shinies.includes(sp.id) && <span className="shiny-mini" title="Shiny capturado">✨</span>}
                    {seen && sp.legendary && <span className="legend-tag small">{sp.legendary === 2 ? '✦ Mítico' : '✦ Lendário'}</span>}
                  </div>
                </div>
                {seen && <span className="chev">›</span>}
              </button>
            )
          })}
        </div>
      ) : (
        <div className="shiny-grid">
          {list.map((sp) => {
            const got = shinies.includes(sp.id)
            const seen = save.seen.includes(sp.id)
            return (
              <div key={sp.id} className={`shiny-cell ${got ? 'got' : ''}`} title={got ? `${sp.name} shiny` : 'Ainda não capturado'}>
                <div className="shiny-sprite">
                  <MonSprite speciesId={sp.id} size={56} shiny />
                </div>
                <span className="small">#{dexNumber(sp.id)}</span>
                <span className="small shiny-name">{got || seen ? sp.name : '???'}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function CenterScreen() {
  const { save, update } = useGame()
  const [done, setDone] = useState(false)
  const [healing, setHealing] = useState(false)
  const hurt = save.team.some((m) => m.hp < statsOf(m).hp)
  const inLeague = (save.leagueStep ?? 0) > 0
  function heal() {
    sfx('heal')
    setHealing(true)
    setDone(false)
    window.setTimeout(() => {
      update((s) => ({ ...s, team: s.team.map(healFull), depot: s.depot.map(healFull) }))
      setHealing(false)
      setDone(true)
    }, save.team.length * 350 + 900)
  }
  return (
    <div className="screen">
      <Ribbon>Centro Pokémon</Ribbon>
      <CenterArt slots={save.team.length} healing={healing} healed={done} />
      <div className="glass center-talk">
        <p>{healing ? 'Um momento, estou cuidando dos seus Pokémon...' : done ? 'Pronto! Seus Pokémon estão com a saúde perfeita. Volte sempre!' : 'Olá! Bem-vindo ao Centro Pokémon. Quer que eu cure seus Pokémon?'}</p>
        {inLeague ? (
          <>
            <p className="warn">Você está no meio da Liga Pokémon. Curar aqui faz você desistir e recomeçar pela Elite 4.</p>
            <button className="btn btn-red btn-lg" disabled={healing} onClick={() => { update((s) => ({ ...s, leagueStep: 0 })); heal() }}>Desistir da Liga e curar</button>
          </>
        ) : (
          <button className="btn btn-primary btn-lg" onClick={heal} disabled={!hurt || healing}>{healing ? 'Curando...' : 'Curar o time'}</button>
        )}
        {!hurt && !done && !healing && <p className="muted small">Seu time já está com o HP cheio.</p>}
      </div>
    </div>
  )
}
