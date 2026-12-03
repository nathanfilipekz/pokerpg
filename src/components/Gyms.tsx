import { type Gym } from '../data/world'
import { RegionTabs } from './Regions'
import { getSettings } from '../state/settings'
import { POKEDEX } from '../data/pokedex'
import { TYPE_INFO } from '../data/types'
import { currentRegion, useGame } from '../state/game'
import { MonSprite, Portrait, TypeBadge, Ribbon } from './ui'

export function GymsScreen({ onChallenge }: { onChallenge: (gym: Gym) => void }) {
  const { save } = useGame()
  const canFight = save.team.some((m) => m.hp > 0)
  const region = currentRegion(save)
  const GYMS = region.gyms
  return (
    <div className="screen">
      <Ribbon>Ginásios de {region.name}</Ribbon>
      <RegionTabs />
      <p className="muted small">Vença em ordem. Cada insígnia libera um mapa novo.</p>
      <div className="list">
        {GYMS.map((g, i) => {
          const won = save.badges.includes(g.id)
          const unlocked = i === 0 || save.badges.includes(GYMS[i - 1].id) || getSettings().unlockAll
          const maxLv = Math.max(...g.team.map(([, lv]) => lv))
          return (
            <div key={g.id} className={`gym-card ${won ? 'won' : ''} ${unlocked ? '' : 'locked'}`}>
              <div className="portrait-wrap">
                <Portrait name={g.portrait} color={TYPE_INFO[g.type].color} label={won ? '★' : i + 1} />
                {won && <span className="portrait-won">★</span>}
              </div>
              <div className="gym-info">
                <strong>Ginásio {g.city}</strong>
                <span>Líder: {g.leader}</span>
                <div className="row-inline">
                  <TypeBadge type={g.type} />
                  <span className="muted small">{g.badge}</span>
                </div>
                {unlocked && (
                  <div className="gym-team">
                    {g.team.map(([id, lv], k) => (
                      <span key={k} title={`${POKEDEX[id].name} Nv ${lv}`}>
                        <MonSprite speciesId={id} size={28} />
                      </span>
                    ))}
                    <span className="muted small">até Nv {maxLv}</span>
                  </div>
                )}
              </div>
              <div>
                {won ? (
                  <button className="btn btn-small" disabled={!canFight} onClick={() => onChallenge(g)}>Revanche</button>
                ) : unlocked ? (
                  <button className="btn btn-primary btn-small" disabled={!canFight} onClick={() => onChallenge(g)}>Desafiar</button>
                ) : (
                  <span className="muted">🔒</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {!canFight && <p className="warn">Cure seus Pokémon no Centro Pokémon antes de desafiar.</p>}
    </div>
  )
}
