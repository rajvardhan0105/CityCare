@echo off
setlocal
cd /d "%~dp0"

echo ==================================================
echo   CityCare - Smart City Issue Reporting System
echo ==================================================

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist ".env" (
    if exist ".env.example" (
        copy /Y ".env.example" ".env" >nul
        echo [INFO] Created .env from .env.example. Update Firebase keys in .env when ready.
    )
)

if not exist "public\favicon.ico" (
    node -e "const fs = require('fs'); const buf = Buffer.alloc(6 + 16 + 40 + 64 + 64); buf.writeUInt16LE(0,0); buf.writeUInt16LE(1,2); buf.writeUInt16LE(1,4); buf[6]=16; buf[7]=16; buf.writeUInt16LE(1,10); buf.writeUInt16LE(32,12); buf.writeUInt32LE(40+1024+64,14); buf.writeUInt32LE(22,18); const dib = Buffer.alloc(40+1024+64); dib.writeUInt32LE(40,0); dib.writeInt32LE(16,4); dib.writeInt32LE(32,8); dib.writeUInt16LE(1,12); dib.writeUInt16LE(32,14); dib.writeUInt32LE(1024,20); for(let i=0;i<256;i++){const o=40+i*4; dib[o]=199; dib[o+1]=132; dib[o+2]=2; dib[o+3]=255;} fs.writeFileSync('public/favicon.ico', Buffer.concat([buf.slice(0,22), dib]));"
)

if not exist "node_modules" (
    echo [INFO] Installing frontend dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

if not exist "functions\node_modules" (
    echo [INFO] Installing Cloud Functions dependencies...
    call npm --prefix functions install
    if errorlevel 1 (
        echo [ERROR] Cloud Functions npm install failed.
        pause
        exit /b 1
    )
)

echo [INFO] Starting CityCare Vite dev server at http://localhost:5173 ...
call npm run dev -- --open
if errorlevel 1 (
    echo [ERROR] Dev server exited unexpectedly.
    pause
    exit /b 1
)
