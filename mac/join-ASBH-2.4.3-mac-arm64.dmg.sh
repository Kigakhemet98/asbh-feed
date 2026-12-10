#!/bin/sh
# Rebuilds ASBH-2.4.3-mac-arm64.dmg from its parts and checks it
cd "$(dirname "$0")"
cat ASBH-2.4.3-mac-arm64.dmg.part* > ASBH-2.4.3-mac-arm64.dmg
echo "ea0b30f0f25d3812fdfb062559a92af99d2040c158a9ef721308e7b5b1e62655  ASBH-2.4.3-mac-arm64.dmg" | shasum -a 256 -c - 2>/dev/null || echo "ea0b30f0f25d3812fdfb062559a92af99d2040c158a9ef721308e7b5b1e62655  ASBH-2.4.3-mac-arm64.dmg" | sha256sum -c -
