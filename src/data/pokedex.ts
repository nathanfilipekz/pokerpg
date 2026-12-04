import type { PokeType } from './types'
import { MORE_SPECIES, OLD_EVOLUTIONS } from './allgens'
import { MEGAS } from './megas'
import { FORMS } from './forms'
import { EXTRA_ABILITY } from './abilities'

export type StoneId = 'pedrafogo' | 'pedraagua' | 'pedratrovao' | 'pedrafolha' | 'pedralua' | 'pedrasol' | 'pedragelo'

export type Species = {
  id: number
  name: string
  types: PokeType[]
  base: { hp: number; atk: number; def: number; spd: number }
  baseXp: number
  catchRate: number
  // [nível, chave do golpe em MOVES]
  learnset: [number, string][]
  evolution?: { level: number; to: number }
  // evoluções por pedra: [pedra, espécie de destino]
  stones?: [StoneId, number][]
  generation?: number // geração em que o Pokémon apareceu (1 = Kanto, 2 = Johto...)
  legendary?: 1 | 2 // 1 = lendário, 2 = mítico
  baseOf?: number // formas regionais: número da espécie original na Pokédex
}

type Stats = [hp: number, atk: number, def: number, spd: number]

function sp(
  id: number, name: string, types: PokeType[], s: Stats, baseXp: number, catchRate: number,
  learnset: [number, string][], evolution?: { level: number; to: number }, stones?: [StoneId, number][],
): Species {
  return { id, name, types, base: { hp: s[0], atk: s[1], def: s[2], spd: s[3] }, baseXp, catchRate, learnset, evolution, stones }
}

const GRASS: [number, string][] = [[1, 'investida'], [5, 'chicote'], [9, 'pozinhoVenenoso'], [13, 'poDoSono'], [15, 'ferraoVenenoso'], [20, 'folhaNavalha'], [30, 'lodo'], [40, 'raioSolar']]
const FIRE: [number, string][] = [[1, 'arranhao'], [5, 'brasa'], [14, 'mordida'], [22, 'rodaDeFogo'], [34, 'lancaChamas'], [45, 'garraDeDragao']]
const WATER: [number, string][] = [[1, 'investida'], [5, 'bolhas'], [14, 'mordida'], [20, 'jatoDagua'], [32, 'surf'], [42, 'raioDeGelo']]

// Golpes de cada tipo: fraco, médio e forte. Usado para montar os golpes dos Pokémon de Johto.
const TYPE_MOVES: Record<PokeType, [string, string, string]> = {
  normal: ['investida', 'corpoACorpo', 'hiperRaio'], fogo: ['brasa', 'rodaDeFogo', 'lancaChamas'], agua: ['bolhas', 'jatoDagua', 'surf'],
  grama: ['megaDreno', 'gigaDreno', 'esferaDeEnergia'], eletrico: ['choque', 'faisca', 'trovoada'], gelo: ['ventoGelado', 'raioDeGelo', 'nevasca'],
  lutador: ['golpeDeCarate', 'chuteGiratorio', 'submissao'], veneno: ['ferraoVenenoso', 'lodo', 'bombaDeLodo'], terra: ['tapaDeLama', 'cavar', 'terremoto'],
  voador: ['rajadaDeVento', 'asaDeAco', 'bicada'], psiquico: ['confusao', 'sonhoComido', 'psiquico'], inseto: ['picada', 'tesoura', 'zumbido'],
  pedra: ['lancarPedra', 'rolagem', 'pedraAfiada'], fantasma: ['lambida', 'bolaSombria', 'bolaSombria'], dragao: ['furiaDoDragao', 'respiroDoDragao', 'garraDeDragao'],
  fada: ['vozEncantadora', 'beijoDoce', 'brilhoLunar'], aco: ['garraDeMetal', 'canhaoFlash', 'caudaDeFerro'], sombrio: ['pancadaSombria', 'triturar', 'pulsoSombrio'],
}
function learn(types: PokeType[], extra: [number, string][] = []): [number, string][] {
  const [a, b] = [TYPE_MOVES[types[0]], TYPE_MOVES[types[1] ?? 'normal']]
  return [[1, 'investida'], [5, a[0]], [14, b[0]], [22, a[1]], [32, b[1]], [42, a[2]], [52, b[2]], ...extra]
}

const LIST: Species[] = [
  sp(1, 'Bulbasaur', ['grama', 'veneno'], [45, 65, 65, 45], 64, 45, GRASS, { level: 16, to: 2 }),
  sp(2, 'Ivysaur', ['grama', 'veneno'], [60, 80, 80, 60], 142, 45, GRASS, { level: 32, to: 3 }),
  sp(3, 'Venusaur', ['grama', 'veneno'], [80, 100, 100, 80], 236, 45, GRASS),
  sp(4, 'Charmander', ['fogo'], [39, 60, 50, 65], 62, 45, FIRE, { level: 16, to: 5 }),
  sp(5, 'Charmeleon', ['fogo'], [58, 80, 65, 80], 142, 45, FIRE, { level: 36, to: 6 }),
  sp(6, 'Charizard', ['fogo', 'voador'], [78, 109, 85, 100], 240, 45, [...FIRE, [36, 'asaDeAco']]),
  sp(7, 'Squirtle', ['agua'], [44, 50, 65, 43], 63, 45, WATER, { level: 16, to: 8 }),
  sp(8, 'Wartortle', ['agua'], [59, 65, 80, 58], 142, 45, WATER, { level: 36, to: 9 }),
  sp(9, 'Blastoise', ['agua'], [79, 85, 105, 78], 239, 45, WATER),
  sp(10, 'Caterpie', ['inseto'], [45, 30, 30, 45], 39, 255, [[1, 'investida'], [6, 'picada']], { level: 7, to: 11 }),
  sp(11, 'Metapod', ['inseto'], [50, 25, 55, 30], 72, 120, [[1, 'investida'], [6, 'picada']], { level: 10, to: 12 }),
  sp(12, 'Butterfree', ['inseto', 'voador'], [60, 90, 80, 70], 178, 45, [[1, 'confusao'], [10, 'rajadaDeVento'], [22, 'tesoura'], [32, 'psiquico']]),
  sp(13, 'Weedle', ['inseto', 'veneno'], [40, 35, 25, 50], 39, 255, [[1, 'ferraoVenenoso'], [6, 'picada']], { level: 7, to: 14 }),
  sp(14, 'Kakuna', ['inseto', 'veneno'], [45, 25, 50, 35], 72, 120, [[1, 'ferraoVenenoso'], [6, 'picada']], { level: 10, to: 15 }),
  sp(15, 'Beedrill', ['inseto', 'veneno'], [65, 90, 60, 75], 178, 45, [[1, 'ferraoVenenoso'], [10, 'picada'], [20, 'lodo'], [30, 'tesoura']]),
  sp(16, 'Pidgey', ['normal', 'voador'], [40, 45, 38, 56], 50, 255, [[1, 'investida'], [5, 'rajadaDeVento'], [13, 'ataqueRapido'], [25, 'asaDeAco'], [40, 'bicada']], { level: 18, to: 17 }),
  sp(17, 'Pidgeotto', ['normal', 'voador'], [63, 60, 55, 71], 122, 120, [[1, 'investida'], [5, 'rajadaDeVento'], [13, 'ataqueRapido'], [25, 'asaDeAco'], [40, 'bicada']], { level: 36, to: 18 }),
  sp(18, 'Pidgeot', ['normal', 'voador'], [83, 80, 72, 101], 216, 45, [[1, 'investida'], [5, 'rajadaDeVento'], [13, 'ataqueRapido'], [25, 'asaDeAco'], [40, 'bicada']]),
  sp(19, 'Rattata', ['normal'], [30, 56, 35, 72], 51, 255, [[1, 'investida'], [4, 'ataqueRapido'], [10, 'mordida'], [25, 'corpoACorpo']], { level: 20, to: 20 }),
  sp(20, 'Raticate', ['normal'], [55, 81, 65, 97], 145, 127, [[1, 'investida'], [4, 'ataqueRapido'], [10, 'mordida'], [25, 'corpoACorpo'], [40, 'hiperRaio']]),
  sp(21, 'Spearow', ['normal', 'voador'], [40, 60, 31, 70], 52, 255, [[1, 'investida'], [5, 'rajadaDeVento'], [15, 'ataqueRapido'], [28, 'bicada']], { level: 20, to: 22 }),
  sp(22, 'Fearow', ['normal', 'voador'], [65, 90, 63, 100], 155, 90, [[1, 'rajadaDeVento'], [15, 'ataqueRapido'], [25, 'asaDeAco'], [32, 'bicada'], [48, 'hiperRaio']]),
  sp(23, 'Ekans', ['veneno'], [35, 60, 49, 55], 58, 255, [[1, 'investida'], [5, 'ferraoVenenoso'], [12, 'mordida'], [20, 'lodo'], [38, 'bombaDeLodo']], { level: 22, to: 24 }),
  sp(24, 'Arbok', ['veneno'], [60, 95, 74, 80], 157, 90, [[1, 'ferraoVenenoso'], [12, 'mordida'], [20, 'lodo'], [38, 'bombaDeLodo'], [48, 'terremoto']]),
  sp(25, 'Pikachu', ['eletrico'], [35, 55, 45, 90], 112, 190, [[9, 'ondaTrovao'], [1, 'choque'], [5, 'ataqueRapido'], [18, 'faisca'], [30, 'trovoada']], undefined, [['pedratrovao', 26]]),
  sp(26, 'Raichu', ['eletrico'], [60, 90, 70, 110], 218, 75, [[9, 'ondaTrovao'], [1, 'choque'], [5, 'ataqueRapido'], [18, 'faisca'], [30, 'trovoada']]),
  sp(27, 'Sandshrew', ['terra'], [50, 75, 55, 40], 60, 255, [[1, 'arranhao'], [6, 'tapaDeLama'], [18, 'cavar'], [35, 'terremoto']], { level: 22, to: 28 }),
  sp(28, 'Sandslash', ['terra'], [75, 100, 80, 65], 158, 90, [[1, 'arranhao'], [6, 'tapaDeLama'], [18, 'cavar'], [35, 'terremoto']]),
  sp(29, 'Nidoran♀', ['veneno'], [55, 47, 46, 41], 55, 235, [[1, 'arranhao'], [8, 'ferraoVenenoso'], [17, 'mordida'], [30, 'lodo']], { level: 16, to: 30 }),
  sp(30, 'Nidorina', ['veneno'], [70, 62, 60, 56], 128, 120, [[1, 'arranhao'], [8, 'ferraoVenenoso'], [17, 'mordida'], [30, 'lodo'], [40, 'cavar']], undefined, [['pedralua', 31]]),
  sp(31, 'Nidoqueen', ['veneno', 'terra'], [90, 92, 80, 76], 227, 45, [[1, 'ferraoVenenoso'], [20, 'lodo'], [30, 'cavar'], [40, 'terremoto']]),
  sp(32, 'Nidoran♂', ['veneno'], [46, 57, 40, 50], 55, 235, [[1, 'investida'], [8, 'ferraoVenenoso'], [17, 'mordida'], [30, 'lodo']], { level: 16, to: 33 }),
  sp(33, 'Nidorino', ['veneno'], [61, 72, 57, 65], 128, 120, [[1, 'investida'], [8, 'ferraoVenenoso'], [17, 'mordida'], [30, 'lodo'], [40, 'cavar']], undefined, [['pedralua', 34]]),
  sp(34, 'Nidoking', ['veneno', 'terra'], [81, 102, 75, 85], 227, 45, [[1, 'ferraoVenenoso'], [20, 'lodo'], [30, 'cavar'], [40, 'terremoto']]),
  sp(35, 'Clefairy', ['fada'], [70, 45, 48, 35], 113, 150, [[1, 'investida'], [5, 'vozEncantadora'], [13, 'ondaTrovao'], [22, 'corpoACorpo'], [32, 'brilhoLunar']], undefined, [['pedralua', 36]]),
  sp(36, 'Clefable', ['fada'], [95, 70, 73, 60], 217, 25, [[1, 'investida'], [5, 'vozEncantadora'], [13, 'ondaTrovao'], [22, 'corpoACorpo'], [32, 'brilhoLunar']]),
  sp(37, 'Vulpix', ['fogo'], [38, 50, 55, 65], 60, 190, [[1, 'brasa'], [6, 'ataqueRapido'], [20, 'rodaDeFogo'], [34, 'lancaChamas']], undefined, [['pedrafogo', 38]]),
  sp(38, 'Ninetales', ['fogo'], [73, 81, 90, 100], 177, 75, [[1, 'brasa'], [6, 'ataqueRapido'], [20, 'rodaDeFogo'], [34, 'lancaChamas']]),
  sp(39, 'Jigglypuff', ['normal', 'fada'], [115, 45, 20, 20], 95, 170, [[1, 'investida'], [5, 'vozEncantadora'], [9, 'hipnose'], [20, 'corpoACorpo'], [32, 'brilhoLunar']], undefined, [['pedralua', 40]]),
  sp(40, 'Wigglytuff', ['normal', 'fada'], [140, 70, 45, 45], 196, 50, [[1, 'investida'], [5, 'vozEncantadora'], [9, 'hipnose'], [20, 'corpoACorpo'], [32, 'brilhoLunar']]),
  sp(41, 'Zubat', ['veneno', 'voador'], [40, 45, 38, 55], 49, 255, [[1, 'lambida'], [5, 'ferraoVenenoso'], [12, 'rajadaDeVento'], [20, 'mordida'], [30, 'asaDeAco']], { level: 22, to: 42 }),
  sp(42, 'Golbat', ['veneno', 'voador'], [75, 80, 72, 90], 159, 90, [[1, 'lambida'], [5, 'ferraoVenenoso'], [12, 'rajadaDeVento'], [20, 'mordida'], [30, 'asaDeAco']]),
  sp(43, 'Oddish', ['grama', 'veneno'], [45, 75, 60, 30], 64, 255, GRASS, { level: 21, to: 44 }),
  sp(44, 'Gloom', ['grama', 'veneno'], [60, 85, 72, 40], 138, 120, GRASS, undefined, [['pedrafolha', 45]]),
  sp(45, 'Vileplume', ['grama', 'veneno'], [75, 110, 87, 50], 221, 45, GRASS),
  sp(46, 'Paras', ['inseto', 'grama'], [35, 70, 55, 25], 57, 190, [[1, 'arranhao'], [6, 'poDoSono'], [13, 'picada'], [22, 'folhaNavalha'], [35, 'tesoura']], { level: 24, to: 47 }),
  sp(47, 'Parasect', ['inseto', 'grama'], [60, 95, 80, 30], 142, 75, [[1, 'arranhao'], [6, 'poDoSono'], [13, 'picada'], [22, 'folhaNavalha'], [35, 'tesoura'], [45, 'raioSolar']]),
  sp(48, 'Venonat', ['inseto', 'veneno'], [60, 55, 55, 45], 61, 190, [[1, 'investida'], [9, 'pozinhoVenenoso'], [13, 'confusao'], [22, 'picada'], [35, 'psiquico']], { level: 31, to: 49 }),
  sp(49, 'Venomoth', ['inseto', 'veneno'], [70, 90, 75, 90], 158, 75, [[1, 'pozinhoVenenoso'], [13, 'confusao'], [22, 'picada'], [31, 'rajadaDeVento'], [35, 'psiquico'], [45, 'tesoura']]),
  sp(50, 'Diglett', ['terra'], [10, 55, 35, 95], 53, 255, [[1, 'arranhao'], [5, 'tapaDeLama'], [15, 'cavar'], [30, 'terremoto']], { level: 26, to: 51 }),
  sp(51, 'Dugtrio', ['terra'], [35, 100, 60, 120], 149, 50, [[1, 'arranhao'], [5, 'tapaDeLama'], [15, 'cavar'], [30, 'terremoto']]),
  sp(52, 'Meowth', ['normal'], [40, 45, 38, 90], 58, 255, [[1, 'arranhao'], [9, 'mordida'], [17, 'ataqueRapido'], [33, 'corpoACorpo']], { level: 28, to: 53 }),
  sp(53, 'Persian', ['normal'], [65, 70, 63, 115], 154, 90, [[1, 'arranhao'], [9, 'mordida'], [17, 'ataqueRapido'], [33, 'corpoACorpo'], [50, 'hiperRaio']]),
  sp(54, 'Psyduck', ['agua'], [50, 65, 50, 55], 64, 190, [[1, 'arranhao'], [5, 'bolhas'], [15, 'confusao'], [22, 'jatoDagua'], [35, 'surf']], { level: 33, to: 55 }),
  sp(55, 'Golduck', ['agua'], [80, 95, 80, 85], 175, 75, [[1, 'arranhao'], [5, 'bolhas'], [15, 'confusao'], [22, 'jatoDagua'], [35, 'surf'], [42, 'psiquico']]),
  sp(56, 'Mankey', ['lutador'], [40, 80, 40, 70], 61, 190, [[1, 'arranhao'], [9, 'golpeDeCarate'], [20, 'mordida'], [33, 'submissao']], { level: 28, to: 57 }),
  sp(57, 'Primeape', ['lutador'], [65, 105, 65, 95], 159, 75, [[1, 'arranhao'], [9, 'golpeDeCarate'], [20, 'mordida'], [33, 'submissao'], [45, 'terremoto']]),
  sp(58, 'Growlithe', ['fogo'], [55, 70, 47, 60], 70, 190, [[1, 'mordida'], [6, 'brasa'], [20, 'rodaDeFogo'], [34, 'lancaChamas']], undefined, [['pedrafogo', 59]]),
  sp(59, 'Arcanine', ['fogo'], [90, 110, 80, 95], 194, 75, [[1, 'mordida'], [6, 'brasa'], [20, 'rodaDeFogo'], [34, 'lancaChamas'], [45, 'garraDeDragao']]),
  sp(60, 'Poliwag', ['agua'], [40, 50, 40, 90], 60, 255, [[1, 'bolhas'], [10, 'investida'], [20, 'jatoDagua'], [35, 'surf']], { level: 25, to: 61 }),
  sp(61, 'Poliwhirl', ['agua'], [65, 65, 65, 90], 135, 120, [[1, 'bolhas'], [10, 'investida'], [20, 'jatoDagua'], [30, 'submissao'], [35, 'surf']], undefined, [['pedraagua', 62]]),
  sp(62, 'Poliwrath', ['agua', 'lutador'], [90, 95, 92, 70], 230, 45, [[1, 'bolhas'], [10, 'golpeDeCarate'], [20, 'jatoDagua'], [30, 'submissao'], [35, 'surf'], [45, 'terremoto']]),
  sp(63, 'Abra', ['psiquico'], [25, 105, 35, 90], 62, 200, [[7, 'hipnose'], [1, 'confusao']], { level: 16, to: 64 }),
  sp(64, 'Kadabra', ['psiquico'], [40, 120, 50, 105], 140, 100, [[7, 'hipnose'], [1, 'confusao'], [16, 'confusao'], [30, 'psiquico']], { level: 36, to: 65 }),
  sp(65, 'Alakazam', ['psiquico'], [55, 135, 65, 120], 225, 50, [[7, 'hipnose'], [1, 'confusao'], [30, 'psiquico'], [40, 'bolaSombria']]),
  sp(66, 'Machop', ['lutador'], [70, 80, 40, 35], 61, 180, [[1, 'golpeDeCarate'], [15, 'lancarPedra'], [25, 'submissao']], { level: 28, to: 67 }),
  sp(67, 'Machoke', ['lutador'], [80, 100, 60, 45], 142, 90, [[1, 'golpeDeCarate'], [15, 'lancarPedra'], [25, 'submissao'], [40, 'terremoto']], { level: 40, to: 68 }),
  sp(68, 'Machamp', ['lutador'], [90, 130, 82, 55], 227, 45, [[1, 'golpeDeCarate'], [15, 'lancarPedra'], [25, 'submissao'], [40, 'terremoto']]),
  sp(69, 'Bellsprout', ['grama', 'veneno'], [50, 75, 35, 40], 60, 255, GRASS, { level: 21, to: 70 }),
  sp(70, 'Weepinbell', ['grama', 'veneno'], [65, 90, 45, 55], 137, 120, GRASS, undefined, [['pedrafolha', 71]]),
  sp(71, 'Victreebel', ['grama', 'veneno'], [80, 105, 65, 70], 221, 45, GRASS),
  sp(72, 'Tentacool', ['agua', 'veneno'], [40, 50, 70, 70], 67, 190, [[1, 'ferraoVenenoso'], [8, 'bolhas'], [20, 'jatoDagua'], [30, 'lodo'], [40, 'surf']], { level: 30, to: 73 }),
  sp(73, 'Tentacruel', ['agua', 'veneno'], [80, 80, 95, 100], 180, 60, [[1, 'ferraoVenenoso'], [8, 'bolhas'], [20, 'jatoDagua'], [30, 'lodo'], [40, 'surf']]),
  sp(74, 'Geodude', ['pedra', 'terra'], [40, 80, 65, 20], 60, 255, [[1, 'investida'], [6, 'tapaDeLama'], [11, 'lancarPedra'], [25, 'deslizamento'], [36, 'terremoto']], { level: 25, to: 75 }),
  sp(75, 'Graveler', ['pedra', 'terra'], [55, 95, 115, 35], 137, 120, [[1, 'investida'], [6, 'tapaDeLama'], [11, 'lancarPedra'], [25, 'deslizamento'], [36, 'terremoto']], { level: 40, to: 76 }),
  sp(76, 'Golem', ['pedra', 'terra'], [80, 120, 130, 45], 223, 45, [[1, 'investida'], [11, 'lancarPedra'], [25, 'deslizamento'], [36, 'terremoto']]),
  sp(77, 'Ponyta', ['fogo'], [50, 85, 60, 90], 82, 190, [[1, 'investida'], [6, 'brasa'], [20, 'rodaDeFogo'], [35, 'lancaChamas']], { level: 40, to: 78 }),
  sp(78, 'Rapidash', ['fogo'], [65, 100, 75, 105], 175, 60, [[1, 'investida'], [6, 'brasa'], [20, 'rodaDeFogo'], [35, 'lancaChamas']]),
  sp(79, 'Slowpoke', ['agua', 'psiquico'], [90, 65, 40, 15], 63, 190, [[1, 'investida'], [6, 'confusao'], [15, 'jatoDagua'], [30, 'psiquico'], [40, 'surf']], { level: 37, to: 80 }),
  sp(80, 'Slowbro', ['agua', 'psiquico'], [95, 100, 95, 30], 172, 75, [[1, 'investida'], [6, 'confusao'], [15, 'jatoDagua'], [30, 'psiquico'], [40, 'surf'], [50, 'raioDeGelo']]),
  sp(81, 'Magnemite', ['eletrico', 'aco'], [25, 95, 70, 45], 65, 190, [[9, 'ondaTrovao'], [1, 'investida'], [6, 'choque'], [20, 'faisca'], [35, 'trovoada']], { level: 30, to: 82 }),
  sp(82, 'Magneton', ['eletrico', 'aco'], [50, 120, 85, 70], 163, 60, [[9, 'ondaTrovao'], [1, 'investida'], [6, 'choque'], [20, 'faisca'], [35, 'trovoada']]),
  sp(83, "Farfetch'd", ['normal', 'voador'], [52, 90, 60, 60], 132, 45, [[1, 'rajadaDeVento'], [7, 'ataqueRapido'], [20, 'folhaNavalha'], [30, 'asaDeAco'], [40, 'bicada']]),
  sp(84, 'Doduo', ['normal', 'voador'], [35, 85, 40, 75], 62, 190, [[1, 'rajadaDeVento'], [9, 'ataqueRapido'], [20, 'asaDeAco'], [35, 'bicada']], { level: 31, to: 85 }),
  sp(85, 'Dodrio', ['normal', 'voador'], [60, 110, 65, 110], 165, 45, [[1, 'rajadaDeVento'], [9, 'ataqueRapido'], [20, 'asaDeAco'], [35, 'bicada'], [50, 'hiperRaio']]),
  sp(86, 'Seel', ['agua'], [65, 45, 62, 45], 65, 190, [[1, 'investida'], [8, 'bolhas'], [20, 'ventoGelado'], [30, 'jatoDagua']], { level: 34, to: 87 }),
  sp(87, 'Dewgong', ['agua', 'gelo'], [90, 70, 85, 70], 166, 75, [[1, 'investida'], [8, 'bolhas'], [20, 'ventoGelado'], [30, 'jatoDagua'], [40, 'raioDeGelo']]),
  sp(88, 'Grimer', ['veneno'], [80, 80, 50, 25], 65, 190, [[1, 'ferraoVenenoso'], [10, 'tapaDeLama'], [20, 'lodo'], [35, 'bombaDeLodo']], { level: 38, to: 89 }),
  sp(89, 'Muk', ['veneno'], [105, 105, 90, 50], 175, 75, [[1, 'ferraoVenenoso'], [10, 'tapaDeLama'], [20, 'lodo'], [35, 'bombaDeLodo']]),
  sp(90, 'Shellder', ['agua'], [30, 65, 60, 40], 61, 190, [[1, 'investida'], [8, 'bolhas'], [20, 'ventoGelado'], [35, 'raioDeGelo']], undefined, [['pedraagua', 91]]),
  sp(91, 'Cloyster', ['agua', 'gelo'], [50, 95, 123, 70], 184, 60, [[1, 'investida'], [8, 'bolhas'], [20, 'ventoGelado'], [35, 'raioDeGelo']]),
  sp(92, 'Gastly', ['fantasma', 'veneno'], [30, 100, 35, 80], 62, 190, [[7, 'hipnose'], [1, 'lambida'], [12, 'lodo'], [25, 'bolaSombria']], { level: 25, to: 93 }),
  sp(93, 'Haunter', ['fantasma', 'veneno'], [45, 115, 50, 95], 142, 90, [[7, 'hipnose'], [1, 'lambida'], [12, 'lodo'], [25, 'bolaSombria']], { level: 38, to: 94 }),
  sp(94, 'Gengar', ['fantasma', 'veneno'], [60, 130, 70, 110], 225, 45, [[7, 'hipnose'], [1, 'lambida'], [12, 'lodo'], [25, 'bolaSombria'], [40, 'bombaDeLodo']]),
  sp(95, 'Onix', ['pedra', 'terra'], [35, 45, 95, 70], 77, 45, [[1, 'investida'], [8, 'lancarPedra'], [25, 'deslizamento'], [40, 'terremoto']]),
  sp(96, 'Drowzee', ['psiquico'], [60, 48, 77, 42], 66, 190, [[1, 'investida'], [7, 'hipnose'], [12, 'confusao'], [29, 'psiquico']], { level: 26, to: 97 }),
  sp(97, 'Hypno', ['psiquico'], [85, 73, 107, 67], 169, 75, [[1, 'investida'], [7, 'hipnose'], [12, 'confusao'], [29, 'psiquico'], [45, 'bolaSombria']]),
  sp(98, 'Krabby', ['agua'], [30, 105, 57, 50], 65, 225, [[1, 'bolhas'], [10, 'mordida'], [20, 'jatoDagua'], [33, 'surf']], { level: 28, to: 99 }),
  sp(99, 'Kingler', ['agua'], [55, 130, 65, 75], 166, 60, [[1, 'bolhas'], [10, 'mordida'], [20, 'jatoDagua'], [33, 'surf'], [45, 'tesoura']]),
  sp(100, 'Voltorb', ['eletrico'], [40, 55, 55, 100], 66, 190, [[9, 'ondaTrovao'], [1, 'investida'], [8, 'choque'], [20, 'faisca'], [35, 'trovoada']], { level: 30, to: 101 }),
  sp(101, 'Electrode', ['eletrico'], [60, 80, 80, 150], 172, 60, [[9, 'ondaTrovao'], [1, 'investida'], [8, 'choque'], [20, 'faisca'], [35, 'trovoada']]),
  sp(102, 'Exeggcute', ['grama', 'psiquico'], [60, 60, 60, 40], 65, 90, [[1, 'confusao'], [7, 'poDoSono'], [15, 'chicote'], [30, 'psiquico']], undefined, [['pedrafolha', 103]]),
  sp(103, 'Exeggutor', ['grama', 'psiquico'], [95, 125, 70, 55], 186, 45, [[1, 'confusao'], [7, 'poDoSono'], [20, 'folhaNavalha'], [30, 'psiquico'], [40, 'raioSolar']]),
  sp(104, 'Cubone', ['terra'], [50, 50, 65, 35], 64, 190, [[1, 'investida'], [9, 'tapaDeLama'], [20, 'mordida'], [30, 'cavar'], [43, 'terremoto']], { level: 28, to: 105 }),
  sp(105, 'Marowak', ['terra'], [60, 80, 95, 45], 149, 75, [[1, 'investida'], [9, 'tapaDeLama'], [20, 'mordida'], [30, 'cavar'], [43, 'terremoto'], [50, 'deslizamento']]),
  sp(106, 'Hitmonlee', ['lutador'], [50, 120, 85, 87], 159, 45, [[1, 'golpeDeCarate'], [20, 'ataqueRapido'], [30, 'submissao'], [45, 'corpoACorpo']]),
  sp(107, 'Hitmonchan', ['lutador'], [50, 105, 96, 76], 159, 45, [[1, 'golpeDeCarate'], [20, 'ataqueRapido'], [28, 'faisca'], [30, 'submissao'], [40, 'raioDeGelo']]),
  sp(108, 'Lickitung', ['normal'], [90, 60, 75, 30], 77, 45, [[1, 'lambida'], [10, 'investida'], [25, 'corpoACorpo'], [40, 'hiperRaio']]),
  sp(109, 'Koffing', ['veneno'], [40, 65, 65, 35], 68, 190, [[1, 'investida'], [8, 'ferraoVenenoso'], [20, 'lodo'], [35, 'bombaDeLodo']], { level: 35, to: 110 }),
  sp(110, 'Weezing', ['veneno'], [65, 90, 95, 60], 172, 60, [[1, 'investida'], [8, 'ferraoVenenoso'], [20, 'lodo'], [35, 'bombaDeLodo']]),
  sp(111, 'Rhyhorn', ['terra', 'pedra'], [80, 85, 95, 25], 69, 120, [[1, 'investida'], [10, 'lancarPedra'], [25, 'cavar'], [35, 'deslizamento'], [45, 'terremoto']], { level: 42, to: 112 }),
  sp(112, 'Rhydon', ['terra', 'pedra'], [105, 130, 80, 40], 170, 60, [[1, 'investida'], [10, 'lancarPedra'], [25, 'cavar'], [35, 'deslizamento'], [45, 'terremoto']]),
  sp(113, 'Chansey', ['normal'], [250, 35, 58, 50], 395, 30, [[1, 'investida'], [12, 'vozEncantadora'], [30, 'corpoACorpo']]),
  sp(114, 'Tangela', ['grama'], [65, 100, 115, 60], 87, 45, [[1, 'chicote'], [20, 'folhaNavalha'], [35, 'raioSolar']]),
  sp(115, 'Kangaskhan', ['normal'], [105, 95, 80, 90], 172, 45, [[1, 'investida'], [12, 'mordida'], [26, 'corpoACorpo'], [46, 'hiperRaio']]),
  sp(116, 'Horsea', ['agua'], [30, 70, 40, 60], 59, 225, [[1, 'bolhas'], [19, 'jatoDagua'], [30, 'furiaDoDragao'], [40, 'surf']], { level: 32, to: 117 }),
  sp(117, 'Seadra', ['agua'], [55, 95, 60, 85], 154, 75, [[1, 'bolhas'], [19, 'jatoDagua'], [30, 'furiaDoDragao'], [40, 'surf'], [50, 'garraDeDragao']]),
  sp(118, 'Goldeen', ['agua'], [45, 67, 55, 63], 64, 225, [[1, 'bicada'], [5, 'bolhas'], [20, 'jatoDagua'], [35, 'surf']], { level: 33, to: 119 }),
  sp(119, 'Seaking', ['agua'], [80, 92, 72, 68], 158, 60, [[1, 'bicada'], [5, 'bolhas'], [20, 'jatoDagua'], [35, 'surf']]),
  sp(120, 'Staryu', ['agua'], [30, 70, 55, 85], 68, 225, [[1, 'investida'], [6, 'bolhas'], [16, 'jatoDagua'], [30, 'surf']], undefined, [['pedraagua', 121]]),
  sp(121, 'Starmie', ['agua', 'psiquico'], [60, 100, 85, 115], 182, 60, [[1, 'investida'], [6, 'bolhas'], [16, 'jatoDagua'], [25, 'psiquico'], [30, 'surf']]),
  sp(122, 'Mr. Mime', ['psiquico', 'fada'], [40, 100, 110, 90], 161, 45, [[7, 'hipnose'], [1, 'confusao'], [30, 'psiquico']]),
  sp(123, 'Scyther', ['inseto', 'voador'], [70, 110, 80, 105], 100, 45, [[1, 'ataqueRapido'], [10, 'picada'], [20, 'asaDeAco'], [35, 'tesoura']]),
  sp(124, 'Jynx', ['gelo', 'psiquico'], [65, 115, 65, 95], 159, 45, [[7, 'hipnose'], [1, 'confusao'], [10, 'ventoGelado'], [30, 'psiquico'], [40, 'raioDeGelo']]),
  sp(125, 'Electabuzz', ['eletrico'], [65, 95, 80, 105], 172, 45, [[9, 'ondaTrovao'], [1, 'choque'], [10, 'ataqueRapido'], [25, 'faisca'], [40, 'trovoada']]),
  sp(126, 'Magmar', ['fogo'], [65, 100, 80, 93], 173, 45, [[1, 'brasa'], [10, 'golpeDeCarate'], [25, 'rodaDeFogo'], [40, 'lancaChamas']]),
  sp(127, 'Pinsir', ['inseto'], [65, 125, 85, 85], 175, 45, [[1, 'picada'], [15, 'golpeDeCarate'], [30, 'tesoura'], [45, 'submissao']]),
  sp(128, 'Tauros', ['normal'], [75, 100, 80, 110], 172, 45, [[1, 'investida'], [15, 'mordida'], [30, 'corpoACorpo'], [45, 'hiperRaio']]),
  sp(129, 'Magikarp', ['agua'], [20, 10, 40, 80], 40, 255, [[1, 'investida']], { level: 20, to: 130 }),
  sp(130, 'Gyarados', ['agua', 'voador'], [95, 125, 95, 81], 189, 45, [[1, 'mordida'], [20, 'jatoDagua'], [30, 'furiaDoDragao'], [40, 'surf'], [50, 'hiperRaio']]),
  sp(131, 'Lapras', ['agua', 'gelo'], [130, 85, 95, 60], 187, 45, [[1, 'jatoDagua'], [10, 'ventoGelado'], [30, 'surf'], [40, 'raioDeGelo']]),
  sp(132, 'Ditto', ['normal'], [48, 48, 48, 48], 101, 35, [[1, 'investida'], [20, 'corpoACorpo']]),
  sp(133, 'Eevee', ['normal'], [55, 55, 50, 55], 65, 45, [[1, 'investida'], [8, 'ataqueRapido'], [16, 'mordida'], [30, 'corpoACorpo']], undefined, [['pedraagua', 134], ['pedratrovao', 135], ['pedrafogo', 136]]),
  sp(134, 'Vaporeon', ['agua'], [130, 110, 80, 65], 184, 45, [[1, 'investida'], [8, 'jatoDagua'], [20, 'mordida'], [30, 'surf'], [42, 'raioDeGelo']]),
  sp(135, 'Jolteon', ['eletrico'], [65, 110, 80, 130], 184, 45, [[9, 'ondaTrovao'], [1, 'investida'], [8, 'choque'], [20, 'faisca'], [30, 'trovoada']]),
  sp(136, 'Flareon', ['fogo'], [65, 130, 85, 65], 184, 45, [[1, 'investida'], [8, 'brasa'], [20, 'mordida'], [30, 'lancaChamas']]),
  sp(137, 'Porygon', ['normal'], [65, 85, 75, 40], 79, 45, [[1, 'investida'], [9, 'confusao'], [20, 'faisca'], [30, 'psiquico'], [40, 'hiperRaio']]),
  sp(138, 'Omanyte', ['pedra', 'agua'], [35, 90, 77, 35], 71, 45, [[1, 'bolhas'], [13, 'lancarPedra'], [25, 'jatoDagua'], [35, 'surf']], { level: 40, to: 139 }),
  sp(139, 'Omastar', ['pedra', 'agua'], [70, 115, 85, 55], 173, 45, [[1, 'bolhas'], [13, 'lancarPedra'], [25, 'jatoDagua'], [35, 'surf'], [45, 'deslizamento']]),
  sp(140, 'Kabuto', ['pedra', 'agua'], [30, 80, 67, 55], 71, 45, [[1, 'arranhao'], [10, 'bolhas'], [20, 'lancarPedra'], [35, 'deslizamento']], { level: 40, to: 141 }),
  sp(141, 'Kabutops', ['pedra', 'agua'], [60, 115, 87, 80], 173, 45, [[1, 'arranhao'], [10, 'bolhas'], [20, 'lancarPedra'], [35, 'deslizamento'], [45, 'tesoura']]),
  sp(142, 'Aerodactyl', ['pedra', 'voador'], [80, 105, 70, 130], 180, 45, [[1, 'asaDeAco'], [15, 'mordida'], [30, 'deslizamento'], [45, 'hiperRaio']]),
  sp(143, 'Snorlax', ['normal'], [160, 110, 98, 30], 189, 25, [[1, 'investida'], [15, 'mordida'], [30, 'corpoACorpo'], [45, 'hiperRaio']]),
  sp(144, 'Articuno', ['gelo', 'voador'], [90, 95, 112, 85], 261, 3, [[1, 'rajadaDeVento'], [1, 'ventoGelado'], [40, 'raioDeGelo'], [55, 'asaDeAco']]),
  sp(145, 'Zapdos', ['eletrico', 'voador'], [90, 125, 87, 100], 261, 3, [[1, 'bicada'], [1, 'choque'], [40, 'trovoada'], [55, 'ondaTrovao']]),
  sp(146, 'Moltres', ['fogo', 'voador'], [90, 125, 85, 90], 261, 3, [[1, 'rajadaDeVento'], [1, 'brasa'], [40, 'lancaChamas'], [55, 'asaDeAco']]),
  sp(147, 'Dratini', ['dragao'], [41, 64, 50, 50], 60, 45, [[1, 'investida'], [10, 'furiaDoDragao'], [35, 'garraDeDragao']], { level: 30, to: 148 }),
  sp(148, 'Dragonair', ['dragao'], [61, 84, 70, 70], 147, 45, [[1, 'investida'], [10, 'furiaDoDragao'], [35, 'garraDeDragao'], [45, 'hiperRaio']], { level: 55, to: 149 }),
  sp(149, 'Dragonite', ['dragao', 'voador'], [91, 134, 97, 80], 270, 45, [[1, 'investida'], [10, 'furiaDoDragao'], [35, 'garraDeDragao'], [45, 'hiperRaio'], [50, 'asaDeAco']]),
  sp(150, 'Mewtwo', ['psiquico'], [106, 154, 95, 130], 306, 3, [[1, 'confusao'], [30, 'psiquico'], [50, 'bolaSombria'], [60, 'hiperRaio']]),
  sp(151, 'Mew', ['psiquico'], [100, 100, 100, 100], 270, 45, [[1, 'investida'], [10, 'confusao'], [30, 'psiquico'], [50, 'bolaSombria']]),
  // ---- Johto (152 a 251) ----
  sp(152, 'Chikorita', ['grama'], [45, 49, 65, 45], 64, 45, learn(['grama']), { level: 16, to: 153 }),
  sp(153, 'Bayleef', ['grama'], [60, 63, 80, 60], 142, 45, learn(['grama']), { level: 32, to: 154 }),
  sp(154, 'Meganium', ['grama'], [80, 83, 100, 80], 236, 45, learn(['grama'])),
  sp(155, 'Cyndaquil', ['fogo'], [39, 60, 50, 65], 62, 45, learn(['fogo']), { level: 14, to: 156 }),
  sp(156, 'Quilava', ['fogo'], [58, 80, 65, 80], 142, 45, learn(['fogo']), { level: 36, to: 157 }),
  sp(157, 'Typhlosion', ['fogo'], [78, 109, 85, 100], 240, 45, learn(['fogo'])),
  sp(158, 'Totodile', ['agua'], [50, 65, 64, 43], 63, 45, learn(['agua']), { level: 18, to: 159 }),
  sp(159, 'Croconaw', ['agua'], [65, 80, 80, 58], 142, 45, learn(['agua']), { level: 30, to: 160 }),
  sp(160, 'Feraligatr', ['agua'], [85, 105, 100, 78], 239, 45, learn(['agua'])),
  sp(161, 'Sentret', ['normal'], [35, 46, 40, 20], 43, 255, learn(['normal']), { level: 15, to: 162 }),
  sp(162, 'Furret', ['normal'], [85, 76, 60, 90], 145, 90, learn(['normal'])),
  sp(163, 'Hoothoot', ['normal', 'voador'], [60, 36, 56, 50], 52, 255, learn(['normal', 'voador']), { level: 20, to: 164 }),
  sp(164, 'Noctowl', ['normal', 'voador'], [100, 86, 96, 70], 158, 90, learn(['normal', 'voador'])),
  sp(165, 'Ledyba', ['inseto', 'voador'], [40, 40, 65, 55], 53, 255, learn(['inseto', 'voador']), { level: 18, to: 166 }),
  sp(166, 'Ledian', ['inseto', 'voador'], [55, 55, 85, 85], 137, 90, learn(['inseto', 'voador'])),
  sp(167, 'Spinarak', ['inseto', 'veneno'], [40, 60, 40, 30], 50, 255, learn(['inseto', 'veneno']), { level: 22, to: 168 }),
  sp(168, 'Ariados', ['inseto', 'veneno'], [70, 90, 70, 40], 140, 90, learn(['inseto', 'veneno'])),
  sp(169, 'Crobat', ['veneno', 'voador'], [85, 90, 80, 130], 241, 90, learn(['veneno', 'voador'])),
  sp(170, 'Chinchou', ['agua', 'eletrico'], [75, 56, 48, 67], 66, 190, learn(['agua', 'eletrico']), { level: 27, to: 171 }),
  sp(171, 'Lanturn', ['agua', 'eletrico'], [125, 76, 68, 67], 161, 75, learn(['agua', 'eletrico'])),
  sp(172, 'Pichu', ['eletrico'], [20, 40, 25, 60], 41, 190, learn(['eletrico']), { level: 10, to: 25 }),
  sp(173, 'Cleffa', ['fada'], [50, 45, 40, 15], 44, 150, learn(['fada']), { level: 10, to: 35 }),
  sp(174, 'Igglybuff', ['normal', 'fada'], [90, 40, 15, 15], 42, 170, learn(['normal', 'fada']), { level: 10, to: 39 }),
  sp(175, 'Togepi', ['fada'], [35, 40, 85, 20], 49, 190, learn(['fada']), { level: 20, to: 176 }),
  sp(176, 'Togetic', ['fada', 'voador'], [55, 80, 95, 40], 142, 75, learn(['fada', 'voador'])),
  sp(177, 'Natu', ['psiquico', 'voador'], [40, 70, 45, 70], 64, 190, learn(['psiquico', 'voador']), { level: 25, to: 178 }),
  sp(178, 'Xatu', ['psiquico', 'voador'], [65, 95, 70, 95], 165, 75, learn(['psiquico', 'voador'])),
  sp(179, 'Mareep', ['eletrico'], [55, 65, 50, 35], 56, 235, learn(['eletrico']), { level: 15, to: 180 }),
  sp(180, 'Flaaffy', ['eletrico'], [70, 80, 57, 45], 128, 120, learn(['eletrico']), { level: 30, to: 181 }),
  sp(181, 'Ampharos', ['eletrico'], [90, 115, 85, 55], 230, 45, learn(['eletrico'])),
  sp(182, 'Bellossom', ['grama'], [75, 90, 100, 50], 221, 45, learn(['grama'])),
  sp(183, 'Marill', ['agua', 'fada'], [70, 20, 50, 40], 88, 190, learn(['agua', 'fada']), { level: 18, to: 184 }),
  sp(184, 'Azumarill', ['agua', 'fada'], [100, 60, 80, 50], 189, 75, learn(['agua', 'fada'])),
  sp(185, 'Sudowoodo', ['pedra'], [70, 100, 115, 30], 144, 65, learn(['pedra'])),
  sp(186, 'Politoed', ['agua'], [90, 90, 100, 70], 225, 45, learn(['agua'])),
  sp(187, 'Hoppip', ['grama', 'voador'], [35, 35, 45, 50], 50, 255, learn(['grama', 'voador']), { level: 18, to: 188 }),
  sp(188, 'Skiploom', ['grama', 'voador'], [55, 45, 60, 80], 119, 120, learn(['grama', 'voador']), { level: 27, to: 189 }),
  sp(189, 'Jumpluff', ['grama', 'voador'], [75, 55, 80, 110], 207, 45, learn(['grama', 'voador'])),
  sp(190, 'Aipom', ['normal'], [55, 70, 55, 85], 72, 45, learn(['normal'])),
  sp(191, 'Sunkern', ['grama'], [30, 30, 30, 30], 36, 235, learn(['grama'])),
  sp(192, 'Sunflora', ['grama'], [75, 105, 75, 30], 149, 120, learn(['grama'])),
  sp(193, 'Yanma', ['inseto', 'voador'], [65, 75, 45, 95], 78, 75, learn(['inseto', 'voador'])),
  sp(194, 'Wooper', ['agua', 'terra'], [55, 45, 45, 15], 42, 255, learn(['agua', 'terra']), { level: 20, to: 195 }),
  sp(195, 'Quagsire', ['agua', 'terra'], [95, 85, 75, 35], 151, 90, learn(['agua', 'terra'])),
  sp(196, 'Espeon', ['psiquico'], [65, 130, 85, 110], 184, 45, learn(['psiquico'])),
  sp(197, 'Umbreon', ['sombrio'], [95, 65, 120, 65], 184, 45, learn(['sombrio'])),
  sp(198, 'Murkrow', ['sombrio', 'voador'], [60, 85, 37, 91], 81, 30, learn(['sombrio', 'voador'])),
  sp(199, 'Slowking', ['agua', 'psiquico'], [95, 100, 95, 30], 172, 70, learn(['agua', 'psiquico'])),
  sp(200, 'Misdreavus', ['fantasma'], [60, 85, 85, 85], 87, 45, learn(['fantasma'])),
  sp(201, 'Unown', ['psiquico'], [48, 72, 48, 48], 118, 225, learn(['psiquico'])),
  sp(202, 'Wobbuffet', ['psiquico'], [190, 33, 58, 33], 142, 45, learn(['psiquico'])),
  sp(203, 'Girafarig', ['normal', 'psiquico'], [70, 90, 65, 85], 159, 60, learn(['normal', 'psiquico'])),
  sp(204, 'Pineco', ['inseto'], [50, 65, 90, 15], 58, 190, learn(['inseto']), { level: 31, to: 205 }),
  sp(205, 'Forretress', ['inseto', 'aco'], [75, 90, 140, 40], 163, 75, learn(['inseto', 'aco'])),
  sp(206, 'Dunsparce', ['normal'], [100, 70, 70, 45], 145, 190, learn(['normal'])),
  sp(207, 'Gligar', ['terra', 'voador'], [65, 75, 85, 85], 86, 60, learn(['terra', 'voador'])),
  sp(208, 'Steelix', ['aco', 'terra'], [75, 85, 200, 30], 179, 25, learn(['aco', 'terra'])),
  sp(209, 'Snubbull', ['fada'], [60, 80, 50, 30], 60, 190, learn(['fada']), { level: 23, to: 210 }),
  sp(210, 'Granbull', ['fada'], [90, 120, 75, 45], 158, 75, learn(['fada'])),
  sp(211, 'Qwilfish', ['agua', 'veneno'], [65, 95, 85, 85], 88, 45, learn(['agua', 'veneno'])),
  sp(212, 'Scizor', ['inseto', 'aco'], [70, 130, 100, 65], 175, 25, learn(['inseto', 'aco'])),
  sp(213, 'Shuckle', ['inseto', 'pedra'], [20, 10, 230, 5], 177, 190, learn(['inseto', 'pedra'])),
  sp(214, 'Heracross', ['inseto', 'lutador'], [80, 125, 85, 85], 175, 45, learn(['inseto', 'lutador'], [[45, 'megachifre']])),
  sp(215, 'Sneasel', ['sombrio', 'gelo'], [55, 95, 65, 115], 86, 60, learn(['sombrio', 'gelo'])),
  sp(216, 'Teddiursa', ['normal'], [60, 80, 50, 40], 66, 120, learn(['normal']), { level: 30, to: 217 }),
  sp(217, 'Ursaring', ['normal'], [90, 130, 75, 55], 175, 60, learn(['normal'])),
  sp(218, 'Slugma', ['fogo'], [40, 70, 40, 20], 50, 190, learn(['fogo']), { level: 38, to: 219 }),
  sp(219, 'Magcargo', ['fogo', 'pedra'], [60, 90, 100, 30], 151, 75, learn(['fogo', 'pedra'])),
  sp(220, 'Swinub', ['gelo', 'terra'], [50, 50, 40, 50], 50, 225, learn(['gelo', 'terra']), { level: 33, to: 221 }),
  sp(221, 'Piloswine', ['gelo', 'terra'], [100, 100, 70, 50], 158, 75, learn(['gelo', 'terra'])),
  sp(222, 'Corsola', ['agua', 'pedra'], [65, 65, 95, 35], 144, 60, learn(['agua', 'pedra'])),
  sp(223, 'Remoraid', ['agua'], [35, 65, 35, 65], 60, 190, learn(['agua']), { level: 25, to: 224 }),
  sp(224, 'Octillery', ['agua'], [75, 105, 75, 45], 168, 75, learn(['agua'])),
  sp(225, 'Delibird', ['gelo', 'voador'], [45, 65, 45, 75], 116, 45, learn(['gelo', 'voador'])),
  sp(226, 'Mantine', ['agua', 'voador'], [85, 80, 120, 70], 170, 25, learn(['agua', 'voador'])),
  sp(227, 'Skarmory', ['aco', 'voador'], [65, 80, 140, 70], 163, 25, learn(['aco', 'voador'])),
  sp(228, 'Houndour', ['sombrio', 'fogo'], [45, 80, 40, 65], 66, 120, learn(['sombrio', 'fogo']), { level: 24, to: 229 }),
  sp(229, 'Houndoom', ['sombrio', 'fogo'], [75, 110, 70, 95], 175, 45, learn(['sombrio', 'fogo'])),
  sp(230, 'Kingdra', ['agua', 'dragao'], [75, 95, 95, 85], 243, 45, learn(['agua', 'dragao'], [[50, 'bombaDeAgua']])),
  sp(231, 'Phanpy', ['terra'], [90, 60, 60, 40], 66, 120, learn(['terra']), { level: 25, to: 232 }),
  sp(232, 'Donphan', ['terra'], [90, 120, 120, 50], 175, 60, learn(['terra'])),
  sp(233, 'Porygon2', ['normal'], [85, 105, 95, 60], 180, 45, learn(['normal'])),
  sp(234, 'Stantler', ['normal'], [73, 95, 62, 85], 163, 45, learn(['normal'])),
  sp(235, 'Smeargle', ['normal'], [55, 20, 40, 75], 88, 45, learn(['normal'])),
  sp(236, 'Tyrogue', ['lutador'], [35, 35, 35, 35], 42, 75, learn(['lutador']), { level: 20, to: 237 }),
  sp(237, 'Hitmontop', ['lutador'], [50, 95, 105, 70], 159, 45, learn(['lutador'])),
  sp(238, 'Smoochum', ['gelo', 'psiquico'], [45, 85, 55, 65], 61, 45, learn(['gelo', 'psiquico']), { level: 30, to: 124 }),
  sp(239, 'Elekid', ['eletrico'], [45, 75, 47, 95], 72, 45, learn(['eletrico']), { level: 30, to: 125 }),
  sp(240, 'Magby', ['fogo'], [45, 75, 42, 83], 73, 45, learn(['fogo']), { level: 30, to: 126 }),
  sp(241, 'Miltank', ['normal'], [95, 80, 90, 100], 172, 45, learn(['normal'])),
  sp(242, 'Blissey', ['normal'], [255, 75, 120, 55], 608, 30, learn(['normal'])),
  sp(243, 'Raikou', ['eletrico'], [90, 115, 90, 115], 261, 3, learn(['eletrico'], [[60, 'trovoada']])),
  sp(244, 'Entei', ['fogo'], [115, 115, 80, 100], 261, 3, learn(['fogo'], [[60, 'fogoSagrado']])),
  sp(245, 'Suicune', ['agua'], [100, 90, 115, 85], 261, 3, learn(['agua'], [[60, 'bombaDeAgua']])),
  sp(246, 'Larvitar', ['pedra', 'terra'], [50, 64, 50, 41], 60, 45, learn(['pedra', 'terra']), { level: 30, to: 247 }),
  sp(247, 'Pupitar', ['pedra', 'terra'], [70, 84, 70, 51], 144, 45, learn(['pedra', 'terra']), { level: 55, to: 248 }),
  sp(248, 'Tyranitar', ['pedra', 'sombrio'], [100, 134, 110, 61], 270, 45, learn(['pedra', 'sombrio'], [[60, 'pedraAfiada']])),
  sp(249, 'Lugia', ['psiquico', 'voador'], [106, 90, 140, 110], 306, 3, learn(['psiquico', 'voador'], [[60, 'mergulho']])),
  sp(250, 'Ho-Oh', ['fogo', 'voador'], [106, 130, 120, 90], 306, 3, learn(['fogo', 'voador'], [[60, 'fogoSagrado']])),
  sp(251, 'Celebi', ['psiquico', 'grama'], [100, 100, 100, 100], 270, 45, learn(['psiquico', 'grama'], [[50, 'esferaDeEnergia']])),
]

// Gerações 3 a 9 (252 a 1025)
for (const [id, name, types, st, xp, cr, lv, to, stones, gen, leg] of MORE_SPECIES) {
  const s = sp(id, name, types, st, xp, cr, learn(types), lv && to ? { level: lv, to } : undefined, stones.length ? stones : undefined)
  s.generation = gen
  if (leg) s.legendary = leg as 1 | 2
  LIST.push(s)
}
const LEGENDS_OLD: Record<number, 1 | 2> = { 144: 1, 145: 1, 146: 1, 150: 1, 151: 2, 243: 1, 244: 1, 245: 1, 249: 1, 250: 1, 251: 2 }
for (const s of LIST) {
  s.generation ??= s.id <= 151 ? 1 : 2
  if (LEGENDS_OLD[s.id]) s.legendary = LEGENDS_OLD[s.id]
}

export const POKEDEX: Record<number, Species> = Object.fromEntries(LIST.map((s) => [s.id, s]))

// Evoluções de Kanto que levam a Pokémon de Johto
const patch = (id: number, p: Partial<Species>) => Object.assign(POKEDEX[id], p)
patch(42, { evolution: { level: 40, to: 169 } }) // Golbat -> Crobat
patch(95, { evolution: { level: 40, to: 208 } }) // Onix -> Steelix
patch(123, { evolution: { level: 40, to: 212 } }) // Scyther -> Scizor
patch(117, { evolution: { level: 48, to: 230 } }) // Seadra -> Kingdra
patch(113, { evolution: { level: 40, to: 242 } }) // Chansey -> Blissey
patch(137, { evolution: { level: 30, to: 233 } }) // Porygon -> Porygon2
patch(61, { evolution: { level: 40, to: 186 } }) // Poliwhirl -> Politoed (a Pedra Água ainda dá Poliwrath)
patch(44, { stones: [...(POKEDEX[44].stones ?? []), ['pedrasol', 182]] }) // Gloom -> Bellossom
patch(133, { stones: [...(POKEDEX[133].stones ?? []), ['pedrasol', 196], ['pedralua', 197]] }) // Eevee -> Espeon / Umbreon
patch(191, { stones: [['pedrasol', 192]] }) // Sunkern -> Sunflora
// Golpes extras para todos: um que mexe em atributos (Nv 9), um de vários acertos (Nv 18) e outros por tipo.
// Ficam no começo da lista para não tirar os golpes fortes de quem nasce em nível alto (dá para equipar em "Trocar golpes").
const STAT_MOVE: Partial<Record<PokeType, string>> = {
  normal: 'rosnado', fogo: 'calorIntenso', agua: 'danceDaChuva', grama: 'crescer', eletrico: 'carga', gelo: 'nevoaGelada', lutador: 'bulkUp',
  veneno: 'cortinaDeFumaca', terra: 'areiaNosOlhos', voador: 'penaDoce', psiquico: 'agilidade', inseto: 'fioDeSeda', pedra: 'pedraPolida',
  fantasma: 'rancor', dragao: 'dancaDoDragao', fada: 'charme', aco: 'defesaDeFerro', sombrio: 'planoMalicioso',
}
const MULTI_MOVE: Partial<Record<PokeType, string>> = {
  normal: 'ataqueDeFuria', lutador: 'chuteDuplo', inseto: 'misselDeAgulha', pedra: 'rajadaDePedras', grama: 'sementeMetralhadora', gelo: 'lancaDeGelo',
  terra: 'ossoBumerangue', dragao: 'dardoDuplo', voador: 'ataqueDeAsas', agua: 'shurikenDeAgua', veneno: 'agulhaDupla', fada: 'tapaDuplo',
}
const STAT_HIT: Partial<Record<PokeType, string>> = {
  pedra: 'tumbaDePedras', terra: 'tiroDeLama', gelo: 'rajadaGelada', aco: 'socoMeteoro', eletrico: 'energiaCarregada', fada: 'luzLunar',
}
for (const s of LIST) {
  const extra: [number, string][] = []
  const [t1, t2] = s.types
  const st = STAT_MOVE[t1] ?? (t2 && STAT_MOVE[t2])
  if (st) extra.push([9, st])
  const multi = MULTI_MOVE[t1] ?? (t2 && MULTI_MOVE[t2]) ?? (t1 === 'normal' ? undefined : MULTI_MOVE.normal)
  if (multi) extra.push([18, multi])
  const hit = STAT_HIT[t1] ?? (t2 && STAT_HIT[t2])
  if (hit) extra.push([26, hit])
  if (s.base.atk >= 100) extra.push([35, 'dancaDasEspadas'])
  else if (s.base.def >= 95) extra.push([35, 'endurecer'])
  s.learnset = [...extra.filter(([, m]) => !s.learnset.some(([, k]) => k === m)), ...s.learnset]
}

// Evoluções novas (gerações 4 a 9) de Pokémon antigos que ainda não evoluíam
for (const [id, level, to] of OLD_EVOLUTIONS) if (!POKEDEX[id].evolution) patch(id, { evolution: { level, to } })
// Megaevoluções: entram no POKEDEX (para a batalha e as imagens), mas não na lista da Pokédex
export const MEGA_OF: Record<number, number[]> = {}
for (const [id, base, name, types, st, xp] of MEGAS) {
  const b = POKEDEX[base]
  if (!b) continue
  POKEDEX[id] = { ...sp(id, name, types, st, xp, 3, b.learnset), generation: b.generation, legendary: b.legendary }
  ;(MEGA_OF[base] ??= []).push(id)
}
// Formas regionais (Alola, Galar, Hisui, Paldea): espécies próprias, com tipos e atributos diferentes
export const FORM_SPECIES: Species[] = []
export const FORM_REGION: Record<number, string> = {}
for (const [id, base, name, types, st, xp, cr, region, ab, evo] of FORMS) {
  const b = POKEDEX[base]
  if (!b) continue
  const s: Species = { ...sp(id, name, types, st, xp, cr, learn(types)), generation: b.generation, legendary: b.legendary, baseOf: base }
  if (evo?.[0] === 'level') s.evolution = { level: evo[1], to: evo[2] }
  if (evo?.[0] === 'stone') s.stones = [[evo[1] as StoneId, evo[2]]]
  POKEDEX[id] = s
  FORM_SPECIES.push(s)
  FORM_REGION[id] = region
  if (ab) EXTRA_ABILITY[id] = ab
}
patch(133, { stones: [...(POKEDEX[133].stones ?? []), ['pedragelo', 471]] }) // Eevee -> Glaceon
// número mostrado na Pokédex (formas usam o número da espécie original)
export function dexNumber(id: number): string {
  return String(POKEDEX[id]?.baseOf ?? id).padStart(3, '0')
}
export const ALL_SPECIES = LIST
export const STARTERS = [1, 4, 7]
export const STARTERS_JOHTO = [152, 155, 158]
