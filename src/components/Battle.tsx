import { useEffect, useRef, useState } from 'react'
import { MOVES } from '../data/moves'
import { ITEMS, type ItemId } from '../data/world'
import { POKEDEX } from '../data/pokedex'
import { effectiveness, TYPE_INFO, type PokeType } from '../data/types'
import { absorbs, calcAttack, catchChance, chooseEnemyMove, effectText, WEATHER_ABILITY, WEATHER_BY_ZONE, WEATHER_INFO, type Weather } from '../engine/battle'
import { abilityName, abilityOf } from '../data/abilities'
import { MEGA_OF } from '../data/pokedex'
import { boostMult, canGetStatus, displayName, gainXp, STATUS_INFO, statsOf, xpReward, type Mon } from '../engine/pokemon'
import { STAT_LABEL, type Move, type Status } from '../data/moves'
import { TrainerArt } from './TrainerArt'
import { sfx, vibrate } from '../engine/audio'
import { TEXT_DELAY, useSettings } from '../state/settings'
import { HpBar, ItemIcon, MonRow, MonSprite, Portrait, StatusPill, TypeIcon, XpBar } from './ui'

export type BattleOutcome = 'win' | 'lose' | 'run' | 'caught'

export type BattleResult = {
  outcome: BattleOutcome
  team: Mon[]
  bag: Partial<Record<ItemId, number>>
  caught?: Mon
  seen: number[]
  defeated: number
}

// Mensagem da batalha. "snap" = como a tela deve ficar quando essa mensagem aparece
// (assim o HP desce no momento certo, um golpe de cada vez).
// Efeito visual de um golpe: quem ataca, o tipo do golpe e se acertou
type Fx = { side: 'p' | 'e'; type: PokeType; hit: boolean; status: boolean }
type Msg = { text: string; snap?: State; fx?: Fx; id?: number }
type MsgList = string[] & { snaps?: Map<number, State>; fx?: Map<number, Fx> }
let msgSeq = 0

type Phase = 'menu' | 'moves' | 'bag' | 'switch' | 'force-switch' | 'done'

type State = {
  team: Mon[]
  active: number
  enemies: Mon[]
  ei: number
  bag: Partial<Record<ItemId, number>>
  caught?: Mon
  outcome?: BattleOutcome
  seen: number[]
  weather?: Weather
  megaUsed?: boolean // já megaevoluiu nesta batalha
}

type Props = {
  team: Mon[]
  bag: Partial<Record<ItemId, number>>
  enemies: Mon[]
  kind: 'wild' | 'trainer'
  leader?: string // nome do treinador ou líder
  portrait?: { name: string; color: string } | { cls: string; female: boolean }
  zone?: string | null // mapa onde a luta acontece (usa mapas/<zona>.png como fundo, se existir)
  backgrounds?: string[] // imagens de fundo a tentar, em ordem (ginásios, liga, treinadores)
  onFinish: (r: BattleResult) => void
}

// Ao entrar na batalha: habilidades de clima e Intimidação
function onEnter(s: State, side: 'p' | 'e', name: (m: Mon, side: 'p' | 'e') => string): string[] {
  const me = side === 'p' ? s.team[s.active] : s.enemies[s.ei]
  const foe = side === 'p' ? s.enemies[s.ei] : s.team[s.active]
  const out: string[] = []
  // Megaevolução: Pedra Mega, uma vez por batalha, só o time do jogador
  const megas = MEGA_OF[me.speciesId]
  if (side === 'p' && me.held === 'pedramega' && megas?.length && !s.megaUsed && me.hp > 0) {
    const oldMax = statsOf(me).hp
    const before = displayName(me)
    me.megaFrom = me.speciesId
    me.speciesId = megas[0]
    me.hp = Math.max(1, Math.round((me.hp / oldMax) * statsOf(me).hp))
    s.megaUsed = true
    out.push(`✨ ${before} megaevoluiu em ${POKEDEX[me.speciesId].name}!`)
  }
  const ab = abilityOf(me.speciesId)
  if (WEATHER_ABILITY[ab] && s.weather !== WEATHER_ABILITY[ab]) {
    s.weather = WEATHER_ABILITY[ab]
    out.push(`${abilityName(ab)} de ${name(me, side)}: ${WEATHER_INFO[s.weather].start}`)
  }
  if (ab === 'intimidate' && foe && foe.hp > 0) {
    const fAb = abilityOf(foe.speciesId)
    const foeName = name(foe, side === 'p' ? 'e' : 'p')
    if (['clear-body', 'white-smoke', 'full-metal-body', 'hyper-cutter'].includes(fAb)) out.push(`${abilityName(fAb)} de ${foeName} impediu a Intimidação!`)
    else {
      foe.boosts = { ...foe.boosts, atk: Math.max(-6, (foe.boosts?.atk ?? 0) - 1) }
      out.push(`A Intimidação de ${name(me, side)} abaixou o Ataque de ${foeName}!`)
      if (fAb === 'competitive' || fAb === 'defiant') {
        foe.boosts = { ...foe.boosts, atk: Math.min(6, (foe.boosts?.atk ?? 0) + 2) }
        out.push(`${abilityName(fAb)}: o Ataque de ${foeName} subiu muito!`)
      }
    }
  }
  return out
}

function clone(s: State): State {
  return { ...s, team: s.team.map((m) => ({ ...m, moves: [...m.moves] })), enemies: s.enemies.map((m) => ({ ...m })), bag: { ...s.bag }, seen: [...s.seen] }
}

export default function Battle({ team, bag, enemies, kind, leader, portrait, zone, backgrounds, onFinish }: Props) {
  const firstAlive = Math.max(0, team.findIndex((m) => m.hp > 0))
  const [init] = useState(() => {
    const s: State = {
      team: team.map((m) => ({ ...m, moves: [...m.moves] })),
      active: firstAlive,
      enemies: enemies.map((m) => ({ ...m })),
      ei: 0,
      bag: { ...bag },
      seen: [enemies[0].speciesId],
      weather: zone ? WEATHER_BY_ZONE[zone] : undefined,
    }
    const first = enemies[0]
    const legendary = !!POKEDEX[first.speciesId].legendary
    const intro = kind === 'wild' ? `${first.shiny ? '✨ Uau, um shiny! ' : ''}${legendary ? `✦ O lendário ${displayName(first)} apareceu!` : `Um ${displayName(first)} selvagem apareceu!`}` : `${leader} te desafiou! ${leader} enviou ${displayName(first)}!`
    const label = (m: Mon, side: 'p' | 'e') => (side === 'p' ? displayName(m) : kind === 'wild' ? `${displayName(m)} selvagem` : `${displayName(m)} de ${leader}`)
    const texts = [intro, ...(s.weather ? [WEATHER_INFO[s.weather].start] : []), `Vai, ${displayName(team[firstAlive])}!`, ...onEnter(s, 'e', label), ...onEnter(s, 'p', label)]
    return { state: s, queue: texts.map((text) => ({ text })) }
  })
  const [state, setState] = useState<State>(init.state)
  const [queue, setQueue] = useState<Msg[]>(init.queue)
  // Estado mostrado na tela enquanto as mensagens do turno passam (null = estado real)
  const [display, setDisplay] = useState<State | null>(null)
  const [phase, setPhase] = useState<Phase>('menu')
  // Animação da captura: arremesso → abre e suga → balança → resultado
  const [anim, setAnim] = useState<null | { id: ItemId; caught: boolean; shakes: number; stage: 'throw' | 'absorb' | 'shake' | 'result' }>(null)

  const settings = useSettings()
  // Fundo da arena: batalha/<zona>.png; se não existir, mapas/<zona>.png; se não, a arena padrão
  const [bgIdx, setBgIdx] = useState(0)
  const bgList = backgrounds ?? (zone ? [`batalha/${zone}.png`, `mapas/${zone}.png`] : [])
  const arenaBg = bgIdx < bgList.length

  // Resultado da captura só é aplicado quando a bola termina de balançar
  const pending = useRef<null | (() => void)>(null)

  useEffect(() => {
    if (!anim) return
    if (anim.stage === 'result' && pending.current) {
      pending.current()
      pending.current = null
    }
    const next: Record<string, () => void> = {
      throw: () => setAnim({ ...anim, stage: 'absorb' }),
      absorb: () => setAnim({ ...anim, stage: 'shake' }),
      shake: () => setAnim({ ...anim, stage: 'result' }),
      result: () => (anim.caught ? undefined : setAnim(null)),
    }
    if (anim.stage === 'throw') sfx('throw')
    const shakeTimers: number[] = []
    if (anim.stage === 'shake') for (let i = 0; i < anim.shakes; i++) shakeTimers.push(window.setTimeout(() => sfx('shake'), 420 + i * 700))
    const wait = { throw: 650, absorb: 500, shake: anim.shakes * 700 + 350, result: 700 }[anim.stage]
    const t = window.setTimeout(next[anim.stage], wait)
    return () => {
      window.clearTimeout(t)
      shakeTimers.forEach((x) => window.clearTimeout(x))
    }
  }, [anim])

  const view = display ?? state
  const player = view.team[view.active]
  const enemy = view.enemies[view.ei]
  const pStats = statsOf(player)
  const eStats = statsOf(enemy)

  const enemyLabel = (m: Mon) => (kind === 'wild' ? `${displayName(m)} selvagem` : `${displayName(m)} de ${leader}`)

  function snapAt(s: State, msgs: MsgList, idx: number) {
    ;(msgs.snaps ??= new Map()).set(idx, clone(s))
  }

  function commit(s: State, msgs: MsgList, next: Phase) {
    setDisplay(clone(state)) // a tela continua como estava até cada mensagem chegar
    setState(s)
    setQueue(msgs.map((text, i) => ({ text, snap: msgs.snaps?.get(i), fx: msgs.fx?.get(i), id: ++msgSeq })))
    setPhase(next)
  }

  function attack(s: State, msgs: MsgList, side: 'p' | 'e', moveKey: string, lastInTurn = false) {
    const att = side === 'p' ? s.team[s.active] : s.enemies[s.ei]
    const def = side === 'p' ? s.enemies[s.ei] : s.team[s.active]
    const attName = side === 'p' ? displayName(att) : enemyLabel(att)
    const defName = side === 'p' ? enemyLabel(def) : displayName(def)
    const last = () => snapAt(s, msgs, msgs.length - 1)

    // Status que impedem de atacar
    if (att.status === 'dormindo') {
      att.sleepTurns = (att.sleepTurns ?? 1) - (abilityOf(att.speciesId) === 'early-bird' ? 2 : 1)
      if (att.sleepTurns > 0) {
        msgs.push(`${attName} está dormindo profundamente...`)
        return
      }
      att.status = undefined
      att.sleepTurns = undefined
      msgs.push(`${attName} acordou!`)
      last()
    } else if (att.status === 'congelado') {
      if (Math.random() >= 0.2) {
        msgs.push(`${attName} está congelado e não consegue se mexer!`)
        return
      }
      att.status = undefined
      msgs.push(`${attName} descongelou!`)
      last()
    } else if (att.status === 'paralisado' && Math.random() < 0.25) {
      msgs.push(`${attName} está paralisado! Não consegue se mexer!`)
      return
    }

    const move = MOVES[moveKey]
    const idx = msgs.length
    msgs.push(`${attName} usou ${move.name}!`)
    const r = calcAttack(att, def, moveKey, Math.random, false, s.weather, lastInTurn)
    const aAbil = abilityOf(att.speciesId)
    // Efeitos extras: Pó Escudo e Força Bruta tiram; Graça Serena dobra a chance
    const secondary = abilityOf(def.speciesId) !== 'shield-dust' && aAbil !== 'sheer-force'
    const chanceMult = aAbil === 'serene-grace' ? 2 : 1
    ;(msgs.fx ??= new Map()).set(idx, { side, type: move.type, hit: r.hit && r.effect !== 0, status: move.power === 0 })
    if (!r.hit) {
      msgs.push('Mas errou!')
      return
    }

    // Golpe que só mexe em atributos
    if (move.power === 0 && move.stat) {
      if (!applyBoost(move, att, def, attName, defName, msgs)) msgs.push('Mas nada aconteceu!')
      last()
      return
    }

    // Golpe de status (não causa dano)
    if (move.power === 0 && move.effect) {
      if (r.effect === 0) return void msgs.push('Não teve efeito...')
      if (!canGetStatus(def, move.effect.status)) return void msgs.push('Mas falhou!')
      giveStatus(def, move.effect.status)
      msgs.push(`${defName} ${STATUS_INFO[move.effect.status].got}!`)
      sync(def, att, move.effect.status, defName, attName, msgs)
      last()
      return
    }

    const fullBefore = def.hp >= statsOf(def).hp
    const lifeOrb = att.held === 'orbevida' && r.damage > 0
    if (lifeOrb) r.damage = Math.floor(r.damage * 1.3)
    if (absorbs(def, move.type)) {
      const max = statsOf(def).hp
      def.hp = Math.min(max, def.hp + Math.floor(max / 4))
      msgs.push(`${defName} absorveu o golpe com ${abilityName(abilityOf(def.speciesId))}!`)
      last()
      return
    }
    def.hp = Math.max(0, def.hp - r.damage)
    // Vários acertos: cada acerto extra calcula o dano de novo
    let crit = r.crit
    if (move.hits && r.effect > 0) {
      const [lo, hi] = move.hits
      const total = aAbil === 'skill-link' ? hi : lo + Math.floor(Math.random() * (hi - lo + 1))
      let count = 1
      while (count < total && def.hp > 0) {
        const again = calcAttack(att, def, moveKey, Math.random, true, s.weather, lastInTurn)
        def.hp = Math.max(0, def.hp - again.damage)
        crit ||= again.crit
        count += 1
      }
      snapAt(s, msgs, idx)
      msgs.push(`Acertou ${count} ${count === 1 ? 'vez' : 'vezes'}!`)
    } else snapAt(s, msgs, idx)
    // Faixa de Foco: com HP cheio, aguenta com 1 de HP
    if (def.hp <= 0 && fullBefore && !move.hits && (def.held === 'faixafoco' || abilityOf(def.speciesId) === 'sturdy')) {
      def.hp = 1
      if (abilityOf(def.speciesId) === 'sturdy') msgs.push(`${defName} aguentou firme com Robustez!`)
      else {
        def.held = undefined
        msgs.push(`${defName} aguentou firme com a Faixa de Foco!`)
      }
      snapAt(s, msgs, msgs.length - 1)
    }
    // Habilidades de contato: quem acertou pode sofrer
    const dAb = abilityOf(def.speciesId)
    const contact: Record<string, Status> = { static: 'paralisado', 'flame-body': 'queimado', 'poison-point': 'veneno' }
    if (r.damage > 0 && att.hp > 0) {
      if (contact[dAb] && canGetStatus(att, contact[dAb]) && Math.random() < 0.3) {
        giveStatus(att, contact[dAb])
        msgs.push(`${abilityName(dAb)} de ${defName}: ${attName} ${STATUS_INFO[contact[dAb]].got}!`)
        snapAt(s, msgs, msgs.length - 1)
      }
      if ((dAb === 'rough-skin' || dAb === 'iron-barbs') && aAbil !== 'magic-guard') {
        att.hp = Math.max(0, att.hp - Math.max(1, Math.floor(statsOf(att).hp / 8)))
        msgs.push(`${attName} se machucou com ${abilityName(dAb)} de ${defName}!`)
        snapAt(s, msgs, msgs.length - 1)
      }
    }
    if (lifeOrb && att.hp > 0 && aAbil !== 'magic-guard') {
      att.hp = Math.max(0, att.hp - Math.max(1, Math.floor(statsOf(att).hp / 10)))
      msgs.push(`${attName} perdeu um pouco de HP pelo Orbe da Vida.`)
      snapAt(s, msgs, msgs.length - 1)
    }
    if (crit && r.damage > 0) msgs.push('Um golpe crítico!')
    const eff = effectText(r.effect)
    if (eff) msgs.push(eff)
    if (def.hp <= 0) {
      def.status = undefined
      msgs.push(`${defName} desmaiou!`)
      last()
      // Autoconfiança / Impulso de Fera: Ataque sobe ao derrubar
      if ((aAbil === 'moxie' || aAbil === 'beast-boost') && att.hp > 0 && (att.boosts?.atk ?? 0) < 6) {
        att.boosts = { ...att.boosts, atk: (att.boosts?.atk ?? 0) + 1 }
        msgs.push(`${abilityName(aAbil)}: o Ataque de ${attName} subiu!`)
      }
    } else if (secondary && move.effect && r.effect > 0 && canGetStatus(def, move.effect.status) && Math.random() * 100 < move.effect.chance * chanceMult) {
      giveStatus(def, move.effect.status)
      msgs.push(`${defName} ${STATUS_INFO[move.effect.status].got}!`)
      sync(def, att, move.effect.status, defName, attName, msgs)
      last()
    }
    // Efeito extra de atributo em golpe de dano
    if ((secondary || move.stat?.who === 'self') && aAbil !== 'sheer-force' && move.stat && r.effect > 0 && (move.stat.who === 'self' ? att.hp > 0 : def.hp > 0) && Math.random() * 100 < (move.stat.chance ?? 100) * chanceMult) {
      if (applyBoost(move, att, def, attName, defName, msgs)) last()
    }
  }

  // Sobe ou abaixa um atributo (limite de -6 a +6). Retorna false se já estava no limite.
  function applyBoost(move: Move, att: Mon, def: Mon, attName: string, defName: string, msgs: MsgList): boolean {
    if (!move.stat) return false
    const target = move.stat.who === 'self' ? att : def
    const name = move.stat.who === 'self' ? attName : defName
    const tAb = abilityOf(target.speciesId)
    // Corpo Puro e parecidas: o inimigo não consegue abaixar os atributos
    if (move.stat.who === 'foe' && move.stat.stages < 0 && (['clear-body', 'white-smoke', 'full-metal-body'].includes(tAb) || (tAb === 'hyper-cutter' && move.stat.stat === 'atk'))) {
      msgs.push(`${abilityName(tAb)} de ${name} impediu a queda!`)
      return true
    }
    const cur = target.boosts?.[move.stat.stat] ?? 0
    const next = Math.max(-6, Math.min(6, cur + move.stat.stages))
    if (next === cur) {
      msgs.push(`${STAT_LABEL[move.stat.stat].replace(/^(o|a) /, (x) => x.toUpperCase())} de ${name} não pode ${move.stat.stages > 0 ? 'subir' : 'cair'} mais!`)
      return true
    }
    target.boosts = { ...target.boosts, [move.stat.stat]: next }
    const big = Math.abs(move.stat.stages) >= 2
    msgs.push(`${STAT_LABEL[move.stat.stat].replace(/^(o|a) /, (x) => x.toUpperCase())} de ${name} ${move.stat.stages > 0 ? (big ? 'subiu muito' : 'subiu') : big ? 'caiu muito' : 'caiu'}!`)
    // Competitivo / Desafiador: reage subindo o Ataque
    if (move.stat.who === 'foe' && move.stat.stages < 0 && (tAb === 'competitive' || tAb === 'defiant')) {
      target.boosts = { ...target.boosts, atk: Math.min(6, (target.boosts?.atk ?? 0) + 2) }
      msgs.push(`${abilityName(tAb)}: o Ataque de ${name} subiu muito!`)
    }
    return true
  }

  // Sincronizar: devolve veneno, queimadura ou paralisia para quem causou
  function sync(victim: Mon, source: Mon, st: Status, victimName: string, sourceName: string, msgs: MsgList) {
    if (abilityOf(victim.speciesId) !== 'synchronize' || st === 'dormindo' || st === 'congelado' || !canGetStatus(source, st)) return
    giveStatus(source, st)
    msgs.push(`Sincronizar de ${victimName}: ${sourceName} ${STATUS_INFO[st].got}!`)
  }

  function giveStatus(m: Mon, st: Status) {
    m.status = st
    if (st === 'dormindo') m.sleepTurns = 1 + Math.floor(Math.random() * 3)
  }

  // Fim do turno: veneno e queimadura tiram HP
  function endOfTurn(s: State, msgs: MsgList) {
    for (const side of ['p', 'e'] as const) {
      const m = side === 'p' ? s.team[s.active] : s.enemies[s.ei]
      const max = statsOf(m).hp
      const ab = abilityOf(m.speciesId)
      const label = side === 'p' ? displayName(m) : enemyLabel(m)
      if (m.hp > 0 && (s.weather === 'chuva' && ab === 'rain-dish' || s.weather === 'neve' && ab === 'ice-body') && m.hp < max) {
        m.hp = Math.min(max, m.hp + Math.max(1, Math.floor(max / 16)))
        msgs.push(`${abilityName(ab)}: ${label} recuperou um pouco de HP.`)
        snapAt(s, msgs, msgs.length - 1)
      }
      if (m.hp > 0 && s.weather === 'sol' && ab === 'solar-power') {
        m.hp = Math.max(1, m.hp - Math.max(1, Math.floor(max / 8)))
        msgs.push(`${label} perdeu HP com o Poder Solar.`)
        snapAt(s, msgs, msgs.length - 1)
      }
      if (m.hp > 0 && s.weather === 'areia' && ab !== 'sand-veil' && ab !== 'sand-rush' && ab !== 'magic-guard' && !POKEDEX[m.speciesId].types.some((t) => t === 'pedra' || t === 'terra' || t === 'aco')) {
        m.hp = Math.max(0, m.hp - Math.max(1, Math.floor(max / 16)))
        msgs.push(`A areia machucou ${label}.`)
        snapAt(s, msgs, msgs.length - 1)
        if (m.hp <= 0) {
          m.status = undefined
          msgs.push(`${label} desmaiou!`)
          snapAt(s, msgs, msgs.length - 1)
          continue
        }
      }
      if (m.hp > 0 && ab === 'speed-boost' && (m.boosts?.spd ?? 0) < 6) {
        m.boosts = { ...m.boosts, spd: (m.boosts?.spd ?? 0) + 1 }
        msgs.push(`Acelerar: a Velocidade de ${label} subiu!`)
      }
      if (m.hp > 0 && ab === 'shed-skin' && m.status && Math.random() < 0.3) {
        m.status = undefined
        m.sleepTurns = undefined
        msgs.push(`${label} trocou de pele e se curou!`)
        snapAt(s, msgs, msgs.length - 1)
      }
      if (m.hp > 0 && m.held === 'restos' && m.hp < max) {
        m.hp = Math.min(max, m.hp + Math.max(1, Math.floor(max / 16)))
        msgs.push(`${side === 'p' ? displayName(m) : enemyLabel(m)} recuperou um pouco de HP com os Restos.`)
        snapAt(s, msgs, msgs.length - 1)
      }
      if (m.hp <= 0 || (m.status !== 'veneno' && m.status !== 'queimado') || ab === 'magic-guard') continue
      const name = side === 'p' ? displayName(m) : enemyLabel(m)
      const dmg = Math.max(1, Math.floor(statsOf(m).hp / (m.status === 'veneno' ? 8 : 16)))
      m.hp = Math.max(0, m.hp - dmg)
      msgs.push(m.status === 'veneno' ? `${name} sofreu com o veneno!` : `${name} sofreu com a queimadura!`)
      snapAt(s, msgs, msgs.length - 1)
      if (m.hp <= 0) {
        m.status = undefined
        msgs.push(`${name} desmaiou!`)
        snapAt(s, msgs, msgs.length - 1)
      }
    }
  }

  // Depois de cada ação: confere quem desmaiou e decide a próxima fase
  function resolve(s: State, msgs: MsgList): Phase {
    const e = s.enemies[s.ei]
    const p = s.team[s.active]
    if (e.hp <= 0) {
      const gain = Math.floor(xpReward(e, kind === 'trainer') * (p.held === 'ovosorte' ? 1.5 : 1))
      const xpIdx = msgs.length
      msgs.push(`${displayName(p)} ganhou ${gain} de XP!`)
      const { mon, events } = gainXp(p, gain, { evolve: false })
      s.team[s.active] = mon
      // Exp. Share: quem não lutou e está de pé ganha metade
      const shareEvents: string[] = []
      if ((s.bag.expshare ?? 0) > 0) {
        const half = Math.max(1, Math.floor(gain / 2))
        let any = false
        s.team = s.team.map((m, i) => {
          if (i === s.active || m.hp <= 0) return m
          any = true
          const r = gainXp(m, half, { evolve: false })
          for (const ev of r.events) if (ev.kind === 'level') shareEvents.push(`${displayName(r.mon)} subiu para o nível ${ev.level}!`)
          return r.mon
        })
        if (any) shareEvents.unshift(`Os outros Pokémon do time ganharam ${half} de XP (Exp. Share).`)
      }
      snapAt(s, msgs, xpIdx)
      for (const ev of events) {
        if (ev.kind === 'level') msgs.push(`${displayName(mon)} subiu para o nível ${ev.level}!`)
        if (ev.kind === 'move') msgs.push(ev.replaced ? `${displayName(mon)} esqueceu ${MOVES[ev.replaced].name} e aprendeu ${MOVES[ev.move].name}!` : `${displayName(mon)} aprendeu ${MOVES[ev.move].name}!`)
      }
      msgs.push(...shareEvents)
      if (s.ei < s.enemies.length - 1) {
        s.ei += 1
        const next = s.enemies[s.ei]
        if (!s.seen.includes(next.speciesId)) s.seen.push(next.speciesId)
        msgs.push(`${leader} enviou ${displayName(next)}!`)
        msgs.push(...onEnter(s, 'e', (m, side) => (side === 'p' ? displayName(m) : enemyLabel(m))))
        snapAt(s, msgs, msgs.length - 1)
        return 'menu'
      }
      s.outcome = 'win'
      msgs.push(kind === 'trainer' ? `Você venceu ${leader}!` : 'Você venceu a batalha!')
      return 'done'
    }
    if (p.hp <= 0) {
      if (s.team.some((m) => m.hp > 0)) {
        msgs.push('Escolha o próximo Pokémon.')
        return 'force-switch'
      }
      s.outcome = 'lose'
      msgs.push('Todos os seus Pokémon desmaiaram...', 'Você correu de volta ao Centro Pokémon.')
      return 'done'
    }
    return 'menu'
  }

  function enemyTurn(s: State, msgs: MsgList): Phase {
    attack(s, msgs, 'e', chooseEnemyMove(s.enemies[s.ei], s.team[s.active]))
    endOfTurn(s, msgs)
    return resolve(s, msgs)
  }

  function doMove(key: string) {
    const s = clone(state)
    const msgs: MsgList = []
    const ps = statsOf(s.team[s.active]).spd * boostMult(s.team[s.active].boosts?.spd) * weatherSpeed(s.team[s.active], s.weather) * (s.team[s.active].status === 'paralisado' ? 0.5 : 1)
    const es = statsOf(s.enemies[s.ei]).spd * boostMult(s.enemies[s.ei].boosts?.spd) * weatherSpeed(s.enemies[s.ei], s.weather) * (s.enemies[s.ei].status === 'paralisado' ? 0.5 : 1)
    const pClaw = s.team[s.active].held === 'garrarapida' && Math.random() < 0.2
    const eClaw = s.enemies[s.ei].held === 'garrarapida' && Math.random() < 0.2
    const playerFirst = pClaw !== eClaw ? pClaw : ps > es || (ps === es && Math.random() < 0.5)
    const order: ('p' | 'e')[] = playerFirst ? ['p', 'e'] : ['e', 'p']
    for (const side of order) {
      if (s.team[s.active].hp <= 0 || s.enemies[s.ei].hp <= 0) break
      attack(s, msgs, side, side === 'p' ? key : chooseEnemyMove(s.enemies[s.ei], s.team[s.active]), side === order[1])
    }
    endOfTurn(s, msgs)
    commit(s, msgs, resolve(s, msgs))
  }

  function doItem(id: ItemId) {
    const item = ITEMS[id]
    const s = clone(state)
    const msgs: MsgList = []
    if (!s.bag[id]) return
    if (item.kind === 'ball') {
      if (kind === 'trainer') return commit(s, ['Não dá para capturar o Pokémon de outro treinador!'], 'menu')
      s.bag[id] = (s.bag[id] ?? 0) - 1
      const e = s.enemies[s.ei]
      const chance = catchChance(e, item.value)
      if (Math.random() < chance) {
        s.caught = e
        s.outcome = 'caught'
        msgs.push(`Pegou! ${displayName(e)} foi capturado!`)
        if (!settings.battleAnims) return commit(s, msgs, 'done')
        pending.current = () => commit(s, msgs, 'done')
        setAnim({ id, caught: true, shakes: 3, stage: 'throw' })
        return
      }
      msgs.push(`Ah não! ${displayName(e)} escapou da bola!`)
      const next = enemyTurn(s, msgs)
      if (!settings.battleAnims) return commit(s, msgs, next)
      pending.current = () => commit(s, msgs, next)
      setAnim({ id, caught: false, shakes: Math.floor(Math.random() * 3), stage: 'throw' })
      return
    }
    if (item.kind === 'cure') {
      const p = s.team[s.active]
      if (!p.status) return commit(s, [`${displayName(p)} não tem nenhum status para curar.`], 'menu')
      s.bag[id] = (s.bag[id] ?? 0) - 1
      p.status = undefined
      p.sleepTurns = undefined
      msgs.push(`Você usou ${item.name}. ${displayName(p)} está curado!`)
      snapAt(s, msgs, msgs.length - 1)
      return commit(s, msgs, enemyTurn(s, msgs))
    }
    if (item.kind === 'boost') {
      const p = s.team[s.active]
      const stat = (['atk', 'def', 'spd'] as const)[item.value]
      const cur = p.boosts?.[stat] ?? 0
      if (cur >= 6) return commit(s, [`${STAT_LABEL[stat].replace(/^(o|a) /, (x) => x.toUpperCase())} de ${displayName(p)} já está no máximo.`], 'menu')
      s.bag[id] = (s.bag[id] ?? 0) - 1
      p.boosts = { ...p.boosts, [stat]: Math.min(6, cur + 2) }
      msgs.push(`Você usou ${item.name}. ${STAT_LABEL[stat].replace(/^(o|a) /, (x) => x.toUpperCase())} de ${displayName(p)} subiu muito!`)
      snapAt(s, msgs, msgs.length - 1)
      return commit(s, msgs, enemyTurn(s, msgs))
    }
    if (item.kind === 'heal') {
      const p = s.team[s.active]
      const max = statsOf(p).hp
      if (p.hp >= max) return commit(s, [`${displayName(p)} já está com o HP cheio.`], 'menu')
      s.bag[id] = (s.bag[id] ?? 0) - 1
      const healed = Math.min(max, p.hp + item.value) - p.hp
      p.hp += healed
      msgs.push(`Você usou ${item.name}. ${displayName(p)} recuperou ${healed} de HP.`)
      snapAt(s, msgs, msgs.length - 1)
      return commit(s, msgs, enemyTurn(s, msgs))
    }
    // reviver: o primeiro Pokémon desmaiado do time
    const target = s.team.find((m) => m.hp <= 0)
    if (!target) return commit(s, ['Nenhum Pokémon desmaiado para reviver.'], 'menu')
    s.bag[id] = (s.bag[id] ?? 0) - 1
    target.hp = Math.floor(statsOf(target).hp * item.value)
    msgs.push(`${displayName(target)} foi revivido!`)
    snapAt(s, msgs, msgs.length - 1)
    commit(s, msgs, enemyTurn(s, msgs))
  }

  function switchTo(idx: number) {
    const s = clone(state)
    const forced = phase === 'force-switch'
    const msgs: MsgList = forced ? [`Vai, ${displayName(s.team[idx])}!`] : [`Volte, ${displayName(s.team[s.active])}!`, `Vai, ${displayName(s.team[idx])}!`]
    const out = s.team[s.active]
    s.team[s.active] = { ...out, boosts: undefined, ...(abilityOf(out.speciesId) === 'natural-cure' && out.hp > 0 ? { status: undefined, sleepTurns: undefined } : {}), ...(abilityOf(out.speciesId) === 'regenerator' && out.hp > 0 ? { hp: Math.min(statsOf(out).hp, out.hp + Math.floor(statsOf(out).hp / 3)) } : {}) } // ao sair, as mudanças de atributo somem
    s.active = idx
    msgs.push(...onEnter(s, 'p', (m, side) => (side === 'p' ? displayName(m) : enemyLabel(m))))
    snapAt(s, msgs, msgs.length - 1)
    commit(s, msgs, forced ? 'menu' : enemyTurn(s, msgs))
  }

  function run() {
    if (kind === 'trainer') return commit(clone(state), ['Não dá para fugir de uma batalha contra treinador!'], 'menu')
    const s = clone(state)
    const chance = abilityOf(s.team[s.active].speciesId) === 'run-away' ? 1 : Math.min(1, 0.5 + 0.5 * (statsOf(s.team[s.active]).spd / statsOf(s.enemies[s.ei]).spd))
    if (Math.random() < chance) {
      s.outcome = 'run'
      return commit(s, ['Você fugiu em segurança!'], 'done')
    }
    const msgs: MsgList = ['Não conseguiu fugir!']
    commit(s, msgs, enemyTurn(s, msgs))
  }

  function finish() {
    onFinish({ outcome: state.outcome ?? 'run', team: state.team.map(({ boosts: _b, ...m }) => unMega(m)), bag: state.bag, caught: state.caught, seen: state.seen, defeated: state.enemies.filter((m) => m.hp <= 0).length })
  }

  const animating = !!anim && anim.stage !== 'result'
  const showingMessage = !animating && queue.length > 0
  const currentMsg = showingMessage ? queue[0] : null

  // A tela acompanha as mensagens: aplica o "retrato" de cada uma quando ela aparece
  useEffect(() => {
    if (queue.length === 0) setDisplay(null)
    else if (!animating && queue[0].snap) {
      const snap = queue[0].snap
      const fx = queue[0].fx
      if (fx?.hit && settings.battleAnims) {
        const t = window.setTimeout(() => setDisplay(snap), 480) // a vida cai quando o golpe acerta
        return () => window.clearTimeout(t)
      }
      setDisplay(snap)
    }
  }, [queue, animating, settings.battleAnims])
  const fx = settings.battleAnims && currentMsg?.fx ? currentMsg.fx : null
  const fxKey = currentMsg?.id ?? 0
  const fxColor = fx ? TYPE_INFO[fx.type].color : undefined

  useEffect(() => {
    if (!currentMsg) return
    const m = currentMsg.text
    if (m.includes('super efetivo')) {
      sfx('super')
      vibrate(80)
    } else if (m.includes('Não foi muito efetivo') || m.includes('Não teve efeito')) sfx('weak')
    else if (m.includes('desmaiou')) sfx('faint')
    else if (m.includes('subiu para o nível')) sfx('levelup')
    else if (m.startsWith('Pegou!')) sfx('caught')
    else if (m.includes('escapou da bola')) sfx('escape')
    else if (m.includes('recuperou') || m.includes('foi revivido')) sfx('heal')
    else if (m.includes(' usou ')) sfx('hit')
    const delay = TEXT_DELAY[settings.textSpeed]
    if (delay === null) return
    const cur = currentMsg
    const t = window.setTimeout(() => setQueue((q) => (q[0] === cur ? q.slice(1) : q)), delay)
    return () => window.clearTimeout(t)
  }, [currentMsg, queue.length, settings.textSpeed])
  const enemyHidden = !!anim && (anim.stage === 'absorb' || anim.stage === 'shake' || (anim.stage === 'result' && anim.caught))
  const bagItems = (Object.keys(ITEMS) as ItemId[]).filter((id) => (state.bag[id] ?? 0) > 0 && ['ball', 'heal', 'revive', 'cure', 'boost'].includes(ITEMS[id].kind))

  return (
    <div className="battle">
      <div className={`arena ${arenaBg ? 'arena-custom' : ''}`}>
        {arenaBg && <img key={bgList[bgIdx]} className="arena-bg" src={bgList[bgIdx]} alt="" onError={() => setBgIdx((i) => i + 1)} />}
        <div className="hud hud-enemy">
          <div className="hud-title">
            <strong>{enemy.shiny && <span className="shiny-star">✨</span>}{displayName(enemy)}</strong>
            <span>Nv {enemy.level}</span>
          </div>
          <div className="hp-line">
            <HpBar hp={enemy.hp} max={eStats.hp} />
            <StatusPill status={enemy.status} />
            <BoostPills mon={enemy} />
            {view.weather && <span className="weather-pill" title={WEATHER_INFO[view.weather].label}>{WEATHER_INFO[view.weather].icon}</span>}
          </div>
          {kind === 'trainer' && (
            <div className="pokeballs">
              {state.enemies.map((m, i) => (
                <span key={m.uid} className={`party-ball ${m.hp <= 0 ? 'out' : ''} ${i === state.ei ? 'cur' : ''}`}>
                  <ItemIcon id="pokebola" size={16} />
                </span>
              ))}
            </div>
          )}
        </div>
        {portrait && (
          <div className="battle-portrait">
            {'cls' in portrait ? (
              <TrainerArt cls={portrait.cls} female={portrait.female} size={52} />
            ) : (
              <Portrait name={portrait.name} color={portrait.color} label={leader?.slice(0, 1)} size={52} />
            )}
          </div>
        )}
        <div className="spot spot-enemy">
          {fx && fx.side === 'p' && fx.hit && <span key={`b${fxKey}`} className={`fx-burst fx-${fx.type}${fx.status ? ' fx-status' : ''}`} style={{ ['--fx' as string]: fxColor }}><i /><i /><i /><i /><i /></span>}
          <div key={`e${fxKey}`} className={fx ? (fx.side === 'e' ? 'fx-lunge-e' : fx.hit && !fx.status ? 'fx-hit' : '') : ''}>
          <div className={enemyHidden ? 'absorbed' : anim?.stage === 'result' && !anim.caught ? 'popout' : enemy.hp <= 0 ? 'faint' : 'bob'}>
            <MonSprite speciesId={enemy.speciesId} size={96} shiny={enemy.shiny} />
          </div>
          </div>
        </div>
        {anim && (
          <div className={`thrown-ball stage-${anim.stage} ${anim.caught ? 'is-caught' : 'is-escaped'}`} style={{ ['--shakes' as string]: anim.shakes }}>
            <div className="ball-body">
              <ItemIcon id={anim.id} size={34} />
            </div>
            {anim.stage === 'absorb' && <span className="ball-flash" />}
            {anim.stage === 'result' && !anim.caught && <span className="ball-flash burst" />}
            {anim.stage === 'result' && anim.caught && (
              <span className="ball-stars">
                <i>✦</i>
                <i>✦</i>
                <i>✦</i>
              </span>
            )}
          </div>
        )}
        <div className="spot spot-player">
          {fx && fx.side === 'e' && fx.hit && <span key={`b${fxKey}`} className={`fx-burst fx-${fx.type}${fx.status ? ' fx-status' : ''}`} style={{ ['--fx' as string]: fxColor }}><i /><i /><i /><i /><i /></span>}
          <div key={`p${fxKey}`} className={fx ? (fx.side === 'p' ? 'fx-lunge-p' : fx.hit && !fx.status ? 'fx-hit' : '') : ''}>
            <div className={player.hp <= 0 ? 'faint' : 'bob'}>
              <MonSprite speciesId={player.speciesId} size={110} back shiny={player.shiny} />
            </div>
          </div>
        </div>
        <div className="hud hud-player">
          <div className="hud-title">
            <strong>{player.shiny && <span className="shiny-star">✨</span>}{displayName(player)}</strong>
            <span>Nv {player.level}</span>
          </div>
          <div className="hp-line">
            <HpBar hp={player.hp} max={pStats.hp} />
            <StatusPill status={player.status} />
            <BoostPills mon={player} />
          </div>
          <div className="hud-hp">
            {player.hp} / {pStats.hp}
          </div>
          <XpBar mon={player} />
        </div>
      </div>

      {animating ? (
        <div className="message-box static">
          <span>Você jogou uma {ITEMS[anim!.id].name}...</span>
        </div>
      ) : showingMessage ? (
        <button className="message-box" onClick={() => setQueue((q) => q.slice(1))}>
          <span>{queue[0].text}</span>
          <span className="next">▼</span>
        </button>
      ) : phase === 'done' ? (
        <div className="message-box static">
          <span>Fim da batalha.</span>
          <button className="btn btn-primary" onClick={finish}>Continuar</button>
        </div>
      ) : (
        <div className="message-box static">
          <span>
            {phase === 'force-switch' ? 'Escolha o próximo Pokémon.' : `O que ${displayName(player)} deve fazer?`}
          </span>
        </div>
      )}

      {!animating && !showingMessage && phase === 'menu' && (
        <div className="action-grid">
          <button className="btn btn-action fight" onClick={() => setPhase('moves')}>Lutar</button>
          <button className="btn btn-action bag" onClick={() => setPhase('bag')}>Mochila</button>
          <button className="btn btn-action mons" onClick={() => setPhase('switch')}>Pokémon</button>
          <button className="btn btn-action run" onClick={run}>Fugir</button>
        </div>
      )}

      {!animating && !showingMessage && phase === 'moves' && (
        <div className="panel-list">
          <div className="move-grid">
            {player.moves.map((k) => {
              const m = MOVES[k]
              return (
                <button key={k} className="btn btn-move" style={{ ['--tc' as string]: TYPE_INFO[m.type].color }} onClick={() => doMove(k)}>
                  <TypeIcon type={m.type} size={34} />
                  <span className="move-text">
                    <strong>{m.name}</strong>
                    <span className="small">{m.power > 0 ? `Poder ${m.power}` : 'Status'} · {m.accuracy}%</span>
                  </span>
                  {m.power > 0 && (() => {
                    const e = effectiveness(m.type, POKEDEX[enemy.speciesId].types)
                    return e > 1 ? <span className="eff-tag good">Super!</span> : e === 0 ? <span className="eff-tag none">Sem efeito</span> : e < 1 ? <span className="eff-tag bad">Fraco</span> : null
                  })()}
                </button>
              )
            })}
          </div>
          <button className="btn btn-ghost" onClick={() => setPhase('menu')}>Voltar</button>
        </div>
      )}

      {!animating && !showingMessage && phase === 'bag' && (
        <div className="panel-list">
          {bagItems.length === 0 && <p className="muted">A mochila está vazia.</p>}
          {bagItems.map((id) => (
            <button key={id} className="btn btn-item" onClick={() => doItem(id)}>
              <span className="row-inline"><ItemIcon id={id} size={28} /> {ITEMS[id].name}</span>
              <span className="row-inline">
                {ITEMS[id].kind === 'ball' && kind === 'wild' && (
                  <span className="chance-pill">{Math.round(catchChance(enemy, ITEMS[id].value) * 100)}% de captura</span>
                )}
                <span className="muted">x{state.bag[id]}</span>
              </span>
            </button>
          ))}
          <button className="btn btn-ghost" onClick={() => setPhase('menu')}>Voltar</button>
        </div>
      )}

      {!animating && !showingMessage && (phase === 'switch' || phase === 'force-switch') && (
        <div className="panel-list">
          {state.team.map((m, i) => (
            <MonRow key={m.uid} mon={m} selected={i === state.active} onClick={() => (m.hp > 0 && i !== state.active ? switchTo(i) : undefined)} />
          ))}
          {phase === 'switch' && <button className="btn btn-ghost" onClick={() => setPhase('menu')}>Voltar</button>}
        </div>
      )}
    </div>
  )
}

// Selos de atributo alterado na batalha (ex.: ATQ +2, DEF -1)
function BoostPills({ mon }: { mon: Mon }) {
  const labels = { atk: 'ATQ', def: 'DEF', spd: 'VEL' } as const
  return (
    <>
      {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => {
        const v = mon.boosts?.[k] ?? 0
        if (!v) return null
        return <span key={k} className={`boost-pill ${v > 0 ? 'up' : 'down'}`}>{labels[k]} {v > 0 ? `+${v}` : v}</span>
      })}
    </>
  )
}

// Habilidades que dobram a velocidade em certo clima
function weatherSpeed(m: Mon, w?: Weather): number {
  const ab = abilityOf(m.speciesId)
  return (w === 'chuva' && ab === 'swift-swim') || (w === 'sol' && ab === 'chlorophyll') || (w === 'areia' && ab === 'sand-rush') || (w === 'neve' && ab === 'slush-rush') ? 2 : 1
}

// Fim da batalha: o Pokémon megaevoluído volta à forma normal (mantendo a proporção do HP)
function unMega(m: Mon): Mon {
  if (!m.megaFrom) return m
  const ratio = m.hp / statsOf(m).hp
  const back: Mon = { ...m, speciesId: m.megaFrom, megaFrom: undefined }
  back.hp = m.hp <= 0 ? 0 : Math.max(1, Math.round(ratio * statsOf(back).hp))
  return back
}
