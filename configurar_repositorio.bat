@echo off
setlocal
cd /d %~dp0

where git >nul 2>nul
if errorlevel 1 (
  echo O Git nao foi encontrado neste computador.
  echo Baixe e instale em: https://git-scm.com/download/win
  echo Depois rode este arquivo de novo.
  pause
  exit /b 1
)

set GIT_OK=0
if exist .git (
  git rev-parse --is-inside-work-tree >nul 2>nul
  if not errorlevel 1 set GIT_OK=1
)

if "%GIT_OK%"=="1" (
  echo Ja existe um repositorio Git valido nesta pasta. Nada a fazer aqui.
  echo Para enviar mudancas, use enviar_atualizacoes.bat
  pause
  exit /b 0
)

if exist .git (
  echo Encontrei uma pasta .git incompleta, sobra de uma tentativa anterior.
  echo Vou apagar e comecar do zero.
  rmdir /s /q .git
)

echo === Configuracao inicial do repositorio (rodar so uma vez) ===
echo.
set /p GITHUB_USER="Seu usuario do GitHub: "
set /p REPO_NAME="Nome do repositorio no GitHub (ex.: mvp-freelancer): "

git init
git branch -M main

git config user.email >nul 2>nul
if errorlevel 1 (
  echo Configurando sua identidade no Git pela primeira vez neste computador...
  git config --global user.email "rrui.adv@gmail.com"
  git config --global user.name "Rodrigo Rui"
)

git add -A
git commit -m "Versao inicial do Freela Contratos"
git remote add origin https://github.com/%GITHUB_USER%/%REPO_NAME%.git

echo.
echo ============================================================
echo Repositorio criado NESTE COMPUTADOR. Agora falta:
echo.
echo 1. Criar um repositorio VAZIO no GitHub com o nome "%REPO_NAME%"
echo    (https://github.com/new -- NAO marque "Add a README")
echo 2. Rodar o arquivo enviar_atualizacoes.bat para mandar o codigo pra la
echo 3. No Vercel, importar esse mesmo repositorio do GitHub
echo    (https://vercel.com/new)
echo ============================================================
pause
