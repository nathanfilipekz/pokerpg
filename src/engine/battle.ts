import { MOVES } from '../data/moves'
import { effectiveness } from '../data/types'
import { POKEDEX } from '../data/pokedex'
import { boostMult, species, statsOf, type Mon } from './pokemon'

export type AttackResult = {
  damage: number
  hit: boolean
  effect: number
  crit: boolean
}

// sure = não sorteia a precisão de novo (acertos extras de golpes de vários acertos)
export function calcAttack(attacker: Mon, defender: Mon, moveKey: string, rng = Math.random, sure = false): AttackResult {
  const move = MOVES[moveKey]
  if (!sure && rng() * 100 >= move.accuracy) return { damage: 0, hit: false, effect: 1, crit: false }
  if (move.power === 0) return { damage: 0, hit: true, effect: effectiveness(move.type, species(defender).types), crit: false }
  const a = statsOf(attacker)
  const d = statsOf(defender)
  const effect = effectiveness(move.type, species(defender).types)
  const stab = species(attacker).types.includes(move.type) ? 1.5 : 1
  const crit = rng() < 1 / 16
  const random = 0.85 + rng() * 0.15
  const atk = a.atk * boostMult(attacker.boosts?.atk)
  const def = d.def * boostMult(defender.boosts?.def)
  const base = (((2 * attacker.level) / 5 + 2) * move.power * (atk / def)) / 50 + 2
  const burn = attacker.status === 'queimado' ? 0.5 : 1
  const damage = effect === 0 ? 0 : Math.max(1, Math.floor(base * stab * effect * random * burn * (crit ? 1.5 : 1)))
  return { damage, hit: true, effect, crit }
}

// IA simples: escolhe o golpe que causa mais dano esperado, com um pouco de aleatoriedade
export function chooseEnemyMove(enemy: Mon, target: Mon, rng = Math.random): string {
  if (rng() < 0.25) return enemy.moves[Math.floor(rng() * enemy.moves.length)]
  let best = enemy.moves[0]
  let bestScore = -1
  for (const key of enemy.moves) {
    const m = MOVES[key]
    if (m.power === 0 && m.stat) {
      const who = m.stat.who === 'self' ? enemy : target
      const cur = who.boosts?.[m.stat.stat] ?? 0
      const room = m.stat.stages > 0 ? cur < 2 : cur > -2
      const score = room ? 40 : 0
      if (score > bestScore) {
        bestScore = score
        best = key
      }
      continue
    }
    if (m.power === 0) {
      const score = target.status ? 0 : 50 * (m.accuracy / 100)
      if (score > bestScore) {
        bestScore = score
        best = key
      }
      continue
    }
    const stab = POKEDEX[enemy.speciesId].types.includes(m.type) ? 1.5 : 1
    const hits = m.hits ? (m.hits[0] + m.hits[1]) / 2 : 1
    const score = m.power * hits * (m.accuracy / 100) * stab * effectiveness(m.type, species(target).types)
    if (score > bestScore) {
      bestScore = score
      best = key
    }
  }
  return best
}

export function catchChance(target: Mon, ballBonus: number): number {
  if (ballBonus >= 1000) return 1
  const max = statsOf(target).hp
  const hpFactor = 1 - (2 / 3) * (target.hp / max)
  const rate = species(target).catchRate / 255
  return Math.min(1, Math.max(0.03, hpFactor * rate * ballBonus * 1.4))
}

export function effectText(effect: number): string | null {
  if (effect === 0) return 'Não teve efeito...'
  if (effect > 1) return 'Foi super efetivo!'
  if (effect < 1) return 'Não foi muito efetivo...'
  return null
}
