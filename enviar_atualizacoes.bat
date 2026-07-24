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

for /f "delims=" %%U in ('git remote get-url origin 2^>nul') do set REMOTE_URL=%%U
echo %REMOTE_URL% | findstr /c:"github.com/rruiadv-dotcom/mvp-freelancer" >nul
if errorlevel 1 (
  echo Corrigindo o endereco do repositorio remoto...
  git remote remove origin >nul 2>nul
  git remote add origin https://github.com/rruiadv-dotcom/mvp-freelancer.git
)

echo === Enviando as mudancas ===
git add -A

rem Existe alteracao nova para registrar? (--quiet devolve 1 quando existe)
rem Obs.: o "set /p" abaixo fica FORA de blocos entre parenteses de
rem proposito - dentro de um bloco, o %MSG% e trocado pelo valor antigo
rem antes de voce digitar, e a mensagem digitada se perderia.
git diff --cached --quiet
if errorlevel 1 goto registrar
echo Nenhuma alteracao nova nos arquivos desde o ultimo registro.
goto verificar

:registrar
set /p MSG="Descreva rapidamente o que mudou (ou so aperte Enter): "
if "%MSG%"=="" set MSG=Atualizacao
git commit -m "%MSG%"

:verificar
rem IMPORTANTE: mesmo sem alteracao nova nos arquivos, pode haver
rem registros (commits) ainda nao enviados ao GitHub. A versao anterior
rem deste script parava aqui nesse caso, e as mudancas ficavam presas
rem neste computador achando que ja tinham sido enviadas.
set PENDENTES=
for /f "delims=" %%P in ('git rev-list --count origin/main..HEAD 2^>nul') do set PENDENTES=%%P
if "%PENDENTES%"=="" goto enviar
if "%PENDENTES%"=="0" goto nada_a_enviar

:enviar
echo.
echo Enviando para o GitHub...
git push -u origin main
if errorlevel 1 (
  echo.
  echo ============================================================
  echo O envio para o GitHub FALHOU. Motivos mais comuns:
  echo  - Uma janela do navegador ou do Windows pode ter aberto
  echo    pedindo para voce fazer login ou autorizar o Git a
  echo    acessar sua conta do GitHub. Procure essa janela -
  echo    as vezes ela abre atras das outras - e conclua o login.
  echo  - Sem essa autorizacao, o Git nao tem permissao para enviar.
  echo Depois de resolver, rode este arquivo de novo.
  echo ============================================================
  pause
  exit /b 1
)

echo.
echo ============================================================
echo Enviado de verdade! Confirme em:
echo https://github.com/rruiadv-dotcom/mvp-freelancer
echo Se este repositorio ja estiver conectado a um projeto na
echo Vercel, o novo deploy comeca sozinho em instantes.
echo ============================================================
pause
exit /b 0

:nada_a_enviar
echo.
echo Tudo ja estava enviado - nao havia nada de novo para o GitHub.
pause
exit /b 0
