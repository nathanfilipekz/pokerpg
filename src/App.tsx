import { useEffect, useState, type ReactNode } from 'react'
import { applyVolumes, playMusic, sfx, unlockAudioOnFirstGesture } from './engine/audio'
import { useSettings } from './state/settings'
import Battle, { type BattleResult } from './components/Battle'
import { BagScreen } from './components/Bag'
import { GymsScreen } from './components/Gyms'
import { MapsScreen } from './components/Maps'
import { CenterScreen, DepotScreen, PokedexScreen, TeamScreen } from './components/Pokemons'
import { ConfigScreen, MartScreen, ProfileScreen, StatsScreen } from './components/ShopProfile'
import { MainMenu, NewGame } from './components/Start'
import { TrainersScreen } from './components/Trainers'
import { LeagueScreen } from './components/League'
import { EvolutionOverlay } from './components/Evolution'
import { IconBall, IconBallClash, IconGear, IconMap, IconPerson } from './components/icons'
import Scene from './components/Scene'
import { MonSprite } from './components/ui'
import { baseForm, hatch, MAX_EGGS, WINS_PER_EGG, WINS_TO_HATCH } from './engine/breeding'
import { DaycareScreen } from './components/Daycare'
import { AchievementsScreen } from './components/Achievements'
import { abilityOf } from './data/abilities'
import { RankingScreen, syncNow } from './components/Online'
import { getSession } from './engine/online'
import { ALL_GYMS, ITEMS, REGIONS, zoneArt, type Gym, type ItemId, type LeagueMember } from './data/world'
import { applyLevelEvolutions, createMon, displayName, healFull, type Mon } from './engine/pokemon'
import { POKEDEX } from './data/pokedex'
import { TYPE_INFO } from './data/types'
import type { Trainer } from './engine/trainers'
import { addUnique, GameProvider, loadSaves, newSave, PROTAGONIST, currentRegion, isChampion, trainerLevel, useGame, withMissionEvents, type SaveData } from './state/game'
import type { MissionEvent } from './engine/missions'
import { MissionsScreen } from './components/Missions'
import { DAYTIME_INFO, useDayTime } from './engine/daytime'
import { TradesScreen } from './components/Trades'
import { Tutorial } from './components/Tutorial'
import { RocketScreen, type RocketFight } from './components/Rocket'

type Screen = 'menu' | 'new' | 'game'

export default function App() {
  const [saves, setSaves] = useState<SaveData[]>(() => loadSaves())
  const [current, setCurrent] = useState<SaveData | null>(null)
  const [screen, setScreen] = useState<Screen>('menu')
  const settings = useSettings()
  useDayTime() // liga o visual de noite (classe "night" no body)

  // Som: libera no primeiro toque, clique dos botões e volume
  useEffect(() => {
    unlockAudioOnFirstGesture(() => applyVolumes())
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button:not(:disabled)')) sfx('click')
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  useEffect(() => applyVolumes(), [settings])
  useEffect(() => {
    if (screen !== 'game') playMusic('cidade')
  }, [screen])

  const backToMenu = () => {
    setSaves(loadSaves())
    setCurrent(null)
    setScreen('menu')
  }

  if (screen === 'game' && current) {
    return (
      <GameProvider key={current.id} initial={current} onRemoved={backToMenu}>
        <Scene />
        <GameShell onExit={backToMenu} />
      </GameProvider>
    )
  }
  if (screen === 'new') {
    return (
      <>
      <Scene />
      <NewGame
        slotsUsed={saves.length}
        onBack={() => setScreen('menu')}
        onStart={(name, starter, gender) => {
          setCurrent(newSave(name, starter, gender))
          setScreen('game')
        }}
      />
      </>
    )
  }
  return (
    <>
    <Scene />
    <MainMenu
      saves={saves}
      onImported={() => setSaves(loadSaves())}
      onNew={() => setScreen('new')}
      onLoad={(s) => {
        setCurrent(s)
        setScreen('game')
      }}
    />
    </>
  )
}

type View = 'mapas' | 'ginasios' | 'treinadores' | 'liga' | 'meus' | 'time' | 'pokedex' | 'centro' | 'mart' | 'mochila' | 'perfil' | 'stats' | 'missoes' | 'rocket' | 'config' | 'ranking' | 'creche' | 'conquistas' | 'trocas'

type ActiveBattle =
  | { kind: 'wild'; enemy: Mon; zone: string | null }
  | { kind: 'gym'; gym: Gym; enemies: Mon[] }
  | { kind: 'trainer'; trainer: Trainer; rocket?: RocketFight }
  | { kind: 'league'; member: LeagueMember; index: number; enemies: Mon[] }

type MenuId = 'batalhas' | 'pokemons' | 'treinador'

// Fundo das batalhas sem mapa: usa o mapa que combina com o tipo
const TYPE_ZONE: Record<string, string> = {
  pedra: 'caverna', terra: 'montanha', lutador: 'montanha', voador: 'montanha', dragao: 'montanha', normal: 'floresta',
  agua: 'lago', eletrico: 'usina', aco: 'usina', grama: 'floresta', inseto: 'floresta', fada: 'floresta',
  veneno: 'mansao', fantasma: 'mansao', psiquico: 'mansao', sombrio: 'mansao', fogo: 'vulcao', gelo: 'gelo',
}
const zoneBgs = (z: string) => [`batalha/${z}.png`, `mapas/${z}.png`]

const MENUS: Record<MenuId, { title: string; items: { view: View; icon: ReactNode; label: string }[] }> = {
  batalhas: {
    title: 'Batalha',
    items: [
      { view: 'ginasios', icon: <img src="icones/ginasio.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Ginásios' },
      { view: 'treinadores', icon: <img src="icones/treinadores.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Treinadores' },
      { view: 'liga', icon: <img src="icones/liga.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Liga Pokémon' },
      { view: 'rocket', icon: <img src="icones/rocket.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Equipe Rocket' },
    ],
  },
  pokemons: {
    title: 'Pokémon',
    items: [
      { view: 'meus', icon: <img src="icones/pc.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'PC' },
      { view: 'time', icon: null, label: 'Meu Time Pokémon' },
      { view: 'pokedex', icon: <img src="icones/pokedex.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Pokédex' },
      { view: 'creche', icon: '🥚', label: 'Creche' },
      { view: 'trocas', icon: '🔄', label: 'Trocas' },
      { view: 'centro', icon: <img src="icones/centro.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Centro Pokémon' },
    ],
  },
  treinador: {
    title: 'Perfil',
    items: [
      { view: 'mart', icon: <img src="icones/mart.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Pokémart' },
      { view: 'mochila', icon: <img src="icones/mochila.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Mochila' },
      { view: 'missoes', icon: <img src="icones/missoes.png" alt="" width={34} height={34} style={{ objectFit: 'contain' }} />, label: 'Missões do dia' },
      { view: 'perfil', icon: null, label: 'Meu Perfil' },
      { view: 'stats', icon: '📊', label: 'Estatísticas' },
      { view: 'ranking', icon: '🏆', label: 'Ranking' },
      { view: 'conquistas', icon: '🎖️', label: 'Conquistas' },
    ],
  },
}

function GameShell({ onExit }: { onExit: () => void }) {
  const { save, update, pushEvolutions } = useGame()
  const [view, setView] = useState<View>('mapas')
  const [menu, setMenu] = useState<MenuId | null>(null)
  const [battle, setBattle] = useState<ActiveBattle | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [zoneId, setZoneId] = useState<string | null>(null)
  const daytime = useDayTime()
  useEffect(() => {
    playMusic(battle ? 'batalha' : currentRegion(save).id === 'kanto' ? 'cidade' : currentRegion(save).id, !battle && daytime === 'noite')
  }, [battle, save.region, daytime])
  // Conta online: envia o save e o ranking sozinho, 10 s depois da última mudança
  useEffect(() => {
    if (!getSession() || battle) return
    const t = window.setTimeout(() => { syncNow(save).catch(() => {}) }, 10_000)
    return () => window.clearTimeout(t)
  }, [save, battle])

  function go(v: View) {
    if (v === 'mapas' && view === 'mapas') setZoneId(null)
    setView(v)
    setMenu(null)
  }

  function finishBattle(b: ActiveBattle, res: BattleResult) {
    // Evolui só agora, depois da batalha
    const r: BattleResult = { ...res, team: res.team.map(applyLevelEvolutions) }
    const notes: string[] = []
    pushEvolutions(
      r.team.flatMap((m) => {
        const before = save.team.find((o) => o.uid === m.uid)
        return before && before.speciesId !== m.speciesId ? [{ from: before.speciesId, to: m.speciesId, shiny: m.shiny, name: before.nickname || POKEDEX[before.speciesId].name }] : []
      }),
    )
    update((s) => {
      const stats = { ...s.stats, defeated: s.stats.defeated + r.defeated }
      let next: SaveData = { ...s, team: r.team, bag: r.bag, seen: r.seen.reduce(addUnique, s.seen), stats }
      let xp = 0
      if (r.outcome === 'caught' && r.caught) {
        const mon = r.caught
        stats.captures += 1
        xp += mon.level * 6
        next.caught = addUnique(next.caught, mon.speciesId)
        if (mon.shiny) next.shinyCaught = addUnique(next.shinyCaught ?? [], mon.speciesId)
        if (next.team.length < 6) {
          next.team = [...next.team, mon]
          notes.push(`${displayName(mon)} entrou no seu time!`)
        } else {
          next.depot = [...next.depot, mon]
          notes.push(`${displayName(mon)} foi guardado no PC (time cheio).`)
        }
      }
      const coin = (next.bag.moedaamuleto ?? 0) > 0 ? 2 : 1 // Moeda Amuleto dobra o dinheiro
      if (r.outcome === 'win') {
        stats.wins += 1
        if (b.kind === 'wild') {
          const prize = b.enemy.level * 12 * coin
          xp += b.enemy.level * 4
          next.money += prize
          notes.push(`Você ganhou ₽ ${prize}.`)
          // Coleta: Pokémon com essa habilidade às vezes acham um item
          for (const m of next.team) {
            if (m.hp > 0 && abilityOf(m.speciesId) === 'pickup' && Math.random() < 0.1) {
              const found = (['pocao', 'superpocao', 'pokebola', 'grandebola', 'reviver', 'docerara'] as ItemId[])[Math.floor(Math.random() * 6)]
              next.bag = { ...next.bag, [found]: (next.bag[found] ?? 0) + 1 }
              notes.push(`🔎 ${POKEDEX[m.speciesId].name} achou 1 ${ITEMS[found].name} (Coleta)!`)
            }
          }
          // Às vezes o Pokémon selvagem deixa cair um item
          const roll = Math.random()
          const drop: ItemId | null = roll < 0.02 ? 'docerara' : roll < 0.08 ? (['pocao', 'superpocao', 'pokebola', 'grandebola', 'ataquex'] as ItemId[])[Math.floor(Math.random() * 5)] : null
          if (drop) {
            next.bag = { ...next.bag, [drop]: (next.bag[drop] ?? 0) + 1 }
            notes.push(drop === 'docerara' ? `🍬 O Pokémon deixou cair um ${ITEMS[drop].name}!` : `🎁 O Pokémon deixou cair 1 ${ITEMS[drop].name}.`)
          }
        } else if (b.kind === 'trainer') {
          stats.trainersBeaten += 1
          xp += b.trainer.team.reduce((t, m) => t + m.level, 0) * 6
          next.money += b.trainer.reward * coin
          notes.push(`${b.trainer.title} foi derrotad${b.trainer.female ? "a" : "o"}! +₽ ${(b.trainer.reward * coin).toLocaleString('pt-BR')}.`)
          // História da Equipe Rocket: avança o capítulo
          if (b.rocket) {
            const c = b.rocket.chapter
            const won = Math.max((next.rocket ?? {})[c.id] ?? 0, b.rocket.step + 1)
            next.rocket = { ...(next.rocket ?? {}), [c.id]: won }
            if (won >= c.battles.length && b.rocket.step + 1 === c.battles.length) {
              next.money += c.prize.money
              const bag = { ...next.bag }
              for (const [id, n] of c.prize.items ?? []) bag[id] = (bag[id] ?? 0) + n
              next.bag = bag
              if (c.prize.mon) {
                const gift = createMon(c.prize.mon[0], c.prize.mon[1])
                if (next.team.length < 6) next.team = [...next.team, gift]
                else next.depot = [...next.depot, gift]
                next.caught = addUnique(next.caught, gift.speciesId)
                next.seen = addUnique(next.seen, gift.speciesId)
              }
              notes.push(`🚨 Capítulo ${c.id} concluído: ${c.title}! ${c.outro[c.outro.length - 1]}`)
              notes.push(`Prêmio: +₽ ${c.prize.money.toLocaleString('pt-BR')}${(c.prize.items ?? []).map(([id, n]) => `, ${n}× ${ITEMS[id].name}`).join('')}${c.prize.mon ? `, ${POKEDEX[c.prize.mon[0]].name}` : ''}.`)
            }
          }
          // Prêmio raro: às vezes o treinador deixa um item
          const roll = b.rocket ? 1 : Math.random()
          const drop: ItemId | null = roll < 0.08 ? 'docerara' : roll < 0.25 ? (['superpocao', 'curatotal', 'grandebola', 'reviver'] as ItemId[])[Math.floor(Math.random() * 4)] : null
          if (drop) {
            next.bag = { ...next.bag, [drop]: (next.bag[drop] ?? 0) + 1 }
            notes.push(drop === 'docerara' ? `🍬 Que sorte! Você ganhou um ${ITEMS[drop].name}!` : `🎁 Você ganhou 1 ${ITEMS[drop].name}.`)
          }
        } else if (b.kind === 'league') {
          stats.trainersBeaten += 1
          next.money += b.member.reward
          xp += 400 * (b.index + 1)
          const region = currentRegion(next)
          const LEAGUE = region.league
          if (b.index === LEAGUE.length - 1) {
            const nextRegion = REGIONS[REGIONS.findIndex((x) => x.id === region.id) + 1]
            if (nextRegion && !isChampion(next, region.id)) notes.push(`🗺️ Uma nova região foi liberada: ${nextRegion.name}! Veja na aba ${nextRegion.name} dos Mapas.`)
            if (region.id === 'kanto') next.champion = true
            else next.champions = [...new Set([...(next.champions ?? []), region.id])]
            next.leagueStep = 0
            next.hallOfFame = [...(next.hallOfFame ?? []), { date: Date.now(), team: next.team.map((m) => m.speciesId), region: region.id }]
            notes.push(`🏆 Você venceu o Campeão ${b.member.name} e entrou para o Hall da Fama! +₽ ${b.member.reward.toLocaleString('pt-BR')}.`)
          } else {
            next.leagueStep = b.index + 1
            notes.push(`${b.member.title} ${b.member.name} foi derrotado! +₽ ${b.member.reward.toLocaleString('pt-BR')}. Próximo: ${LEAGUE[b.index + 1].title} ${LEAGUE[b.index + 1].name}.`)
          }
        } else {
          const first = !next.badges.includes(b.gym.id)
          const prize = (first ? b.gym.reward : Math.floor(b.gym.reward / 2)) * coin
          next.money += prize
          xp += first ? 300 * (ALL_GYMS.indexOf(b.gym) + 1) : 100
          if (first) {
            // Prêmio raro do líder: Doce Raro e um item de batalha
            const gift = (['ataquex', 'defesax', 'velocidadex'] as ItemId[])[Math.floor(Math.random() * 3)]
            next.bag = { ...next.bag, docerara: (next.bag.docerara ?? 0) + 1, [gift]: (next.bag[gift] ?? 0) + 2 }
            notes.push(`🎁 ${b.gym.leader} te deu 1 ${ITEMS.docerara.name} e 2 ${ITEMS[gift].name}!`)
            next.badges = [...next.badges, b.gym.id]
            notes.push(`Você ganhou a ${b.gym.badge}! +₽ ${prize.toLocaleString('pt-BR')}. Um novo mapa foi liberado.`)
          } else {
            notes.push(`Revanche vencida! +₽ ${prize.toLocaleString('pt-BR')}.`)
          }
        }
      }
      if (r.outcome === 'lose') {
        stats.losses += 1
        if (b.kind === 'league') {
          next.leagueStep = 0
          notes.push('Você perdeu na Liga e vai ter que recomeçar pela Elite 4.')
        }
        const lost = Math.floor(next.money / 2)
        next = { ...next, money: next.money - lost, team: next.team.map(healFull) }
        notes.push(`Você perdeu ₽ ${lost.toLocaleString('pt-BR')}. Seu time foi curado no Centro Pokémon.`)
      }
      // Missões do dia
      const events: MissionEvent[] = []
      if (r.outcome === 'caught' && r.caught) {
        events.push({ kind: 'catch' })
        for (const t of POKEDEX[r.caught.speciesId].types) events.push({ kind: 'catchType', type: t })
      }
      if (r.outcome === 'win' && b.kind === 'wild') events.push({ kind: 'wild' })
      if (r.outcome === 'win' && b.kind === 'trainer') events.push({ kind: 'trainer' })
      next = withMissionEvents(next, events, notes)
      // Creche: cada vitória conta para novos ovos e para chocar os que já existem
      if (r.outcome === 'win' || r.outcome === 'caught') {
        if (next.daycare && (next.eggs?.length ?? 0) < MAX_EGGS) {
          const wins = (next.daycareWins ?? 0) + 1
          if (wins >= WINS_PER_EGG) {
            next.eggs = [...(next.eggs ?? []), { id: `${Date.now()}`, speciesId: baseForm(next.daycare.speciesId), left: WINS_TO_HATCH }]
            next.daycareWins = 0
            notes.push('🥚 Apareceu um ovo na creche!')
          } else next.daycareWins = wins
        }
        if (next.eggs?.length) {
          const still: { id: string; speciesId: number; left: number }[] = []
          for (const e of next.eggs) {
            if (e.left > 1) { still.push({ ...e, left: e.left - 1 }); continue }
            const baby = hatch(e.speciesId)
            next.hatched = (next.hatched ?? 0) + 1
            if (next.team.length < 6) next.team = [...next.team, baby]
            else next.depot = [...next.depot, baby]
            next.seen = addUnique(next.seen, baby.speciesId)
            next.caught = addUnique(next.caught, baby.speciesId)
            notes.push(`🐣 O ovo chocou: ${baby.shiny ? '✨ um ' : 'um '}${POKEDEX[baby.speciesId].name}${baby.shiny ? ' SHINY' : ''}! ${next.team.includes(baby) ? 'Ele entrou no time.' : 'Ele foi para o PC.'}`)
          }
          next.eggs = still
        }
      }
      if (xp > 0) {
        const before = trainerLevel(next.trainerXp)
        next.trainerXp += xp
        const after = trainerLevel(next.trainerXp)
        notes.push(after > before ? `+${xp} Exp de treinador. Você subiu para o nível ${after}!` : `+${xp} Exp de treinador.`)
      }
      return next
    })
    setBattle(null)
    setToast(notes.join(' ') || null)
  }

  if (battle) {
    const enemies = battle.kind === 'wild' ? [battle.enemy] : battle.kind === 'trainer' ? battle.trainer.team : battle.enemies
    const leader =
      battle.kind === 'gym' ? battle.gym.leader : battle.kind === 'trainer' ? battle.trainer.title : battle.kind === 'league' ? `${battle.member.title} ${battle.member.name}` : undefined
    return (
      <div className="app">
        <EvolutionOverlay />
        <Battle
          team={save.team}
          bag={save.bag}
          enemies={enemies}
          kind={battle.kind === 'wild' ? 'wild' : 'trainer'}
          leader={leader}
          zone={battle.kind === 'wild' && battle.zone ? zoneArt(battle.zone) : null}
          backgrounds={
            battle.kind === 'gym'
              ? [`batalha/ginasio-${battle.gym.portrait}.png`, ...zoneBgs(TYPE_ZONE[battle.gym.type])]
              : battle.kind === 'league'
                ? [`batalha/liga-${battle.member.portrait}.png`, `batalha/liga.png`, ...zoneBgs(TYPE_ZONE[battle.member.type])]
                : battle.kind === 'trainer' && battle.rocket
                  ? zoneBgs(battle.rocket.chapter.zone)
                  : battle.kind === 'trainer'
                  ? zoneBgs(TYPE_ZONE[battle.trainer.cls.replace('tipo-', '')] ?? 'floresta')
                  : undefined
          }
          portrait={
            battle.kind === 'gym'
              ? { name: battle.gym.portrait, color: TYPE_INFO[battle.gym.type].color }
              : battle.kind === 'league'
                ? { name: battle.member.portrait, color: TYPE_INFO[battle.member.type].color }
                : battle.kind === 'trainer' && battle.rocket?.chapter.battles[battle.rocket.step].portrait
                  ? { name: battle.rocket.chapter.battles[battle.rocket.step].portrait!, color: '#1d1d2b' }
                  : battle.kind === 'trainer'
                  ? { cls: battle.trainer.cls, female: battle.trainer.female }
                  : undefined
          }
          onFinish={(r) => finishBattle(battle, r)}
        />
      </div>
    )
  }

  const startBattle = (b: ActiveBattle) => {
    setToast(null)
    setBattle(b)
  }

  const activeMenu: MenuId | null =
    view === 'ginasios' || view === 'treinadores' || view === 'liga' || view === 'rocket' ? 'batalhas' : ['meus', 'time', 'pokedex', 'centro', 'creche', 'trocas'].includes(view) ? 'pokemons' : ['mart', 'mochila', 'perfil', 'stats', 'missoes', 'ranking', 'conquistas'].includes(view) ? 'treinador' : null

  return (
    <div className="app">
      <EvolutionOverlay />
      {(save.tutorialDone === false || (save.tutorialDone === undefined && save.caught.length <= 3 && save.badges.length === 0)) && <Tutorial onDone={() => update((s) => ({ ...s, tutorialDone: true }))} />}
      <header className="topbar">
        <button className={view === 'mapas' ? 'on' : ''} onClick={() => go('mapas')}>
          <span className="icon"><IconMap /></span>
          <span className="label">Mapa</span>
        </button>
        {(['batalhas', 'pokemons', 'treinador'] as MenuId[]).map((id) => (
          <button key={id} className={activeMenu === id || menu === id ? 'on' : ''} onClick={() => setMenu(menu === id ? null : id)}>
            <span className="icon">{id === 'batalhas' ? <IconBallClash /> : id === 'pokemons' ? <IconBall size={32} /> : <IconPerson />}</span>
            <span className="label">{MENUS[id].title}</span>
          </button>
        ))}
        <button className={view === 'config' ? 'on' : ''} onClick={() => go('config')}>
          <span className="icon"><IconGear /></span>
          <span className="label">Config.</span>
        </button>
      </header>

      {menu && (
        <div className="menu-overlay" onClick={() => setMenu(null)}>
          <div className={`menu-pop menu-${menu}`} onClick={(e) => e.stopPropagation()}>
            <div className="menu-pop-head">
              <strong>{MENUS[menu].title}</strong>
              <button className="btn btn-ghost btn-small" onClick={() => setMenu(null)}>✕</button>
            </div>
            {MENUS[menu].items.map((it) => (
              <button key={it.view} className="menu-item" onClick={() => go(it.view)}>
                <span className="menu-icon">{it.view === 'time' ? <MonSprite speciesId={save.team[0].speciesId} size={36} /> : it.view === 'perfil' ? <img className="menu-face" src={PROTAGONIST[save.gender ?? 'm'].face} alt="" /> : it.icon}</span>
                {it.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="status">
        <img className="status-face" src={PROTAGONIST[save.gender ?? 'm'].face} alt="" />
        <span className="status-name">{save.playerName} · Nv {trainerLevel(save.trainerXp)}</span>
        <span className="status-team">
          {save.team.map((m) => <MonSprite key={m.uid} speciesId={m.speciesId} shiny={m.shiny} size={30} />)}
        </span>
        <span className="status-time" title={DAYTIME_INFO[daytime].hint}>{DAYTIME_INFO[daytime].icon}</span>
        <span className="status-money">₽ {save.money.toLocaleString('pt-BR')}</span>
      </div>
      {toast && (
        <button className="toast" onClick={() => setToast(null)}>
          {toast} <small>(toque para fechar)</small>
        </button>
      )}
      <main>
        {view === 'mapas' && <MapsScreen zoneId={zoneId} setZoneId={setZoneId} onFight={(enemy) => startBattle({ kind: 'wild', enemy, zone: zoneId })} />}
        {view === 'ginasios' && <GymsScreen onChallenge={(gym) => startBattle({ kind: 'gym', gym, enemies: gym.team.map(([id, lv]) => createMon(id, lv)) })} />}
        {view === 'rocket' && (
          <RocketScreen
            onChallenge={(f) => {
              const foe = f.chapter.battles[f.step]
              startBattle({
                kind: 'trainer',
                rocket: f,
                trainer: { id: `rocket-${f.chapter.id}-${f.step}`, name: '', title: foe.title, cls: 'rocket', female: !!foe.female, team: foe.team.map(([id, lv]) => createMon(id, lv)), reward: foe.reward },
              })
            }}
          />
        )}
        {view === 'liga' && <LeagueScreen onChallenge={(member, index) => startBattle({ kind: 'league', member, index, enemies: member.team.map(([id, lv]) => createMon(id, lv)) })} />}
        {view === 'treinadores' && <TrainersScreen onChallenge={(trainer) => startBattle({ kind: 'trainer', trainer })} />}
        {view === 'meus' && <DepotScreen />}
        {view === 'time' && <TeamScreen />}
        {view === 'pokedex' && <PokedexScreen />}
        {view === 'centro' && <CenterScreen />}
        {view === 'mart' && <MartScreen />}
        {view === 'mochila' && <BagScreen />}
        {view === 'perfil' && <ProfileScreen onExit={onExit} />}
        {view === 'stats' && <StatsScreen />}
        {view === 'ranking' && <RankingScreen onChallenge={(trainer) => startBattle({ kind: 'trainer', trainer })} />}
        {view === 'creche' && <DaycareScreen />}
        {view === 'conquistas' && <AchievementsScreen />}
        {view === 'trocas' && <TradesScreen />}
        {view === 'missoes' && <MissionsScreen />}
        {view === 'config' && <ConfigScreen onExit={onExit} />}
      </main>
    </div>
  )
}
