#!/bin/sh
# Rebuilds african-sports-broadcast-hub-2.4.3-amd64.deb from its parts and checks it
cd "$(dirname "$0")"
cat african-sports-broadcast-hub-2.4.3-amd64.deb.part* > african-sports-broadcast-hub-2.4.3-amd64.deb
echo "ec945ef9d478fe9d233175cc5def6a07880f45f19f7f6738020b6729110c095d  african-sports-broadcast-hub-2.4.3-amd64.deb" | shasum -a 256 -c - 2>/dev/null || echo "ec945ef9d478fe9d233175cc5def6a07880f45f19f7f6738020b6729110c095d  african-sports-broadcast-hub-2.4.3-amd64.deb" | sha256sum -c -
