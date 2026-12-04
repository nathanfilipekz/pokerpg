import { useEffect, useState } from 'react'
import type { MapZone, RegionId } from '../data/world'
import type { PokeType } from '../data/types'
import { getSettings, useSettings } from '../state/settings'

// Ciclo de dia e noite (como em Pokémon Gold/Silver): segue o relógio do aparelho.
// Dia: 6h às 17h59 · Noite: 18h às 5h59. Dá para fixar em Config. (modo teste).
export type DayTime = 'dia' | 'noite'

export const DAYTIME_INFO: Record<DayTime, { icon: string; label: string; hint: string }> = {
  dia: { icon: '☀️', label: 'Dia', hint: 'De dia aparecem mais Pokémon de grama, inseto e pássaros.' },
  noite: { icon: '🌙', label: 'Noite', hint: 'De noite aparecem mais Pokémon fantasma, sombrio e corujas.' },
}

export function dayTime(date = new Date()): DayTime {
  const mode = getSettings().timeMode
  if (mode === 'dia' || mode === 'noite') return mode
  const h = date.getHours()
  return h >= 6 && h < 18 ? 'dia' : 'noite'
}

// Hook: atualiza sozinho quando vira dia ou noite (checa a cada minuto)
export function useDayTime(): DayTime {
  const st = useSettings()
  const [t, setT] = useState<DayTime>(() => dayTime())
  useEffect(() => {
    setT(dayTime())
    const id = window.setInterval(() => setT(dayTime()), 60_000)
    return () => window.clearInterval(id)
  }, [st.timeMode])
  useEffect(() => {
    document.body.classList.toggle('night', t === 'noite')
  }, [t])
  return t
}

// Só aparecem à noite / só de dia (mesmo que estejam na lista do mapa)
const NIGHT_ONLY = new Set([163, 164, 167, 168, 198, 200, 228, 229, 215, 261, 262, 302, 353, 354, 355, 356, 425, 426, 429, 430, 509, 510, 527, 528, 570, 571, 607, 608, 708, 709, 710, 711, 714, 715, 755, 756, 778, 827, 828, 859, 860, 942, 943, 971, 972])
const DAY_ONLY = new Set([165, 166, 191, 192, 276, 277, 396, 397, 415, 416, 420, 421, 519, 520, 540, 541, 546, 547, 661, 662, 669, 670, 731, 732, 742, 743, 761, 762, 821, 822, 829, 830, 915, 916, 926, 927, 928, 929])

// Pokémon extras que surgem em todos os mapas da região, conforme a hora
const NIGHT_EXTRA: Record<RegionId, [number, number][]> = {
  kanto: [[92, 6], [41, 8], [43, 6], [52, 5], [48, 5]],
  johto: [[163, 12], [167, 8], [198, 4], [200, 3], [228, 3], [215, 2]],
  hoenn: [[261, 10], [302, 3], [355, 4], [353, 4], [41, 5]],
  sinnoh: [[163, 6], [198, 4], [425, 4], [200, 3], [429, 1]],
  unova: [[509, 10], [527, 6], [607, 3], [570, 2], [562, 3]],
  kalos: [[714, 6], [708, 3], [710, 4], [686, 4], [677, 3]],
  alola: [[755, 5], [198, 4], [41, 4], [769, 3], [778, 1]],
  galar: [[827, 10], [163, 5], [859, 4], [854, 3], [755, 3]],
  paldea: [[942, 8], [198, 4], [971, 4], [944, 5], [228, 3]],
}
const DAY_EXTRA: Record<RegionId, [number, number][]> = {
  kanto: [[16, 8], [10, 5], [12, 2]],
  johto: [[165, 10], [191, 6], [16, 5]],
  hoenn: [[276, 10], [265, 6], [273, 4]],
  sinnoh: [[396, 10], [415, 4], [420, 4]],
  unova: [[519, 10], [540, 5], [546, 4]],
  kalos: [[661, 10], [664, 5], [669, 4]],
  alola: [[731, 10], [742, 5], [761, 4]],
  galar: [[821, 10], [824, 5], [829, 4]],
  paldea: [[915, 8], [917, 4], [928, 4], [926, 3]],
}

// Tipos que ficam mais comuns em cada período
const BOOST: Record<DayTime, Partial<Record<PokeType, number>>> = {
  dia: { grama: 1.5, inseto: 1.5, voador: 1.3, fogo: 1.2 },
  noite: { fantasma: 3, sombrio: 3, psiquico: 1.5, veneno: 1.4 },
}

type TypeLookup = (id: number) => PokeType[]

// Lista de encontros do mapa ajustada para a hora atual
export function encountersAt(zone: MapZone, region: RegionId, t: DayTime, typesOf: TypeLookup): [number, number][] {
  const out = new Map<number, number>()
  for (const [id, w] of zone.encounters) {
    if (t === 'dia' && NIGHT_ONLY.has(id)) continue
    if (t === 'noite' && DAY_ONLY.has(id)) continue
    out.set(id, w)
  }
  // mapas aquáticos não ganham extras terrestres
  const water = zone.types.length > 0 && zone.types.every((x) => x === 'agua' || x === 'gelo')
  if (!water) for (const [id, w] of (t === 'noite' ? NIGHT_EXTRA : DAY_EXTRA)[region] ?? []) out.set(id, (out.get(id) ?? 0) + w)
  const boost = BOOST[t]
  return [...out].map(([id, w]) => [id, Math.max(1, Math.round(w * Math.max(1, ...typesOf(id).map((x) => boost[x] ?? 1))))])
}

// Pokémon que só aparecem em um período (para mostrar na Pokédex)
export function timeOnly(id: number): DayTime | null {
  return NIGHT_ONLY.has(id) ? 'noite' : DAY_ONLY.has(id) ? 'dia' : null
}
export function extraIn(id: number): { region: RegionId; t: DayTime }[] {
  const res: { region: RegionId; t: DayTime }[] = []
  for (const [r, l] of Object.entries(NIGHT_EXTRA)) if (l.some(([x]) => x === id)) res.push({ region: r as RegionId, t: 'noite' })
  for (const [r, l] of Object.entries(DAY_EXTRA)) if (l.some(([x]) => x === id)) res.push({ region: r as RegionId, t: 'dia' })
  return res
}
