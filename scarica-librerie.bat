@echo off
rem Scarica Three.js 0.165.0 nella cartella lib\three (facoltativo: senza, l'app lo prende da internet al primo avvio)
cd /d "%~dp0"
set B=https://cdn.jsdelivr.net/npm/three@0.165.0
mkdir lib\three\addons\webxr lib\three\addons\environments lib\three\addons\utils lib\three\addons\exporters 2>nul
echo Scarico Three.js...
curl -fsSL -o lib\three\three.module.js %B%/build/three.module.js || goto errore
curl -fsSL -o lib\three\addons\webxr\VRButton.js %B%/examples/jsm/webxr/VRButton.js || goto errore
curl -fsSL -o lib\three\addons\environments\RoomEnvironment.js %B%/examples/jsm/environments/RoomEnvironment.js || goto errore
curl -fsSL -o lib\three\addons\utils\BufferGeometryUtils.js %B%/examples/jsm/utils/BufferGeometryUtils.js || goto errore
curl -fsSL -o lib\three\addons\utils\TextureUtils.js %B%/examples/jsm/utils/TextureUtils.js
curl -fsSL -o lib\three\addons\exporters\GLTFExporter.js %B%/examples/jsm/exporters/GLTFExporter.js
echo.
echo Fatto: Three.js e' nella cartella lib\three.
pause
exit /b 0
:errore
echo.
echo Download non riuscito: controlla la connessione a internet e riprova.
pause
exit /b 1
