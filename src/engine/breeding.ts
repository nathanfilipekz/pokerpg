// Creche: o Pokémon deixado lá gera ovos da forma básica da espécie
import { ALL_SPECIES, POKEDEX } from '../data/pokedex'
import { createMon, type Mon } from './pokemon'

const PREVO = new Map<number, number>()
for (const sp of ALL_SPECIES) {
  if (sp.evolution) PREVO.set(sp.evolution.to, sp.id)
  for (const [, to] of sp.stones ?? []) if (!PREVO.has(to)) PREVO.set(to, sp.id)
}
export function baseForm(id: number): number {
  let cur = id
  for (let i = 0; i < 5 && PREVO.has(cur); i++) cur = PREVO.get(cur)!
  return cur
}
export function canBreed(id: number): boolean {
  return !POKEDEX[id].legendary
}
export const WINS_PER_EGG = 5 // vitórias para aparecer um ovo
export const WINS_TO_HATCH = 8 // vitórias para o ovo chocar
export const EGG_SHINY_CHANCE = 1 / 64 // 4x mais que na natureza
export const MAX_EGGS = 6

export function hatch(speciesId: number): Mon {
  const mon = createMon(speciesId, 1)
  if (Math.random() < EGG_SHINY_CHANCE) mon.shiny = true
  return mon
}
