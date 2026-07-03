@echo off
setlocal
cd /d %~dp0

where git >nul 2>nul
if errorlevel 1 (
  echo O Git nao foi encontrado neste computador.
  echo Baixe e instale em: https://git-scm.com/download/win
  pause
  exit /b 1
)

git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 (
  echo Este projeto ainda nao tem um repositorio Git valido configurado.
  echo Rode primeiro o arquivo configurar_repositorio.bat
  pause
  exit /b 1
)

git config user.email >nul 2>nul
if errorlevel 1 (
  echo Configurando sua identidade no Git pela primeira vez neste computador...
  git config --global user.email "rrui.adv@gmail.com"
  git config --global user.name "Rodrigo Rui"
)

echo === Enviando as mudancas ===
git add -A

set /p MSG="Descreva rapidamente o que mudou (ou so aperte Enter): "
if "%MSG%"=="" set MSG=Atualizacao

git commit -m "%MSG%"
if errorlevel 1 (
  echo.
  echo Nao havia nada novo para enviar.
  pause
  exit /b 0
)

git push -u origin main

echo.
echo ============================================================
echo Enviado! Se este repositorio ja estiver conectado a um projeto
echo na Vercel, o novo deploy comeca sozinho em instantes.
echo ============================================================
pause
