import { useRef, useState, type ChangeEvent } from 'react'
import { POKEDEX, STARTERS } from '../data/pokedex'
import { importSave, MAX_SLOTS, PROTAGONIST, trainerLevel, type Gender, type SaveData } from '../state/game'
import { MonSprite, TypeBadge } from './ui'

type View = 'home' | 'load' | 'about'

export function MainMenu({ saves, onLoad, onNew, onImported }: { saves: SaveData[]; onLoad: (s: SaveData) => void; onNew: () => void; onImported: () => void }) {
  const [view, setView] = useState<View>('home')
  const [importMsg, setImportMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const r = await importSave(file)
    if (typeof r === 'string') setImportMsg({ text: r, ok: false })
    else {
      setImportMsg({ text: `Jogo de ${r.playerName} importado!`, ok: true })
      onImported()
    }
  }

  if (view === 'load') {
    return (
      <div className="screen center">
        <div className="card form-card">
          <div className="card-head">
            <h2>Carregar jogo</h2>
            <button className="btn btn-ghost" onClick={() => setView('home')}>✕</button>
          </div>
          {saves.length === 0 && <p className="muted">Nenhum jogo salvo ainda.</p>}
          <div className="list">
            {saves.map((s) => (
              <button key={s.id} className="slot" onClick={() => onLoad(s)}>
                <MonSprite speciesId={s.team[0]?.speciesId ?? 1} size={48} />
                <div className="slot-info">
                  <strong>{s.playerName}</strong>
                  <span className="small muted">
                    Nível {trainerLevel(s.trainerXp)} · Exp {s.trainerXp.toLocaleString('pt-BR')} · ₽ {s.money.toLocaleString('pt-BR')}
                  </span>
                  <span className="small muted">
                    ★ {s.badges.length} insígnias · {s.caught.length} capturados
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (view === 'about') {
    return (
      <div className="screen center">
        <div className="card form-card">
          <div className="card-head">
            <h2>Sobre</h2>
            <button className="btn btn-ghost" onClick={() => setView('home')}>✕</button>
          </div>
          <p>Jogo de estudo feito pelo Nathan, inspirado no antigo Poké RPG do Windows Phone.</p>
          <p className="muted small">Sem fins comerciais. Pokémon é marca de seus respectivos donos.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="screen center title-screen">
      <h1 className="logo">
        Poké<span>RPG</span>
      </h1>
      <p className="muted">Escolha um mapa, capture, treine e vença os 8 ginásios.</p>
      <div className="stack">
        <button className="btn btn-primary btn-lg" disabled={saves.length === 0} onClick={() => setView('load')}>Carregar jogo</button>
        <button className="btn btn-lg" onClick={onNew}>Novo jogo</button>
        <button className="btn" onClick={() => fileRef.current?.click()}>Importar save</button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onFile} />
        <button className="btn btn-ghost" onClick={() => setView('about')}>Sobre</button>
      </div>
      {importMsg && <p className={`glass ${importMsg.ok ? 'ok' : 'warn'}`}>{importMsg.text}</p>}
    </div>
  )
}

export function NewGame({ slotsUsed, onStart, onBack }: { slotsUsed: number; onStart: (name: string, starter: number, gender: Gender) => void; onBack: () => void }) {
  const [name, setName] = useState('')
  const [starter, setStarter] = useState(STARTERS[1])
  const [gender, setGender] = useState<Gender>('m')
  const full = slotsUsed >= MAX_SLOTS
  const canStart = name.trim().length > 0 && !full

  return (
    <div className="screen center">
      <div className="card form-card">
        <div className="card-head">
          <h2>Novo jogo</h2>
          <button className="btn btn-ghost" onClick={onBack}>✕</button>
        </div>
        <label className="field">
          <span>Seu nome</span>
          <input value={name} maxLength={14} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Nathan" autoFocus />
        </label>
        <p className="field-label">Você é menino ou menina?</p>
        <div className="gender-pick">
          {(['m', 'f'] as Gender[]).map((g) => (
            <button key={g} className={`gender-opt ${gender === g ? 'selected' : ''}`} onClick={() => setGender(g)}>
              <img src={PROTAGONIST[g].body} alt="" />
              <strong>{PROTAGONIST[g].label}</strong>
            </button>
          ))}
        </div>
        <p className="field-label">Escolha seu Pokémon inicial</p>
        <div className="starters">
          {STARTERS.map((id) => {
            const sp = POKEDEX[id]
            return (
              <button key={id} className={`starter ${starter === id ? 'selected' : ''}`} onClick={() => setStarter(id)}>
                <MonSprite speciesId={id} size={64} />
                <strong>{sp.name}</strong>
                <div className="badges">{sp.types.map((t) => <TypeBadge key={t} type={t} />)}</div>
              </button>
            )
          })}
        </div>
        {full && <p className="warn">Você já tem {MAX_SLOTS} jogos salvos. Apague um nas Configurações de um jogo para criar outro.</p>}
        <div className="row">
          <button className="btn btn-primary" disabled={!canStart} onClick={() => onStart(name.trim(), starter, gender)}>Começar</button>
        </div>
      </div>
    </div>
  )
}
