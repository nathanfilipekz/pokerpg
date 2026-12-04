# Pendências do PokéRPG

Lista do que ainda falta fazer no jogo. A gente vai passando uma por uma.

## 1. Conta e Ranking online (feito em 03/12)
- Banco no Supabase da conta do Nathan: organização "Nathan Filipe" (grátis), projeto "pokerpg".
- Tabelas: cloud_saves (save de cada jogador, só o dono lê/grava) e leaderboard (todos leem, cada um grava a própria linha). RLS ligado.
- No jogo: Configurações → Conta (criar conta / entrar com e-mail e senha), envio automático do save e Ranking no menu Perfil.
- Falta: quando publicar o site, colocar o endereço dele em Supabase → Authentication → URL Configuration (Site URL), para o link de confirmação do e-mail voltar pro jogo.

## 3. Documento do projeto
- O documento de design ("Jogo de Pokémon por Biomas e Ginásios") está desatualizado.
- Refazer com tudo o que já existe: mapas, ginásios, treinadores por tipo, status, captura, Centro Pokémon, configurações.

## 4. Imagens que não estão mais em uso
- As imagens femininas das classes comuns (Jovem, Domadora, Treinadora Ás, Montanhista, Cientista, Motoqueira) continuam na pasta `treinadores`, mas o jogo agora escolhe a imagem pelo tipo do time.
- Decidir se elas voltam a ser usadas (por exemplo, como treinadoras de time misturado) ou se podem ser apagadas.
- O arquivo antigo `treinadores/tipo-normal.png` também pode ser apagado (o jogo usa o `tipo-normal-f.png`).

## 5. Página de teste antiga
- `ajuste-charmander.html` não é mais necessária: os testes agora ficam em Configurações > Testes.
- Pode ser apagada.

## 6. Ideias anotadas
- Retirar a seção Testes quando o jogo estiver pronto pra outras pessoas jogarem.

## Próximas (pedidas)
- Fundo próprio do ginásio do Giovanni e do Surge (hoje usam Montanha e Usina).

## Feito recentemente
- Mais ~40 habilidades com efeito (Corpo Puro, Autoconfiança, Regenerador, Guarda Mágica, Pixelar, Sem Guarda, Coleta...). Agora são ~85.
- Megaevoluções: 97 formas Mega com dados e imagens oficiais. Item Pedra Mega (Pokémart, 8 insígnias): megaevolui ao entrar na batalha.
- App instalável e offline (manifest + service worker): funciona quando o jogo estiver publicado (GitHub Pages).
- Itens de segurar (Restos, Faixa de Foco, Orbe da Vida, Garra Rápida, Ovo da Sorte), Moeda Amuleto, Isca da Pokédex e Incenso Brilhante.
- Habilidades: os 1025 têm a habilidade oficial; ~45 delas têm efeito (Intimidação, Levitação, Robustez, Absorver Água, Clorofila...).
- Clima nos mapas: lagos com chuva, vulcões com sol, gelo com neve, montanhas com tempestade de areia.
- Creche e ovos (filhotes nascem no Nv 1, 4x mais chance de shiny).
- Conquistas com prêmio em dinheiro (Perfil → Conquistas).
- Batalha contra o time de outros jogadores (Perfil → Ranking → Desafiar).
- Golpes: agora são 113. Golpes que sobem/abaixam Ataque, Defesa e Velocidade (Dança das Espadas, Rosnado, Agilidade...), golpes de vários acertos (Míssil de Agulha, Chute Duplo...), selos ATQ/DEF/VEL +/- na batalha e tela de detalhes do golpe (toque no golpe).
- Itens de batalha: Ataque X, Defesa X e Velocidade X (Pokémart, 1 insígnia).
- Prêmios raros: líder de ginásio dá Doce Raro + itens X na primeira vitória; Pokémon selvagem às vezes deixa cair item.
- História da Equipe Rocket (Batalha → Equipe Rocket): 6 capítulos com texto, recrutas, admins e o Chefe Giovanni; prêmios incluem Master Ball e um Lapras. Imagem opcional dos recrutas: treinadores/rocket.png e rocket-f.png.
- Aba Shiny na Pokédex.
- Avatar do Perfil com Pokémon e cor à escolha; estojo de insígnias e ícone de espécies desenhados.
- Quantidade digitável na loja; Pokébolas da máquina do Centro somem após a cura.
- Golpes com ícone de tipo (desenho próprio), cor do tipo, poder e precisão, e selo Super!/Fraco/Sem efeito contra o inimigo.
- Fundos de batalha próprios para Brock, Misty, Erika, Koga, Sabrina e Blaine.
- Missões do dia (Perfil → Missões do dia): 3 missões novas por dia com prêmio em dinheiro e itens.
- Os 151 Pokémon de Kanto, espalhados pelos mapas (fósseis, Chansey, Snorlax e outros raros).
- Lendários: Articuno (Ilhas de Gelo), Zapdos (Usina) e Moltres (Vulcão) aparecem raramente depois de 6 insígnias; Mewtwo (Caverna) e Mew (Floresta) depois de virar Campeão. Somem quando são capturados.
- Animações de golpe: o atacante avança, explode um efeito na cor do tipo do golpe, o alvo pisca e treme, e só aí a vida cai. Dá pra desligar em Configurações.
- Balanceamento: Brock e Misty mais fáceis no começo, Koga deixou de ser um muro (pulava do Nv 29 pro 43), XP das batalhas +17%, Vulcão e Montanha com níveis ajustados.
- Pokémart mostra todos os itens; os ainda não liberados aparecem com cadeado e quantas insígnias faltam.
- Doce Raro e outros itens às vezes vêm de prêmio ao vencer treinadores (Doce Raro: 8% de chance).
- Exp. Share à venda no Pokémart (1 insígnia).
- Evolução só acontece depois da batalha, com a animação.


## Johto (feito em 03/12) — o que ainda falta
- Fotos: todos os líderes e a Elite 4 de Johto já têm foto.
- Fundos próprios dos mapas de Johto (hoje reaproveitam os de Kanto): mapas/ilex, ruinas, furia, farol, torre, gelada, mortar, prateado (.png).

## Regiões de Hoenn a Paldea (feito em 03/12)
- As 9 regiões estão no jogo, cada uma com 8 mapas, 8 ginásios, Liga, 3 iniciais e lendários. Cada uma abre ao virar Campeão da anterior.
- Insígnias com imagem: todas, menos Alola (lá são cristais; aparece a joia colorida).
- Falta: fotos dos líderes, Elite 4 e Campeões de Hoenn a Paldea, na pasta `lideres` (nome em minúsculo, ex.: roxanne.png, tate-liza.png, crasher-wake.png, cynthia.png).
- Falta: fundos próprios dos mapas novos (hoje reaproveitam os de Kanto).
- Pokémon da 6ª geração em diante (650+) não têm imagem animada: usam a imagem parada.

## Feito (03/12)
- Dia e noite: segue o relógio (dia 6h–18h). Pokémon diferentes por período (corujas, fantasmas e sombrios à noite; pássaros, insetos e grama de dia), visual noturno com estrelas, ícone ☀️/🌙 na barra, opção em Config. (Automático / Dia / Noite).
- Mapa mostra os Pokémon que aparecem agora (silhueta se ainda não viu, verde se já capturou).
- Pokédex detalhada: atributos, habilidade, onde encontrar, linha evolutiva, megas e golpes por nível.
- Formas regionais: 55 formas (Alola, Galar, Hisui em Sinnoh, Paldea), aba própria na Pokédex, aves lendárias de Galar, nova Pedra Gelo (Vulpix/Sandshrew de Alola, Darumaka de Galar, Eevee → Glaceon).
- Música própria para cada região (mais calma à noite).
- Tutorial no começo do jogo (revisto em Config. › Tutorial).
- Trocas online por código (tabela `trades` no Supabase com RLS). Kadabra, Machoke, Graveler e Haunter evoluem ao serem trocados.
- O arquivo _trades_api.tmp pode ser apagado (sobrou de uma cópia).
