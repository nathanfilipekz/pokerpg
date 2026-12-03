import { type LeagueMember } from '../data/world'
import { RegionTabs } from './Regions'
import { getSettings } from '../state/settings'
import { POKEDEX } from '../data/pokedex'
import { TYPE_INFO } from '../data/types'
import { statsOf } from '../engine/pokemon'
import { currentRegion, isChampion, regionBadges, useGame } from '../state/game'
import { MonSprite, Portrait, Ribbon, TypeBadge } from './ui'

export function LeagueScreen({ onChallenge }: { onChallenge: (m: LeagueMember, index: number) => void }) {
  const { save } = useGame()
  const step = save.leagueStep ?? 0
  const region = currentRegion(save)
  const LEAGUE = region.league
  const badges = regionBadges(save, region.id)
  const unlocked = badges >= region.gyms.length || getSettings().unlockAll
  const alive = save.team.filter((m) => m.hp > 0).length
  const totalHp = save.team.reduce((s, m) => s + m.hp, 0)
  const maxHp = save.team.reduce((s, m) => s + statsOf(m).hp, 0)

  return (
    <div className="screen">
      <Ribbon>Liga Pokémon de {region.name}</Ribbon>
      <RegionTabs />
      {!unlocked ? (
        <div className="glass">
          <p>
            A Liga só abre para quem tem as <b>8 insígnias</b>. Você tem {badges}/8.
          </p>
          <p className="muted small">Vença todos os ginásios para desafiar a Elite 4 e o Campeão.</p>
        </div>
      ) : (
        <div className="glass">
          <p>
            Enfrente os 5 em sequência. <b>Não dá para curar no Centro Pokémon</b> no meio do caminho, só com itens da Mochila. Se perder, volta para o começo.
          </p>
          <p className="small muted">
            Seu time agora: {alive} Pokémon de pé · HP {totalHp}/{maxHp}
          </p>
        </div>
      )}

      {isChampion(save, region.id) && (
        <div className="glass champion-box">
          <strong>🏆 Você é o Campeão da Liga de {region.name}!</strong>
          <span className="small muted">
            Entradas no Hall da Fama: {(save.hallOfFame ?? []).filter((h) => (h.region ?? 'kanto') === region.id).length || 1}. Pode desafiar de novo quando quiser.
          </span>
        </div>
      )}

      <div className="list league-path">
        {LEAGUE.map((m, i) => {
          const done = i < step
          const current = unlocked && i === step
          const maxLv = Math.max(...m.team.map(([, lv]) => lv))
          return (
            <div key={m.id} className={`gym-card league-card ${done ? 'won' : ''} ${current ? 'current' : ''} ${!current && !done ? 'locked' : ''}`}>
              <div className="portrait-wrap">
                <Portrait name={m.portrait} color={TYPE_INFO[m.type].color} label={done ? '✓' : i + 1} />
                {done && <span className="portrait-won">✓</span>}
              </div>
              <div className="gym-info">
                <strong>
                  {m.title} {m.name}
                </strong>
                <div className="row-inline">
                  <TypeBadge type={m.type} />
                  <span className="muted small">até Nv {maxLv}</span>
                </div>
                {(current || done) && (
                  <div className="gym-team">
                    {m.team.map(([id], k) => (
                      <span key={k} title={POKEDEX[id].name}>
                        <MonSprite speciesId={id} size={28} />
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {current && (
                <button className="btn btn-primary btn-small" disabled={alive === 0} onClick={() => onChallenge(m, i)}>
                  {i === 0 ? 'Começar' : 'Próxima'}
                </button>
              )}
            </div>
          )
        })}
      </div>
      {unlocked && alive === 0 && <p className="glass warn">Seu time desmaiou. Use um Reviver da Mochila.</p>}
    </div>
  )
}
