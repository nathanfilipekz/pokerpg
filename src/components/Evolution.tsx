import { sfx } from '../engine/audio'
import { useEffect, useState } from 'react'
import { POKEDEX } from '../data/pokedex'
import { useGame } from '../state/game'
import { MonSprite } from './ui'

// Tela de evolução: a silhueta pisca entre a forma antiga e a nova, cada vez mais rápido
export function EvolutionOverlay() {
  const { evolutions, shiftEvolution } = useGame()
  const evo = evolutions[0]
  const [stage, setStage] = useState<'evolving' | 'done'>('evolving')

  useEffect(() => {
    if (!evo) return
    setStage('evolving')
    const t = window.setTimeout(() => {
      setStage('done')
      sfx('evolve')
    }, 3200)
    return () => window.clearTimeout(t)
  }, [evo])

  if (!evo) return null
  const toName = POKEDEX[evo.to].name
  return (
    <div className="evo-overlay">
      <div className="evo-rays" />
      <p className="evo-text">{stage === 'evolving' ? `O quê? ${evo.name} está evoluindo!` : `Parabéns! ${evo.name} evoluiu para ${toName}!`}</p>
      <div className={`evo-stage ${stage}`}>
        <div className="evo-old">
          <MonSprite speciesId={evo.from} size={150} shiny={evo.shiny} />
        </div>
        <div className="evo-new">
          <MonSprite speciesId={evo.to} size={150} shiny={evo.shiny} />
        </div>
        {stage === 'done' && <span className="evo-flash" />}
      </div>
      {stage === 'done' && (
        <button className="btn btn-primary btn-lg" onClick={shiftEvolution}>Continuar</button>
      )}
    </div>
  )
}
