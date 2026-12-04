import { ALL_GYMS, REGIONS } from '../data/world'
import { isChampion, shinySpecies, trainerLevel, useGame, type SaveData } from '../state/game'
import { Ribbon } from './ui'

type Ach = { id: string; title: string; desc: string; reward: number; progress: (s: SaveData) => number; goal: number }

const champs = (s: SaveData) => REGIONS.filter((r) => isChampion(s, r.id)).length

export const ACHIEVEMENTS: Ach[] = [
  ...[10, 50, 151, 251, 500, 1025].map((n) => ({ id: `cap-${n}`, title: `Colecionador ${n}`, desc: `Capture ${n} espécies diferentes.`, reward: n * 100, progress: (s: SaveData) => s.caught.length, goal: n })),
  ...[1, 10, 50].map((n) => ({ id: `shiny-${n}`, title: n === 1 ? 'Primeiro brilho' : `Caçador de shiny ${n}`, desc: `Tenha ${n} espécie(s) shiny.`, reward: n * 3000, progress: (s: SaveData) => shinySpecies(s).length, goal: n })),
  ...[8, 24, 48, ALL_GYMS.length].map((n) => ({ id: `ins-${n}`, title: `${n} insígnias`, desc: `Ganhe ${n} insígnias de ginásio.`, reward: n * 500, progress: (s: SaveData) => s.badges.length, goal: n })),
  ...[1, 3, REGIONS.length].map((n) => ({ id: `camp-${n}`, title: n === 1 ? 'Campeão' : n === REGIONS.length ? 'Mestre Pokémon' : `Campeão de ${n} regiões`, desc: `Vença a Liga de ${n} região(ões).`, reward: n * 10000, progress: champs, goal: n })),
  ...[10, 30, 60].map((n) => ({ id: `nv-${n}`, title: `Treinador nível ${n}`, desc: `Chegue ao nível ${n} de treinador.`, reward: n * 300, progress: (s: SaveData) => trainerLevel(s.trainerXp), goal: n })),
  ...[100, 500, 2000].map((n) => ({ id: `win-${n}`, title: `${n} vitórias`, desc: `Vença ${n} batalhas.`, reward: n * 20, progress: (s: SaveData) => s.stats.wins, goal: n })),
  ...[1, 10, 50].map((n) => ({ id: `egg-${n}`, title: n === 1 ? 'Primeiro filhote' : `Criador ${n}`, desc: `Choque ${n} ovo(s) na creche.`, reward: n * 800, progress: (s: SaveData) => s.hatched ?? 0, goal: n })),
  { id: 'time-100', title: 'Time nível 100', desc: 'Tenha 6 Pokémon no nível 100 no time.', reward: 20000, progress: (s: SaveData) => s.team.filter((m) => m.level >= 100).length, goal: 6 },
]

export function readyCount(s: SaveData): number {
  return ACHIEVEMENTS.filter((a) => a.progress(s) >= a.goal && !s.achievements?.includes(a.id)).length
}

export function AchievementsScreen() {
  const { save, update } = useGame()
  const done = ACHIEVEMENTS.filter((a) => save.achievements?.includes(a.id)).length
  function claim(a: Ach) {
    update((s) => (s.achievements?.includes(a.id) ? s : { ...s, money: s.money + a.reward, achievements: [...(s.achievements ?? []), a.id] }))
  }
  return (
    <div className="screen">
      <Ribbon>Conquistas</Ribbon>
      <p className="muted small">Resgatadas: {done} de {ACHIEVEMENTS.length}</p>
      <div className="list">
        {ACHIEVEMENTS.map((a) => {
          const got = save.achievements?.includes(a.id)
          const p = Math.min(a.goal, a.progress(save))
          const ready = p >= a.goal && !got
          return (
            <div key={a.id} className={`glass ach ${got ? 'got' : ready ? 'ready' : ''}`}>
              <span className="ach-icon">{got ? '🎖️' : ready ? '🎁' : '🔒'}</span>
              <div className="ach-info">
                <strong>{a.title}</strong>
                <span className="small muted">{a.desc} · Prêmio: ₽ {a.reward.toLocaleString('pt-BR')}</span>
                <div className="bar"><div className="bar-fill" style={{ width: `${(p / a.goal) * 100}%` }} /></div>
                <span className="small">{p} / {a.goal}</span>
              </div>
              {ready && <button className="btn btn-primary btn-small" onClick={() => claim(a)}>Resgatar</button>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
