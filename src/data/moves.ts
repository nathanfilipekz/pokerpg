import type { PokeType } from './types'

export type Status = 'veneno' | 'queimado' | 'paralisado' | 'dormindo' | 'congelado'

// power 0 = golpe de status (não causa dano). effect = chance de causar um status no alvo
export type BoostStat = 'atk' | 'def' | 'spd'
// stat = sobe/abaixa ataque, defesa ou velocidade (who: quem usou ou o alvo; chance em %, padrão 100)
// hits = golpe de vários acertos [mínimo, máximo]
export type Move = {
  name: string; type: PokeType; power: number; accuracy: number
  effect?: { status: Status; chance: number }
  stat?: { who: 'self' | 'foe'; stat: BoostStat; stages: number; chance?: number }
  hits?: [number, number]
}

export const STAT_LABEL: Record<BoostStat, string> = { atk: 'o Ataque', def: 'a Defesa', spd: 'a Velocidade' }

// Texto explicando o que o golpe faz (tela de detalhes)
export function moveDescription(m: Move): string {
  const parts: string[] = []
  if (m.power > 0) parts.push(`Golpe de dano com poder ${m.power}.`)
  if (m.hits) parts.push(m.hits[0] === m.hits[1] ? `Acerta ${m.hits[0]} vezes seguidas.` : `Acerta de ${m.hits[0]} a ${m.hits[1]} vezes seguidas.`)
  if (m.effect) parts.push(m.effect.chance >= 100 ? `Deixa o alvo ${STATUS_TEXT[m.effect.status]}.` : `${m.effect.chance}% de chance de deixar o alvo ${STATUS_TEXT[m.effect.status]}.`)
  if (m.stat) {
    const quem = m.stat.who === 'self' ? 'de quem usa' : 'do alvo'
    const quanto = Math.abs(m.stat.stages) >= 2 ? 'muito' : 'um pouco'
    const verbo = m.stat.stages > 0 ? 'Aumenta' : 'Diminui'
    const chance = m.stat.chance && m.stat.chance < 100 ? `${m.stat.chance}% de chance: ` : ''
    parts.push(`${chance}${chance ? verbo.toLowerCase() : verbo} ${quanto} ${STAT_LABEL[m.stat.stat]} ${quem} durante a batalha.`)
  }
  if (!parts.length) parts.push('Golpe de status.')
  return parts.join(' ')
}
const STATUS_TEXT: Record<Status, string> = { veneno: 'envenenado', queimado: 'queimado', paralisado: 'paralisado', dormindo: 'dormindo', congelado: 'congelado' }

export const MOVES: Record<string, Move> = {
  investida: { name: 'Investida', type: 'normal', power: 40, accuracy: 100 },
  arranhao: { name: 'Arranhão', type: 'normal', power: 40, accuracy: 100 },
  ataqueRapido: { name: 'Ataque Rápido', type: 'normal', power: 40, accuracy: 100 },
  mordida: { name: 'Mordida', type: 'normal', power: 60, accuracy: 100 },
  corpoACorpo: { name: 'Pancada', type: 'normal', power: 80, accuracy: 90 },
  hiperRaio: { name: 'Hiper Raio', type: 'normal', power: 120, accuracy: 85 },

  brasa: { name: 'Brasa', type: 'fogo', power: 40, accuracy: 100, effect: { status: 'queimado', chance: 10 } },
  rodaDeFogo: { name: 'Roda de Fogo', type: 'fogo', power: 60, accuracy: 100, effect: { status: 'queimado', chance: 10 } },
  lancaChamas: { name: 'Lança-Chamas', type: 'fogo', power: 90, accuracy: 100, effect: { status: 'queimado', chance: 10 } },

  bolhas: { name: 'Bolhas', type: 'agua', power: 40, accuracy: 100 },
  jatoDagua: { name: "Jato d'Água", type: 'agua', power: 60, accuracy: 100 },
  surf: { name: 'Surf', type: 'agua', power: 90, accuracy: 100 },

  chicote: { name: 'Chicote de Vinha', type: 'grama', power: 45, accuracy: 100 },
  folhaNavalha: { name: 'Folha Navalha', type: 'grama', power: 60, accuracy: 95 },
  raioSolar: { name: 'Raio Solar', type: 'grama', power: 100, accuracy: 100 },

  choque: { name: 'Choque do Trovão', type: 'eletrico', power: 40, accuracy: 100, effect: { status: 'paralisado', chance: 10 } },
  faisca: { name: 'Faísca', type: 'eletrico', power: 65, accuracy: 100, effect: { status: 'paralisado', chance: 30 } },
  trovoada: { name: 'Trovoada', type: 'eletrico', power: 90, accuracy: 100, effect: { status: 'paralisado', chance: 10 } },

  ventoGelado: { name: 'Vento Gelado', type: 'gelo', power: 55, accuracy: 95, effect: { status: 'congelado', chance: 10 } },
  raioDeGelo: { name: 'Raio de Gelo', type: 'gelo', power: 90, accuracy: 100, effect: { status: 'congelado', chance: 10 } },

  golpeDeCarate: { name: 'Golpe de Caratê', type: 'lutador', power: 50, accuracy: 100 },
  submissao: { name: 'Submissão', type: 'lutador', power: 80, accuracy: 85 },

  ferraoVenenoso: { name: 'Ferrão Venenoso', type: 'veneno', power: 25, accuracy: 100, effect: { status: 'veneno', chance: 30 } },
  lodo: { name: 'Lodo', type: 'veneno', power: 65, accuracy: 100, effect: { status: 'veneno', chance: 30 } },
  bombaDeLodo: { name: 'Bomba de Lodo', type: 'veneno', power: 90, accuracy: 100, effect: { status: 'veneno', chance: 30 } },

  tapaDeLama: { name: 'Tapa de Lama', type: 'terra', power: 40, accuracy: 100 },
  cavar: { name: 'Cavar', type: 'terra', power: 80, accuracy: 100 },
  terremoto: { name: 'Terremoto', type: 'terra', power: 100, accuracy: 100 },

  rajadaDeVento: { name: 'Rajada de Vento', type: 'voador', power: 40, accuracy: 100 },
  asaDeAco: { name: 'Ataque de Asa', type: 'voador', power: 60, accuracy: 100 },
  bicada: { name: 'Bicada Broca', type: 'voador', power: 80, accuracy: 100 },

  confusao: { name: 'Confusão', type: 'psiquico', power: 50, accuracy: 100 },
  psiquico: { name: 'Psíquico', type: 'psiquico', power: 90, accuracy: 100, stat: { who: 'foe', stat: 'def', stages: -1, chance: 10 } },

  picada: { name: 'Picada', type: 'inseto', power: 30, accuracy: 100 },
  tesoura: { name: 'Tesoura X', type: 'inseto', power: 80, accuracy: 100 },

  lancarPedra: { name: 'Lançar Pedra', type: 'pedra', power: 50, accuracy: 90 },
  deslizamento: { name: 'Deslizamento', type: 'pedra', power: 75, accuracy: 90 },

  lambida: { name: 'Lambida', type: 'fantasma', power: 30, accuracy: 100, effect: { status: 'paralisado', chance: 30 } },
  bolaSombria: { name: 'Bola Sombria', type: 'fantasma', power: 80, accuracy: 100 },

  poDoSono: { name: 'Pó do Sono', type: 'grama', power: 0, accuracy: 75, effect: { status: 'dormindo', chance: 100 } },
  ondaTrovao: { name: 'Onda de Choque', type: 'eletrico', power: 0, accuracy: 90, effect: { status: 'paralisado', chance: 100 } },
  hipnose: { name: 'Hipnose', type: 'psiquico', power: 0, accuracy: 60, effect: { status: 'dormindo', chance: 100 } },
  pozinhoVenenoso: { name: 'Pó Venenoso', type: 'veneno', power: 0, accuracy: 75, effect: { status: 'veneno', chance: 100 } },

  vozEncantadora: { name: 'Voz Encantadora', type: 'fada', power: 40, accuracy: 100 },
  brilhoLunar: { name: 'Brilho Lunar', type: 'fada', power: 95, accuracy: 100 },

  pancadaSombria: { name: 'Pancada Sombria', type: 'sombrio', power: 60, accuracy: 100 },
  triturar: { name: 'Triturar', type: 'sombrio', power: 80, accuracy: 100, stat: { who: 'foe', stat: 'def', stages: -1, chance: 20 } },
  pulsoSombrio: { name: 'Pulso Sombrio', type: 'sombrio', power: 80, accuracy: 100 },
  garraDeMetal: { name: 'Garra de Metal', type: 'aco', power: 50, accuracy: 95, stat: { who: 'self', stat: 'atk', stages: 1, chance: 10 } },
  caudaDeFerro: { name: 'Cauda de Ferro', type: 'aco', power: 100, accuracy: 75, stat: { who: 'foe', stat: 'def', stages: -1, chance: 30 } },
  canhaoFlash: { name: 'Canhão de Flash', type: 'aco', power: 80, accuracy: 100 },
  megaDreno: { name: 'Mega Dreno', type: 'grama', power: 40, accuracy: 100 },
  gigaDreno: { name: 'Giga Dreno', type: 'grama', power: 75, accuracy: 100 },
  esferaDeEnergia: { name: 'Esfera de Energia', type: 'grama', power: 90, accuracy: 100 },
  bombaDeAgua: { name: 'Hidro Bomba', type: 'agua', power: 110, accuracy: 80 },
  socoDeFogo: { name: 'Soco de Fogo', type: 'fogo', power: 75, accuracy: 100, effect: { status: 'queimado', chance: 10 } },
  fogoSagrado: { name: 'Fogo Sagrado', type: 'fogo', power: 100, accuracy: 95, effect: { status: 'queimado', chance: 50 } },
  nevasca: { name: 'Nevasca', type: 'gelo', power: 110, accuracy: 70, effect: { status: 'congelado', chance: 10 } },
  socoDinamico: { name: 'Soco Dinâmico', type: 'lutador', power: 100, accuracy: 50 },
  chuteGiratorio: { name: 'Chute Giratório', type: 'lutador', power: 60, accuracy: 85 },
  fendaAerea: { name: 'Ataque Aéreo', type: 'voador', power: 140, accuracy: 90 },
  mergulho: { name: 'Aeroblast', type: 'voador', power: 100, accuracy: 95 },
  bolaDeLama: { name: 'Bomba de Lama', type: 'terra', power: 65, accuracy: 85 },
  rolagem: { name: 'Rolagem', type: 'pedra', power: 60, accuracy: 90 },
  pedraAfiada: { name: 'Pedra Afiada', type: 'pedra', power: 100, accuracy: 80 },
  megachifre: { name: 'Megachifre', type: 'inseto', power: 120, accuracy: 85 },
  zumbido: { name: 'Zumbido', type: 'inseto', power: 90, accuracy: 100 },
  sonhoComido: { name: 'Bola Psíquica', type: 'psiquico', power: 80, accuracy: 100 },
  beijoDoce: { name: 'Beijo Drenante', type: 'fada', power: 50, accuracy: 100 },
  respiroDoDragao: { name: 'Sopro do Dragão', type: 'dragao', power: 60, accuracy: 100, effect: { status: 'paralisado', chance: 30 } },
  // Golpes que sobem ou abaixam atributos
  dancaDasEspadas: { name: 'Dança das Espadas', type: 'normal', power: 0, accuracy: 100, stat: { who: 'self', stat: 'atk', stages: 2 } },
  rosnado: { name: 'Rosnado', type: 'normal', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'atk', stages: -1 } },
  olharFeroz: { name: 'Olhar Feroz', type: 'normal', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'def', stages: -1 } },
  chicoteDeCauda: { name: 'Chicote de Cauda', type: 'normal', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'def', stages: -1 } },
  endurecer: { name: 'Endurecer', type: 'normal', power: 0, accuracy: 100, stat: { who: 'self', stat: 'def', stages: 1 } },
  defesaDeFerro: { name: 'Defesa de Ferro', type: 'aco', power: 0, accuracy: 100, stat: { who: 'self', stat: 'def', stages: 2 } },
  agilidade: { name: 'Agilidade', type: 'psiquico', power: 0, accuracy: 100, stat: { who: 'self', stat: 'spd', stages: 2 } },
  amnesia: { name: 'Amnésia', type: 'psiquico', power: 0, accuracy: 100, stat: { who: 'self', stat: 'def', stages: 2 } },
  fioDeSeda: { name: 'Fio de Seda', type: 'inseto', power: 0, accuracy: 95, stat: { who: 'foe', stat: 'spd', stages: -2 } },
  crescer: { name: 'Crescer', type: 'grama', power: 0, accuracy: 100, stat: { who: 'self', stat: 'atk', stages: 1 } },
  dancaDoDragao: { name: 'Dança do Dragão', type: 'dragao', power: 0, accuracy: 100, stat: { who: 'self', stat: 'spd', stages: 1 } },
  planoMalicioso: { name: 'Plano Malicioso', type: 'sombrio', power: 0, accuracy: 100, stat: { who: 'self', stat: 'atk', stages: 2 } },
  charme: { name: 'Charme', type: 'fada', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'atk', stages: -2 } },
  cortinaDeFumaca: { name: 'Gás Assustador', type: 'veneno', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'spd', stages: -2 } },
  areiaNosOlhos: { name: 'Tremor de Areia', type: 'terra', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'atk', stages: -1 } },
  bulkUp: { name: 'Músculos', type: 'lutador', power: 0, accuracy: 100, stat: { who: 'self', stat: 'atk', stages: 1 } },
  pedraPolida: { name: 'Pedra Polida', type: 'pedra', power: 0, accuracy: 100, stat: { who: 'self', stat: 'spd', stages: 2 } },
  danceDaChuva: { name: 'Concha Protetora', type: 'agua', power: 0, accuracy: 100, stat: { who: 'self', stat: 'def', stages: 2 } },
  calorIntenso: { name: 'Chama Interior', type: 'fogo', power: 0, accuracy: 100, stat: { who: 'self', stat: 'atk', stages: 1 } },
  carga: { name: 'Carga Elétrica', type: 'eletrico', power: 0, accuracy: 100, stat: { who: 'self', stat: 'def', stages: 1 } },
  nevoaGelada: { name: 'Névoa Gelada', type: 'gelo', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'spd', stages: -1 } },
  penaDoce: { name: 'Pena Leve', type: 'voador', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'atk', stages: -2 } },
  rancor: { name: 'Olhar Maligno', type: 'fantasma', power: 0, accuracy: 100, stat: { who: 'foe', stat: 'def', stages: -1 } },
  // Golpes de dano que mexem em atributos
  tumbaDePedras: { name: 'Tumba de Pedras', type: 'pedra', power: 60, accuracy: 95, stat: { who: 'foe', stat: 'spd', stages: -1 } },
  tiroDeLama: { name: 'Tiro de Lama', type: 'terra', power: 55, accuracy: 95, stat: { who: 'foe', stat: 'spd', stages: -1 } },
  rajadaGelada: { name: 'Vento Congelante', type: 'gelo', power: 55, accuracy: 95, stat: { who: 'foe', stat: 'spd', stages: -1 } },
  socoMeteoro: { name: 'Soco Meteoro', type: 'aco', power: 90, accuracy: 90, stat: { who: 'self', stat: 'atk', stages: 1, chance: 20 } },
  energiaCarregada: { name: 'Carga Poderosa', type: 'eletrico', power: 50, accuracy: 100, stat: { who: 'self', stat: 'atk', stages: 1 } },
  luzLunar: { name: 'Explosão Lunar', type: 'fada', power: 95, accuracy: 100, stat: { who: 'foe', stat: 'atk', stages: -1, chance: 30 } },
  // Golpes de vários acertos
  ataqueDeFuria: { name: 'Ataque de Fúria', type: 'normal', power: 15, accuracy: 85, hits: [2, 5] },
  tapaDuplo: { name: 'Tapa Duplo', type: 'normal', power: 15, accuracy: 85, hits: [2, 5] },
  chuteDuplo: { name: 'Chute Duplo', type: 'lutador', power: 30, accuracy: 100, hits: [2, 2] },
  agulhaDupla: { name: 'Agulha Dupla', type: 'inseto', power: 25, accuracy: 100, hits: [2, 2], effect: { status: 'veneno', chance: 20 } },
  misselDeAgulha: { name: 'Míssil de Agulha', type: 'inseto', power: 25, accuracy: 95, hits: [2, 5] },
  rajadaDePedras: { name: 'Rajada de Pedras', type: 'pedra', power: 25, accuracy: 90, hits: [2, 5] },
  sementeMetralhadora: { name: 'Semente Metralhadora', type: 'grama', power: 25, accuracy: 100, hits: [2, 5] },
  lancaDeGelo: { name: 'Lança de Gelo', type: 'gelo', power: 25, accuracy: 100, hits: [2, 5] },
  ossoBumerangue: { name: 'Osso Bumerangue', type: 'terra', power: 50, accuracy: 90, hits: [2, 2] },
  dardoDuplo: { name: 'Dardos de Dragão', type: 'dragao', power: 50, accuracy: 100, hits: [2, 2] },
  ataqueDeAsas: { name: 'Bicada Dupla', type: 'voador', power: 35, accuracy: 100, hits: [2, 2] },
  shurikenDeAgua: { name: 'Shuriken de Água', type: 'agua', power: 15, accuracy: 100, hits: [2, 5] },
  furiaDoDragao: { name: 'Fúria do Dragão', type: 'dragao', power: 60, accuracy: 100 },
  garraDeDragao: { name: 'Garra de Dragão', type: 'dragao', power: 80, accuracy: 100 },
}
