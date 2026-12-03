@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Publicar o PokeRPG no GitHub ===
echo.
where git >nul 2>nul || (echo Falta o Git. Instale em https://git-scm.com/download/win e rode de novo. & pause & exit /b 1)
where gh >nul 2>nul || (echo Falta o GitHub CLI. Instale em https://cli.github.com e rode de novo. & pause & exit /b 1)
gh auth status >nul 2>nul || (echo Vai abrir o navegador para voce entrar no GitHub. & gh auth login --web --git-protocol https)
gh auth status >nul 2>nul || (echo Nao deu para entrar no GitHub. & pause & exit /b 1)
for /f %%l in ('gh api user -q .login') do set GHUSER=%%l
echo Atualizando o jogo...
call npm run jogar
if errorlevel 1 (echo Deu erro ao montar o jogo. & pause & exit /b 1)
if not exist .git git init -b main >nul
git config user.name >nul 2>nul || git config user.name "%GHUSER%"
git config user.email >nul 2>nul || git config user.email "%GHUSER%@users.noreply.github.com"
git add -A
git commit -q -m "PokeRPG: atualizacao" >nul 2>nul
git remote get-url origin >nul 2>nul && goto enviar
gh repo view %GHUSER%/pokerpg >nul 2>nul && (git remote add origin https://github.com/%GHUSER%/pokerpg.git) || (gh repo create pokerpg --public --source . --remote origin --description "PokeRPG - jogo de estudo")
:enviar
echo Enviando para o GitHub. Na primeira vez demora, sao muitas imagens...
git push -u origin main
if errorlevel 1 (echo Deu erro ao enviar. Veja a mensagem acima. & pause & exit /b 1)
gh api -X POST "repos/%GHUSER%/pokerpg/pages" -f build_type=workflow >nul 2>nul
gh workflow run "Publicar jogo" -R %GHUSER%/pokerpg >nul 2>nul
echo.
echo Pronto! Em 1 ou 2 minutos o jogo fica no ar em:
echo   https://%GHUSER%.github.io/pokerpg/
echo.
echo No celular: abra esse link e use "Adicionar a tela inicial".
pause
