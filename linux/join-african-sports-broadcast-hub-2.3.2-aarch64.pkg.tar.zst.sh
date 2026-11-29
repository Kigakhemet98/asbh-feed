#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-aarch64.pkg.tar.zst from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-aarch64.pkg.tar.zst.part* > african-sports-broadcast-hub-2.3.2-aarch64.pkg.tar.zst
echo "7d8c4551cd7bb8ca89253acd80d7343ca2407707553f32e3110578140e5fd58e  african-sports-broadcast-hub-2.3.2-aarch64.pkg.tar.zst" | shasum -a 256 -c - 2>/dev/null || echo "7d8c4551cd7bb8ca89253acd80d7343ca2407707553f32e3110578140e5fd58e  african-sports-broadcast-hub-2.3.2-aarch64.pkg.tar.zst" | sha256sum -c -
