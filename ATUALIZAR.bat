@echo off
cd /d "%~dp0"
echo Atualizando o PokeRPG...
call npm run jogar
if errorlevel 1 (
  echo.
  echo Deu erro ao atualizar. Veja a mensagem acima.
  pause
  exit /b 1
)
echo Copiando imagens...
xcopy "%~dp0public\*" "%~dp0" /E /Y /I /Q >nul
start "" "%~dp0JOGAR.html"
