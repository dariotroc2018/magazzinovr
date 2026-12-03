#!/bin/sh
# Scarica Three.js 0.165.0 nella cartella lib/three (facoltativo: senza, l'app lo prende da internet al primo avvio)
set -e
cd "$(dirname "$0")"
B=https://cdn.jsdelivr.net/npm/three@0.165.0
mkdir -p lib/three/addons/webxr lib/three/addons/environments lib/three/addons/utils lib/three/addons/exporters
curl -fsSL -o lib/three/three.module.js $B/build/three.module.js
curl -fsSL -o lib/three/addons/webxr/VRButton.js $B/examples/jsm/webxr/VRButton.js
curl -fsSL -o lib/three/addons/environments/RoomEnvironment.js $B/examples/jsm/environments/RoomEnvironment.js
curl -fsSL -o lib/three/addons/utils/BufferGeometryUtils.js $B/examples/jsm/utils/BufferGeometryUtils.js
curl -fsSL -o lib/three/addons/utils/TextureUtils.js $B/examples/jsm/utils/TextureUtils.js || true
curl -fsSL -o lib/three/addons/exporters/GLTFExporter.js $B/examples/jsm/exporters/GLTFExporter.js || true
echo "Fatto: Three.js è nella cartella lib/three."
