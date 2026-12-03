# Baixa só as imagens que o PokéRPG usa (Pokémon e itens) do repositório PokeAPI/sprites.
# Como usar: clique com o botão direito neste arquivo > "Executar com o PowerShell".
$ErrorActionPreference = 'Continue'
$base = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites'
$root = Join-Path $PSScriptRoot 'sprites'
$ids = 1..1025
$itens = @('poke-ball','great-ball','ultra-ball','master-ball','potion','super-potion','hyper-potion','revive','max-potion','full-heal','max-revive','rare-candy','fire-stone','water-stone','thunder-stone','leaf-stone','moon-stone','sun-stone','exp-share')

$alvos = @()
foreach ($id in $ids) {
  $alvos += ,@("$base/pokemon/$id.png", "$root\$id.png")
  $alvos += ,@("$base/pokemon/back/$id.png", "$root\back\$id.png")
  $alvos += ,@("$base/pokemon/versions/generation-v/black-white/animated/$id.gif", "$root\animated\$id.gif")
  $alvos += ,@("$base/pokemon/versions/generation-v/black-white/animated/back/$id.gif", "$root\animated\back\$id.gif")
  $alvos += ,@("$base/pokemon/shiny/$id.png", "$root\shiny\$id.png")
  $alvos += ,@("$base/pokemon/back/shiny/$id.png", "$root\back\shiny\$id.png")
  $alvos += ,@("$base/pokemon/versions/generation-v/black-white/animated/shiny/$id.gif", "$root\animated\shiny\$id.gif")
  $alvos += ,@("$base/pokemon/versions/generation-v/black-white/animated/back/shiny/$id.gif", "$root\animated\back\shiny\$id.gif")
}
foreach ($it in $itens) { $alvos += ,@("$base/items/$it.png", "$root\items\$it.png") }

foreach ($d in @('', 'back', 'animated', 'animated\back', 'items', 'shiny', 'back\shiny', 'animated\shiny', 'animated\back\shiny')) { New-Item -ItemType Directory -Force -Path (Join-Path $root $d) | Out-Null }

$ok = 0; $falhou = 0; $i = 0
foreach ($a in $alvos) {
  $i++
  Write-Progress -Activity 'Baixando imagens do PokéRPG' -Status "$i de $($alvos.Count)" -PercentComplete ($i * 100 / $alvos.Count)
  if (Test-Path $a[1]) { $ok++; continue }
  try { Invoke-WebRequest -Uri $a[0] -OutFile $a[1] -UseBasicParsing; $ok++ } catch { $falhou++ }
}
Write-Host ''
Write-Host "Pronto! $ok imagens baixadas, $falhou não encontradas." -ForegroundColor Green
Write-Host 'Abra o JOGAR.html (ou aperte F5) para ver.'
Read-Host 'Aperte Enter para fechar'
