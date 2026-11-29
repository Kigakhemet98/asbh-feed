#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.3.2-arm64.deb from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.3.2-arm64.deb.part* > african-sports-broadcast-hub-2.3.2-arm64.deb
echo "1d7b94049874f8dc969fea53a1b24b97a17467ee148a97eb954b3b29e1962b59  african-sports-broadcast-hub-2.3.2-arm64.deb" | shasum -a 256 -c - 2>/dev/null || echo "1d7b94049874f8dc969fea53a1b24b97a17467ee148a97eb954b3b29e1962b59  african-sports-broadcast-hub-2.3.2-arm64.deb" | sha256sum -c -
