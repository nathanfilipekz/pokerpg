import { FUTURE_REGIONS, REGIONS } from '../data/world'
import { POKEDEX } from '../data/pokedex'
import { createMon } from '../engine/pokemon'
import { addUnique, currentRegion, regionUnlocked, useGame } from '../state/game'
import { MonSprite, TypeBadge } from './ui'

// Abas das regiões (Kanto, Johto...). Trocar de aba muda a região onde o jogador está.
export function RegionTabs() {
  const { save, update } = useGame()
  const cur = currentRegion(save)
  const locked = REGIONS.find((r) => !regionUnlocked(save, r.id))
  return (
    <>
      <div className="region-tabs">
        {REGIONS.map((r) => {
          const ok = regionUnlocked(save, r.id)
          return (
            <button
              key={r.id}
              className={`region-tab ${cur.id === r.id ? 'on' : ''}`}
              disabled={!ok}
              title={ok ? r.name : r.unlockText}
              onClick={() => update((s) => (s.region === r.id || (!s.region && r.id === 'kanto') ? s : { ...s, region: r.id, leagueStep: 0 }))}
            >
              {ok ? '' : '🔒 '}
              {r.name}
            </button>
          )
        })}
        {FUTURE_REGIONS.map((name) => (
          <button key={name} className="region-tab" disabled title="Em breve">
            🔒 {name}
          </button>
        ))}
      </div>
      {locked && cur.id === 'kanto' && <p className="muted small region-hint">{locked.unlockText}</p>}
    </>
  )
}

// Na primeira vez numa região nova, o jogador escolhe um dos iniciais de lá (o time continua o mesmo)
export function RegionStarterPick() {
  const { save, update } = useGame()
  const region = currentRegion(save)
  if (!region.starters || save.startersTaken?.includes(region.id)) return null
  function pick(id: number) {
    update((s) => {
      const mon = createMon(id, 10)
      const toTeam = s.team.length < 6
      return {
        ...s,
        team: toTeam ? [...s.team, mon] : s.team,
        depot: toTeam ? s.depot : [...s.depot, mon],
        seen: addUnique(s.seen, id),
        caught: addUnique(s.caught, id),
        startersTaken: [...(s.startersTaken ?? []), region.id],
      }
    })
  }
  return (
    <div className="glass region-starter">
      <h3>Bem-vindo a {region.name}!</h3>
      <p className="small">{region.professor ?? 'O Professor'} separou um Pokémon para você. Seu time continua o mesmo: este é um a mais.</p>
      <div className="starters">
        {region.starters.map((id) => (
          <button key={id} className="starter" onClick={() => pick(id)}>
            <MonSprite speciesId={id} size={64} />
            <strong>{POKEDEX[id].name}</strong>
            <div className="badges">{POKEDEX[id].types.map((t) => <TypeBadge key={t} type={t} />)}</div>
          </button>
        ))}
      </div>
      <p className="muted small">Ele vem no nível 10. {save.team.length >= 6 ? 'Seu time está cheio, então ele vai para o PC.' : ''}</p>
    </div>
  )
}
