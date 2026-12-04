import { useState, type ReactNode } from 'react'
import { IconBall, IconBallClash, IconMap, IconPerson } from './icons'

// Tutorial curto: aparece no começo do jogo (e pode ser revisto em Config.)
const STEPS: { icon: ReactNode; title: string; text: string[] }[] = [
  {
    icon: <IconMap size={44} />,
    title: 'Bem-vindo ao PokéRPG!',
    text: ['Em **Mapa** você explora as rotas e encontra Pokémon selvagens.', 'Lute para ganhar XP e use as Pokébolas da mochila para capturar.', 'Cada mapa mostra quais Pokémon aparecem por lá.'],
  },
  {
    icon: <span style={{ fontSize: 40 }}>☀️🌙</span>,
    title: 'Dia e noite',
    text: ['O jogo segue o relógio: de 6h às 18h é dia, depois é noite.', 'De dia aparecem mais Pokémon de grama, inseto e pássaros.', 'De noite surgem fantasmas, sombrios e corujas como Hoothoot.'],
  },
  {
    icon: <IconBallClash />,
    title: 'Batalhas',
    text: ['Em **Batalhas** você enfrenta Ginásios, Treinadores, a Equipe Rocket e a Liga.', 'Cada insígnia libera mapas novos e Pokémon mais fortes.', 'Vencendo a Liga, a próxima região é liberada (Johto, Hoenn... até Paldea)!'],
  },
  {
    icon: <IconBall size={44} />,
    title: 'Seus Pokémon',
    text: ['Monte o time (até 6) e guarde o resto no PC.', 'O Centro Pokémon recupera todo mundo de graça.', 'Na Creche, dois Pokémon da mesma espécie geram ovos. A Pokédex mostra onde encontrar cada um.'],
  },
  {
    icon: <IconPerson />,
    title: 'Treinador',
    text: ['No **Mart** compre bolas, poções, pedras de evolução e itens de batalha.', 'Faça **Missões** e **Conquistas** para ganhar prêmios.', 'Crie uma conta em Perfil para salvar na nuvem, entrar no ranking e trocar Pokémon.'],
  },
]

function rich(t: string) {
  return t.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))
}

export function Tutorial({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const step = STEPS[i]
  const last = i === STEPS.length - 1
  return (
    <div className="tutorial-overlay">
      <div className="tutorial glass">
        <div className="tutorial-icon">{step.icon}</div>
        <h2>{step.title}</h2>
        <ul>{step.text.map((t) => <li key={t}>{rich(t)}</li>)}</ul>
        <div className="tutorial-dots">{STEPS.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}</div>
        <div className="row-inline tutorial-actions">
          {i > 0 ? <button className="btn btn-ghost" onClick={() => setI(i - 1)}>‹ Voltar</button> : <button className="btn btn-ghost" onClick={onDone}>Pular</button>}
          <button className="btn btn-primary" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Começar!' : 'Próximo ›'}</button>
        </div>
      </div>
    </div>
  )
}
