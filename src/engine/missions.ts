import type { PokeType } from '../data/types'
import { TYPE_INFO } from '../data/types'
import { ITEMS, type ItemId } from '../data/world'

// Missões diárias: 3 por dia, sorteadas pela data (iguais o dia todo para o mesmo save)
export type MissionKind = 'wild' | 'catch' | 'trainer' | 'catchType' | 'evolve'
export type Mission = {
  id: string
  kind: MissionKind
  type?: PokeType
  target: number
  progress: number
  reward: { money: number; item?: ItemId; qty?: number }
  claimed: boolean
}
export type DailyMissions = { date: string; list: Mission[] }
export type MissionEvent = { kind: MissionKind; type?: PokeType; n?: number }

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Gerador de números com semente, para o sorteio ser o mesmo o dia inteiro
function seeded(seedText: string) {
  let h = 2166136261
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const COMMON_TYPES: PokeType[] = ['normal', 'agua', 'grama', 'fogo', 'inseto', 'voador', 'veneno', 'eletrico', 'pedra', 'terra', 'psiquico']

export function generateMissions(saveId: string, badges: number, date = today()): DailyMissions {
  const rnd = seeded(`${saveId}:${date}`)
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)]
  const scale = 1 + badges * 0.35 // prêmios crescem com o progresso
  const pool: (() => Omit<Mission, 'id' | 'progress' | 'claimed'>)[] = [
    () => ({ kind: 'wild', target: 5 + Math.floor(rnd() * 6), reward: { money: Math.round(800 * scale), item: 'superpocao', qty: 2 } }),
    () => ({ kind: 'catch', target: 2 + Math.floor(rnd() * 3), reward: { money: Math.round(600 * scale), item: 'grandebola', qty: 3 } }),
    () => ({ kind: 'trainer', target: 2 + Math.floor(rnd() * 3), reward: { money: Math.round(1200 * scale), item: 'docerara', qty: 1 } }),
    () => ({ kind: 'catchType', type: pick(COMMON_TYPES), target: 1, reward: { money: Math.round(700 * scale), item: badges >= 3 ? 'ultrabola' : 'grandebola', qty: 2 } }),
    () => ({ kind: 'evolve', target: 1, reward: { money: Math.round(1000 * scale), item: 'docerara', qty: 2 } }),
  ]
  const order = pool.map((f, i) => ({ f, i, r: rnd() })).sort((a, b) => a.r - b.r).slice(0, 3)
  return { date, list: order.map(({ f, i }) => ({ ...f(), id: `${date}-${i}`, progress: 0, claimed: false })) }
}

export function missionText(m: Mission): string {
  switch (m.kind) {
    case 'wild': return `Vença ${m.target} Pokémon selvagens`
    case 'catch': return `Capture ${m.target} Pokémon`
    case 'trainer': return `Vença ${m.target} treinadores`
    case 'catchType': return `Capture um Pokémon do tipo ${TYPE_INFO[m.type!].label}`
    case 'evolve': return 'Evolua um Pokémon'
  }
}

export function rewardText(m: Mission): string {
  const parts = [`₽ ${m.reward.money.toLocaleString('pt-BR')}`]
  if (m.reward.item) parts.push(`${m.reward.qty ?? 1}× ${ITEMS[m.reward.item].name}`)
  return parts.join(' + ')
}

// Aplica um acontecimento (vitória, captura...) às missões do dia
export function progressMissions(dm: DailyMissions, events: MissionEvent[]): DailyMissions {
  if (events.length === 0) return dm
  const list = dm.list.map((m) => {
    let p = m.progress
    for (const ev of events) {
      if (ev.kind !== m.kind) continue
      if (m.kind === 'catchType' && ev.type !== m.type) continue
      p += ev.n ?? 1
    }
    return p === m.progress ? m : { ...m, progress: Math.min(m.target, p) }
  })
  return { ...dm, list }
}
