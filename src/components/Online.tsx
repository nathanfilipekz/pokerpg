import { useEffect, useState, useSyncExternalStore } from 'react'
import { downloadSave, fetchRanking, getSession, onSessionChange, pushRanking, signIn, signOut, signUp, uploadSave, type RankRow } from '../engine/online'
import { shinySpecies, trainerLevel, useGame, type SaveData } from '../state/game'
import { MonSprite, Ribbon } from './ui'
import { POKEDEX } from '../data/pokedex'
import { MOVES } from '../data/moves'
import { ITEMS, type ItemId } from '../data/world'
import { createMon } from '../engine/pokemon'
import type { Trainer } from '../engine/trainers'

export function useSession() {
  return useSyncExternalStore(onSessionChange, getSession)
}

export function rankingRow(s: SaveData) {
  return {
    trainer_name: s.playerName.slice(0, 20) || 'Treinador',
    trainer_level: Math.min(1000, trainerLevel(s.trainerXp)),
    badges: s.badges.length,
    caught: s.caught.length,
    shiny: shinySpecies(s).length,
    champions: (s.champion ? 1 : 0) + (s.champions?.length ?? 0),
    team: s.team.slice(0, 6).map((m) => ({ s: m.speciesId, l: m.level, m: m.moves.slice(0, 4), ...(m.shiny ? { sh: true } : {}), ...(m.held ? { h: m.held } : {}) })),
  }
}

// Envia o save e a linha do ranking (usado no botão e no envio automático)
export async function syncNow(s: SaveData) {
  await uploadSave(s)
  await pushRanking(rankingRow(s))
}

// Bloco "Conta" das Configurações
export function AccountPanel() {
  const { save, update } = useGame()
  const session = useSession()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const [confirmLoad, setConfirmLoad] = useState<{ data: SaveData; updated_at: string } | null>(null)

  async function run(fn: () => Promise<string>) {
    setBusy(true)
    setMsg(null)
    try {
      setMsg({ text: await fn(), ok: true })
    } catch (e) {
      setMsg({ text: (e as Error).message, ok: false })
    } finally {
      setBusy(false)
    }
  }

  if (!session) {
    return (
      <>
        <p className="small muted">Com uma conta, o save fica na nuvem: dá para continuar em outro aparelho e aparecer no Ranking.</p>
        <label className="field"><span>E-mail</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label className="field"><span>Senha</span><input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" /></label>
        <div className="row">
          <button className="btn btn-primary" disabled={busy || !email || !pass} onClick={() => run(async () => { await signIn(email.trim(), pass); setPass(''); return 'Pronto, você entrou!' })}>Entrar</button>
          <button className="btn" disabled={busy || !email || pass.length < 6} onClick={() => run(async () => { const ok = await signUp(email.trim(), pass); setPass(''); return ok ? 'Conta criada! Você já entrou.' : 'Conta criada! Abra o e-mail de confirmação que o Supabase mandou e depois toque em Entrar.' })}>Criar conta</button>
        </div>
        {msg && <p className={`small ${msg.ok ? 'ok' : 'warn'}`}>{msg.text}</p>}
      </>
    )
  }
  return (
    <>
      <p className="small">Conectado como <b>{session.user.email}</b>. O save é enviado sozinho para a nuvem enquanto você joga.</p>
      <div className="row">
        <button className="btn btn-primary" disabled={busy} onClick={() => run(async () => { await syncNow(save); return 'Save enviado para a nuvem!' })}>Salvar na nuvem agora</button>
        <button className="btn" disabled={busy} onClick={() => run(async () => { const c = await downloadSave(); if (!c) return 'Ainda não tem save na nuvem.'; setConfirmLoad(c); return 'Achei um save na nuvem. Confirme abaixo.' })}>Baixar da nuvem</button>
      </div>
      {confirmLoad && (
        <div className="warn-box">
          <p>Trocar o jogo deste aparelho pelo da nuvem ({confirmLoad.data.playerName}, salvo em {new Date(confirmLoad.updated_at).toLocaleString('pt-BR')})? O progresso daqui que não foi enviado se perde.</p>
          <div className="row">
            <button className="btn btn-ghost" onClick={() => setConfirmLoad(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { const d = confirmLoad.data; update((s) => ({ ...d, id: s.id })); setConfirmLoad(null); setMsg({ text: 'Save da nuvem carregado!', ok: true }) }}>Trocar</button>
          </div>
        </div>
      )}
      <button className="btn btn-ghost" disabled={busy} onClick={() => run(async () => { await signOut(); return 'Você saiu da conta.' })}>Sair da conta</button>
      {msg && <p className={`small ${msg.ok ? 'ok' : 'warn'}`}>{msg.text}</p>}
    </>
  )
}

// Monta o adversário a partir do time salvo de outro jogador
export function rivalFromRank(r: RankRow): Trainer | null {
  const team = (r.team ?? [])
    .filter((t) => POKEDEX[t.s] && t.l >= 1 && t.l <= 100)
    .map((t) => {
      const mon = createMon(t.s, t.l)
      const moves = (t.m ?? []).filter((k) => MOVES[k])
      if (moves.length) mon.moves = moves.slice(0, 4)
      if (t.sh) mon.shiny = true
      if (t.h && ITEMS[t.h as ItemId]?.kind === 'held') mon.held = t.h
      return mon
    })
  if (!team.length) return null
  return { id: `rival-${r.user_id}`, name: r.trainer_name, title: `Treinador ${r.trainer_name}`, cls: 'as', female: false, team, reward: team.reduce((s, m) => s + m.level, 0) * 30 }
}

export function RankingScreen({ onChallenge }: { onChallenge?: (t: Trainer) => void }) {
  const session = useSession()
  const { save } = useGame()
  const canFight = save.team.some((m) => m.hp > 0)
  const [rows, setRows] = useState<RankRow[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    fetchRanking().then(setRows).catch((e: Error) => setErr(e.message))
  }, [])
  return (
    <div className="screen">
      <Ribbon>Ranking</Ribbon>
      {!session && <p className="glass small">Entre na sua conta em Configurações → Conta para aparecer aqui.</p>}
      <p className="muted small">Toque em Desafiar para lutar contra o time salvo de outro jogador.</p>
      {err && <p className="glass warn">Não deu para carregar o ranking: {err}</p>}
      {!rows && !err && <p className="muted">Carregando...</p>}
      {rows && rows.length === 0 && <p className="muted">Ninguém no ranking ainda. Seja o primeiro!</p>}
      <div className="list">
        {rows?.map((r, i) => (
          <div key={r.user_id} className={`glass rank-row ${r.user_id === session?.user.id ? 'me' : ''}`}>
            <span className="rank-pos">{i + 1}º</span>
            <div className="rank-info">
              <strong>{r.trainer_name}</strong>
              <span className="small muted">Nv {r.trainer_level} · ★ {r.badges} insígnias · {r.caught} capturados · ✨ {r.shiny}{r.champions ? ` · 🏆 ${r.champions}` : ''}</span>
              {!!r.team?.length && (
                <div className="gym-team">
                  {r.team.map((t, k) => POKEDEX[t.s] ? <MonSprite key={k} speciesId={t.s} size={28} shiny={t.sh} /> : null)}
                </div>
              )}
            </div>
            {onChallenge && r.user_id !== session?.user.id && rivalFromRank(r) && (
              <button className="btn btn-primary btn-small" disabled={!canFight} onClick={() => onChallenge(rivalFromRank(r)!)}>Desafiar</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
