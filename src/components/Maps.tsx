import { MapArt } from './MapArt'
import { IconMap } from './icons'
import { useState } from 'react'
import { ALL_MAPS, REGIONS, type MapZone, type RegionId } from '../data/world'
import { DAYTIME_INFO, dayTime, encountersAt, useDayTime } from '../engine/daytime'
import { NEW_LEGENDS } from '../data/regions'
import { RegionStarterPick, RegionTabs } from './Regions'
import { getSettings } from '../state/settings'
import { createMon, displayName, type Mon } from '../engine/pokemon'
import { POKEDEX } from '../data/pokedex'
import { currentRegion, isChampion, regionBadges, useGame, type SaveData } from '../state/game'
import { MonSprite, TypeBadge, Ribbon } from './ui'

// Chance de shiny em encontros selvagens (1 em 256)
const SHINY_CHANCE = 1 / 256

// Lendários: aparecem raramente em mapas específicos, depois de certo progresso, até serem capturados
type Legend = { id: number; zone: string; level: number; chance: number; ready: (s: SaveData) => boolean; hint: string }
export const LEGENDS: Legend[] = [
  { id: 144, zone: 'gelo', level: 50, chance: 1 / 60, ready: (s) => s.badges.length >= 6, hint: 'Um vento gelado sopra entre as ilhas... dizem que uma ave lendária vive aqui.' },
  { id: 145, zone: 'usina', level: 50, chance: 1 / 60, ready: (s) => s.badges.length >= 6, hint: 'As máquinas soltam faíscas sozinhas... dizem que uma ave lendária vive aqui.' },
  { id: 146, zone: 'vulcao', level: 50, chance: 1 / 60, ready: (s) => s.badges.length >= 6, hint: 'As chamas dançam no céu... dizem que uma ave lendária vive aqui.' },
  { id: 150, zone: 'caverna', level: 70, chance: 1 / 60, ready: (s) => !!s.champion, hint: 'Uma presença poderosa se esconde no fundo da caverna...' },
  { id: 151, zone: 'floresta', level: 30, chance: 1 / 150, ready: (s) => !!s.champion, hint: 'Algo pequeno e rosa foi visto voando entre as árvores...' },
  // Johto
  { id: 243, zone: 'farol', level: 60, chance: 1 / 60, ready: (s) => regionBadges(s, 'johto') >= 4, hint: 'Um trovão caiu sem nuvem nenhuma... uma fera lendária corre por aqui.' },
  { id: 244, zone: 'torre', level: 60, chance: 1 / 60, ready: (s) => regionBadges(s, 'johto') >= 4, hint: 'Um vulcão parece rugir dentro da torre... uma fera lendária corre por aqui.' },
  { id: 245, zone: 'furia', level: 60, chance: 1 / 60, ready: (s) => regionBadges(s, 'johto') >= 4, hint: 'A água do lago ficou limpa de repente... uma fera lendária corre por aqui.' },
  { id: 249, zone: 'gelada', level: 75, chance: 1 / 60, ready: (s) => isChampion(s, 'johto'), hint: 'Um canto vem do fundo do mar gelado... o guardião dos mares está perto.' },
  { id: 250, zone: 'prateado', level: 75, chance: 1 / 60, ready: (s) => isChampion(s, 'johto'), hint: 'Um arco-íris apareceu sobre a montanha... uma ave lendária voa por aqui.' },
  { id: 251, zone: 'ilex', level: 40, chance: 1 / 150, ready: (s) => isChampion(s, 'johto'), hint: 'As árvores do bosque balançam sem vento... algo veio de outro tempo.' },
]
// Aves lendárias de Galar (formas regionais)
for (const [id, type] of [[10169, 'psiquico'], [10170, 'lutador'], [10171, 'sombrio']] as const) {
  const galar = REGIONS.find((r) => r.id === 'galar')!
  const zone = (galar.maps.find((m) => m.types.includes(type)) ?? galar.maps[galar.maps.length - 1]).id
  LEGENDS.push({ id, zone, level: 75, chance: 1 / 60, ready: (s) => isChampion(s, 'galar'), hint: 'Uma ave lendária de cores estranhas foi vista por aqui...' })
}
// Lendários e míticos de Hoenn a Paldea
for (const l of NEW_LEGENDS) {
  const r = l.region as RegionId
  LEGENDS.push({ id: l.id, zone: l.zone, level: l.level, chance: l.chance, ready: (s) => (l.champ ? isChampion(s, r) : regionBadges(s, r) >= 4), hint: l.champ ? 'Uma presença lendária foi sentida por aqui...' : 'Dizem que um Pokémon lendário passa por aqui de vez em quando...' })
}
export function legendFor(zone: MapZone, s: SaveData): Legend | undefined {
  return LEGENDS.find((l) => l.zone === zone.id && l.ready(s) && !s.caught.includes(l.id))
}

function rollEncounter(zone: MapZone, s: SaveData): Mon {
  const shiny = SHINY_CHANCE * (s.shinyBoost ? 4 : 1)
  const legend = legendFor(zone, s)
  if (legend && Math.random() < legend.chance) {
    const mon = createMon(legend.id, legend.level)
    if (Math.random() < shiny) mon.shiny = true
    return mon
  }
  // Dia e noite: a lista de Pokémon muda conforme a hora
  const now = { ...zone, encounters: zoneEncounters(zone) }
  // Isca da Pokédex: prefere espécies que ainda não foram capturadas
  if (s.lure) {
    const missing = now.encounters.filter(([id]) => !s.caught.includes(id))
    if (missing.length) return rollCommon({ ...now, encounters: missing }, shiny)
  }
  return rollCommon(now, shiny)
}

export function zoneRegion(zone: MapZone): RegionId {
  return (REGIONS.find((r) => r.maps.some((m) => m.id === zone.id))?.id ?? 'kanto') as RegionId
}
export function zoneEncounters(zone: MapZone, t = dayTime()): [number, number][] {
  return encountersAt(zone, zoneRegion(zone), t, (id) => POKEDEX[id]?.types ?? [])
}

function rollCommon(zone: MapZone, shiny = SHINY_CHANCE): Mon {
  const total = zone.encounters.reduce((s, [, w]) => s + w, 0)
  let r = Math.random() * total
  let id = zone.encounters[0][0]
  for (const [sid, w] of zone.encounters) {
    r -= w
    if (r <= 0) {
      id = sid
      break
    }
  }
  const [lo, hi] = zone.levels
  const mon = createMon(id, lo + Math.floor(Math.random() * (hi - lo + 1)))
  if (Math.random() < shiny) mon.shiny = true
  return mon
}

export function MapsScreen({ zoneId, setZoneId, onFight }: { zoneId: string | null; setZoneId: (id: string | null) => void; onFight: (enemy: Mon) => void }) {
  const { save } = useGame()
  const zone = ALL_MAPS.find((z) => z.id === zoneId)
  const region = currentRegion(save)
  const badges = regionBadges(save, region.id)
  const t = useDayTime()

  if (zone) return <ZoneScreen zone={zone} onBack={() => setZoneId(null)} onFight={onFight} />

  return (
    <div className="screen">
      <Ribbon icon={<IconMap size={30} />}>Mapas</Ribbon>
      <RegionTabs />
      <p className={`daytime-banner ${t}`}>{DAYTIME_INFO[t].icon} <b>{DAYTIME_INFO[t].label}</b> · {DAYTIME_INFO[t].hint}</p>
      <RegionStarterPick />
      <div className="list">
        {region.maps.map((z) => {
          const locked = badges < z.badgesRequired && !getSettings().unlockAll
          const gym = region.gyms[z.badgesRequired - 1]
          return (
            <button key={z.id} className={`map-card ${locked ? 'locked' : ''}`} disabled={locked} onClick={() => setZoneId(z.id)}>
              <div className="map-thumb">
                <MapArt id={z.art ?? z.id} />
              </div>
              <div className="map-info">
                <strong>{z.name}</strong>
                <span className="muted small">
                  {locked ? `Bloqueado: vença ${gym.leader} (${gym.city})` : `Nível ${z.levels[0]} a ${z.levels[1]}`}
                </span>
              </div>
              <span className="chev">{locked ? '🔒' : '›'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ZoneScreen({ zone, onBack, onFight }: { zone: MapZone; onBack: () => void; onFight: (enemy: Mon) => void }) {
  const { save, update } = useGame()
  const [found, setFound] = useState<Mon | null>(null)
  const [searching, setSearching] = useState(false)
  const canFight = save.team.some((m) => m.hp > 0)
  const t = useDayTime()
  const pool = zoneEncounters(zone, t)
  const total = pool.reduce((a, [, w]) => a + w, 0)
  const top = [...pool].sort((a, b) => b[1] - a[1])

  function explore() {
    setSearching(true)
    setFound(null)
    window.setTimeout(() => {
      setFound(rollEncounter(zone, save))
      setSearching(false)
      if (save.lure || save.shinyBoost) update((s) => ({ ...s, lure: s.lure && s.lure > 1 ? s.lure - 1 : undefined, shinyBoost: s.shinyBoost && s.shinyBoost > 1 ? s.shinyBoost - 1 : undefined }))
    }, 600)
  }

  return (
    <div className="screen">
      <button className="btn btn-ghost back" onClick={onBack}>‹ Mapas</button>
      <div className="zone-header">
        <MapArt id={zone.art ?? zone.id} className="zone-art" />
        <h2>{zone.name}</h2>
      </div>
      <div className="glass zone-info">
        <p>{zone.description}</p>
        <p className="muted small">Tipos que aparecem aqui:</p>
        <div className="badges">{zone.types.map((ty) => <TypeBadge key={ty} type={ty} />)}</div>
        <p className="muted small">{DAYTIME_INFO[t].icon} Aparecem agora ({DAYTIME_INFO[t].label.toLowerCase()}):</p>
        <div className="zone-pool">
          {top.map(([id, w]) => (
            <span key={id} className={`pool-mon ${save.caught.includes(id) ? 'caught' : save.seen.includes(id) ? '' : 'unknown'}`} title={`${save.caught.includes(id) || save.seen.includes(id) ? POKEDEX[id].name : '???'} · ${Math.round((w / total) * 100)}%`}>
              <MonSprite speciesId={id} size={34} />
            </span>
          ))}
        </div>
        {!!(save.lure || save.shinyBoost) && <p className="small">{save.lure ? `🎣 Isca ativa: ${save.lure} explorações. ` : ''}{save.shinyBoost ? `✨ Incenso ativo: ${save.shinyBoost} explorações.` : ''}</p>}
        {legendFor(zone, save) && <p className="legend-hint">✦ {legendFor(zone, save)!.hint}</p>}
      </div>

      <div className="encounter">
        {searching && <p className="muted pulse">Procurando no mato...</p>}
        {!searching && found && (
          <>
            <MonSprite speciesId={found.speciesId} size={88} shiny={found.shiny} />
            <div>
              {found.shiny && <span className="shiny-tag">✨ Shiny!</span>}
              {LEGENDS.some((l) => l.id === found.speciesId) && <span className="legend-tag">✦ Lendário!</span>}
              <h3>{displayName(found)} encontrado!</h3>
              <div className="row-inline">
                <span>Nível {found.level}</span>
                {POKEDEX[found.speciesId].types.map((t) => <TypeBadge key={t} type={t} />)}
                {save.caught.includes(found.speciesId) && <span className="caught-mark" title="Você já capturou">●</span>}
              </div>
            </div>
          </>
        )}
        {!searching && !found && <p className="muted">Explore o mapa para encontrar Pokémon.</p>}
      </div>

      {!canFight && <p className="warn">Seus Pokémon estão sem energia. Vá ao Centro Pokémon.</p>}
      <div className="stack">
        {found && !searching && (
          <button className="btn btn-primary btn-lg" disabled={!canFight} onClick={() => onFight(found)}>Lutar</button>
        )}
        <button className="btn btn-lg" onClick={explore} disabled={searching}>{found ? 'Explorar de novo' : 'Explorar mapa'}</button>
      </div>
    </div>
  )
}
