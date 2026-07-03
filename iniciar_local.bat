@echo off
setlocal
cd /d %~dp0

where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao foi encontrado neste computador.
  echo Baixe e instale em: https://nodejs.org
  pause
  exit /b 1
)

if not exist node_modules (
  echo Instalando dependencias pela primeira vez, so um instante...
  call npm install
)

echo.
echo Abrindo o servidor local em http://localhost:3000
echo (deixe esta janela aberta enquanto estiver usando o app)
echo.
call npm run dev
pause
