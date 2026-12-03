import { MOVES } from '../data/moves'
import { POKEDEX } from '../data/pokedex'
import { ITEMS, type ItemId } from '../data/world'
import { displayName, evolveWithStone, gainXp, statsOf, xpForLevel, type Mon, MAX_LEVEL } from './pokemon'

export type UseResult = { ok: true; mon: Mon; message: string } | { ok: false; message: string }

// Usa um item num Pokémon fora da batalha (cura, reviver, pedra, doce raro)
export function applyItem(id: ItemId, mon: Mon): UseResult {
  const item = ITEMS[id]
  const name = displayName(mon)
  const max = statsOf(mon).hp

  if (item.kind === 'heal') {
    if (mon.hp <= 0) return { ok: false, message: `${name} está desmaiado. Use um Reviver.` }
    if (mon.hp >= max) return { ok: false, message: `${name} já está com o HP cheio.` }
    const hp = Math.min(max, mon.hp + item.value)
    return { ok: true, mon: { ...mon, hp }, message: `${name} recuperou ${hp - mon.hp} de HP.` }
  }

  if (item.kind === 'cure') {
    if (!mon.status) return { ok: false, message: `${name} não tem nenhum status para curar.` }
    return { ok: true, mon: { ...mon, status: undefined, sleepTurns: undefined }, message: `${name} está curado!` }
  }

  if (item.kind === 'revive') {
    if (mon.hp > 0) return { ok: false, message: `${name} não está desmaiado.` }
    const hp = Math.max(1, Math.floor(max * item.value))
    return { ok: true, mon: { ...mon, hp, status: undefined, sleepTurns: undefined }, message: `${name} foi revivido com ${hp} de HP!` }
  }

  if (item.kind === 'stone') {
    const evolved = evolveWithStone(mon, id)
    if (!evolved) return { ok: false, message: `A ${item.name} não tem efeito em ${name}.` }
    return { ok: true, mon: evolved, message: `${name} evoluiu para ${POKEDEX[evolved.speciesId].name}!` }
  }

  if (item.kind === 'candy') {
    if (mon.level >= MAX_LEVEL) return { ok: false, message: `${name} já está no nível máximo.` }
    const { mon: up, events } = gainXp(mon, xpForLevel(mon.level + 1) - mon.xp)
    const extra = events
      .map((e) => (e.kind === 'move' ? `Aprendeu ${MOVES[e.move].name}.` : e.kind === 'evolve' ? `Evoluiu para ${e.to}!` : ''))
      .filter(Boolean)
      .join(' ')
    return { ok: true, mon: up, message: `${name} subiu para o nível ${up.level}! ${extra}`.trim() }
  }

  return { ok: false, message: 'Esse item só pode ser usado na batalha.' }
}

// O item pode ter efeito nesse Pokémon? (para destacar na lista)
export function canUseOn(id: ItemId, mon: Mon): boolean {
  return applyItem(id, mon).ok
}
