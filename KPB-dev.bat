@echo off
rem Arranca la API (Express) y el frontend (Vite), cada uno en su ventana.
rem Sin acentos ni simbolos: evita problemas de codepage al ejecutar el .bat.
title KPB - lanzador
pushd "%~dp0"

if not exist "node_modules\" (
  echo Instalando dependencias por primera vez...
  call npm install || goto :error
)

if not exist "server\data\kpb.db" (
  echo Inicializando la base de datos...
  call npm run db:init || goto :error
)

echo.
echo Arrancando la API en una ventana aparte...
start "KPB API" cmd /k "npm run server"

echo Arrancando el frontend. Cierra esta ventana para detenerlo.
echo.
call npm run dev -- --open
popd
exit /b 0

:error
echo.
echo Fallo el arranque. Revisa que Node este instalado.
pause
popd
exit /b 1
