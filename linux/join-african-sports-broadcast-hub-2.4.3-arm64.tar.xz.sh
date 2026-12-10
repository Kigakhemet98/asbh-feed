#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-arm64.tar.xz from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-arm64.tar.xz.part* > african-sports-broadcast-hub-2.4.3-arm64.tar.xz
echo "ecd44d20cbe128bcfe10af2a4118d4a9b08c96a969d2aa2fdda838a2f96d9c24  african-sports-broadcast-hub-2.4.3-arm64.tar.xz" | shasum -a 256 -c - 2>/dev/null || echo "ecd44d20cbe128bcfe10af2a4118d4a9b08c96a969d2aa2fdda838a2f96d9c24  african-sports-broadcast-hub-2.4.3-arm64.tar.xz" | sha256sum -c -
