// Conta online (Supabase): login por e-mail e senha, save na nuvem e ranking.
// Usa só fetch (sem biblioteca). A chave abaixo é a "publishable key": pode ficar no navegador,
// porque as tabelas têm RLS (cada jogador só lê e grava o próprio save).
import type { SaveData } from '../state/game'
import type { Mon } from './pokemon'

export const SUPABASE_URL = 'https://sagbkfzvgcsuwuaohgrd.supabase.co'
const KEY = 'sb_publishable__is4AzvxSHN4JKz2Mcw6Aw_aGCpPSlX'
const SESSION_KEY = 'poke-rpg-session-v1'

export type Session = { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email?: string } }
// Pokémon do time guardado no ranking (para as batalhas contra jogadores)
export type TeamEntry = { s: number; l: number; m: string[]; sh?: boolean; h?: string }
export type RankRow = { user_id: string; trainer_name: string; trainer_level: number; badges: number; caught: number; shiny: number; champions: number; updated_at: string; team?: TeamEntry[] }

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Session | null
  } catch {
    return null
  }
}
function writeSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // sem localStorage: vale só nesta aba
  }
  current = s
  listeners.forEach((l) => l())
}
let current: Session | null = readSession()
const listeners = new Set<() => void>()
export function onSessionChange(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}
export function getSession(): Session | null {
  return current
}

async function call(path: string, init: RequestInit & { auth?: boolean } = {}) {
  const headers: Record<string, string> = { apikey: KEY, 'Content-Type': 'application/json', ...(init.headers as Record<string, string>) }
  if (init.auth) {
    const s = await validSession()
    if (!s) throw new Error('Entre na sua conta de novo.')
    headers.Authorization = `Bearer ${s.access_token}`
  }
  const r = await fetch(SUPABASE_URL + path, { ...init, headers })
  const text = await r.text()
  const body = text ? JSON.parse(text) : null
  if (!r.ok) throw new Error(traduz(body?.msg || body?.error_description || body?.message || `Erro ${r.status}`))
  return body
}

function traduz(m: string): string {
  if (/invalid login/i.test(m)) return 'E-mail ou senha errados.'
  if (/email not confirmed/i.test(m)) return 'Confirme o e-mail primeiro: abra o link que chegou na sua caixa de entrada.'
  if (/already registered/i.test(m)) return 'Esse e-mail já tem conta. Use "Entrar".'
  if (/password should be/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (/rate limit/i.test(m)) return 'Muitas tentativas. Espere um pouco e tente de novo.'
  return m
}

function toSession(b: { access_token: string; refresh_token: string; expires_in: number; user: Session['user'] }): Session {
  return { access_token: b.access_token, refresh_token: b.refresh_token, expires_at: Date.now() + b.expires_in * 1000, user: { id: b.user.id, email: b.user.email } }
}

async function validSession(): Promise<Session | null> {
  const s = current
  if (!s) return null
  if (s.expires_at - Date.now() > 60_000) return s
  try {
    const b = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) })
    const ns = toSession(b)
    writeSession(ns)
    return ns
  } catch {
    writeSession(null)
    return null
  }
}

// Cria a conta. Retorna true se já entrou; false se precisa confirmar o e-mail.
export async function signUp(email: string, password: string): Promise<boolean> {
  const b = await call('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password }) })
  if (b?.access_token) {
    writeSession(toSession(b))
    return true
  }
  return false
}

export async function signIn(email: string, password: string) {
  const b = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) })
  writeSession(toSession(b))
}

export async function signOut() {
  try {
    await call('/auth/v1/logout', { method: 'POST', auth: true })
  } catch {
    // mesmo se falhar, sai neste aparelho
  }
  writeSession(null)
}

export async function uploadSave(save: SaveData) {
  const s = await validSession()
  if (!s) throw new Error('Entre na sua conta primeiro.')
  await call('/rest/v1/cloud_saves', {
    method: 'POST',
    auth: true,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: s.user.id, data: save, updated_at: new Date().toISOString() }),
  })
}

export async function downloadSave(): Promise<{ data: SaveData; updated_at: string } | null> {
  const s = await validSession()
  if (!s) throw new Error('Entre na sua conta primeiro.')
  const rows = await call(`/rest/v1/cloud_saves?select=data,updated_at&user_id=eq.${s.user.id}`, { auth: true })
  return rows?.[0] ?? null
}

export async function pushRanking(row: Omit<RankRow, 'user_id' | 'updated_at'>) {
  const s = await validSession()
  if (!s) return
  await call('/rest/v1/leaderboard', {
    method: 'POST',
    auth: true,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ ...row, user_id: s.user.id, updated_at: new Date().toISOString() }),
  })
}

export async function fetchRanking(): Promise<RankRow[]> {
  return call('/rest/v1/leaderboard?select=*&order=badges.desc,caught.desc,trainer_level.desc&limit=50')
}

// ---------------- Trocas entre jogadores ----------------
// Quem oferece cria um código; o Pokémon fica guardado no servidor até alguém aceitar ou a oferta ser cancelada.
export type TradeRow = {
  code: string; owner: string; owner_name: string; mon: Mon; status: 'open' | 'done' | 'cancel'
  partner?: string | null; partner_name?: string | null; partner_mon?: Mon | null; claimed?: boolean; created_at?: string
}

function newCode(): string {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let c = ''
  for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]
  return c
}

async function me(): Promise<Session> {
  const s = await validSession()
  if (!s) throw new Error('Entre na sua conta (em Perfil) para trocar Pokémon.')
  return s
}

export async function createTrade(mon: Mon, ownerName: string): Promise<string> {
  const s = await me()
  for (let tries = 0; tries < 3; tries++) {
    const code = newCode()
    try {
      await call('/rest/v1/trades', { method: 'POST', auth: true, headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ code, owner: s.user.id, owner_name: ownerName, mon, status: 'open' }) })
      return code
    } catch (e) {
      if (!/duplicate|conflict|23505/i.test(String(e))) throw e
    }
  }
  throw new Error('Não deu para criar o código. Tente de novo.')
}

export async function myTrades(): Promise<TradeRow[]> {
  const s = await me()
  const rows: TradeRow[] = await call(`/rest/v1/trades?select=*&owner=eq.${s.user.id}&claimed=eq.false&order=created_at.desc`, { auth: true })
  return rows.filter((r) => r.status !== 'cancel')
}

export async function findTrade(code: string): Promise<TradeRow | null> {
  await me()
  const rows: TradeRow[] = await call(`/rest/v1/trades?select=*&code=eq.${encodeURIComponent(code.trim().toUpperCase())}&status=eq.open`, { auth: true })
  return rows[0] ?? null
}

// Aceita a troca: só funciona se a oferta ainda estiver aberta (se duas pessoas tentarem, só a primeira leva)
export async function acceptTrade(code: string, mon: Mon, myName: string): Promise<TradeRow | null> {
  const s = await me()
  const rows: TradeRow[] = await call(`/rest/v1/trades?code=eq.${encodeURIComponent(code)}&status=eq.open&owner=neq.${s.user.id}`, {
    method: 'PATCH', auth: true, headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ status: 'done', partner: s.user.id, partner_name: myName, partner_mon: mon }),
  })
  return rows[0] ?? null
}

// Cancela uma oferta aberta (o Pokémon volta). Retorna false se alguém já aceitou antes.
export async function cancelTrade(code: string): Promise<boolean> {
  const s = await me()
  const rows: TradeRow[] = await call(`/rest/v1/trades?code=eq.${encodeURIComponent(code)}&owner=eq.${s.user.id}&status=eq.open`, {
    method: 'PATCH', auth: true, headers: { Prefer: 'return=representation' }, body: JSON.stringify({ status: 'cancel', claimed: true }),
  })
  return rows.length > 0
}

// Recebe o Pokémon de uma troca concluída (só uma vez)
export async function claimTrade(code: string): Promise<TradeRow | null> {
  const s = await me()
  const rows: TradeRow[] = await call(`/rest/v1/trades?code=eq.${encodeURIComponent(code)}&owner=eq.${s.user.id}&status=eq.done&claimed=eq.false`, {
    method: 'PATCH', auth: true, headers: { Prefer: 'return=representation' }, body: JSON.stringify({ claimed: true }),
  })
  return rows[0] ?? null
}
