import type { ItemId } from './world'

// História da Equipe Rocket: capítulos liberados pelas insígnias, cada um com batalhas em sequência
export type RocketBattle = {
  title: string // ex.: "Recruta Rocket"
  female?: boolean
  portrait?: string // retrato de líder (lideres/<nome>.png) para o chefe
  line: string // fala antes da batalha
  team: [number, number][]
  reward: number
}
export type RocketChapter = {
  id: number
  title: string
  zone: string // mapa usado como fundo
  badges: number // insígnias necessárias
  intro: string[]
  battles: RocketBattle[]
  outro: string[]
  prize: { money: number; items?: [ItemId, number][]; mon?: [number, number] }
}

export const ROCKET_CHAPTERS: RocketChapter[] = [
  {
    id: 1,
    title: 'Ladrões de fósseis',
    zone: 'caverna',
    badges: 1,
    intro: [
      'Explosões ecoam no fundo da Caverna.',
      'Homens de uniforme preto com um grande "R" no peito estão arrancando fósseis das paredes.',
      '"Esses fósseis valem uma fortuna! Ninguém vai atrapalhar a Equipe Rocket!"',
    ],
    battles: [
      { title: 'Recruta Rocket', line: 'Ei, você! Isto aqui é área restrita da Equipe Rocket!', team: [[41, 10], [19, 11]], reward: 600 },
      { title: 'Recruta Rocket', female: true, line: 'Você não vai levar nenhum fóssil daqui!', team: [[23, 11], [27, 11]], reward: 650 },
      { title: 'Recruta Rocket', line: 'Último aviso: volte pra casa, pirralho!', team: [[41, 12], [109, 12], [19, 13]], reward: 800 },
    ],
    outro: ['"Argh! Recuar! O chefe não vai gostar nada disso..."', 'Os recrutas fogem deixando as ferramentas para trás. Mas quem será esse "chefe"?'],
    prize: { money: 3000, items: [['docerara', 2], ['superpocao', 3]] },
  },
  {
    id: 2,
    title: 'Apagão na Usina',
    zone: 'usina',
    badges: 3,
    intro: [
      'A cidade inteira ficou sem luz.',
      'Na Usina, a Equipe Rocket está ligando máquinas para capturar Pokémon elétricos em massa.',
    ],
    battles: [
      { title: 'Recruta Rocket', line: 'Esses Pokémon elétricos agora são da Equipe Rocket!', team: [[100, 20], [109, 21]], reward: 1200 },
      { title: 'Recruta Rocket', female: true, line: 'Você chegou tarde. As máquinas já estão ligadas!', team: [[81, 21], [88, 20]], reward: 1300 },
      { title: 'Admin Rocket', line: 'Então é você quem anda atrapalhando nossos planos. Vou te dar uma lição!', team: [[24, 24], [110, 24], [42, 25]], reward: 2500 },
    ],
    outro: ['As máquinas desligam e os Pokémon elétricos voltam a ficar livres.', 'O Admin resmunga: "O Chefe vai cuidar de você pessoalmente..."'],
    prize: { money: 6000, items: [['ultrabola', 5], ['curatotal', 3]] },
  },
  {
    id: 3,
    title: 'O cassino secreto',
    zone: 'mansao',
    badges: 4,
    intro: [
      'Atrás de um cassino da cidade existe uma escada escondida.',
      'É o esconderijo da Equipe Rocket, onde eles guardam o dinheiro dos Pokémon roubados.',
    ],
    battles: [
      { title: 'Recruta Rocket', line: 'Como você achou a escada secreta?!', team: [[52, 26], [20, 27]], reward: 1500 },
      { title: 'Recruta Rocket', female: true, line: 'Daqui você não passa!', team: [[89, 27], [24, 27]], reward: 1500 },
      { title: 'Admin Rocket', female: true, line: 'O cofre da Equipe Rocket é protegido por mim. Prepare-se!', team: [[89, 29], [24, 29], [53, 30]], reward: 3200 },
    ],
    outro: ['O cofre é aberto e o dinheiro volta para a cidade.', 'Num papel esquecido sobre a mesa: "Próximo alvo: a Torre dos Pokémon."'],
    prize: { money: 8000, items: [['curatotal', 5], ['docerara', 2]] },
  },
  {
    id: 4,
    title: 'A torre assombrada',
    zone: 'mansao',
    badges: 5,
    intro: [
      'Uma névoa fria cobre a antiga torre onde descansam os Pokémon.',
      'A Equipe Rocket tomou o lugar e está assustando todos que se aproximam.',
    ],
    battles: [
      { title: 'Recruta Rocket', line: 'Buuu! Medo de fantasma? Hahaha!', team: [[93, 31], [42, 32]], reward: 1800 },
      { title: 'Recruta Rocket', line: 'Os fantasmas daqui agora obedecem à Equipe Rocket!', team: [[110, 32], [89, 32]], reward: 1800 },
      { title: 'Admin Rocket', line: 'Você é teimoso, hein? Vamos ver se aguenta isto!', team: [[94, 35], [89, 34], [42, 34]], reward: 3800 },
    ],
    outro: ['A névoa se dissipa e a torre volta a ficar em paz.', 'Os recrutas fogem dizendo que vão se juntar ao Chefe na sede da Silph.'],
    prize: { money: 10000, items: [['docerara', 3], ['revivermax', 2]] },
  },
  {
    id: 5,
    title: 'Invasão à Silph',
    zone: 'usina',
    badges: 6,
    intro: [
      'A Equipe Rocket invadiu a Silph, a empresa que fabrica as Pokébolas.',
      'Eles querem o protótipo da Master Ball. No último andar, o Chefe espera.',
    ],
    battles: [
      { title: 'Recruta Rocket', line: 'O prédio inteiro é nosso agora!', team: [[24, 38], [42, 38], [110, 39]], reward: 2200 },
      { title: 'Admin Rocket', female: true, line: 'Ninguém chega até o Chefe sem passar por mim!', team: [[89, 40], [94, 40], [53, 41]], reward: 4500 },
      {
        title: 'Chefe Giovanni',
        portrait: 'giovanni',
        line: 'Então você é o treinador que vem atrapalhando a Equipe Rocket. Vou mostrar por que eu sou o Chefe.',
        team: [[111, 40], [34, 42], [31, 42], [112, 45]],
        reward: 9000,
      },
    ],
    outro: [
      '"Hmpf. Hoje você venceu. Mas a Equipe Rocket nunca desiste."',
      'O presidente da Silph agradece e te entrega o protótipo da Master Ball.',
      'Um funcionário também te confia um Lapras que a Equipe Rocket tinha capturado.',
    ],
    prize: { money: 20000, items: [['bolamestra', 1]], mon: [131, 35] },
  },
  {
    id: 6,
    title: 'O último esconderijo',
    zone: 'montanha',
    badges: 8,
    intro: [
      'Depois de perder a insígnia da Terra, Giovanni foge para um esconderijo nas montanhas.',
      'É hora de acabar com a Equipe Rocket de uma vez.',
    ],
    battles: [
      { title: 'Admin Rocket', line: 'O Chefe está reunindo forças. Você não vai estragar tudo!', team: [[24, 48], [110, 48], [89, 48], [42, 50]], reward: 6000 },
      {
        title: 'Chefe Giovanni',
        portrait: 'giovanni',
        line: 'Você de novo... Desta vez eu não vou segurar nada.',
        team: [[111, 50], [51, 50], [34, 52], [31, 52], [112, 55]],
        reward: 15000,
      },
    ],
    outro: [
      '"...Você é realmente forte. A Equipe Rocket está acabada."',
      'Giovanni desaparece no meio da névoa. Kanto finalmente está em paz.',
    ],
    prize: { money: 30000, items: [['docerara', 5], ['bolamestra', 1]] },
  },
]
