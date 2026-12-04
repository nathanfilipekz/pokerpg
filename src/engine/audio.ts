import { getSettings } from '../state/settings'

// Áudio do jogo gerado na hora com Web Audio (sem arquivos): efeitos e duas músicas originais.

let ctx: AudioContext | null = null
let musicGain: GainNode | null = null
let sfxGain: GainNode | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    musicGain = ctx.createGain()
    sfxGain = ctx.createGain()
    musicGain.connect(ctx.destination)
    sfxGain.connect(ctx.destination)
    applyVolumes()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function applyVolumes() {
  const s = getSettings()
  if (musicGain) musicGain.gain.value = s.music ? (s.musicVolume / 100) * 0.18 : 0
  if (sfxGain) sfxGain.gain.value = s.sfx ? (s.sfxVolume / 100) * 0.35 : 0
}

const NOTE: Record<string, number> = {}
;['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].forEach((n, i) => {
  for (let o = 2; o <= 6; o++) NOTE[`${n}${o}`] = 440 * 2 ** ((i - 9) / 12 + (o - 4))
})

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, out: GainNode, slideTo?: number) {
  const c = ctx!
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, start)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(vol, start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  o.connect(g).connect(out)
  o.start(start)
  o.stop(start + dur + 0.02)
}

function noise(start: number, dur: number, vol: number, out: GainNode) {
  const c = ctx!
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const src = c.createBufferSource()
  const g = c.createGain()
  g.gain.value = vol
  src.buffer = buf
  src.connect(g).connect(out)
  src.start(start)
}

export type Sfx = 'click' | 'hit' | 'super' | 'weak' | 'faint' | 'throw' | 'shake' | 'caught' | 'escape' | 'heal' | 'levelup' | 'evolve' | 'buy' | 'error'

export function sfx(name: Sfx) {
  const s = getSettings()
  if (!s.sfx || s.sfxVolume === 0) return
  const c = audio()
  if (!c || !sfxGain) return
  const t = c.currentTime + 0.01
  const out = sfxGain
  switch (name) {
    case 'click':
      tone(880, t, 0.05, 'square', 0.25, out)
      break
    case 'hit':
      noise(t, 0.12, 0.5, out)
      tone(180, t, 0.12, 'square', 0.3, out, 90)
      break
    case 'super':
      noise(t, 0.18, 0.7, out)
      tone(240, t, 0.2, 'sawtooth', 0.35, out, 70)
      break
    case 'weak':
      tone(140, t, 0.12, 'triangle', 0.3, out, 100)
      break
    case 'faint':
      tone(520, t, 0.6, 'square', 0.25, out, 90)
      break
    case 'throw':
      tone(300, t, 0.45, 'triangle', 0.25, out, 900)
      break
    case 'shake':
      tone(220, t, 0.06, 'square', 0.25, out)
      tone(180, t + 0.08, 0.06, 'square', 0.2, out)
      break
    case 'caught':
      ;['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(NOTE[n], t + i * 0.09, 0.18, 'square', 0.25, out))
      break
    case 'escape':
      tone(660, t, 0.25, 'square', 0.25, out, 200)
      break
    case 'heal':
      ;['C5', 'E5', 'G5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(NOTE[n], t + i * 0.13, 0.2, 'triangle', 0.35, out))
      break
    case 'levelup':
      ;['G4', 'C5', 'E5', 'G5'].forEach((n, i) => tone(NOTE[n], t + i * 0.08, 0.16, 'square', 0.22, out))
      break
    case 'evolve':
      ;['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'E6'].forEach((n, i) => tone(NOTE[n], t + i * 0.11, 0.3, 'triangle', 0.3, out))
      break
    case 'buy':
      tone(NOTE.E5, t, 0.08, 'square', 0.22, out)
      tone(NOTE.A5, t + 0.08, 0.14, 'square', 0.22, out)
      break
    case 'error':
      tone(160, t, 0.18, 'square', 0.25, out)
      break
  }
}

export function vibrate(ms: number | number[]) {
  if (getSettings().vibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms)
}

// ---------------- Música (composições originais) ----------------
// Cada passo é uma colcheia; '-' = pausa. Melodia em onda quadrada, baixo em triangular.
type Song = { bpm: number; lead: string[]; bass: string[]; wave?: OscillatorType }

// Temas das regiões (composições originais, no clima de cada região)
const SONGS: Record<string, Song> = {
  johto: { bpm: 104, wave: 'square', lead: ['G4', '-', 'A4', 'B4', 'D5', '-', 'B4', 'A4', 'G4', '-', 'E4', '-', 'D4', '-', '-', '-', 'E4', '-', 'G4', 'A4', 'B4', '-', 'D5', 'E5', 'D5', '-', 'B4', 'A4', 'B4', '-', '-', '-', 'G5', '-', 'E5', 'D5', 'E5', '-', 'D5', 'B4', 'A4', '-', 'B4', 'D5', 'E5', '-', '-', '-', 'D5', '-', 'B4', 'A4', 'G4', '-', 'A4', 'B4', 'G4', '-', '-', '-', '-', '-', '-', '-'], bass: ['G2', '-', 'D3', '-', 'G2', '-', 'D3', '-', 'E2', '-', 'B2', '-', 'E2', '-', 'B2', '-', 'C3', '-', 'G3', '-', 'C3', '-', 'G3', '-', 'D3', '-', 'A3', '-', 'D3', '-', 'A3', '-', 'E3', '-', 'B3', '-', 'E3', '-', 'B3', '-', 'C3', '-', 'G3', '-', 'D3', '-', 'A3', '-', 'G2', '-', 'D3', '-', 'G2', '-', 'D3', '-', 'G2', '-', '-', '-'] },
  hoenn: { bpm: 126, wave: 'square', lead: ['C5', 'D5', 'E5', '-', 'G5', '-', 'E5', '-', 'F5', 'E5', 'D5', '-', 'C5', '-', '-', '-', 'A4', 'C5', 'D5', '-', 'E5', '-', 'C5', '-', 'D5', '-', '-', '-', 'G4', '-', '-', '-', 'C5', 'D5', 'E5', '-', 'G5', '-', 'A5', '-', 'G5', 'E5', 'D5', '-', 'E5', '-', 'G5', '-', 'A5', 'G5', 'E5', '-', 'D5', '-', 'C5', '-', 'D5', 'E5', 'C5', '-', '-', '-', '-', '-'], bass: ['C3', '-', 'C3', 'G3', 'C3', '-', 'C3', 'G3', 'F2', '-', 'F2', 'C3', 'F2', '-', 'F2', 'C3', 'A2', '-', 'A2', 'E3', 'A2', '-', 'A2', 'E3', 'G2', '-', 'G2', 'D3', 'G2', '-', 'G2', 'D3'] },
  sinnoh: { bpm: 96, wave: 'triangle', lead: ['E5', '-', '-', 'D5', 'C5', '-', 'B4', '-', 'A4', '-', '-', '-', 'E4', '-', '-', '-', 'F4', '-', 'A4', '-', 'C5', '-', 'B4', '-', 'A4', '-', 'G#4', '-', 'A4', '-', '-', '-', 'C5', '-', '-', 'B4', 'A4', '-', 'G4', '-', 'F4', '-', '-', '-', 'E4', '-', '-', '-', 'D4', '-', 'F4', '-', 'A4', '-', 'G#4', '-', 'B4', '-', '-', '-', 'A4', '-', '-', '-'], bass: ['A2', '-', 'E3', '-', 'A2', '-', 'E3', '-', 'F2', '-', 'C3', '-', 'F2', '-', 'C3', '-', 'D2', '-', 'A2', '-', 'D2', '-', 'A2', '-', 'E2', '-', 'B2', '-', 'E2', '-', 'G#2', '-'] },
  unova: { bpm: 138, wave: 'sawtooth', lead: ['A4', '-', 'C5', 'E5', 'A5', '-', 'G5', 'E5', 'F5', '-', 'E5', 'D5', 'E5', '-', '-', '-', 'D5', '-', 'F5', 'A5', 'D6', '-', 'C6', 'A5', 'B5', '-', 'A5', 'G5', 'A5', '-', '-', '-', 'A4', 'C5', 'E5', '-', 'A5', '-', 'B5', 'C6', 'B5', 'A5', 'G5', '-', 'E5', '-', 'D5', '-', 'C5', 'D5', 'E5', '-', 'G5', '-', 'E5', '-', 'A4', '-', '-', '-', '-', '-', '-', '-'], bass: ['A2', 'A2', '-', 'A2', 'A2', '-', 'A2', '-', 'F2', 'F2', '-', 'F2', 'F2', '-', 'F2', '-', 'D2', 'D2', '-', 'D2', 'D2', '-', 'D2', '-', 'E2', 'E2', '-', 'E2', 'E2', '-', 'G#2', '-'] },
  kalos: { bpm: 100, wave: 'triangle', lead: ['C5', '-', 'E5', '-', 'G5', '-', 'E5', '-', 'D5', '-', 'F5', '-', 'A5', '-', 'G5', '-', 'E5', '-', 'G5', '-', 'C6', '-', 'B5', '-', 'A5', '-', 'G5', '-', 'F5', '-', 'E5', '-', 'D5', '-', 'F5', '-', 'A5', '-', 'G5', '-', 'E5', '-', 'C5', '-', 'D5', '-', 'E5', '-', 'F5', '-', 'D5', '-', 'C5', '-', '-', '-', '-', '-', '-', '-'], bass: ['C3', '-', 'G3', '-', 'E3', '-', 'G3', '-', 'D3', '-', 'A3', '-', 'F3', '-', 'A3', '-', 'E3', '-', 'B3', '-', 'G3', '-', 'B3', '-', 'F2', '-', 'C3', '-', 'G2', '-', 'D3', '-'] },
  alola: { bpm: 116, wave: 'square', lead: ['G4', '-', 'B4', 'D5', '-', 'B4', 'G4', '-', 'A4', '-', 'C5', 'E5', '-', 'C5', 'A4', '-', 'B4', '-', 'D5', 'G5', '-', 'E5', 'D5', '-', 'C5', '-', 'B4', 'A4', 'G4', '-', '-', '-', 'E5', '-', 'D5', 'B4', '-', 'G4', 'A4', '-', 'B4', '-', 'D5', '-', 'E5', '-', 'D5', '-', 'C5', '-', 'B4', 'A4', '-', 'F#4', 'G4', '-', 'A4', '-', 'G4', '-', '-', '-', '-', '-'], bass: ['G2', '-', '-', 'G3', '-', '-', 'G2', '-', 'A2', '-', '-', 'A3', '-', '-', 'A2', '-', 'B2', '-', '-', 'B3', '-', '-', 'B2', '-', 'C3', '-', '-', 'C3', 'D3', '-', 'D3', '-'] },
  galar: { bpm: 132, wave: 'square', lead: ['D5', '-', 'D5', 'F#5', 'A5', '-', 'F#5', '-', 'G5', '-', 'E5', '-', 'C#5', '-', 'A4', '-', 'B4', '-', 'D5', '-', 'F#5', '-', 'E5', 'D5', 'C#5', '-', 'E5', '-', 'A4', '-', '-', '-', 'D5', '-', 'F#5', 'A5', 'D6', '-', 'C#6', 'B5', 'A5', '-', 'G5', 'F#5', 'E5', '-', 'G5', '-', 'F#5', '-', 'D5', 'E5', 'F#5', '-', 'E5', '-', 'C#5', '-', 'D5', '-', '-', '-', '-', '-', '-', '-'], bass: ['D2', 'D3', 'D2', 'D3', 'D2', 'D3', 'D2', 'D3', 'G2', 'G3', 'G2', 'G3', 'A2', 'A3', 'A2', 'A3', 'B2', 'B3', 'B2', 'B3', 'G2', 'G3', 'G2', 'G3', 'A2', 'A3', 'A2', 'A3', 'D2', 'D3', 'D2', 'D3'] },
  paldea: { bpm: 120, wave: 'square', lead: ['E5', '-', 'B4', '-', 'E5', 'F#5', 'G#5', '-', 'F#5', '-', 'E5', '-', 'C#5', '-', 'B4', '-', 'A4', '-', 'C#5', '-', 'E5', '-', 'F#5', 'E5', 'D#5', '-', 'E5', '-', 'F#5', '-', '-', '-', 'G#5', '-', 'F#5', 'E5', 'C#5', '-', 'E5', '-', 'B4', '-', 'A4', '-', 'G#4', '-', 'A4', 'B4', 'C#5', '-', 'B4', '-', 'A4', 'G#4', 'F#4', '-', 'E4', '-', '-', '-', '-', '-', '-', '-'], bass: ['E2', '-', 'B2', '-', 'E3', '-', 'B2', '-', 'A2', '-', 'E3', '-', 'A3', '-', 'E3', '-', 'F#2', '-', 'C#3', '-', 'F#3', '-', 'C#3', '-', 'B2', '-', 'F#3', '-', 'B3', '-', 'F#3', '-'] },

  cidade: {
    bpm: 112,
    lead: [
      'E5', '-', 'G5', 'E5', 'D5', '-', 'C5', 'D5', 'E5', '-', 'G5', '-', 'A5', 'G5', 'E5', '-',
      'F5', '-', 'A5', 'F5', 'E5', '-', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5', 'D5', '-', '-', '-',
      'E5', '-', 'G5', 'E5', 'D5', '-', 'C5', 'D5', 'E5', '-', 'G5', '-', 'C6', 'B5', 'A5', '-',
      'G5', '-', 'E5', 'F5', 'G5', '-', 'D5', 'E5', 'C5', '-', '-', '-', '-', '-', '-', '-',
    ],
    bass: [
      'C3', '-', 'G3', '-', 'C3', '-', 'G3', '-', 'A2', '-', 'E3', '-', 'A2', '-', 'E3', '-',
      'F2', '-', 'C3', '-', 'F2', '-', 'C3', '-', 'G2', '-', 'D3', '-', 'G2', '-', 'B2', '-',
      'C3', '-', 'G3', '-', 'C3', '-', 'G3', '-', 'A2', '-', 'E3', '-', 'A2', '-', 'E3', '-',
      'F2', '-', 'C3', '-', 'G2', '-', 'D3', '-', 'C3', '-', 'G2', '-', 'C3', '-', '-', '-',
    ],
  },
  batalha: {
    bpm: 150,
    lead: [
      'A4', 'A4', 'C5', 'A4', 'E5', '-', 'D5', 'C5', 'B4', 'B4', 'D5', 'B4', 'E5', '-', 'G#4', '-',
      'A4', 'A4', 'C5', 'A4', 'E5', '-', 'F5', 'E5', 'D5', 'C5', 'B4', 'G#4', 'A4', '-', '-', '-',
      'F5', '-', 'E5', 'D5', 'C5', '-', 'D5', 'E5', 'D5', '-', 'C5', 'B4', 'A4', '-', 'B4', 'C5',
      'D5', '-', 'C5', 'B4', 'A4', '-', 'G#4', 'B4', 'E5', '-', 'E5', '-', 'E5', '-', '-', '-',
    ],
    bass: [
      'A2', 'A2', 'A3', 'A2', 'A2', 'A2', 'A3', 'A2', 'E2', 'E2', 'E3', 'E2', 'E2', 'E2', 'E3', 'E2',
      'A2', 'A2', 'A3', 'A2', 'F2', 'F2', 'F3', 'F2', 'E2', 'E2', 'E3', 'E2', 'A2', 'A2', 'A3', 'A2',
      'F2', 'F2', 'F3', 'F2', 'F2', 'F2', 'F3', 'F2', 'G2', 'G2', 'G3', 'G2', 'A2', 'A2', 'A3', 'A2',
      'D2', 'D2', 'D3', 'D2', 'E2', 'E2', 'E3', 'E2', 'E2', 'E2', 'E3', 'E2', 'E2', 'E2', 'G#2', 'B2',
    ],
  },
}

let currentSong: string | null = null
let calm = false // noite: mais lento e suave
let timer: number | null = null
let step = 0
let nextTime = 0

function schedule() {
  const c = ctx
  if (!c || !musicGain || !currentSong) return
  const song = SONGS[currentSong]
  const stepDur = 60 / (song.bpm * (calm ? 0.82 : 1)) / 2
  while (nextTime < c.currentTime + 0.25) {
    const i = step % song.lead.length
    const l = song.lead[i]
    const b = song.bass[i % song.bass.length]
    if (l !== '-') tone(NOTE[l], nextTime, stepDur * 0.9, calm ? 'triangle' : song.wave ?? 'square', calm ? 0.3 : 0.22, musicGain)
    if (b !== '-') tone(NOTE[b], nextTime, stepDur * 0.95, 'triangle', 0.4, musicGain)
    nextTime += stepDur
    step++
  }
}

// Toca a música (tema da região no mapa; à noite fica mais calma)
export function playMusic(song: string | null, night = false) {
  if (song && !SONGS[song]) song = 'cidade'
  if (song === currentSong && night === calm) return
  calm = night
  currentSong = song
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
  if (!song) return
  const c = audio()
  if (!c) return
  step = 0
  nextTime = c.currentTime + 0.1
  timer = window.setInterval(schedule, 80)
}

// O navegador só libera som depois do primeiro toque/clique do jogador
export function unlockAudioOnFirstGesture(onUnlock: () => void) {
  const handler = () => {
    audio()
    onUnlock()
    window.removeEventListener('pointerdown', handler)
    window.removeEventListener('keydown', handler)
  }
  window.addEventListener('pointerdown', handler)
  window.addEventListener('keydown', handler)
}
