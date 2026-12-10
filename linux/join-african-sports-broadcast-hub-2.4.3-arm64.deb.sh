#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-arm64.deb from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-arm64.deb.part* > african-sports-broadcast-hub-2.4.3-arm64.deb
echo "c3bcd1b52bcc654856850677b1aff669d3ab883a2eefb0d27d58d63dc3c5daf1  african-sports-broadcast-hub-2.4.3-arm64.deb" | shasum -a 256 -c - 2>/dev/null || echo "c3bcd1b52bcc654856850677b1aff669d3ab883a2eefb0d27d58d63dc3c5daf1  african-sports-broadcast-hub-2.4.3-arm64.deb" | sha256sum -c -
