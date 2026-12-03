import { useState } from 'react'
import { ROCKET_CHAPTERS, type RocketChapter } from '../data/rocket'
import { ITEMS } from '../data/world'
import { POKEDEX } from '../data/pokedex'
import { useGame } from '../state/game'
import { Portrait, Ribbon } from './ui'
import { TrainerArt } from './TrainerArt'

export type RocketFight = { chapter: RocketChapter; step: number }

function prizeText(c: RocketChapter): string {
  const parts = [`₽ ${c.prize.money.toLocaleString('pt-BR')}`]
  for (const [id, n] of c.prize.items ?? []) parts.push(`${n}× ${ITEMS[id].name}`)
  if (c.prize.mon) parts.push(`${POKEDEX[c.prize.mon[0]].name} Nv ${c.prize.mon[1]}`)
  return parts.join(' · ')
}

export function RocketScreen({ onChallenge }: { onChallenge: (f: RocketFight) => void }) {
  const { save } = useGame()
  const progress = save.rocket ?? {}
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="screen">
      <Ribbon>Equipe Rocket</Ribbon>
      <p className="muted small">Uma organização criminosa está espalhando caos por Kanto. Cada capítulo libera com mais insígnias.</p>
      <div className="list">
        {ROCKET_CHAPTERS.map((c, i) => {
          const won = progress[c.id] ?? 0
          const done = won >= c.battles.length
          const prevDone = i === 0 || (progress[ROCKET_CHAPTERS[i - 1].id] ?? 0) >= ROCKET_CHAPTERS[i - 1].battles.length
          const locked = save.badges.length < c.badges || !prevDone
          const isOpen = open === c.id && !locked
          const next = c.battles[won]
          return (
            <div key={c.id} className={`glass rocket-card ${done ? 'done' : ''} ${locked ? 'locked' : ''}`}>
              <button className="rocket-head" onClick={() => setOpen(isOpen ? null : c.id)} disabled={locked}>
                <span className="rocket-num">{done ? '✓' : locked ? '🔒' : c.id}</span>
                <span className="rocket-title">
                  <strong>Capítulo {c.id}: {c.title}</strong>
                  <span className="small muted">
                    {locked
                      ? !prevDone
                        ? 'Termine o capítulo anterior'
                        : `Precisa de ${c.badges} ${c.badges === 1 ? 'insígnia' : 'insígnias'}`
                      : done
                        ? 'Concluído'
                        : `Batalhas ${won}/${c.battles.length}`}
                  </span>
                </span>
              </button>
              {isOpen && (
                <div className="rocket-body">
                  {(done ? c.outro : won === 0 ? c.intro : []).map((t, k) => (
                    <p key={k} className="rocket-line">{t}</p>
                  ))}
                  {!done && next && (
                    <div className="rocket-foe">
                      {next.portrait ? <Portrait name={next.portrait} color="#1d1d2b" label="R" /> : <TrainerArt cls="rocket" female={!!next.female} size={56} />}
                      <div>
                        <strong>{next.title}</strong>
                        <p className="small">"{next.line}"</p>
                        <p className="small muted">{next.team.length} Pokémon · até Nv {Math.max(...next.team.map((t) => t[1]))}</p>
                      </div>
                    </div>
                  )}
                  {!done && (
                    <button className="btn btn-primary" onClick={() => onChallenge({ chapter: c, step: won })}>
                      Enfrentar {next.title}
                    </button>
                  )}
                  <p className="small muted">Prêmio do capítulo: {prizeText(c)}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
