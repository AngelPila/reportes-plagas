#!/bin/bash
# Corre tests/rules.test.ts contra el emulador de Firestore, todo dentro de Docker.
set -e
cd "$(dirname "$0")/.."
docker --context default build -q -t reportes-plagas-emulator - <<'DOCKER' >/dev/null
FROM node:22-trixie
RUN apt-get update -qq && apt-get install -y -qq openjdk-21-jre-headless >/dev/null && rm -rf /var/lib/apt/lists/*
RUN npm i -g firebase-tools@latest --no-audit --no-fund --silent
DOCKER
docker --context default run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD":/app -w /app reportes-plagas-emulator \
  firebase emulators:exec --only firestore --project demo-control-plagas \
  "npx tsx tests/rules.test.ts && npx tsx tests/multitenant.test.ts"
