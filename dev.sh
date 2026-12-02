#!/bin/bash
# Levanta Expo con Node 22 en Docker (tu Node local es 18 y Expo 54 pide 20+).
# Uso: ./dev.sh            -> muestra el QR para Expo Go
#      ./dev.sh --tunnel   -> si el teléfono no está en la misma red Wi-Fi
cd "$(dirname "$0")"
exec docker --context default run --rm -it --network host \
  -u "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD":/app -w /app node:22 npx expo start "$@"
