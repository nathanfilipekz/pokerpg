import { POKEDEX, type Species } from '../data/pokedex'
import { abilityOf } from '../data/abilities'
import type { Status } from '../data/moves'
import type { PokeType } from '../data/types'

export type Mon = {
  uid: string
  speciesId: number
  nickname?: string
  level: number
  xp: number // XP total acumulado
  hp: number
  moves: string[] // até 4 chaves de MOVES (os golpes ativos)
  known?: string[] // todos os golpes que já aprendeu (para trocar depois)
  shiny?: boolean
  status?: Status
  sleepTurns?: number
  boosts?: Partial<Record<'atk' | 'def' | 'spd', number>> // mudanças de atributo durante a batalha (-6 a +6)
  held?: string // item que o Pokémon está segurando (chave de ITEMS)
  megaFrom?: number // durante a batalha: espécie original antes de megaevoluir
}

// Multiplicador de um atributo mudado na batalha: +1 = 1,5x, +2 = 2x, -1 = 0,67x...
export function boostMult(stage = 0): number {
  return stage >= 0 ? (2 + stage) / 2 : 2 / (2 - stage)
}

export const STATUS_INFO: Record<Status, { short: string; label: string; color: string; got: string }> = {
  veneno: { short: 'VEN', label: 'Envenenado', color: '#a33ea1', got: 'foi envenenado' },
  queimado: { short: 'QUE', label: 'Queimado', color: '#ee6a30', got: 'foi queimado' },
  paralisado: { short: 'PAR', label: 'Paralisado', color: '#e0b020', got: 'ficou paralisado' },
  dormindo: { short: 'DOR', label: 'Dormindo', color: '#8a8fa8', got: 'caiu no sono' },
  congelado: { short: 'CGL', label: 'Congelado', color: '#4fc3e8', got: 'foi congelado' },
}

// Tipos imunes a cada status
const IMMUNE: Record<Status, PokeType[]> = {
  veneno: ['veneno', 'aco'],
  queimado: ['fogo'],
  paralisado: ['eletrico'],
  dormindo: [],
  congelado: ['gelo'],
}

// Habilidades que impedem um status
const ABILITY_IMMUNE: Record<string, Status[]> = { insomnia: ['dormindo'], 'vital-spirit': ['dormindo'], limber: ['paralisado'], immunity: ['veneno'], 'water-veil': ['queimado'], 'magma-armor': ['congelado'] }
export function canGetStatus(mon: Mon, st: Status): boolean {
  if (ABILITY_IMMUNE[abilityOf(mon.speciesId)]?.includes(st)) return false
  return !mon.status && mon.hp > 0 && !POKEDEX[mon.speciesId].types.some((t) => IMMUNE[st].includes(t))
}

export type Stats = { hp: number; atk: number; def: number; spd: number }

export const MAX_LEVEL = 100

export function species(mon: Mon): Species {
  return POKEDEX[mon.speciesId]
}

export function displayName(mon: Mon): string {
  return mon.nickname || species(mon).name
}

export function statsOf(mon: Mon): Stats {
  const b = species(mon).base
  const L = mon.level
  const calc = (base: number) => Math.floor((base * 2 * L) / 100) + 5
  return {
    hp: Math.floor((b.hp * 2 * L) / 100) + L + 10,
    atk: calc(b.atk),
    def: calc(b.def),
    spd: calc(b.spd),
  }
}

// Curva de XP: total necessário para estar no nível n
export function xpForLevel(level: number): number {
  return Math.floor((4 * level ** 3) / 5)
}

// Todos os golpes que o Pokémon conhece (aprendidos até hoje)
export function knownMoves(mon: Mon): string[] {
  const fromLearnset = POKEDEX[mon.speciesId].learnset.filter(([lv]) => lv <= mon.level).map(([, m]) => m)
  return [...new Set([...(mon.known ?? []), ...mon.moves, ...fromLearnset])]
}

export function movesUpTo(speciesId: number, level: number): string[] {
  const learned = POKEDEX[speciesId].learnset.filter(([lv]) => lv <= level).map(([, m]) => m)
  const unique = [...new Set(learned)]
  return unique.slice(-4)
}

let counter = 0
export function newUid(): string {
  counter += 1
  return `${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 7)}`
}

export function createMon(speciesId: number, level: number): Mon {
  const mon: Mon = { uid: newUid(), speciesId, level, xp: xpForLevel(level), hp: 0, moves: movesUpTo(speciesId, level) }
  mon.hp = statsOf(mon).hp
  return mon
}

export function xpReward(defeated: Mon, trainer: boolean): number {
  const base = species(defeated).baseXp
  return Math.max(1, Math.floor((base * defeated.level) / 6 * (trainer ? 1.5 : 1)))
}

export type LevelEvent =
  | { kind: 'level'; level: number }
  | { kind: 'move'; move: string; replaced?: string }
  | { kind: 'evolve'; from: string; to: string }

// Dá XP e aplica subidas de nível, golpes novos e evolução. Retorna o Pokémon novo e os eventos.
export function gainXp(mon: Mon, amount: number, opts: { evolve?: boolean } = {}): { mon: Mon; events: LevelEvent[] } {
  let m: Mon = { ...mon, moves: [...mon.moves], xp: mon.xp + amount }
  const events: LevelEvent[] = []
  while (m.level < MAX_LEVEL && m.xp >= xpForLevel(m.level + 1)) {
    const oldMax = statsOf(m).hp
    m.level += 1
    const newMax = statsOf(m).hp
    m.hp = Math.min(newMax, m.hp + (newMax - oldMax))
    events.push({ kind: 'level', level: m.level })

    for (const [lv, move] of species(m).learnset) {
      if (lv === m.level && !m.moves.includes(move)) {
        let replaced: string | undefined
        if (m.moves.length >= 4) replaced = m.moves.shift()
        m.moves.push(move)
        m.known = [...new Set([...(m.known ?? []), ...(replaced ? [replaced] : []), move])]
        events.push({ kind: 'move', move, replaced })
      }
    }

    const evo = species(m).evolution
    if (opts.evolve !== false && evo && m.level >= evo.level) {
      const fromName = displayName(m)
      const oldMaxE = statsOf(m).hp
      m = { ...m, speciesId: evo.to }
      const newMaxE = statsOf(m).hp
      m.hp = Math.min(newMaxE, m.hp + (newMaxE - oldMaxE))
      events.push({ kind: 'evolve', from: fromName, to: POKEDEX[evo.to].name })
    }
  }
  return { mon: m, events }
}

// Evoluções por nível que ficaram pendentes (a batalha só evolui depois que termina)
export function applyLevelEvolutions(mon: Mon): Mon {
  let m = mon
  for (let evo = species(m).evolution; evo && m.level >= evo.level; evo = species(m).evolution) {
    const oldMax = statsOf(m).hp
    m = { ...m, speciesId: evo.to }
    const newMax = statsOf(m).hp
    m.hp = m.hp <= 0 ? 0 : Math.min(newMax, m.hp + (newMax - oldMax))
  }
  return m
}

export function healFull(mon: Mon): Mon {
  return { ...mon, hp: statsOf(mon).hp, status: undefined, sleepTurns: undefined }
}

// Evolução por pedra: devolve o Pokémon evoluído ou null se a pedra não funciona nele
export function evolveWithStone(mon: Mon, stone: string): Mon | null {
  const target = species(mon).stones?.find(([s]) => s === stone)
  if (!target) return null
  const oldMax = statsOf(mon).hp
  const evolved: Mon = { ...mon, speciesId: target[1], moves: [...mon.moves] }
  const newMax = statsOf(evolved).hp
  evolved.hp = mon.hp <= 0 ? 0 : Math.min(newMax, mon.hp + (newMax - oldMax))
  return evolved
}
