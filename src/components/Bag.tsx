import { useState } from 'react'
import { ITEM_TABS, ITEMS, ballLabel, type ItemId } from '../data/world'
import { canUseOn, applyItem } from '../engine/items'
import { addUnique, useGame } from '../state/game'
import { POKEDEX } from '../data/pokedex'
import { ItemIcon, MonRow, Ribbon } from './ui'

export function BagScreen() {
  const { save, update, pushEvolutions } = useGame()
  const [tab, setTab] = useState(ITEM_TABS[0].id)
  const [selected, setSelected] = useState<ItemId | null>(null)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)

  const kinds = ITEM_TABS.find((t) => t.id === tab)!.kinds
  const owned = (Object.keys(ITEMS) as ItemId[]).filter((id) => kinds.includes(ITEMS[id].kind) && (save.bag[id] ?? 0) > 0)

  function apply(id: ItemId, uid: string) {
    const mon = save.team.find((m) => m.uid === uid)
    if (!mon) return
    const r = applyItem(id, mon)
    setMsg({ text: r.message, ok: r.ok })
    if (!r.ok) return
    if (r.mon.speciesId !== mon.speciesId) pushEvolutions([{ from: mon.speciesId, to: r.mon.speciesId, shiny: mon.shiny, name: mon.nickname || POKEDEX[mon.speciesId].name }])
    update((s) => ({
      ...s,
      team: s.team.map((m) => (m.uid === uid ? r.mon : m)),
      bag: { ...s.bag, [id]: (s.bag[id] ?? 1) - 1 },
      seen: addUnique(s.seen, r.mon.speciesId),
      caught: addUnique(s.caught, r.mon.speciesId),
    }))
    if ((save.bag[id] ?? 0) <= 1) setSelected(null)
  }

  return (
    <div className="screen">
      <Ribbon>Mochila</Ribbon>
      <div className="subtabs">
        {ITEM_TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => { setTab(t.id); setSelected(null); setMsg(null) }}>
            {t.label}
          </button>
        ))}
      </div>

      {msg && <p className={`glass ${msg.ok ? 'ok' : 'warn'}`}>{msg.text}</p>}

      <div className="list">
        {owned.length === 0 && <p className="glass muted">Nenhum item desta aba. Compre no Pokémart.</p>}
        {owned.map((id) => {
          const it = ITEMS[id]
          return (
            <button key={id} className={`glass bag-item ${selected === id ? 'selected' : ''}`} onClick={() => { setSelected(selected === id ? null : id); setMsg(null) }}>
              <ItemIcon id={id} size={36} />
              <div className="bag-item-info">
                <strong>
                  {it.name} {it.kind === 'ball' && <span className="chance-pill">{ballLabel(it.value)}</span>}
                </strong>
                <span className="small muted">{it.description}</span>
              </div>
              <span className="bag-count">x{save.bag[id]}</span>
            </button>
          )
        })}
      </div>

      {selected && ITEMS[selected].kind === 'boost' && (
        <p className="glass small">{ITEMS[selected].name} só pode ser usado durante a batalha, pela Mochila. {ITEMS[selected].description}</p>
      )}

      {selected && ITEMS[selected].kind === 'ball' && (
        <p className="glass small">As Pokébolas são usadas na batalha, pela Mochila. Lá aparece a chance de captura contra o Pokémon da vez.</p>
      )}

      {selected && ITEMS[selected].kind === 'held' && (
        <p className="glass small">Para usar, entre em <b>Meu Time</b>, escolha o Pokémon e toque em <b>Opções → Segurar item</b>.</p>
      )}

      {selected && ITEMS[selected].kind === 'explore' && (
        <div className="glass small">
          <p>{ITEMS[selected].description}</p>
          {(selected === 'isca' ? save.lure : save.shinyBoost) ? (
            <p className="muted">Já está ativo: faltam {selected === 'isca' ? save.lure : save.shinyBoost} explorações.</p>
          ) : (
            <button className="btn btn-primary" onClick={() => {
              const id = selected
              update((s) => ({ ...s, bag: { ...s.bag, [id]: (s.bag[id] ?? 1) - 1 }, ...(id === 'isca' ? { lure: ITEMS[id].value } : { shinyBoost: ITEMS[id].value }) }))
              setMsg({ text: `${ITEMS[id].name} ativado!`, ok: true })
              if ((save.bag[id] ?? 0) <= 1) setSelected(null)
            }}>Usar agora</button>
          )}
        </div>
      )}

      {selected && ITEMS[selected].kind === 'key' && (
        <p className="glass small">{ITEMS[selected].name} está ativo: {ITEMS[selected].description}</p>
      )}

      {selected && !['ball', 'key', 'boost', 'held', 'explore'].includes(ITEMS[selected].kind) && (
        <div className="list" style={{ marginTop: 14 }}>
          <p className="small">Usar <b>{ITEMS[selected].name}</b> em qual Pokémon?</p>
          {save.team.map((m) => {
            const usable = canUseOn(selected, m)
            return (
              <div key={m.uid} className={usable ? '' : 'dim'}>
                <MonRow mon={m} onClick={() => apply(selected, m.uid)} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
