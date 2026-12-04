import { MOVES } from '../data/moves'
import { effectiveness, type PokeType } from '../data/types'
import { POKEDEX } from '../data/pokedex'
import { boostMult, species, statsOf, type Mon } from './pokemon'
import { abilityOf } from '../data/abilities'

// Clima da batalha
export type Weather = 'chuva' | 'sol' | 'neve' | 'areia'
export const WEATHER_INFO: Record<Weather, { label: string; icon: string; start: string }> = {
  chuva: { label: 'Chuva', icon: '🌧️', start: 'Está chovendo.' },
  sol: { label: 'Sol forte', icon: '☀️', start: 'O sol está muito forte.' },
  neve: { label: 'Neve', icon: '❄️', start: 'Está nevando.' },
  areia: { label: 'Tempestade de areia', icon: '🌪️', start: 'Uma tempestade de areia está soprando.' },
}
// Clima de cada tipo de mapa (os de Johto em diante usam o desenho de um mapa de Kanto)
export const WEATHER_BY_ZONE: Record<string, Weather> = { lago: 'chuva', vulcao: 'sol', gelo: 'neve', montanha: 'areia' }
// Habilidades que mudam o clima ao entrar
export const WEATHER_ABILITY: Record<string, Weather> = { drizzle: 'chuva', drought: 'sol', 'sand-stream': 'areia', 'snow-warning': 'neve' }
const PINCH: Record<string, string> = { overgrow: 'grama', blaze: 'fogo', torrent: 'agua', swarm: 'inseto' }
const ABSORB: Record<string, string> = { 'water-absorb': 'agua', 'volt-absorb': 'eletrico', 'flash-fire': 'fogo' }
export function absorbs(defender: Mon, moveType: string): boolean {
  return ABSORB[abilityOf(defender.speciesId)] === moveType
}

export type AttackResult = {
  damage: number
  hit: boolean
  effect: number
  crit: boolean
}

// sure = não sorteia a precisão de novo (acertos extras de golpes de vários acertos)
// last = quem ataca foi o último no turno (Analítico)
export function calcAttack(attacker: Mon, defender: Mon, moveKey: string, rng = Math.random, sure = false, weather?: Weather, last = false): AttackResult {
  const move = MOVES[moveKey]
  const aAb = abilityOf(attacker.speciesId)
  const dAb = abilityOf(defender.speciesId)
  const acc = move.accuracy * (aAb === 'keen-eye' ? 1.1 : aAb === 'compound-eyes' ? 1.3 : aAb === 'hustle' ? 0.8 : 1)
  const noGuard = aAb === 'no-guard' || dAb === 'no-guard'
  if (!sure && !noGuard && rng() * 100 >= acc) return { damage: 0, hit: false, effect: 1, crit: false }
  if (move.power === 0) return { damage: 0, hit: true, effect: effectiveness(move.type, species(defender).types), crit: false }
  // Imunidades por habilidade
  // Pixelar / Refrigerar / Aerilizar: golpes Normais mudam de tipo
  const skin: Record<string, PokeType> = { pixilate: 'fada', refrigerate: 'gelo', aerilate: 'voador' }
  const mtype: PokeType = move.type === 'normal' && skin[aAb] ? skin[aAb] : move.type
  if ((dAb === 'levitate' && mtype === 'terra') || absorbs(defender, mtype)) return { damage: 0, hit: true, effect: 0, crit: false }
  const a = statsOf(attacker)
  const d = statsOf(defender)
  const dTypes0 = species(defender).types
  let effect = effectiveness(mtype, aAb === 'scrappy' && (mtype === 'normal' || mtype === 'lutador') ? dTypes0.filter((t) => t !== 'fantasma') : dTypes0)
  if (dAb === 'wonder-guard' && effect <= 1) effect = 0
  const stab = species(attacker).types.includes(mtype) ? (aAb === 'adaptability' ? 2 : 1.5) : 1
  const crit = rng() < (aAb === 'super-luck' ? 1 / 8 : 1 / 16)
  const random = 0.85 + rng() * 0.15
  const guts = aAb === 'guts' && !!attacker.status
  const atkMult = (aAb === 'huge-power' || aAb === 'pure-power' ? 2 : 1) * (guts || aAb === 'hustle' ? 1.5 : 1) * (weather === 'sol' && aAb === 'solar-power' ? 1.5 : 1) * ((weather === 'sol' && aAb === 'protosynthesis') || aAb === 'quark-drive' ? 1.3 : 1)
  const dTypes = species(defender).types
  const defMult = ((weather === 'neve' && dTypes.includes('gelo')) || (weather === 'areia' && dTypes.includes('pedra')) ? 1.5 : 1) * (dAb === 'marvel-scale' && defender.status ? 1.5 : 1)
  const atk = a.atk * boostMult(attacker.boosts?.atk) * atkMult
  const def = d.def * boostMult(defender.boosts?.def) * defMult
  // Poder do golpe: habilidades e clima
  let power = move.power
  if (PINCH[aAb] === mtype && attacker.hp <= statsOf(attacker).hp / 3) power *= 1.5
  if (mtype !== move.type) power *= 1.2
  if (aAb === 'sheer-force' && (move.effect || move.stat?.who === 'foe')) power *= 1.3
  if (aAb === 'tough-claws') power *= 1.3
  if (aAb === 'strong-jaw' && (moveKey === 'mordida' || moveKey === 'triturar')) power *= 1.5
  if (aAb === 'analytic' && last) power *= 1.3
  if (aAb === 'technician' && move.power <= 60) power *= 1.5
  if (weather === 'chuva') power *= mtype === 'agua' ? 1.5 : mtype === 'fogo' ? 0.5 : 1
  if (weather === 'sol') power *= mtype === 'fogo' ? 1.5 : mtype === 'agua' ? 0.5 : 1
  if (dAb === 'thick-fat' && (mtype === 'fogo' || mtype === 'gelo')) power *= 0.5
  if ((dAb === 'filter' || dAb === 'solid-rock' || dAb === 'prism-armor') && effect > 1) power *= 0.75
  if (aAb === 'tinted-lens' && effect > 0 && effect < 1) power *= 2
  if (dAb === 'multiscale' && defender.hp >= statsOf(defender).hp) power *= 0.5
  const base = (((2 * attacker.level) / 5 + 2) * power * (atk / def)) / 50 + 2
  const burn = attacker.status === 'queimado' && !guts ? 0.5 : 1
  const damage = effect === 0 ? 0 : Math.max(1, Math.floor(base * stab * effect * random * burn * (crit ? (aAb === 'sniper' ? 2.25 : 1.5) : 1)))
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
