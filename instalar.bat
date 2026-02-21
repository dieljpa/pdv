@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

cls
echo.
echo ========================================
echo    HI AUTOMACOES ERP - INSTALADOR
echo ========================================
echo.
echo Preparando sistema Electron Desktop...
echo.

:: 1. Verificar Node.js
echo [1/6] Verificando Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado!
    echo.
    echo Instale o Node.js LTS em: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo [OK] Node.js !NODE_VER!
echo.

:: 2. Verificar npm
echo [2/6] Verificando npm...
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] npm nao encontrado!
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
echo [OK] npm !NPM_VER!
echo.

:: 3. Instalar dependencias
echo [3/6] Instalando dependencias...
echo (Isso pode levar alguns minutos...)
echo.
call npm install
if %errorlevel% neq 0 (
    echo [AVISO] Alguns pacotes podem ter falhado, continuando...
)
echo [OK] Dependencias instaladas
echo.

:: 4. Instalar Electron
echo [4/6] Verificando Electron...
if not exist "node_modules\electron" (
    echo Instalando Electron...
    call npm install -D electron electron-builder
    if %errorlevel% neq 0 (
        echo [AVISO] Falha ao instalar Electron, tente manualmente: npm install -D electron
    ) else (
        echo [OK] Electron instalado
    )
) else (
    echo [OK] Electron ja instalado
)
echo.

:: 5. Criar pastas e arquivos necessarios
echo [5/6] Criando estrutura...
if not exist "electron" mkdir electron
if not exist "config" mkdir config
if not exist "data" mkdir data
if not exist "uploads" mkdir uploads
if not exist "logs" mkdir logs
if not exist "assets" mkdir assets

:: Criar config.json se nao existir
if not exist "config\config.json" (
    echo {"app":{"name":"HI Automacoes ERP","version":"2.0.0","logo":""},"server":{"port":3000,"host":"0.0.0.0"},"client":{"serverUrl":"","autoSync":true},"mode":null,"mode_locked":false,"terminal":{"id":"","name":"Terminal 1"},"database":{"path":"./data"},"sync":{"enabled":false,"lastSync":null}} > config\config.json
    echo [OK] config.json criado
) else (
    echo [OK] config.json ja existe
)

echo [OK] Estrutura criada
echo.

:: 6. Criar flag de instalacao
echo [6/6] Finalizando...
echo Instalado em %date% %time% > .instalado
echo [OK] Instalacao concluida!
echo.

echo ========================================
echo         INSTALACAO CONCLUIDA!
echo ========================================
echo.
echo Proximos passos:
echo   1. Execute: npm run build
echo   2. Execute: iniciar.bat
echo.
echo Ou simplesmente execute iniciar.bat
echo (ele fara o build automaticamente se necessario)
echo.
pause
