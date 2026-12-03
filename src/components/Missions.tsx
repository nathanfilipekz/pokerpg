import { useEffect } from 'react'
import { missionText, rewardText } from '../engine/missions'
import { sfx } from '../engine/audio'
import { currentMissions, useGame } from '../state/game'
import { ItemIcon, Ribbon } from './ui'

// Tempo que falta até as missões trocarem (meia-noite)
function untilMidnight(): string {
  const now = new Date()
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const min = Math.ceil((end.getTime() - now.getTime()) / 60000)
  return `${Math.floor(min / 60)}h ${min % 60}min`
}

export function MissionsScreen() {
  const { save, update } = useGame()
  const dm = currentMissions(save)

  // Salva as missões de hoje se ainda não existirem
  useEffect(() => {
    if (save.missions?.date !== dm.date) update((s) => ({ ...s, missions: currentMissions(s) }))
  }, [save.missions?.date, dm.date, update])

  function claim(id: string) {
    update((s) => {
      const cur = currentMissions(s)
      const m = cur.list.find((x) => x.id === id)
      if (!m || m.claimed || m.progress < m.target) return s
      const bag = { ...s.bag }
      if (m.reward.item) bag[m.reward.item] = (bag[m.reward.item] ?? 0) + (m.reward.qty ?? 1)
      return { ...s, money: s.money + m.reward.money, bag, missions: { ...cur, list: cur.list.map((x) => (x.id === id ? { ...x, claimed: true } : x)) } }
    })
    sfx('levelup')
  }

  return (
    <div className="screen">
      <Ribbon>Missões do dia</Ribbon>
      <p className="muted small txt-center">Novas missões em {untilMidnight()}.</p>
      <div className="list">
        {dm.list.map((m) => {
          const done = m.progress >= m.target
          return (
            <div key={m.id} className={`glass mission ${m.claimed ? 'claimed' : done ? 'done' : ''}`}>
              <div className="mission-main">
                <strong>{missionText(m)}</strong>
                <div className="bar mission-bar">
                  <div className="bar-fill" style={{ width: `${(m.progress / m.target) * 100}%` }} />
                </div>
                <span className="muted small">
                  {m.progress}/{m.target} · Prêmio: {rewardText(m)}
                </span>
              </div>
              <div className="mission-side">
                {m.reward.item && <ItemIcon id={m.reward.item} size={30} />}
                {m.claimed ? (
                  <span className="lock-pill">✓ Resgatado</span>
                ) : (
                  <button className="btn btn-primary btn-small" disabled={!done} onClick={() => claim(m.id)}>
                    Resgatar
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
