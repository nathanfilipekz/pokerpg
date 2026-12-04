import type { PokeType } from './types'
import { NEW_REGIONS } from './regions'
import { FORMS } from './forms'

export type MapZone = {
  id: string
  name: string
  description: string
  color: string
  types: PokeType[]
  levels: [number, number]
  // [id da espécie, peso de aparição]
  encounters: [number, number][]
  badgesRequired: number
  art?: string // desenho/fundo reaproveitado (id de outro mapa)
}

export const MAPS: MapZone[] = [
  {
    id: 'floresta', name: 'Floresta', color: '#4f9d52', badgesRequired: 0, levels: [2, 7],
    description: 'Mata fechada logo na saída da cidade. Cheia de insetos e pássaros.',
    types: ['grama', 'inseto', 'normal', 'voador', 'eletrico', 'veneno'],
    encounters: [[10, 20], [13, 20], [16, 18], [19, 18], [43, 10], [69, 10], [25, 4], [133, 1], [21, 10], [29, 6], [32, 6]],
  },
  {
    id: 'caverna', name: 'Caverna', color: '#8a7354', badgesRequired: 1, levels: [8, 15],
    description: 'Túneis escuros embaixo da montanha. Pedras que se mexem e morcegos.',
    types: ['pedra', 'terra', 'veneno', 'voador', 'fada', 'lutador', 'psiquico', 'normal', 'inseto', 'grama', 'agua'],
    encounters: [[74, 25], [41, 25], [50, 15], [27, 15], [95, 6], [66, 8], [63, 6], [35, 6], [39, 6], [46, 8], [104, 5], [23, 6], [138, 2], [140, 2]],
  },
  {
    id: 'lago', name: 'Lago', color: '#3f86c9', badgesRequired: 2, levels: [15, 22],
    description: 'Um lago grande e calmo. Bom lugar para pescar Pokémon de água.',
    types: ['agua', 'veneno', 'psiquico', 'dragao', 'normal', 'voador'],
    encounters: [[129, 25], [54, 15], [60, 15], [72, 15], [118, 12], [120, 10], [147, 2], [79, 10], [98, 12], [116, 10], [83, 3], [108, 3], [113, 1]],
  },
  {
    id: 'usina', name: 'Usina', color: '#d4b02a', badgesRequired: 3, levels: [21, 28],
    description: 'Usina elétrica abandonada. O ar faz cócegas de tanta estática.',
    types: ['eletrico', 'aco', 'veneno', 'normal', 'grama', 'psiquico'],
    encounters: [[100, 30], [81, 30], [25, 20], [125, 5], [88, 15], [133, 4], [52, 10], [137, 3], [102, 6], [30, 4], [33, 4]],
  },
  {
    id: 'vulcao', name: 'Vulcão', color: '#d0552d', badgesRequired: 4, levels: [28, 36],
    description: 'Encosta quente de um vulcão. Cuidado onde pisa.',
    types: ['fogo', 'pedra', 'terra', 'normal', 'voador'],
    encounters: [[58, 25], [77, 25], [37, 20], [126, 6], [75, 14], [111, 10], [84, 10], [105, 6], [142, 2]],
  },
  {
    id: 'mansao', name: 'Mansão', color: '#7a5c8f', badgesRequired: 5, levels: [33, 40],
    description: 'Uma mansão velha e silenciosa. Dizem que é assombrada.',
    types: ['fantasma', 'veneno', 'psiquico', 'fada', 'inseto', 'normal', 'voador'],
    encounters: [[92, 30], [93, 10], [88, 20], [109, 20], [64, 10], [122, 4], [96, 15], [97, 6], [48, 10], [132, 5], [123, 3], [127, 3]],
  },
  {
    id: 'gelo', name: 'Ilhas de Gelo', color: '#7fc4d8', badgesRequired: 6, levels: [38, 46],
    description: 'Ilhas cobertas de neve no meio do mar gelado.',
    types: ['agua', 'gelo', 'psiquico', 'veneno'],
    encounters: [[86, 25], [90, 25], [87, 10], [91, 8], [124, 10], [131, 4], [73, 18], [117, 8], [80, 8], [99, 8]],
  },
  {
    id: 'montanha', name: 'Montanha', color: '#6b6b7a', badgesRequired: 7, levels: [46, 54],
    description: 'O caminho mais difícil da região, antes da Liga.',
    types: ['lutador', 'terra', 'pedra', 'dragao', 'veneno', 'voador', 'fogo', 'agua', 'normal'],
    encounters: [[67, 20], [112, 15], [76, 15], [51, 15], [42, 15], [148, 6], [59, 8], [130, 6], [57, 12], [22, 10], [24, 8], [53, 6], [115, 4], [128, 5], [106, 3], [107, 3], [143, 2]],
  },
]

export type Gym = {
  id: string
  portrait: string // nome do arquivo em lideres/ (sem .png)
  city: string
  leader: string
  type: PokeType
  badge: string
  team: [number, number][] // [espécie, nível]
  reward: number
}

export const GYMS: Gym[] = [
  { id: 'pewter', portrait: 'brock', city: 'Pewter', leader: 'Brock', type: 'pedra', badge: 'Insígnia da Rocha', reward: 1200, team: [[74, 10], [95, 12]] },
  { id: 'cerulean', portrait: 'misty', city: 'Cerulean', leader: 'Misty', type: 'agua', badge: 'Insígnia da Cascata', reward: 2100, team: [[120, 17], [121, 19]] },
  { id: 'vermilion', portrait: 'surge', city: 'Vermilion', leader: 'Tenente Surge', type: 'eletrico', badge: 'Insígnia do Trovão', reward: 2800, team: [[100, 21], [25, 18], [26, 24]] },
  { id: 'celadon', portrait: 'erika', city: 'Celadon', leader: 'Erika', type: 'grama', badge: 'Insígnia do Arco-Íris', reward: 3500, team: [[71, 29], [114, 24], [45, 29]] },
  { id: 'fuchsia', portrait: 'koga', city: 'Fuchsia', leader: 'Koga', type: 'veneno', badge: 'Insígnia da Alma', reward: 4000, team: [[109, 33], [89, 34], [109, 33], [110, 37]] },
  { id: 'saffron', portrait: 'sabrina', city: 'Saffron', leader: 'Sabrina', type: 'psiquico', badge: 'Insígnia do Pântano', reward: 4400, team: [[64, 37], [122, 37], [65, 40]] },
  { id: 'cinnabar', portrait: 'blaine', city: 'Cinnabar', leader: 'Blaine', type: 'fogo', badge: 'Insígnia do Vulcão', reward: 4700, team: [[58, 40], [77, 40], [78, 42], [59, 44]] },
  { id: 'viridian', portrait: 'giovanni', city: 'Viridian', leader: 'Giovanni', type: 'terra', badge: 'Insígnia da Terra', reward: 5000, team: [[111, 44], [51, 42], [31, 44], [34, 45], [112, 48]] },
]

import type { StoneId } from './pokedex'

export type ItemId =
  | 'pokebola' | 'grandebola' | 'ultrabola' | 'bolamestra'
  | 'pocao' | 'superpocao' | 'hiperpocao' | 'pocaomax' | 'reviver' | 'revivermax'
  | 'curatotal' | 'docerara' | 'expshare' | 'ataquex' | 'defesax' | 'velocidadex'
  | 'pedramega' | 'restos' | 'faixafoco' | 'orbevida' | 'garrarapida' | 'ovosorte' | 'moedaamuleto' | 'isca' | 'incensoshiny' | StoneId

export type ItemKind = 'ball' | 'heal' | 'revive' | 'cure' | 'stone' | 'candy' | 'key' | 'boost' | 'held' | 'explore'

export type ItemInfo = { name: string; price: number; description: string; kind: ItemKind; value: number; badgesRequired: number }

export const ITEMS: Record<ItemId, ItemInfo> = {
  pokebola: { name: 'Pokébola', price: 200, description: 'Bola básica. Chance de captura normal (1x).', kind: 'ball', value: 1, badgesRequired: 0 },
  grandebola: { name: 'Great Ball', price: 600, description: 'Chance de captura 1,5x maior.', kind: 'ball', value: 1.5, badgesRequired: 1 },
  ultrabola: { name: 'Ultra Ball', price: 1200, description: 'Chance de captura 2x maior.', kind: 'ball', value: 2, badgesRequired: 3 },
  bolamestra: { name: 'Master Ball', price: 20000, description: 'Captura qualquer Pokémon: 100% de chance.', kind: 'ball', value: 1000, badgesRequired: 6 },
  pocao: { name: 'Poção Pequena', price: 300, description: 'Recupera 20 de HP.', kind: 'heal', value: 20, badgesRequired: 0 },
  superpocao: { name: 'Poção Média', price: 700, description: 'Recupera 60 de HP.', kind: 'heal', value: 60, badgesRequired: 1 },
  hiperpocao: { name: 'Poção Grande', price: 1200, description: 'Recupera 200 de HP.', kind: 'heal', value: 200, badgesRequired: 3 },
  pocaomax: { name: 'Poção Máxima', price: 2500, description: 'Recupera todo o HP.', kind: 'heal', value: 99999, badgesRequired: 5 },
  curatotal: { name: 'Cura Total', price: 600, description: 'Cura qualquer status: veneno, queimadura, paralisia, sono e congelamento.', kind: 'cure', value: 0, badgesRequired: 0 },
  reviver: { name: 'Reviver', price: 1500, description: 'Revive um Pokémon desmaiado com metade do HP.', kind: 'revive', value: 0.5, badgesRequired: 2 },
  revivermax: { name: 'Reviver Máximo', price: 4000, description: 'Revive um Pokémon desmaiado com o HP cheio.', kind: 'revive', value: 1, badgesRequired: 5 },
  docerara: { name: 'Doce Raro', price: 4800, description: 'Sobe 1 nível do Pokémon na hora.', kind: 'candy', value: 1, badgesRequired: 2 },
  ataquex: { name: 'Ataque X', price: 1000, description: 'Usado na batalha: aumenta muito o Ataque do Pokémon até ele sair da luta.', kind: 'boost', value: 0, badgesRequired: 1 },
  defesax: { name: 'Defesa X', price: 1000, description: 'Usado na batalha: aumenta muito a Defesa do Pokémon até ele sair da luta.', kind: 'boost', value: 1, badgesRequired: 1 },
  velocidadex: { name: 'Velocidade X', price: 1000, description: 'Usado na batalha: aumenta muito a Velocidade do Pokémon até ele sair da luta.', kind: 'boost', value: 2, badgesRequired: 1 },
  // Itens de segurar (o Pokémon usa sozinho na batalha). Equipe em Meu Time → Opções.
  pedramega: { name: 'Pedra Mega', price: 30000, description: 'Segurar: se o Pokémon tiver megaevolução, ele megaevolui ao entrar na batalha (uma vez por batalha). Só para o seu time.', kind: 'held', value: 0, badgesRequired: 8 },
  restos: { name: 'Restos', price: 6000, description: 'Segurar: recupera um pouco de HP no fim de cada turno.', kind: 'held', value: 0, badgesRequired: 3 },
  faixafoco: { name: 'Faixa de Foco', price: 5000, description: 'Segurar: com HP cheio, aguenta um golpe que derrubaria e fica com 1 de HP. Some depois de usar.', kind: 'held', value: 0, badgesRequired: 4 },
  orbevida: { name: 'Orbe da Vida', price: 8000, description: 'Segurar: golpes causam 30% a mais de dano, mas quem segura perde um pouco de HP a cada ataque.', kind: 'held', value: 0, badgesRequired: 5 },
  garrarapida: { name: 'Garra Rápida', price: 4000, description: 'Segurar: às vezes (20%) ataca primeiro, mesmo sendo mais lento.', kind: 'held', value: 0, badgesRequired: 2 },
  ovosorte: { name: 'Ovo da Sorte', price: 7000, description: 'Segurar: ganha 50% a mais de XP nas batalhas.', kind: 'held', value: 0, badgesRequired: 2 },
  moedaamuleto: { name: 'Moeda Amuleto', price: 15000, description: 'Fica ativa na mochila: dobra o dinheiro ganho nas batalhas. Compra uma vez só.', kind: 'key', value: 2, badgesRequired: 4 },
  // Itens de explorar (usados pela Mochila)
  isca: { name: 'Isca da Pokédex', price: 1500, description: 'Nas próximas 25 explorações, aparecem de preferência Pokémon que você ainda não capturou.', kind: 'explore', value: 25, badgesRequired: 1 },
  incensoshiny: { name: 'Incenso Brilhante', price: 6000, description: 'Nas próximas 30 explorações, a chance de shiny fica 4 vezes maior.', kind: 'explore', value: 30, badgesRequired: 3 },
  expshare: { name: 'Exp. Share', price: 8000, description: 'Fica ativo na mochila: os Pokémon do time que não lutaram ganham metade da XP. Compra uma vez só.', kind: 'key', value: 0.5, badgesRequired: 1 },
  pedrafogo: { name: 'Pedra Fogo', price: 5000, description: 'Evolui Vulpix, Growlithe e Eevee.', kind: 'stone', value: 0, badgesRequired: 2 },
  pedraagua: { name: 'Pedra Água', price: 5000, description: 'Evolui Staryu, Shellder e Eevee.', kind: 'stone', value: 0, badgesRequired: 2 },
  pedratrovao: { name: 'Pedra Trovão', price: 5000, description: 'Evolui Pikachu e Eevee.', kind: 'stone', value: 0, badgesRequired: 2 },
  pedrafolha: { name: 'Pedra Folha', price: 5000, description: 'Evolui Gloom e Weepinbell.', kind: 'stone', value: 0, badgesRequired: 2 },
  pedralua: { name: 'Pedra Lunar', price: 5000, description: 'Evolui Clefairy, Jigglypuff e Eevee (em Umbreon).', kind: 'stone', value: 0, badgesRequired: 2 },
  pedrasol: { name: 'Pedra Solar', price: 5000, description: 'Evolui Sunkern, Gloom (em Bellossom) e Eevee (em Espeon).', kind: 'stone', value: 0, badgesRequired: 8 },
  pedragelo: { name: 'Pedra Gelo', price: 5000, description: 'Evolui Vulpix e Sandshrew de Alola, Darumaka de Galar e Eevee (em Glaceon).', kind: 'stone', value: 0, badgesRequired: 4 },
}

// Abas da mochila e do Pokémart
export const ITEM_TABS: { id: string; label: string; kinds: ItemKind[] }[] = [
  { id: 'bolas', label: 'Pokébolas', kinds: ['ball'] },
  { id: 'cura', label: 'Cura', kinds: ['heal', 'cure', 'revive'] },
  { id: 'batalha', label: 'Batalha', kinds: ['boost', 'held'] },
  { id: 'explorar', label: 'Explorar', kinds: ['explore'] },
  { id: 'evolucao', label: 'Evolução', kinds: ['stone'] },
  { id: 'outros', label: 'Outros', kinds: ['candy', 'key'] },
]

export function ballLabel(value: number): string {
  return value >= 1000 ? '100%' : `${String(value).replace('.', ',')}x`
}

// Nome do arquivo de imagem de cada item (igual ao da pasta items da PokéAPI)
export const ITEM_IMAGE: Record<ItemId, string> = {
  pokebola: 'poke-ball', grandebola: 'great-ball', ultrabola: 'ultra-ball', bolamestra: 'master-ball',
  pocao: 'potion', superpocao: 'super-potion', hiperpocao: 'hyper-potion', reviver: 'revive',
  pocaomax: 'max-potion', curatotal: 'full-heal', revivermax: 'max-revive', docerara: 'rare-candy', expshare: 'exp-share', ataquex: 'x-attack', defesax: 'x-defense', velocidadex: 'x-speed',
  pedramega: 'key-stone', restos: 'leftovers', faixafoco: 'focus-sash', orbevida: 'life-orb', garrarapida: 'quick-claw', ovosorte: 'lucky-egg', moedaamuleto: 'amulet-coin', isca: 'lure', incensoshiny: 'shiny-charm',
  pedrafogo: 'fire-stone', pedraagua: 'water-stone', pedratrovao: 'thunder-stone', pedrafolha: 'leaf-stone', pedralua: 'moon-stone', pedrasol: 'sun-stone', pedragelo: 'ice-stone',
}

// Liga Pokémon: 4 membros da Elite e o Campeão, em sequência, sem curar entre as lutas
export type LeagueMember = { id: string; portrait: string; name: string; title: string; type: PokeType; team: [number, number][]; reward: number }

export const LEAGUE: LeagueMember[] = [
  { id: 'lorelei', portrait: 'lorelei', name: 'Lorelei', title: 'Elite 4', type: 'gelo', reward: 6000, team: [[87, 54], [91, 53], [124, 56], [131, 56]] },
  { id: 'bruno', portrait: 'bruno', name: 'Bruno', title: 'Elite 4', type: 'lutador', reward: 6500, team: [[95, 53], [67, 54], [95, 54], [68, 58]] },
  { id: 'agatha', portrait: 'agatha', name: 'Agatha', title: 'Elite 4', type: 'fantasma', reward: 7000, team: [[94, 56], [42, 56], [93, 55], [89, 54], [94, 60]] },
  { id: 'lance', portrait: 'lance', name: 'Lance', title: 'Elite 4', type: 'dragao', reward: 7500, team: [[130, 58], [148, 56], [148, 56], [149, 62]] },
  { id: 'campeao', portrait: 'azul', name: 'Azul', title: 'Campeão', type: 'normal', reward: 12000, team: [[18, 61], [65, 59], [112, 61], [59, 61], [130, 63], [3, 65]] },
]

// ================= JOHTO =================
export const MAPS_JOHTO: MapZone[] = [
  {
    id: 'ilex', art: 'floresta', name: 'Bosque Ilex', color: '#3f8a48', badgesRequired: 0, levels: [45, 50],
    description: 'Um bosque antigo e escuro. Dizem que um Pokémon que viaja no tempo protege o lugar.',
    types: ['normal', 'voador', 'inseto', 'grama', 'veneno', 'fada', 'lutador'],
    encounters: [[161, 20], [163, 20], [165, 15], [167, 15], [187, 15], [191, 10], [190, 8], [204, 10], [193, 6], [214, 2], [152, 2], [175, 2]],
  },
  {
    id: 'ruinas', art: 'caverna', name: 'Ruínas de Alph', color: '#9a8158', badgesRequired: 1, levels: [48, 54],
    description: 'Ruínas cheias de símbolos estranhos. Os Unown flutuam pelas paredes.',
    types: ['psiquico', 'normal', 'voador', 'fada', 'terra', 'pedra'],
    encounters: [[201, 25], [177, 15], [202, 8], [203, 8], [206, 10], [235, 6], [209, 10], [207, 8], [173, 4], [174, 4], [185, 4]],
  },
  {
    id: 'furia', art: 'lago', name: 'Lago da Fúria', color: '#2f74c0', badgesRequired: 2, levels: [52, 58],
    description: 'Um lago enorme. Às vezes aparece um Gyarados vermelho por aqui.',
    types: ['agua', 'fada', 'terra', 'eletrico', 'veneno', 'pedra', 'voador', 'psiquico'],
    encounters: [[183, 20], [194, 20], [170, 15], [211, 10], [222, 10], [223, 12], [226, 5], [116, 10], [129, 10], [158, 2], [199, 2], [186, 2]],
  },
  {
    id: 'farol', art: 'usina', name: 'Farol de Olivine', color: '#d8b43a', badgesRequired: 3, levels: [55, 61],
    description: 'O farol da cidade portuária. A luz dele vem de um Ampharos.',
    types: ['eletrico', 'aco', 'voador', 'agua'],
    encounters: [[179, 25], [180, 8], [239, 8], [172, 10], [81, 15], [227, 6], [100, 10], [170, 10]],
  },
  {
    id: 'torre', art: 'vulcao', name: 'Torre Queimada', color: '#b5502f', badgesRequired: 4, levels: [58, 64],
    description: 'Uma torre que pegou fogo há muitos anos. Ainda tem brasas e fantasmas lá dentro.',
    types: ['fogo', 'sombrio', 'fantasma', 'voador', 'veneno', 'pedra'],
    encounters: [[228, 20], [240, 10], [218, 15], [200, 12], [198, 12], [109, 10], [92, 10], [155, 2], [219, 5]],
  },
  {
    id: 'gelada', art: 'gelo', name: 'Caverna Gelada', color: '#7cc0da', badgesRequired: 5, levels: [61, 67],
    description: 'Uma caverna coberta de gelo perto de Mahogany.',
    types: ['gelo', 'terra', 'sombrio', 'voador', 'psiquico', 'agua'],
    encounters: [[220, 25], [215, 12], [225, 10], [238, 10], [221, 6], [86, 10], [124, 5], [131, 2]],
  },
  {
    id: 'mortar', art: 'montanha', name: 'Montanha Mortar', color: '#7a6a5a', badgesRequired: 6, levels: [64, 70],
    description: 'Uma montanha cheia de túneis, onde lutadores vêm treinar.',
    types: ['normal', 'terra', 'lutador', 'voador', 'inseto'],
    encounters: [[216, 20], [231, 20], [236, 10], [207, 10], [234, 10], [241, 8], [57, 8], [66, 10], [67, 6], [214, 3]],
  },
  {
    id: 'prateado', art: 'caverna', name: 'Monte Prateado', color: '#8f8fa6', badgesRequired: 7, levels: [68, 76],
    description: 'A montanha mais perigosa de Johto. Só os melhores treinadores sobem até o topo.',
    types: ['pedra', 'terra', 'sombrio', 'aco', 'dragao', 'normal', 'inseto', 'veneno'],
    encounters: [[246, 12], [247, 5], [232, 10], [217, 10], [227, 8], [208, 6], [214, 6], [143, 2], [147, 6], [148, 3], [75, 10], [42, 8], [169, 4]],
  },
]

export const GYMS_JOHTO: Gym[] = [
  { id: 'violet', portrait: 'falkner', city: 'Violet', leader: 'Falkner', type: 'voador', badge: 'Insígnia do Zéfiro', reward: 6000, team: [[164, 50], [18, 52]] },
  { id: 'azalea', portrait: 'bugsy', city: 'Azalea', leader: 'Bugsy', type: 'inseto', badge: 'Insígnia da Colmeia', reward: 6500, team: [[205, 53], [168, 53], [212, 56]] },
  { id: 'goldenrod', portrait: 'whitney', city: 'Goldenrod', leader: 'Whitney', type: 'normal', badge: 'Insígnia da Planície', reward: 7000, team: [[203, 56], [217, 57], [241, 60]] },
  { id: 'ecruteak', portrait: 'morty', city: 'Ecruteak', leader: 'Morty', type: 'fantasma', badge: 'Insígnia da Névoa', reward: 7500, team: [[93, 59], [200, 59], [94, 62]] },
  { id: 'cianwood', portrait: 'chuck', city: 'Cianwood', leader: 'Chuck', type: 'lutador', badge: 'Insígnia da Tempestade', reward: 8000, team: [[57, 62], [237, 62], [62, 65]] },
  { id: 'olivine', portrait: 'jasmine', city: 'Olivine', leader: 'Jasmine', type: 'aco', badge: 'Insígnia Mineral', reward: 8500, team: [[82, 65], [227, 65], [208, 68]] },
  { id: 'mahogany', portrait: 'pryce', city: 'Mahogany', leader: 'Pryce', type: 'gelo', badge: 'Insígnia da Geleira', reward: 9000, team: [[87, 68], [215, 68], [221, 71]] },
  { id: 'blackthorn', portrait: 'clair', city: 'Blackthorn', leader: 'Clair', type: 'dragao', badge: 'Insígnia Ascendente', reward: 9500, team: [[148, 70], [148, 71], [130, 72], [230, 75]] },
]

export const LEAGUE_JOHTO: LeagueMember[] = [
  { id: 'will', portrait: 'will', name: 'Will', title: 'Elite 4', type: 'psiquico', reward: 10000, team: [[178, 76], [124, 76], [80, 77], [178, 79]] },
  { id: 'koga-johto', portrait: 'koga', name: 'Koga', title: 'Elite 4', type: 'veneno', reward: 10500, team: [[168, 77], [205, 78], [89, 78], [169, 80]] },
  { id: 'bruno-johto', portrait: 'bruno', name: 'Bruno', title: 'Elite 4', type: 'lutador', reward: 11000, team: [[237, 79], [106, 79], [107, 79], [95, 80], [68, 82]] },
  { id: 'karen', portrait: 'karen', name: 'Karen', title: 'Elite 4', type: 'sombrio', reward: 11500, team: [[197, 80], [198, 80], [45, 81], [94, 82], [229, 84]] },
  { id: 'lance-campeao', portrait: 'lance', name: 'Lance', title: 'Campeão', type: 'dragao', reward: 15000, team: [[130, 84], [149, 84], [142, 84], [6, 84], [149, 88]] },
]

// ================= REGIÕES =================
// Para adicionar uma região nova (Hoenn, Sinnoh...): crie os mapas, ginásios e liga e coloque aqui.
export type RegionId = 'kanto' | 'johto' | 'hoenn' | 'sinnoh' | 'unova' | 'kalos' | 'alola' | 'galar' | 'paldea'
export type Region = { id: RegionId; name: string; maps: MapZone[]; gyms: Gym[]; league: LeagueMember[]; starters?: number[]; professor?: string; unlockText: string }

export const REGIONS: Region[] = [
  { id: 'kanto', name: 'Kanto', maps: MAPS, gyms: GYMS, league: LEAGUE, unlockText: '' },
  { id: 'johto', name: 'Johto', maps: MAPS_JOHTO, gyms: GYMS_JOHTO, league: LEAGUE_JOHTO, starters: [152, 155, 158], professor: 'Professor Elm', unlockText: 'Johto abre quando você vencer a Liga Pokémon de Kanto.' },
  // Hoenn a Paldea: gerados em regions.ts
  ...NEW_REGIONS.map((r) => ({ ...r, id: r.id as RegionId })),
]
// Regiões que ainda vão entrar no jogo (aparecem bloqueadas nas abas). Hoje todas já existem.
export const FUTURE_REGIONS: string[] = []
// Formas regionais entram nos mapas da região delas (aves lendárias de Galar ficam em Maps.tsx)
const FORM_LEGENDS = new Set([10169, 10170, 10171])
const evolvedForms = new Set(FORMS.flatMap((f) => (f[9] ? [f[9][2]] : [])))
for (const [id, , , types, , , , region] of FORMS) {
  if (FORM_LEGENDS.has(id)) continue
  const r = REGIONS.find((x) => x.id === region)
  if (!r) continue
  const score = (m: MapZone) => types.filter((t) => m.types.includes(t)).length
  const best = Math.max(...r.maps.map(score))
  const cands = r.maps.filter((m) => score(m) === best)
  const evolved = evolvedForms.has(id)
  const map = evolved ? cands[cands.length - 1] : cands[0]
  map.encounters.push([id, evolved ? 2 : 6])
}
export const ALL_GYMS: Gym[] = REGIONS.flatMap((r) => r.gyms)
export const ALL_MAPS: MapZone[] = REGIONS.flatMap((r) => r.maps)
export function regionById(id: RegionId | undefined): Region {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0]
}
// Desenho/fundo de um mapa (os mapas de Johto reaproveitam os de Kanto)
export function zoneArt(id: string): string {
  return ALL_MAPS.find((z) => z.id === id)?.art ?? id
}
