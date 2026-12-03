import { POKEDEX } from '../data/pokedex'
import { createMon, type Mon } from './pokemon'

type TrainerClass = { cls: string; title: string; pool: number[]; minBadges: number; female?: boolean }

const CLASSES: TrainerClass[] = [
  { cls: 'inseto', title: 'Caçador de Insetos', pool: [10, 11, 13, 14, 12, 15], minBadges: 0 },
  { cls: 'jovem', female: true, title: 'Jovem', pool: [16, 19, 27, 50, 25], minBadges: 0 },
  { cls: 'montanhista', female: true, title: 'Montanhista', pool: [74, 66, 95, 27, 111, 75], minBadges: 1 },
  { cls: 'nadadora', female: true, title: 'Nadadora', pool: [129, 60, 72, 118, 54, 120, 86], minBadges: 2 },
  { cls: 'cientista', female: true, title: 'Cientista', pool: [81, 100, 25, 109, 88], minBadges: 3 },
  { cls: 'domador', female: true, title: 'Domadora', pool: [58, 77, 37, 66, 19], minBadges: 4 },
  { cls: 'medium', title: 'Médium', pool: [92, 93, 63, 64, 88], minBadges: 5 },
  { cls: 'motoqueiro', female: true, title: 'Motoqueira', pool: [109, 88, 20, 42, 89, 110], minBadges: 5 },
  { cls: 'esquiadora', female: true, title: 'Esquiadora', pool: [86, 90, 87, 124, 131], minBadges: 6 },
  { cls: 'as', female: true, title: 'Treinadora Ás', pool: [17, 64, 112, 59, 130, 148, 67], minBadges: 7 },
  // Especialistas de tipo (imagem: treinadores/tipo-<tipo>[-f].png)
  { cls: 'tipo-normal', female: true, title: 'Especialista Normal', pool: [16, 19, 133, 39, 17, 20, 40, 18], minBadges: 0 },
  { cls: 'tipo-grama', female: true, title: 'Especialista em Grama', pool: [1, 43, 69, 114, 2, 44, 70, 3, 45, 71], minBadges: 1 },
  { cls: 'tipo-veneno', female: true, title: 'Especialista em Veneno', pool: [41, 88, 109, 72, 42, 89, 110, 73, 31, 34], minBadges: 2 },
  { cls: 'tipo-terra', female: true, title: 'Especialista em Terra', pool: [27, 50, 111, 28, 51, 112, 31, 34, 95], minBadges: 2 },
  { cls: 'tipo-voador', female: true, title: 'Especialista Voadora', pool: [16, 41, 17, 42, 12, 18, 6, 130], minBadges: 1 },
  { cls: 'tipo-pedra', female: true, title: 'Especialista em Pedra', pool: [74, 95, 111, 75, 112, 76], minBadges: 1 },
  { cls: 'tipo-inseto', female: true, title: 'Especialista em Inseto', pool: [10, 13, 12, 15, 11, 14], minBadges: 0 },
  { cls: 'tipo-agua', female: true, title: 'Especialista em Água', pool: [7, 60, 54, 118, 120, 8, 55, 61, 119, 121, 134], minBadges: 1 },
  { cls: 'tipo-eletrico', female: true, title: 'Especialista Elétrica', pool: [25, 100, 81, 26, 101, 82, 125, 135], minBadges: 1 },
  { cls: 'tipo-fogo', female: true, title: 'Especialista em Fogo', pool: [4, 37, 58, 77, 5, 38, 59, 78, 126, 136], minBadges: 1 },
  { cls: 'tipo-lutador', female: true, title: 'Especialista Lutadora', pool: [66, 67, 68], minBadges: 2 },
  { cls: 'tipo-fada', female: true, title: 'Especialista em Fada', pool: [35, 39, 36, 40, 122], minBadges: 2 },
  { cls: 'tipo-psiquico', female: false, title: 'Especialista Psíquico', pool: [63, 64, 65, 122, 121, 124], minBadges: 3 },
  { cls: 'tipo-fantasma', female: true, title: 'Especialista em Fantasma', pool: [92, 93, 94], minBadges: 3 },
  { cls: 'tipo-gelo', female: true, title: 'Especialista em Gelo', pool: [86, 90, 87, 91, 124, 131], minBadges: 4 },
  { cls: 'tipo-aco', female: true, title: 'Especialista em Aço', pool: [81, 82], minBadges: 4 },
  { cls: 'tipo-sombrio', female: true, title: 'Especialista Sombria', pool: [92, 41, 88, 109, 93, 42, 89, 110, 94], minBadges: 4 },
  { cls: 'tipo-dragao', female: true, title: 'Especialista em Dragão', pool: [147, 148, 130, 149], minBadges: 6 },
  // Johto (aparecem depois das 8 insígnias de Kanto)
  { cls: 'tipo-normal', female: true, title: 'Treinadora de Johto', pool: [161, 162, 163, 164, 190, 206, 216, 217, 234, 241], minBadges: 8 },
  { cls: 'tipo-inseto', female: true, title: 'Caçadora de Insetos', pool: [165, 166, 167, 168, 193, 204, 205, 212, 214], minBadges: 8 },
  { cls: 'tipo-agua', female: true, title: 'Pescadora', pool: [158, 159, 160, 170, 171, 183, 184, 194, 195, 211, 223, 224, 226, 230], minBadges: 8 },
  { cls: 'tipo-sombrio', female: true, title: 'Especialista Sombria', pool: [197, 198, 215, 228, 229, 248], minBadges: 9 },
  { cls: 'tipo-aco', female: true, title: 'Especialista em Aço', pool: [205, 208, 212, 227, 82], minBadges: 10 },
  { cls: 'tipo-fogo', female: true, title: 'Especialista em Fogo', pool: [155, 156, 157, 218, 219, 228, 229, 240], minBadges: 9 },
  { cls: 'tipo-grama', female: true, title: 'Especialista em Grama', pool: [152, 153, 154, 187, 188, 189, 191, 192, 182], minBadges: 8 },
  { cls: 'tipo-eletrico', female: true, title: 'Especialista Elétrica', pool: [172, 179, 180, 181, 239, 170, 171], minBadges: 9 },
  { cls: 'tipo-gelo', female: true, title: 'Especialista em Gelo', pool: [220, 221, 215, 225, 238], minBadges: 12 },
  { cls: 'tipo-pedra', female: true, title: 'Especialista em Pedra', pool: [246, 247, 248, 185, 213, 219, 222], minBadges: 12 },
]

// Pré-evolução de cada espécie e o nível em que ela aparece "naturalmente"
const PREVO = new Map<number, { from: number; level: number }>()
for (const sp of Object.values(POKEDEX)) {
  if (sp.evolution) PREVO.set(sp.evolution.to, { from: sp.id, level: sp.evolution.level })
  for (const [, to] of sp.stones ?? []) PREVO.set(to, { from: sp.id, level: 25 })
}
// Volta para a forma anterior se o nível for baixo demais para a evolução
function fitLevel(id: number, lv: number): number {
  let cur = id
  for (let p = PREVO.get(cur); p && lv < p.level && POKEDEX[p.from]; p = PREVO.get(cur)) cur = p.from
  return cur
}

const FEMALE_TITLE: Record<string, string> = {
  'Caçador de Insetos': 'Caçadora de Insetos',
  Domador: 'Domadora',
  Motoqueiro: 'Motoqueira',
  'Treinador Ás': 'Treinadora Ás',
  Nadador: 'Nadadora',
  Esquiador: 'Esquiadora',
}

// Imagens de especialista que são de homem
const MALE_TYPES = new Set(['psiquico'])
const MALE_TITLE: Record<string, string> = Object.fromEntries(Object.entries(FEMALE_TITLE).map(([m, f]) => [f, m]))
function gendered(title: string, female: boolean): string {
  return female ? (FEMALE_TITLE[title] ?? title) : (MALE_TITLE[title] ?? title)
}

// Tipo mais comum no time (Normal vale menos, para Pidgey contar como Voador)
function dominantType(team: Mon[]): string {
  const score = new Map<string, number>()
  for (const m of team) for (const t of POKEDEX[m.speciesId].types) score.set(t, (score.get(t) ?? 0) + (t === 'normal' ? 0.5 : 1))
  let best = 'normal', top = -1
  for (const [t, v] of score) if (v > top) { best = t; top = v }
  return best
}

const BOYS = ['Pedro', 'Lucas', 'Marcos', 'Rafa', 'Tiago', 'Davi', 'Caio', 'Igor', 'Enzo', 'Léo']
const GIRLS = ['Ana', 'Júlia', 'Bia', 'Carla', 'Lívia', 'Duda', 'Nina', 'Malu', 'Sofia', 'Lara']

export type Trainer = {
  id: string
  name: string
  title: string
  cls: string
  female: boolean
  team: Mon[]
  reward: number
}

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

// O nível dos treinadores acompanha o seu Pokémon mais forte
export function generateTrainers(count: number, badges: number, strongest: number): Trainer[] {
  const available = CLASSES.filter((c) => c.minBadges <= badges)
  return Array.from({ length: count }, (_, i) => {
    const cls = pick(available)
    const size = Math.min(6, 1 + Math.floor(Math.random() * (2 + Math.floor(badges / 2))))
    const team = Array.from({ length: size }, () => {
      const lv = Math.max(2, strongest - (badges === 0 ? 4 : 3) + Math.floor(Math.random() * 4))
      return createMon(fitLevel(pick(cls.pool), lv), lv)
    })
    const total = team.reduce((s, m) => s + m.level, 0)
    // A imagem segue o tipo que mais aparece no time (especialistas mantêm a sua)
    const type = cls.cls.startsWith('tipo-') ? cls.cls.slice(5) : dominantType(team)
    const female = !MALE_TYPES.has(type)
    return {
      id: `${Date.now()}-${i}`,
      name: pick(female ? GIRLS : BOYS),
      title: gendered(cls.title, female),
      cls: `tipo-${type}`,
      female,
      team,
      reward: total * 20,
    }
  })
}

export function teamSummary(t: Trainer): string {
  return t.team.map((m) => POKEDEX[m.speciesId].name).join(', ')
}
