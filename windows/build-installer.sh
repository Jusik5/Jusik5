#!/bin/sh
# Сборка установщика Windows на Linux без Wine: упаковка Electron → значок → NSIS.
# Нужны: node, makensis (apt install nsis). Результат: dist/Opora-Setup-<версия>.exe
set -e
cd "$(dirname "$0")"
VERSION=$(node -p "require('./package.json').version")
rm -rf dist
npx electron-builder --win dir --x64 -c.win.signAndEditExecutable=false
node set-icon.js dist/win-unpacked/Opora.exe
makensis -V2 -DVERSION="$VERSION" -DSRC=dist/win-unpacked installer.nsi
ls -la dist/*.exe
