import { useState } from 'react'
import { generateTrainers, type Trainer } from '../engine/trainers'
import { useGame } from '../state/game'
import { TrainerArt } from './TrainerArt'
import { MonSprite, Ribbon } from './ui'

export function TrainersScreen({ onChallenge }: { onChallenge: (t: Trainer) => void }) {
  const { save } = useGame()
  const strongest = Math.max(...save.team.map((m) => m.level))
  const [list, setList] = useState(() => generateTrainers(3, save.badges.length, strongest))
  const canFight = save.team.some((m) => m.hp > 0)

  return (
    <div className="screen">
      <Ribbon>Treinadores</Ribbon>
      <p className="muted small">Treinadores da região querem batalhar. O nível deles acompanha o seu time.</p>
      <div className="list">
        {list.map((t) => {
          const maxLv = Math.max(...t.team.map((m) => m.level))
          return (
            <div key={t.id} className="gym-card">
              <TrainerArt cls={t.cls} female={t.female} />
              <div className="gym-info">
                <strong>{t.title}</strong>
                <div className="gym-team">
                  {t.team.map((m) => (
                    <span key={m.uid}>
                      <MonSprite speciesId={m.speciesId} size={26} />
                    </span>
                  ))}
                  <span className="muted small">até Nv {maxLv}</span>
                </div>
                <span className="muted small">Prêmio: ₽ {t.reward.toLocaleString('pt-BR')}</span>
              </div>
              <button className="btn btn-primary btn-small" disabled={!canFight} onClick={() => onChallenge(t)}>Batalhar</button>
            </div>
          )
        })}
      </div>
      {!canFight && <p className="warn">Cure seus Pokémon no Centro Pokémon antes de batalhar.</p>}
      <div className="stack">
        <button className="btn" onClick={() => setList(generateTrainers(3, save.badges.length, strongest))}>Procurar outros treinadores</button>
      </div>
    </div>
  )
}
