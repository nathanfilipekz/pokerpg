import { POKEDEX } from '../data/pokedex'
import { useState, type ReactNode } from 'react'
import { IconBadgeCase, IconCalendar, IconCoin, IconHome, IconShield, IconSpecies, IconTrash } from './icons'
import { REGIONS, FUTURE_REGIONS, ALL_GYMS, regionById, type RegionId, ITEM_TABS, ITEMS, ballLabel, type ItemId } from '../data/world'
import { TYPE_INFO } from '../data/types'
import { ALL_SPECIES } from '../data/pokedex'
import { AccountPanel } from './Online'
import { exportSave, PROTAGONIST, trainerLevel, trainerXpFor, useGame, type Gender } from '../state/game'
import { resetSettings, setSettings, useSettings, type Settings } from '../state/settings'
import { sfx } from '../engine/audio'
import { displayName, statsOf, xpForLevel } from '../engine/pokemon'
import { ItemIcon, MonSprite, Ribbon } from './ui'

export function MartScreen() {
  const { save, update } = useGame()
  const [qty, setQty] = useState<Partial<Record<ItemId, number>>>({})
  const [msg, setMsg] = useState<string | null>(null)
  const [tab, setTab] = useState(ITEM_TABS[0].id)
  const kinds = ITEM_TABS.find((t) => t.id === tab)!.kinds
  const all = (Object.keys(ITEMS) as ItemId[]).filter((id) => save.badges.length >= ITEMS[id].badgesRequired)
  // Mostra todos os itens da aba; os ainda não liberados aparecem bloqueados
  const ids = (Object.keys(ITEMS) as ItemId[]).filter((id) => kinds.includes(ITEMS[id].kind)).sort((a, b) => ITEMS[a].badgesRequired - ITEMS[b].badgesRequired)
  const isLocked = (id: ItemId) => save.badges.length < ITEMS[id].badgesRequired
  const total = all.reduce((s, id) => s + (qty[id] ?? 0) * ITEMS[id].price, 0)

  const maxFor = (id: ItemId) => (ITEMS[id].kind === 'key' ? 1 - (save.bag[id] ?? 0) : 999)
  function change(id: ItemId, d: number) {
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(maxFor(id), (q[id] ?? 0) + d)) }))
  }
  // Quantidade digitada à mão
  function typed(id: ItemId, text: string) {
    const n = parseInt(text.replace(/\D/g, ''), 10)
    setQty((q) => ({ ...q, [id]: Number.isNaN(n) ? 0 : Math.max(0, Math.min(maxFor(id), n)) }))
    setMsg(null)
  }
  function buy() {
    if (total === 0) return
    if (total > save.money) {
      setMsg('Dinheiro insuficiente.')
      return
    }
    update((s) => {
      const bag = { ...s.bag }
      for (const id of all) if (qty[id]) bag[id] = (bag[id] ?? 0) + (qty[id] ?? 0)
      return { ...s, money: s.money - total, bag }
    })
    setQty({})
    sfx('buy')
    setMsg('Compra feita! Os itens já estão na mochila.')
  }

  return (
    <div className="screen">
      <Ribbon>Pokémart</Ribbon>
      <p className="money">Você tem ₽ {save.money.toLocaleString('pt-BR')}</p>
      <div className="subtabs">
        {ITEM_TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <div className="mart">
        <div className="mart-head small muted">
          <span>Item</span>
          <span>Quantidade</span>
          <span>Custo</span>
        </div>
        {ids.map((id) => (
          <div key={id} className={`mart-row${isLocked(id) ? ' locked' : ''}`}>
            <div className="mart-name">
              <ItemIcon id={id} />
              <div>
                <strong>{ITEMS[id].name}</strong> {ITEMS[id].kind === 'ball' && <span className="chance-pill">{ballLabel(ITEMS[id].value)}</span>}
                <div className="small muted">{ITEMS[id].description}</div>
                <div className="small muted">Você tem {save.bag[id] ?? 0}</div>
              </div>
            </div>
            {isLocked(id) ? (
              <div className="lock-pill">🔒 {ITEMS[id].badgesRequired} {ITEMS[id].badgesRequired === 1 ? 'insígnia' : 'insígnias'}</div>
            ) : ITEMS[id].kind === 'key' && (save.bag[id] ?? 0) > 0 ? (
              <div className="lock-pill">✓ Já tem</div>
            ) : (
              <div className="qty">
                <button onClick={() => change(id, -1)}>−</button>
                <input
                  className="qty-input"
                  inputMode="numeric"
                  value={qty[id] ?? 0}
                  onFocus={(e) => e.currentTarget.select()}
                  onChange={(e) => typed(id, e.target.value)}
                  aria-label={`Quantidade de ${ITEMS[id].name}`}
                />
                <button onClick={() => change(id, 1)}>+</button>
              </div>
            )}
            <span className="price">₽ {ITEMS[id].price.toLocaleString('pt-BR')}</span>
          </div>
        ))}
      </div>
      {ids.some(isLocked) && <p className="muted small">Itens com cadeado liberam quando você ganha insígnias nos ginásios.</p>}
      {msg && <p className={`glass ${msg.startsWith('Compra') ? 'ok' : 'warn'}`}>{msg}</p>}
      <div className="stack">
        <button className="btn btn-primary btn-lg" disabled={total === 0} onClick={buy}>
          Comprar {total > 0 ? `(₽ ${total.toLocaleString('pt-BR')})` : ''}
        </button>
      </div>
    </div>
  )
}

const AVATAR_COLORS = ['#cfe0ff', '#ffd6d6', '#ffe9a8', '#c8f2c8', '#e2d2ff', '#ffd2ee', '#c8f0ff', '#2b3566', '#ffb38a', '#9aa3b8']

export function ProfileScreen({ onExit }: { onExit: () => void }) {
  const { save, remove, update } = useGame()
  const [confirm, setConfirm] = useState(false)
  const [editAvatar, setEditAvatar] = useState(false)
  const avatarId = save.avatar?.speciesId ?? save.team[0].speciesId
  const avatarColor = save.avatar?.color ?? '#cfe0ff'
  const gender: Gender = save.gender ?? 'm'
  const [badgeRegion, setBadgeRegion] = useState<RegionId>(save.region ?? 'kanto')
  const setAvatar = (a: { speciesId?: number; color?: string }) => update((s) => ({ ...s, avatar: { ...s.avatar, ...a } }))
  const lv = trainerLevel(save.trainerXp)
  const lo = trainerXpFor(lv)
  const hi = trainerXpFor(lv + 1)
  const days = Math.max(1, Math.ceil((Date.now() - save.startedAt) / 86400000))
  const badgeColors = ALL_GYMS.filter((g) => save.badges.includes(g.id)).map((g) => TYPE_INFO[g.type].color)
  const cards: [ReactNode, string, string][] = [
    [<IconCoin />, `₽ ${save.money.toLocaleString('pt-BR')}`, 'Dinheiro'],
    [<IconBadgeCase filled={badgeColors} />, `${save.badges.length}/${ALL_GYMS.length}`, 'Insígnias'],
    [<IconSpecies />, String(save.caught.length), 'Espécies capturadas'],
    [<IconCalendar />, String(days), 'Dias de jornada'],
  ]
  return (
    <div className="screen">
      <Ribbon>Perfil do Treinador</Ribbon>
      <div className="glass profile-hero">
        <img className="hero-protagonist" src={PROTAGONIST[gender].body} alt={PROTAGONIST[gender].label} />
        <button className="avatar-ring avatar-edit" style={{ ['--av' as string]: avatarColor }} onClick={() => setEditAvatar((v) => !v)} title="Trocar Pokémon e cor do perfil">
          <MonSprite speciesId={avatarId} size={104} />
          <span className="avatar-pencil">✎</span>
        </button>
        <div className="hero-info">
          <strong className="hero-name">{save.playerName}</strong>
          <span className="level-pill">
            <IconShield size={22} /> Treinador nível {lv}
          </span>
          <div className="bar bar-glow">
            <div className="bar-fill" style={{ width: `${((save.trainerXp - lo) / (hi - lo)) * 100}%` }} />
          </div>
          <span className="xp-text">
            {save.trainerXp - lo} / {hi - lo} EXP
          </span>
        </div>
      </div>
      {editAvatar && (
        <div className="glass avatar-picker">
          <p className="small"><b>Cor do fundo</b></p>
          <div className="swatches">
            {AVATAR_COLORS.map((c) => (
              <button key={c} className={`swatch ${c === avatarColor ? 'on' : ''}`} style={{ background: c }} onClick={() => setAvatar({ color: c })} />
            ))}
          </div>
          <p className="small"><b>Pokémon do perfil</b> (os que você já capturou)</p>
          <div className="avatar-grid">
            {[...save.caught].sort((a, b) => a - b).map((id) => (
              <button key={id} className={`avatar-opt ${id === avatarId ? 'on' : ''}`} onClick={() => setAvatar({ speciesId: id })} title={POKEDEX[id].name}>
                <MonSprite speciesId={id} size={52} />
              </button>
            ))}
          </div>
          <p className="small"><b>Seu personagem</b></p>
          <div className="gender-pick">
            {(['m', 'f'] as Gender[]).map((g) => (
              <button key={g} className={`gender-opt small ${gender === g ? 'selected' : ''}`} onClick={() => update((s) => ({ ...s, gender: g }))}>
                <img src={PROTAGONIST[g].face} alt="" />
                <strong>{PROTAGONIST[g].label}</strong>
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-small" onClick={() => setEditAvatar(false)}>Pronto</button>
        </div>
      )}
      <div className="stat-cards">
        {cards.map(([icon, value, label]) => (
          <div key={label} className="glass stat-card">
            {icon}
            <div>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
      <Ribbon icon={<IconBadgeCase size={30} filled={badgeColors} />}>Insígnias</Ribbon>
      <div className="region-tabs">
        {REGIONS.map((r) => (
          <button key={r.id} className={`region-tab ${badgeRegion === r.id ? 'on' : ''}`} onClick={() => setBadgeRegion(r.id)}>
            {r.name} {r.gyms.filter((g) => save.badges.includes(g.id)).length}/{r.gyms.length}
          </button>
        ))}
        {FUTURE_REGIONS.map((name) => (
          <button key={name} className="region-tab" disabled title="Em breve">🔒 {name}</button>
        ))}
      </div>
      <div className="glass badge-case">
        {regionById(badgeRegion).gyms.map((g) => {
          const won = save.badges.includes(g.id)
          return (
            <div key={g.id} className={`badge-slot ${won ? 'won' : ''}`} title={g.badge}>
              <BadgeIcon id={g.id} won={won} color={TYPE_INFO[g.type].color} />
              <span>{g.badge.replace('Insígnia ', '').replace(/^(da|do|de) /, '')}</span>
            </div>
          )
        })}
      </div>
      {save.champion && (
        <>
          <Ribbon>Hall da Fama</Ribbon>
          <div className="glass hall">
            {(save.hallOfFame ?? []).slice(-3).reverse().map((h, i) => (
              <div key={h.date + '-' + i} className="hall-entry">
                <span className="small muted">🏆 {new Date(h.date).toLocaleDateString('pt-BR')}</span>
                <div className="gym-team">
                  {h.team.map((id, k) => <MonSprite key={k} speciesId={id} size={40} />)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="stack">
        <button className="btn btn-glass btn-lg" onClick={onExit}>
          <IconHome /> Voltar ao menu inicial
        </button>
        {!confirm ? (
          <button className="btn btn-red btn-lg" onClick={() => setConfirm(true)}>
            <IconTrash /> Apagar jogo salvo
          </button>
        ) : (
          <div className="glass warn-box">
            <p>Tem certeza? Isso apaga todo o progresso deste jogo.</p>
            <div className="row">
              <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancelar</button>
              <button className="btn btn-red" onClick={remove}>Apagar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function StatsScreen() {
  const { save } = useGame()
  const st = save.stats
  const total = st.wins + st.losses
  const rows: [string, string | number][] = [
    ['Batalhas vencidas', st.wins],
    ['Batalhas perdidas', st.losses],
    ['Aproveitamento', total ? `${Math.round((st.wins / total) * 100)}%` : '—'],
    ['Pokémon derrotados', st.defeated],
    ['Treinadores vencidos', st.trainersBeaten],
    ['Capturas', st.captures],
    ['Pokédex vista', `${save.seen.length} de ${ALL_SPECIES.length}`],
    ['Pokémon no total', save.team.length + save.depot.length],
    ['Nível mais alto', Math.max(...save.team.map((m) => m.level), ...save.depot.map((m) => m.level))],
  ]
  return (
    <div className="screen">
      <Ribbon>Estatísticas</Ribbon>
      <div className="stats-table">
        {rows.map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="cfg-row">
      <div className="cfg-label">
        <strong>{label}</strong>
        {hint && <span className="small muted">{hint}</span>}
      </div>
      <div className="cfg-control">{children}</div>
    </div>
  )
}

export function ConfigScreen({ onExit }: { onExit: () => void }) {
  const { save, remove, update } = useGame()
  const st = useSettings()
  const [confirm, setConfirm] = useState(false)
  const [testMsg, setTestMsg] = useState<string | null>(null)
  const speeds: [Settings['textSpeed'], string][] = [['manual', 'Manual'], ['lento', 'Lento'], ['normal', 'Normal'], ['rapido', 'Rápido']]

  return (
    <div className="screen">
      <Ribbon>Configurações</Ribbon>

      <h3 className="cfg-title">Som</h3>
      <div className="glass cfg-group">
        <Row label="Música" hint="Trilha da cidade e da batalha">
          <Toggle on={st.music} onChange={(v) => setSettings({ music: v })} />
        </Row>
        <input className="slider" type="range" min={0} max={100} value={st.musicVolume} disabled={!st.music} onChange={(e) => setSettings({ musicVolume: Number(e.target.value) })} />
        <Row label="Efeitos sonoros" hint="Golpes, captura, cura, menus">
          <Toggle on={st.sfx} onChange={(v) => setSettings({ sfx: v })} />
        </Row>
        <input className="slider" type="range" min={0} max={100} value={st.sfxVolume} disabled={!st.sfx} onChange={(e) => setSettings({ sfxVolume: Number(e.target.value) })} onPointerUp={() => sfx('levelup')} />
        <button className="btn btn-small" onClick={() => sfx('caught')}>Testar som</button>
      </div>

      <h3 className="cfg-title">Jogo</h3>
      <div className="glass cfg-group">
        <Row label="Velocidade do texto" hint="Manual: toque para avançar as mensagens">
          <span />
        </Row>
        <div className="segmented">
          {speeds.map(([v, label]) => (
            <button key={v} className={st.textSpeed === v ? 'on' : ''} onClick={() => setSettings({ textSpeed: v })}>{label}</button>
          ))}
        </div>
        <Row label="Animações de batalha" hint="Arremesso e balanço da bola">
          <Toggle on={st.battleAnims} onChange={(v) => setSettings({ battleAnims: v })} />
        </Row>
        <Row label="Vibração" hint="No celular, ao levar golpes fortes">
          <Toggle on={st.vibration} onChange={(v) => setSettings({ vibration: v })} />
        </Row>
      </div>

      <h3 className="cfg-title">Conta</h3>
      <div className="glass cfg-group">
        <AccountPanel />
      </div>

      <h3 className="cfg-title">Dados do jogo</h3>
      <div className="glass cfg-group">
        <button className="btn btn-primary btn-lg" onClick={() => exportSave(save)}>Baixar backup do save</button>
        <p className="small muted">Para recuperar um backup, use "Importar save" na tela inicial.</p>
        {!confirm ? (
          <button className="btn btn-danger" onClick={() => setConfirm(true)}>Apagar este jogo salvo</button>
        ) : (
          <div className="warn-box">
            <p>Tem certeza? Isso apaga todo o progresso deste jogo.</p>
            <div className="row">
              <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancelar</button>
              <button className="btn btn-red" onClick={remove}>Apagar</button>
            </div>
          </div>
        )}
      </div>

      <h3 className="cfg-title">Testes</h3>
      <div className="glass cfg-group">
        <Row label="Tutorial" hint="Mostra de novo a explicação do começo do jogo">
          <button className="btn btn-small" onClick={() => update((s) => ({ ...s, tutorialDone: false }))}>Ver tutorial</button>
        </Row>
        <Row label="Hora do jogo" hint="Automático segue o relógio (dia 6h–18h, noite 18h–6h). Fixe em dia ou noite para testar os Pokémon de cada período.">
          <span />
        </Row>
        <div className="segmented">
          {([['auto', '🕒 Automático'], ['dia', '☀️ Dia'], ['noite', '🌙 Noite']] as const).map(([v, label]) => (
            <button key={v} className={st.timeMode === v ? 'on' : ''} onClick={() => setSettings({ timeMode: v })}>{label}</button>
          ))}
        </div>
        <Row label="Liberar tudo" hint="Abre todos os mapas, ginásios, ligas e regiões para testar. Desligue para voltar ao normal (as insígnias que você ganhar continuam valendo).">
          <Toggle on={st.unlockAll} onChange={(v) => { setSettings({ unlockAll: v }); setTestMsg(v ? 'Tudo liberado! Veja em Mapas, Ginásios e Liga.' : 'Modo teste desligado: bloqueios de volta.') }} />
        </Row>
        <Row label="Dinheiro" hint="Adiciona ₽ 99.000 para testar a loja">
          <button className="btn btn-small" onClick={() => { update((s) => ({ ...s, money: s.money + 99000 })); setTestMsg('+₽ 99.000 adicionados!') }}>+ ₽ 99.000</button>
        </Row>
        <Row label="Doce Raro" hint="Adiciona 50 Doces Raros na mochila">
          <button className="btn btn-small" onClick={() => { update((s) => ({ ...s, bag: { ...s.bag, docerara: (s.bag.docerara ?? 0) + 50 } })); setTestMsg('+50 Doces Raros na mochila!') }}>+ 50</button>
        </Row>
        <Row label="Subir de nível" hint="O líder do time fica a uma vitória do próximo nível">
          <button className="btn btn-small" onClick={() => {
            update((s) => ({ ...s, team: s.team.map((m, i) => (i === 0 ? { ...m, xp: xpForLevel(m.level + 1) - 1 } : m)) }))
            setTestMsg(`${displayName(save.team[0])} está a uma vitória do nível ${save.team[0].level + 1}!`)
          }}>Quase subir</button>
        </Row>
        <Row label="Ir para um nível" hint="O líder do time vai para o nível escolhido, quase no seguinte">
          <span className="segmented">
            {[15, 35, 50, 100].map((lv) => (
              <button key={lv} onClick={() => {
                update((s) => ({ ...s, team: s.team.map((m, i) => (i === 0 ? { ...m, level: lv, xp: lv >= 100 ? xpForLevel(100) : xpForLevel(lv + 1) - 1, hp: statsOf({ ...m, level: lv }).hp } : m)) }))
                setTestMsg(`${displayName(save.team[0])} agora está no nível ${lv}.`)
              }}>Nv {lv}</button>
            ))}
          </span>
        </Row>
        {testMsg && <p className="muted small">{testMsg}</p>}
      </div>

      <h3 className="cfg-title">Sobre</h3>
      <div className="glass cfg-group">
        <Row label="PokéRPG" hint="Projeto de estudo do Nathan, sem fins comerciais">
          <span className="small muted">v0.6</span>
        </Row>
        <button className="btn btn-ghost" onClick={resetSettings}>Restaurar configurações padrão</button>
      </div>

      <div className="stack">
        <button className="btn btn-glass btn-lg" onClick={onExit}>
          <IconHome /> Voltar ao menu inicial
        </button>
      </div>
    </div>
  )
}

// Insígnia: usa insignias/<id>.png se existir; se não, a joia com estrela
function BadgeIcon({ id, won, color }: { id: string; won: boolean; color: string }) {
  const [failed, setFailed] = useState(false)
  if (!failed)
    return (
      <div className={`badge-img ${won ? '' : 'missing'}`}>
        <img src={`insignias/${id}.png`} alt="" onError={() => setFailed(true)} />
      </div>
    )
  return (
    <div className="badge-gem" style={won ? { background: color, color } : undefined}>
      {won ? <span className="gem-star">★</span> : <span className="socket" />}
    </div>
  )
}

