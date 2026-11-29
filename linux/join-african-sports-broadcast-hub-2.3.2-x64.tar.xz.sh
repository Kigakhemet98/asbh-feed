#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-x64.tar.xz from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-x64.tar.xz.part* > african-sports-broadcast-hub-2.3.2-x64.tar.xz
echo "f770a25cfbd8933f79ea26b6eeda11083760318205a43226585a16271ef6ee79  african-sports-broadcast-hub-2.3.2-x64.tar.xz" | shasum -a 256 -c - 2>/dev/null || echo "f770a25cfbd8933f79ea26b6eeda11083760318205a43226585a16271ef6ee79  african-sports-broadcast-hub-2.3.2-x64.tar.xz" | sha256sum -c -
