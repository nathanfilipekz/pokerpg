import { useState } from 'react'
import { POKEDEX } from '../data/pokedex'
import { baseForm, canBreed, MAX_EGGS, WINS_PER_EGG, WINS_TO_HATCH } from '../engine/breeding'
import { displayName } from '../engine/pokemon'
import { useGame } from '../state/game'
import { MonRow, MonSprite, Ribbon } from './ui'

export function DaycareScreen() {
  const { save, update } = useGame()
  const [picking, setPicking] = useState(false)
  const dc = save.daycare
  const eggs = save.eggs ?? []
  const options = [...save.team, ...save.depot].filter((m) => canBreed(m.speciesId))

  function leave(uid: string) {
    if (save.team.length <= 1 && save.team[0]?.uid === uid) return
    update((s) => {
      const mon = [...s.team, ...s.depot].find((m) => m.uid === uid)!
      const team = s.team.filter((m) => m.uid !== uid)
      const depot = s.depot.filter((m) => m.uid !== uid)
      // quem estava na creche volta para o PC
      return { ...s, team, depot: s.daycare ? [...depot, s.daycare] : depot, daycare: mon, daycareWins: 0 }
    })
    setPicking(false)
  }
  function takeBack() {
    if (!dc) return
    update((s) => ({ ...s, daycare: undefined, daycareWins: 0, ...(s.team.length < 6 ? { team: [...s.team, dc] } : { depot: [...s.depot, dc] }) }))
  }

  return (
    <div className="screen">
      <Ribbon>Creche Pokémon</Ribbon>
      <p className="glass small">
        Deixe um Pokémon aqui. A cada <b>{WINS_PER_EGG} vitórias</b> aparece um ovo da forma básica dele, e o ovo choca depois de mais <b>{WINS_TO_HATCH} vitórias</b>. Filhotes nascem no nível 1 e têm <b>4x mais chance de ser shiny</b>. Lendários não deixam ovos.
      </p>
      <div className="glass daycare-slot">
        {dc ? (
          <>
            <MonSprite speciesId={dc.speciesId} size={72} shiny={dc.shiny} />
            <div>
              <strong>{displayName(dc)}</strong> <span className="muted">Nv {dc.level}</span>
              <p className="small muted">Ovos de: {POKEDEX[baseForm(dc.speciesId)].name} · próximo ovo em {WINS_PER_EGG - (save.daycareWins ?? 0)} vitória(s)</p>
              <div className="row">
                <button className="btn btn-small" onClick={() => setPicking((v) => !v)}>Trocar</button>
                <button className="btn btn-small btn-ghost" onClick={takeBack}>Pegar de volta</button>
              </div>
            </div>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => setPicking((v) => !v)}>Deixar um Pokémon na creche</button>
        )}
      </div>
      {picking && (
        <div className="list">
          <p className="small muted">Escolha quem fica na creche (do time ou do PC):</p>
          {options.map((m) => (
            <MonRow key={m.uid} mon={m} onClick={() => leave(m.uid)} />
          ))}
        </div>
      )}
      <h3 className="cfg-title">Ovos ({eggs.length}/{MAX_EGGS})</h3>
      {eggs.length === 0 && <p className="muted small">Nenhum ovo ainda.</p>}
      <div className="egg-grid">
        {eggs.map((e) => (
          <div key={e.id} className="glass egg">
            <span className="egg-icon">🥚</span>
            <span className="small">Choca em {e.left} vitória(s)</span>
          </div>
        ))}
      </div>
    </div>
  )
}
