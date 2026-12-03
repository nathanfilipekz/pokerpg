# PokéRPG

Jogo de Pokémon por menus, inspirado no antigo Poké RPG do Windows Phone.
Projeto de estudo, sem fins comerciais.

## Jogar sem instalar nada

Dê dois cliques em **JOGAR.html**. O jogo abre no navegador.

## Como rodar para desenvolver (Windows)

1. Instale o Node.js LTS: https://nodejs.org (se `node -v` no terminal já mostrar uma versão 20 ou maior, pule este passo).
2. Abra o terminal dentro desta pasta.
3. Rode `npm install` (só na primeira vez).
4. Rode `npm run dev` e abra o endereço que aparecer (normalmente http://localhost:5173).

O progresso fica salvo no próprio navegador (até 5 jogos salvos).

Para gerar um JOGAR.html novo depois de mexer no código: `npm run jogar`.

## Como o jogo funciona

- **Mapas**: escolha um mapa, explore e lute com o Pokémon que aparecer. Novos mapas abrem a cada insígnia.
- **Batalhas**: Ginásios (os 8 líderes de Kanto, em ordem) e Treinadores (nível acompanha o seu time).
- **Batalha**: por turnos — Lutar, Mochila, Pokémon e Fugir. Vantagem de tipo vale 2x.
- **Captura**: enfraqueça o selvagem e jogue uma Pokébola pela Mochila. A Bola Mestra nunca falha.
- **Pokémon**: Meus Pokémon, Meu Time (com Opções), Pokédex e Centro Pokémon.
- **Treinador**: Pokémart (com pedras de evolução), Meu Perfil (nível e XP do treinador) e Estatísticas.
- **Evolução**: por nível, ou por pedra em Meu Time → Opções (Pikachu, Eevee, Vulpix, Growlithe, Staryu, Shellder, Gloom, Weepinbell).

## Onde mexer no código

| Pasta | O que tem |
| --- | --- |
| `src/data/` | Pokédex, golpes, tipos, mapas, ginásios e itens |
| `src/engine/` | Regras: status, XP, evolução, dano e captura |
| `src/state/` | Save no navegador |
| `src/components/` | Telas do jogo |

Os "sprites" atuais são orbes com as cores do tipo (`MonSprite` em `src/components/ui.tsx`).
Para trocar por arte própria, basta mudar esse componente.
