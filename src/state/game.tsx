import { getSettings } from './settings'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { generateMissions, missionText, progressMissions, today, type DailyMissions, type MissionEvent } from '../engine/missions'
import { REGIONS, regionById, type ItemId, type Region, type RegionId } from '../data/world'
import { createMon, MAX_LEVEL, statsOf, xpForLevel, type Mon } from '../engine/pokemon'
import { POKEDEX } from '../data/pokedex'

export type Stats = {
  wins: number
  losses: number
  captures: number
  trainersBeaten: number
  defeated: number
}

export type Gender = 'm' | 'f'
export const PROTAGONIST: Record<Gender, { label: string; body: string; face: string }> = {
  m: { label: 'Menino', body: 'protagonista/menino.png', face: 'protagonista/menino-rosto.png' },
  f: { label: 'Menina', body: 'protagonista/menina.png', face: 'protagonista/menina-rosto.png' },
}

export type SaveData = {
  version: 2
  id: string
  playerName: string
  trainerXp: number
  money: number
  badges: string[] // ids dos ginásios vencidos
  team: Mon[]
  depot: Mon[]
  bag: Partial<Record<ItemId, number>>
  seen: number[]
  caught: number[]
  stats: Stats
  champion?: boolean // venceu a Liga Pokémon
  leagueStep?: number // próximo membro da Liga a enfrentar (0 = Lorelei)
  hallOfFame?: { date: number; team: number[]; region?: RegionId }[]
  missions?: DailyMissions // missões do dia
  rocket?: Record<number, number> // história da Equipe Rocket: batalhas vencidas por capítulo
  shinyCaught?: number[] // espécies já capturadas na versão shiny
  avatar?: { speciesId?: number; color?: string } // Pokémon e cor do círculo no Perfil
  gender?: Gender // personagem do jogador: menino ou menina
  region?: RegionId // região em que o jogador está (Kanto, Johto...)
  champions?: RegionId[] // regiões além de Kanto em que já virou Campeão
  startersTaken?: RegionId[]
  lure?: number // explorações restantes da Isca da Pokédex
  daycare?: Mon // Pokémon deixado na creche
  hatched?: number // ovos chocados
  achievements?: string[] // conquistas com prêmio já resgatado
  daycareWins?: number // vitórias desde o último ovo
  eggs?: { id: string; speciesId: number; left: number }[] // ovos esperando chocar (left = vitórias que faltam)
  tutorialDone?: boolean // já viu o tutorial do começo
  shinyBoost?: number // explorações restantes do Incenso Brilhante // regiões em que já escolheu o Pokémon inicial extra
  startedAt: number
  updatedAt: number
}

const KEY = 'poke-rpg-saves-v2'

// Missões do dia: gera as de hoje se mudou o dia
// Espécies shiny capturadas: as registradas + as shiny que estão no time ou guardadas
export function shinySpecies(s: SaveData): number[] {
  const set = new Set(s.shinyCaught ?? [])
  for (const m of [...s.team, ...s.depot]) if (m.shiny) set.add(m.speciesId)
  return [...set]
}

export function currentMissions(s: SaveData): DailyMissions {
  return s.missions?.date === today() ? s.missions : generateMissions(s.id, s.badges.length)
}
// Aplica acontecimentos às missões e avisa quais ficaram prontas
export function withMissionEvents(s: SaveData, events: MissionEvent[], notes?: string[]): SaveData {
  const before = currentMissions(s)
  const after = progressMissions(before, events)
  if (notes) after.list.forEach((m, i) => { if (m.progress >= m.target && before.list[i].progress < m.target) notes.push(`📋 Missão concluída: ${missionText(m)}! Resgate o prêmio em Missões.`) })
  return { ...s, missions: after }
}
export const MAX_SLOTS = 5

// ---- Regiões ----
export function currentRegion(s: SaveData): Region {
  return regionById(s.region)
}
export function isChampion(s: SaveData, r: RegionId): boolean {
  return r === 'kanto' ? !!s.champion : !!s.champions?.includes(r)
}
export function regionBadges(s: SaveData, r: RegionId): number {
  return regionById(r).gyms.filter((g) => s.badges.includes(g.id)).length
}
export function regionUnlocked(s: SaveData, r: RegionId): boolean {
  if (r === 'kanto' || getSettings().unlockAll) return true
  // Cada região abre quando o jogador vira Campeão da anterior
  const i = REGIONS.findIndex((x) => x.id === r)
  return i > 0 && isChampion(s, REGIONS[i - 1].id)
}

// Nível do treinador: cresce mais devagar conforme sobe
export function trainerLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 60)) + 1
}
export function trainerXpFor(level: number): number {
  return (level - 1) ** 2 * 60
}

// Presentes de teste: cada um é aplicado uma única vez em todos os saves
const GIFTS: { id: string; apply: (s: SaveData) => void }[] = [
  { id: 'dinheiro-99k', apply: (s) => { s.money += 99000 } },
  { id: 'charizard-100', apply: (s) => { s.team = s.team.map(maxOut(6)); s.depot = s.depot.map(maxOut(6)) } },
  { id: 'blastoise-bulbasaur-100', apply: (s) => {
    for (const id of [9, 1]) {
      const mon = maxOut(id)(createMon(id, MAX_LEVEL))
      if (s.team.length < 6) s.team = [...s.team, mon]
      else s.depot = [...s.depot, mon]
      if (!s.caught.includes(id)) s.caught = [...s.caught, id]
      if (!s.seen.includes(id)) s.seen = [...s.seen, id]
    }
  } },
  { id: 'doce-raro-150', apply: (s) => { s.bag = { ...s.bag, docerara: (s.bag.docerara ?? 0) + 150 } } },
]
const GIFT_KEY = 'poke-rpg-gifts'

// Leva um Pokémon de uma espécie ao nível máximo (aprende todos os golpes da lista)
function maxOut(speciesId: number) {
  return (m: Mon): Mon => {
    if (m.speciesId !== speciesId) return m
    const all = POKEDEX[speciesId].learnset.map(([, k]) => k)
    const up = { ...m, level: MAX_LEVEL, xp: xpForLevel(MAX_LEVEL), known: [...new Set([...(m.known ?? []), ...all])] }
    return { ...up, hp: statsOf(up).hp, status: undefined }
  }
}

function applyGifts(list: SaveData[]): SaveData[] {
  try {
    const done: string[] = JSON.parse(localStorage.getItem(GIFT_KEY) || '[]')
    const todo = GIFTS.filter((g) => !done.includes(g.id))
    if (todo.length === 0 || list.length === 0) return list
    for (const s of list) for (const g of todo) g.apply(s)
    localStorage.setItem(KEY, JSON.stringify(list))
    localStorage.setItem(GIFT_KEY, JSON.stringify([...done, ...todo.map((g) => g.id)]))
  } catch {
    // sem localStorage: ignora
  }
  return list
}

export function loadSaves(): SaveData[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const list = applyGifts(JSON.parse(raw) as SaveData[])
    return Array.isArray(list) ? list.filter((s) => s.version === 2).sort((a, b) => b.updatedAt - a.updatedAt) : []
  } catch {
    return []
  }
}

function writeAll(list: SaveData[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // sem localStorage (modo privado etc.): o jogo segue, só não salva
  }
}

export function storeSave(data: SaveData) {
  const others = loadSaves().filter((s) => s.id !== data.id)
  writeAll([{ ...data, updatedAt: Date.now() }, ...others])
}

// Backup: transforma o save num arquivo .json para baixar
export function exportSave(data: SaveData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const day = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `pokerpg-${data.playerName.replace(/[^\w-]+/g, '_')}-${day}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Lê um arquivo de backup e devolve o save (ou uma mensagem de erro)
export async function importSave(file: File): Promise<SaveData | string> {
  try {
    const data = JSON.parse(await file.text()) as SaveData
    const ok = data && data.version === 2 && typeof data.playerName === 'string' && Array.isArray(data.team) && data.team.length > 0 && Array.isArray(data.depot)
    if (!ok) return 'Esse arquivo não é um save do PokéRPG.'
    if (loadSaves().length >= MAX_SLOTS && !loadSaves().some((s) => s.id === data.id)) return `Você já tem ${MAX_SLOTS} jogos salvos. Apague um antes de importar.`
    storeSave(data)
    return data
  } catch {
    return 'Não consegui ler esse arquivo.'
  }
}

export function deleteSave(id: string) {
  writeAll(loadSaves().filter((s) => s.id !== id))
}

export function newSave(playerName: string, starterId: number, gender: Gender = 'm'): SaveData {
  const now = Date.now()
  return {
    version: 2,
    id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    playerName,
    gender,
    trainerXp: 0,
    money: 3000,
    badges: [],
    team: [createMon(starterId, 5)],
    depot: [],
    bag: { pokebola: 5, pocao: 3 },
    seen: [starterId],
    caught: [starterId],
    stats: { wins: 0, losses: 0, captures: 0, trainersBeaten: 0, defeated: 0 },
    startedAt: now,
    updatedAt: now,
  }
}

export type Evolution = { from: number; to: number; shiny?: boolean; name: string }

type Ctx = {
  save: SaveData
  update: (fn: (s: SaveData) => SaveData) => void
  remove: () => void
  evolutions: Evolution[]
  pushEvolutions: (list: Evolution[]) => void
  shiftEvolution: () => void
}

const GameContext = createContext<Ctx | null>(null)

export function GameProvider({ initial, onRemoved, children }: { initial: SaveData; onRemoved: () => void; children: ReactNode }) {
  const [save, setSave] = useState(initial)
  const [evolutions, setEvolutions] = useState<Evolution[]>([])
  useEffect(() => storeSave(save), [save])
  const remove = () => {
    deleteSave(save.id)
    onRemoved()
  }
  const pushEvolutions = (list: Evolution[]) => {
    if (!list.length) return
    setEvolutions((q) => [...q, ...list])
    setSave((s) => withMissionEvents(s, [{ kind: 'evolve', n: list.length }]))
  }
  const shiftEvolution = () => setEvolutions((q) => q.slice(1))
  return <GameContext.Provider value={{ save, update: setSave, remove, evolutions, pushEvolutions, shiftEvolution }}>{children}</GameContext.Provider>
}

export function useGame(): Ctx {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame fora do GameProvider')
  return ctx
}

export function addUnique(list: number[], id: number): number[] {
  return list.includes(id) ? list : [...list, id]
}
