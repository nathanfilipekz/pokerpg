# Pendências do PokéRPG

Lista do que ainda falta fazer no jogo. A gente vai passando uma por uma.

## 1. Conta e Ranking online
- Hoje o botão "Vincular conta" diz "em breve" e o Ranking não funciona.
- Precisa de um servidor pra guardar as contas e as pontuações (a ideia é usar o Supabase).
- **Depende de você:** dar o sim pra criar o projeto no Supabase.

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
- Mais itens úteis pra vender (ex.: Repelente, Escape Rope).
- Retirar a seção Testes quando o jogo estiver pronto pra outras pessoas jogarem.

## Próximas (pedidas)
- Fundo próprio do ginásio do Giovanni e do Surge (hoje usam Montanha e Usina).

## Feito recentemente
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
