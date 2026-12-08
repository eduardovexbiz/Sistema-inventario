@echo off
REM Arranca el sistema de inventario en esta PC.
REM Desde otros equipos y teléfonos del mismo Wi-Fi: http://IP-DE-ESTA-PC:8090
cd /d "%~dp0"
echo Sistema de inventario iniciado. Abre http://localhost:8090 en el navegador.
echo No cierres esta ventana.
pocketbase.exe serve --http 0.0.0.0:8090
pause
