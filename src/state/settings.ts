import { useSyncExternalStore } from 'react'

// Configurações gerais do jogo (valem para todos os saves deste navegador)
export type Settings = {
  music: boolean
  musicVolume: number // 0 a 100
  sfx: boolean
  sfxVolume: number // 0 a 100
  vibration: boolean
  textSpeed: 'manual' | 'lento' | 'normal' | 'rapido'
  battleAnims: boolean
  unlockAll: boolean // modo teste: libera todos os mapas, ginásios, ligas e regiões
  timeMode: 'auto' | 'dia' | 'noite' // dia e noite: segue o relógio, ou fixo (modo teste)
}

const KEY = 'poke-rpg-settings-v1'
const DEFAULTS: Settings = { music: true, musicVolume: 45, sfx: true, sfxVolume: 70, vibration: true, textSpeed: 'manual', battleAnims: true, unlockAll: false, timeMode: 'auto' }

function read(): Settings {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>) }
  } catch {
    return DEFAULTS
  }
}

let current = read()
const listeners = new Set<() => void>()

export function getSettings(): Settings {
  return current
}

export function setSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    // sem localStorage: vale só nesta sessão
  }
  listeners.forEach((l) => l())
}

export function resetSettings() {
  setSettings(DEFAULTS)
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}

export const TEXT_DELAY: Record<Settings['textSpeed'], number | null> = { manual: null, lento: 2400, normal: 1500, rapido: 800 }
