@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

cls
title HI Automacoes ERP - Electron Desktop

echo.
echo ========================================
echo    HI AUTOMACOES ERP - INICIALIZADOR
echo ========================================
echo.

:: 1. Verificar instalacao
echo [1/4] Verificando instalacao...
if not exist ".instalado" (
    echo [ERRO] Sistema nao instalado!
    echo Execute "instalar.bat" primeiro.
    echo.
    pause
    exit /b 1
)
echo [OK] Sistema instalado
echo.

:: 2. Verificar Node.js
echo [2/4] Verificando Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado!
    echo Instale o Node.js em: https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo [OK] Node.js !NODE_VER!
echo.

:: 3. Verificar/Executar build
echo [3/4] Verificando build...
if not exist "dist\index.html" (
    echo [AVISO] Build nao encontrado!
    echo Executando npm run build...
    echo.
    call npm run build
    if %errorlevel% neq 0 (
        echo [ERRO] Falha no build!
        pause
        exit /b 1
    )
    echo [OK] Build concluido
) else (
    echo [OK] Build encontrado
)
echo.

:: 4. Verificar Electron
echo [4/4] Iniciando Electron Desktop...
if not exist "node_modules\electron" (
    echo [ERRO] Electron nao instalado!
    echo Execute "instalar.bat" primeiro.
    pause
    exit /b 1
)

if not exist "electron\main.cjs" (
    echo [ERRO] Arquivo electron\main.cjs nao encontrado!
    pause
    exit /b 1
)

echo.
echo ========================================
echo         APLICATIVO INICIANDO...
echo ========================================
echo.
echo A janela do Electron sera aberta.
echo Nao feche esta janela.
echo.

:: Iniciar Electron com arquivo .cjs
call node_modules\.bin\electron.cmd electron/main.cjs

if %errorlevel% neq 0 (
    echo.
    echo ========================================
    echo         APLICATIVO FECHADO
    echo ========================================
    echo.
    echo Codigo de saida: %errorlevel%
    echo.
    pause
)
