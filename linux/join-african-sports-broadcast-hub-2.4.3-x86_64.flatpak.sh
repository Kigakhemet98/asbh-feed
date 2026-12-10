#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-x86_64.flatpak from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-x86_64.flatpak.part* > african-sports-broadcast-hub-2.4.3-x86_64.flatpak
echo "9ae38b1dc106878e471e568c99d4932add091b4756475dd8eb174160a962e4b6  african-sports-broadcast-hub-2.4.3-x86_64.flatpak" | shasum -a 256 -c - 2>/dev/null || echo "9ae38b1dc106878e471e568c99d4932add091b4756475dd8eb174160a962e4b6  african-sports-broadcast-hub-2.4.3-x86_64.flatpak" | sha256sum -c -
