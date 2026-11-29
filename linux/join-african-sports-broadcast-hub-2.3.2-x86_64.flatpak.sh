#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-x86_64.flatpak from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-x86_64.flatpak.part* > african-sports-broadcast-hub-2.3.2-x86_64.flatpak
echo "c0741671aaff6b794309c87e7cc47e5c1764ebaa5d8a514d17c7f7adfc6124fb  african-sports-broadcast-hub-2.3.2-x86_64.flatpak" | shasum -a 256 -c - 2>/dev/null || echo "c0741671aaff6b794309c87e7cc47e5c1764ebaa5d8a514d17c7f7adfc6124fb  african-sports-broadcast-hub-2.3.2-x86_64.flatpak" | sha256sum -c -
