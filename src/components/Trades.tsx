import { useEffect, useState, useSyncExternalStore } from 'react'
import { POKEDEX } from '../data/pokedex'
import { acceptTrade, cancelTrade, claimTrade, createTrade, findTrade, getSession, myTrades, onSessionChange, type TradeRow } from '../engine/online'
import { displayName, healFull, newUid, type Mon } from '../engine/pokemon'
import { addUnique, useGame, type SaveData } from '../state/game'
import { sfx } from '../engine/audio'
import { MonSprite, Ribbon, TypeBadge } from './ui'

// Pokémon que evoluem ao serem trocados (como nos jogos originais)
const TRADE_EVO: Record<number, number> = { 64: 65, 67: 68, 75: 76, 93: 94, 525: 526, 533: 534, 588: 589, 616: 617, 708: 709, 710: 711, 10110: 10111 }

// Coloca o Pokémon recebido no PC (curado, com id novo e evolução por troca)
function receive(s: SaveData, mon: Mon): [SaveData, Mon] {
  let got: Mon = healFull({ ...mon, uid: newUid() })
  const evo = TRADE_EVO[got.speciesId]
  if (evo && POKEDEX[evo]) got = healFull({ ...got, speciesId: evo })
  const shinyCaught = got.shiny ? addUnique(s.shinyCaught ?? [], got.speciesId) : s.shinyCaught
  return [{ ...s, depot: [...s.depot, got], seen: addUnique(s.seen, got.speciesId), caught: addUnique(s.caught, got.speciesId), shinyCaught }, got]
}

function MonLine({ mon, children }: { mon: Mon; children?: React.ReactNode }) {
  return (
    <div className="trade-mon">
      <MonSprite speciesId={mon.speciesId} size={48} shiny={mon.shiny} />
      <div className="trade-mon-info">
        <strong>{displayName(mon)}{mon.shiny ? ' ✨' : ''}</strong>
        <span className="row-inline small">Nv {mon.level} {POKEDEX[mon.speciesId].types.map((t) => <TypeBadge key={t} type={t} />)}</span>
      </div>
      {children}
    </div>
  )
}

export function TradesScreen() {
  const { save, update } = useGame()
  const session = useSyncExternalStore(onSessionChange, getSession)
  const [mine, setMine] = useState<TradeRow[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'menu' | 'oferecer' | 'codigo'>('menu')
  const [code, setCode] = useState('')
  const [found, setFound] = useState<TradeRow | null>(null)

  async function run(fn: () => Promise<void>) {
    setBusy(true)
    setMsg(null)
    try {
      await fn()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e))
      sfx('error')
    } finally {
      setBusy(false)
    }
  }
  const refresh = () => run(async () => setMine(await myTrades()))
  useEffect(() => {
    if (session) void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id])

  if (!session) {
    return (
      <div className="screen">
        <Ribbon>Trocas</Ribbon>
        <div className="glass zone-info">
          <p>🔄 Troque Pokémon com seus amigos!</p>
          <p className="small muted">Para trocar, entre na sua conta em <b>Treinador › Perfil</b> (é grátis). Depois é só oferecer um Pokémon do PC e mandar o código para o amigo.</p>
        </div>
      </div>
    )
  }

  const offer = (mon: Mon) =>
    run(async () => {
      const c = await createTrade(mon, save.playerName)
      update((s) => ({ ...s, depot: s.depot.filter((m) => m.uid !== mon.uid) }))
      setMine(await myTrades())
      setMode('menu')
      setMsg(`Oferta criada! Mande o código ${c} para o seu amigo.`)
      sfx('buy')
    })

  const cancel = (t: TradeRow) =>
    run(async () => {
      if (await cancelTrade(t.code)) {
        update((s) => ({ ...s, depot: [...s.depot, healFull({ ...t.mon, uid: newUid() })] }))
        setMsg(`${displayName(t.mon)} voltou para o seu PC.`)
      } else setMsg('Alguém aceitou essa troca antes de você cancelar! Veja abaixo.')
      setMine(await myTrades())
    })

  const claim = (t: TradeRow) =>
    run(async () => {
      const row = await claimTrade(t.code)
      if (row?.partner_mon) {
        let got: Mon | null = null
        update((s) => {
          const [ns, m] = receive(s, row.partner_mon!)
          got = m
          return ns
        })
        sfx('caught')
        setMsg(`Você recebeu ${got ? displayName(got) : POKEDEX[row.partner_mon.speciesId].name} de ${row.partner_name}! Ele está no PC.`)
      }
      setMine(await myTrades())
    })

  const search = () =>
    run(async () => {
      const t = await findTrade(code)
      if (!t) setMsg('Código não encontrado (ou a troca já foi feita).')
      else if (t.owner === session.user.id) setMsg('Esse código é seu! Mande para um amigo.')
      setFound(t && t.owner !== session.user.id ? t : null)
    })

  const give = (mon: Mon) =>
    run(async () => {
      if (!found) return
      const row = await acceptTrade(found.code, mon, save.playerName)
      if (!row) {
        setMsg('Essa troca não está mais disponível.')
        setFound(null)
        return
      }
      let got: Mon | null = null
      update((s) => {
        const [ns, m] = receive({ ...s, depot: s.depot.filter((x) => x.uid !== mon.uid) }, row.mon)
        got = m
        return ns
      })
      sfx('caught')
      setMsg(`Troca feita! Você mandou ${displayName(mon)} e recebeu ${got ? displayName(got) : POKEDEX[row.mon.speciesId].name}. Ele está no PC.`)
      setFound(null)
      setCode('')
      setMode('menu')
    })

  return (
    <div className="screen">
      <Ribbon>Trocas</Ribbon>
      {msg && <p className="glass trade-msg">{msg}</p>}

      {mode === 'menu' && (
        <>
          <div className="stack">
            <button className="btn btn-primary btn-lg" disabled={busy} onClick={() => setMode('oferecer')}>📤 Oferecer um Pokémon</button>
            <button className="btn btn-lg" disabled={busy} onClick={() => setMode('codigo')}>📥 Tenho um código</button>
          </div>
          <div className="row-inline trade-head">
            <h3>Minhas ofertas</h3>
            <button className="btn btn-ghost btn-small" disabled={busy} onClick={refresh}>↻ Atualizar</button>
          </div>
          {!mine.length && <p className="muted small">Nenhuma oferta. Ofereça um Pokémon do PC e mande o código para um amigo.</p>}
          {mine.map((t) => (
            <div key={t.code} className="glass trade-card">
              <MonLine mon={t.mon}>
                <span className="trade-code">{t.code}</span>
              </MonLine>
              {t.status === 'open' ? (
                <div className="row-inline">
                  <span className="small muted">Esperando alguém aceitar...</span>
                  <button className="btn btn-small btn-red" disabled={busy} onClick={() => cancel(t)}>Cancelar</button>
                </div>
              ) : t.partner_mon ? (
                <div className="trade-done">
                  <span className="small">✅ {t.partner_name} trocou com você e mandou:</span>
                  <MonLine mon={t.partner_mon}>
                    <button className="btn btn-primary btn-small" disabled={busy} onClick={() => claim(t)}>Receber</button>
                  </MonLine>
                </div>
              ) : null}
            </div>
          ))}
          <p className="small muted">Kadabra, Machoke, Graveler e Haunter evoluem ao serem trocados!</p>
        </>
      )}

      {mode === 'oferecer' && (
        <>
          <button className="btn btn-ghost back" onClick={() => setMode('menu')}>‹ Trocas</button>
          <p className="small">Escolha um Pokémon do <b>PC</b>. Ele fica guardado até alguém aceitar (ou você cancelar).</p>
          {!save.depot.length && <p className="muted">Seu PC está vazio. Capture mais Pokémon primeiro!</p>}
          <div className="list">
            {save.depot.map((m) => (
              <MonLine key={m.uid} mon={m}>
                <button className="btn btn-small btn-primary" disabled={busy} onClick={() => offer(m)}>Oferecer</button>
              </MonLine>
            ))}
          </div>
        </>
      )}

      {mode === 'codigo' && (
        <>
          <button className="btn btn-ghost back" onClick={() => { setMode('menu'); setFound(null) }}>‹ Trocas</button>
          <div className="row-inline">
            <input className="search trade-input" placeholder="Código (ex.: K7PX2M)" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
            <button className="btn btn-primary" disabled={busy || code.trim().length < 6} onClick={search}>Buscar</button>
          </div>
          {found && (
            <>
              <div className="glass trade-card">
                <span className="small">{found.owner_name} está oferecendo:</span>
                <MonLine mon={found.mon} />
              </div>
              <p className="small">Escolha qual Pokémon do seu PC você manda em troca:</p>
              <div className="list">
                {save.depot.map((m) => (
                  <MonLine key={m.uid} mon={m}>
                    <button className="btn btn-small btn-primary" disabled={busy} onClick={() => give(m)}>Trocar</button>
                  </MonLine>
                ))}
              </div>
              {!save.depot.length && <p className="muted">Seu PC está vazio: guarde um Pokémon no PC para poder trocar.</p>}
            </>
          )}
        </>
      )}
    </div>
  )
}
